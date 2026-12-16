// AUTHORITY_ROUTES_V1 - entrada humana a la puerta del kernel.
// El tenant y el proponente salen SIEMPRE de la sesion; el cuerpo no los decide.
import { Hono } from "hono";
import { z } from "zod";
import type { Actor } from "../../../../../packages/domain/src/actor.ts";
import { operationProposalSchema, reviewCursorSchema, REVIEW_PAGE_LIMIT } from "../../../../../packages/domain/src/operation-proposal.ts";
import type { AuthorityGate } from "./gate.ts";

type Vars = { Variables: { owner: string; ctx?: { tenantId: string; actor: Actor } } };
const decideSchema = z.strictObject({ revision: z.string().regex(/^[a-f0-9]{64}$/), decision: z.enum(["approve", "reject"]) });
const reviewListSchema = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).default(25),
  cursorUpdatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3,6}Z$/)
    .refine(v => Number.isFinite(Date.parse(v))).optional(),
  cursorId: z.string().regex(/^[a-f0-9]{64}$/).optional(),
}).refine(v => Boolean(v.cursorUpdatedAt) === Boolean(v.cursorId), {message:"Incomplete review cursor"});
const shape = operationProposalSchema.shape;
const humanProposalSchema = z.strictObject({ schemaVersion: shape.schemaVersion, id: shape.id, target: shape.target,
  input: shape.input, rationale: shape.rationale, evidence: shape.evidence, idempotencyKey: shape.idempotencyKey,
  executorRoleId: shape.executorRoleId, surface: z.string().min(1).max(100) });

const reviewQuerySchema = z.strictObject({ limit: z.coerce.number().int().min(1).max(REVIEW_PAGE_LIMIT).default(REVIEW_PAGE_LIMIT),
  cursorUpdatedAt: reviewCursorSchema.shape.updatedAt.optional(), cursorId: reviewCursorSchema.shape.id.optional() })
  .refine((q) => (q.cursorUpdatedAt === undefined) === (q.cursorId === undefined), { message: "El cursor exige fecha e id" });

export function authorityRoutes(gate: AuthorityGate) {
  const app = new Hono<Vars>();
  app.use("*", async (c, next) => {
    if (!c.get("owner")) return c.json({ error: "UNAUTHENTICATED" }, 401);
    if (!c.get("ctx")?.tenantId || !c.get("ctx")?.actor) return c.json({ error: "TENANT_SCOPE_REQUIRED" }, 403);
    await next();
  });
  app.post("/", async (c) => {
    const ctx = c.get("ctx")!;
    const body = humanProposalSchema.parse(await c.req.json());
    const { surface, ...rest } = body;
    const proposal = operationProposalSchema.parse({ ...rest, tenantId: ctx.tenantId, authority: "none",
      proposer: { kind: "human", actorId: ctx.actor.id, surface }, createdAt: new Date().toISOString() });
    return c.json(await gate.authorize(proposal, { tenantId: ctx.tenantId, actor: ctx.actor }));
  });
  app.get("/reviews", async (c) => {
    const q = reviewQuerySchema.parse(c.req.query());
    c.header("Cache-Control", "no-store");
    return c.json(await gate.pendingReviews(c.get("ctx")!, q.limit,
      q.cursorUpdatedAt && q.cursorId ? { updatedAt: q.cursorUpdatedAt, id: q.cursorId } : undefined));
  });
  app.get("/reviews/:reviewId", async (c) => {
    const ctx = c.get("ctx")!;
    c.header("Cache-Control", "no-store");
    return c.json(await gate.reviewStatus(c.req.param("reviewId"), ctx));
  });
  app.post("/reviews/:reviewId/decide", async (c) => {
    c.header("Cache-Control", "no-store");
    const ctx = c.get("ctx")!;
    const body = decideSchema.parse(await c.req.json());
    return c.json(await gate.decide(c.req.param("reviewId"), body.revision, body.decision, { tenantId: ctx.tenantId, actor: ctx.actor }));
  });
  return app;
}
