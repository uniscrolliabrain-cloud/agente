// AUTHORITY_ROUTES_V1 - entrada humana a la puerta del kernel.
// El tenant y el proponente salen SIEMPRE de la sesion; el cuerpo no los decide.
import { Hono } from "hono";
import { z } from "zod";
import type { Actor } from "../../../../../packages/domain/src/actor.ts";
import { operationProposalSchema, reviewCursorSchema, REVIEW_PAGE_LIMIT } from "../../../../../packages/domain/src/operation-proposal.ts";
import type { AuthorityGate } from "./gate.ts";
import type { ProcedureAdmin } from "./adapters.ts";
import { procedureSchema } from "../../../../../packages/domain/src/kernel-contracts.ts";

type Vars = { Variables: { owner: string; ctx?: { tenantId: string; actor: Actor } } };
const decideSchema = z.strictObject({ revision: z.string().regex(/^[a-f0-9]{64}$/), decision: z.enum(["approve", "reject"]) });
const shape = operationProposalSchema.shape;
const humanProposalSchema = z.strictObject({ schemaVersion: shape.schemaVersion, id: shape.id, target: shape.target,
  input: shape.input, rationale: shape.rationale, evidence: shape.evidence, idempotencyKey: shape.idempotencyKey,
  executorRoleId: shape.executorRoleId, surface: z.string().min(1).max(100) });

const reviewQuerySchema = z.strictObject({ limit: z.coerce.number().int().min(1).max(REVIEW_PAGE_LIMIT).default(REVIEW_PAGE_LIMIT),
  cursorUpdatedAt: reviewCursorSchema.shape.updatedAt.optional(), cursorId: reviewCursorSchema.shape.id.optional() })
  .refine((q) => (q.cursorUpdatedAt === undefined) === (q.cursorId === undefined), { message: "El cursor exige fecha e id" });

const receiptSchema = z.string().regex(/^[a-f0-9]{64}$/), confirm = z.boolean().default(false);
export const reconcileSchema = z.strictObject({ outcome: z.enum(["executed", "not_executed"]), note: z.string().max(2000).optional() });

export function authorityRoutes(gate: AuthorityGate, procedures?: ProcedureAdmin) {
  const app = new Hono<Vars>();
  app.use("*", async (c, next) => {
    if (!c.get("owner")) return c.json({ error: "UNAUTHENTICATED" }, 401);
    if (!c.get("ctx")?.tenantId || !c.get("ctx")?.actor) return c.json({ error: "TENANT_SCOPE_REQUIRED" }, 403);
    await next();
  });
  if (procedures) {
    // Lo que se manda aqui sin `confirm` solo se enseña. Publica y retira el dueño de la empresa.
    const who = (c: { get(k: "ctx"): Vars["Variables"]["ctx"] }) => { const ctx = c.get("ctx")!; return [ctx.tenantId, ctx.actor.kind === "human" ? ctx.actor.id : ""] as const; };
    app.get("/procedures", async (c) => c.json(await procedures.list(...who(c))));
    app.post("/procedures", async (c) => { const body = z.strictObject({ procedure: procedureSchema, confirm }).parse(await c.req.json()); return c.json(await procedures.publish(...who(c), body.procedure, body.confirm)); });
    app.post("/procedures/:id/retire", async (c) => { const body = z.strictObject({ confirm }).parse(await c.req.json()); return c.json(await procedures.retire(...who(c), c.req.param("id"), body.confirm)); });
  }
  // RECIBO_UNICO_V1 - que paso con una operacion, y cerrarla cuando nadie lo sabe.
  app.get("/receipts/:id", async (c) => c.json(await gate.operationEffectView(receiptSchema.parse(c.req.param("id")), c.get("ctx")!)));
  app.post("/receipts/:id/reconcile", async (c) => { const body = reconcileSchema.parse(await c.req.json()); return c.json(await gate.reconcile(receiptSchema.parse(c.req.param("id")), body.outcome, body.note, c.get("ctx")!)); });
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
    const ctx = c.get("ctx")!;
    const body = decideSchema.parse(await c.req.json());
    return c.json(await gate.decide(c.req.param("reviewId"), body.revision, body.decision, { tenantId: ctx.tenantId, actor: ctx.actor }));
  });
  return app;
}
