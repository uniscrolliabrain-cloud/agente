// Revisa propuestas de receta en la empresa y guarda únicamente borradores inactivos.
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { TenantScopedStore } from "../db-tenant.ts";
import type { AgentService } from "../engine/service.ts";
import { currentTenantScope } from "../tenant-scope.ts";
import { AppError } from "../errors.ts";
import { PatternDraftStore } from "../engine/execution/pattern-drafts.ts";
import { digest } from "../engine/cognition/v2/storage.ts";
import { proceduralLearningSchema, type LearningPattern, type ProceduralLearning } from "../../../../packages/domain/src/learning.ts";

const decisionSchema = z.discriminatedUnion("decision", [
  z.strictObject({ decision: z.literal("reject") }),
  z.strictObject({ decision: z.literal("approve"), specification: z.record(z.string(), z.unknown()) }),
]);
type Review = { decision: "approve" | "reject"; inputDigest: string; draftId?: string; sopId?: string };
type Candidate = ProceduralLearning & { review?: Review };
const KIND = "procedural-learning";

function visible(candidate: ProceduralLearning, tenantId: string, owner: string): boolean {
  return proceduralLearningSchema.safeParse(candidate).success && candidate.tenantId === tenantId &&
    candidate.proposedSop.owner === owner && candidate.proposedSop.authority === "none" && candidate.proposedSop.status === "design-only";
}

export function learningReviewRoutes(db: TenantScopedStore, agent: Pick<AgentService, "tenantService" | "patternCompiler">) {
  const app = new Hono<{ Variables: { owner: string } }>();
  const authorize = async (tenantId: string, actorId: string) => {
    const tenants = agent.tenantService;
    if (!tenants || (await tenants.findMembership(actorId, tenantId))?.role !== "owner" ||
        (await tenants.tenantState(tenantId)).suspended) throw new AppError("Solo la persona propietaria puede revisar recetas", 403);
  };
  const drafts = new PatternDraftStore(db, agent.patternCompiler, authorize);
  function scope(owner: string) {
    const current = currentTenantScope();
    if (!current || current.actorId !== owner) throw new AppError("Acceso denegado", 403);
    return current;
  }
  app.get("/", async c => {
    const owner = c.get("owner"), { tenantId } = scope(owner);
    await authorize(tenantId, owner);
    const candidates = (await db.list<Candidate>(tenantId, KIND, { limit: 100 })).filter(row =>
      visible(row, tenantId, owner) && (row.status === "proposed" || (row.status === "approved" && row.review?.draftId)));
    const rows = [];
    for (const candidate of candidates.slice(0, 20)) {
      const pattern = await db.get<LearningPattern>(tenantId, "learning-patterns", candidate.sourcePatternId);
      if (!pattern || pattern.tenantId !== tenantId || !pattern.proposedAsSop || pattern.successCount < 5) continue;
      rows.push({ id: candidate.id, signature: pattern.planSignature, successes: pattern.successCount,
        failures: pattern.failureCount, draftId: candidate.review?.draftId, sopId: candidate.review?.sopId });
    }
    await authorize(tenantId, owner);
    return c.json({ candidates: rows }, 200, { "Cache-Control": "no-store" });
  });
  app.get("/:id/draft", async c => {
    const owner = c.get("owner"), { tenantId } = scope(owner);
    await authorize(tenantId, owner);
    const candidate = await db.get<Candidate>(tenantId, KIND, c.req.param("id"));
    if (!candidate || !visible(candidate, tenantId, owner) || candidate.status !== "approved" || !candidate.review?.draftId)
      throw new AppError("Borrador no disponible", 404);
    const saved = await db.get<{ tenantId: string; actorId: string; draft: { digest: string; sop: unknown } }>(
      tenantId, "pattern-drafts", candidate.review.draftId);
    if (!saved || saved.tenantId !== tenantId || saved.actorId !== owner || saved.draft.digest !== candidate.review.draftId)
      throw new AppError("Borrador no disponible", 404);
    await authorize(tenantId, owner);
    return c.json({ sop: saved.draft.sop }, 200, { "Cache-Control": "no-store" });
  });
  app.post("/:id/decision", bodyLimit({ maxSize: 128_000 }), async c => {
    const owner = c.get("owner"), { tenantId } = scope(owner);
    await authorize(tenantId, owner);
    const requested = decisionSchema.parse(await c.req.json());
    const id = z.string().min(1).max(100).parse(c.req.param("id"));
    const inputDigest = digest(requested);
    try {
      return c.json(await db.transaction(async tx => {
        const candidate = await tx.get<Candidate>(tenantId, KIND, id);
        if (!candidate || candidate.id !== id || !visible(candidate, tenantId, owner))
          throw new AppError("Propuesta no disponible", 404);
        if (candidate.status !== "proposed") {
          if (candidate.review?.inputDigest === inputDigest) return candidate.review;
          throw new AppError("Esta propuesta ya tiene una decisión", 409);
        }
        let review: Review = { decision: requested.decision, inputDigest };
        if (requested.decision === "approve") {
          const pattern = await tx.get<LearningPattern>(tenantId, "learning-patterns", candidate.sourcePatternId);
          if (!pattern || pattern.tenantId !== tenantId || !pattern.proposedAsSop || pattern.successCount < 5)
            throw new AppError("La evidencia de la propuesta ha cambiado", 409);
          const prepared = await drafts.prepareFromCandidate(tenantId, owner, id, requested.specification);
          review = { ...review, draftId: prepared.id, sopId: prepared.draft.sop.id };
        }
        await authorize(tenantId, owner);
        const saved = await tx.compareAndSwapExact(tenantId, KIND, id, { ...candidate }, {
          status: requested.decision === "approve" ? "approved" : "rejected", review,
        });
        if (!saved) throw new AppError("Esta propuesta ha cambiado", 409);
        return review;
      }));
    } catch (error) {
      if (error instanceof Error && (error.name === "ZodError" || /^PATTERN_[A-Z_]+$/.test(error.message)))
        throw new AppError("Revisa la especificación y las versiones de las herramientas", 422);
      throw error;
    }
  });
  return app;
}
