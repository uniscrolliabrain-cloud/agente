// AUTHORITY_ROUTES_V1 - entrada humana a la puerta del kernel.
// El tenant y el proponente salen SIEMPRE de la sesion; el cuerpo no los decide.
import { Hono } from "hono";
import { z } from "zod";
import type { Actor } from "../../../../../packages/domain/src/actor.ts";
import { operationProposalSchema } from "../../../../../packages/domain/src/operation-proposal.ts";
import type { AuthorityGate } from "./gate.ts";

type Vars = { Variables: { owner: string; ctx?: { tenantId: string; actor: Actor } } };
const decideSchema = z.strictObject({ revision: z.string().regex(/^[a-f0-9]{64}$/), decision: z.enum(["approve", "reject"]) });
const shape = operationProposalSchema.shape;
const humanProposalSchema = z.strictObject({ schemaVersion: shape.schemaVersion, id: shape.id, target: shape.target,
  input: shape.input, rationale: shape.rationale, evidence: shape.evidence, idempotencyKey: shape.idempotencyKey,
  executorRoleId: shape.executorRoleId, surface: z.string().min(1).max(100) });

export function authorityRoutes(gate: AuthorityGate) {
  const app = new Hono<Vars>();
  app.use("*", async (c, next) => {
    if (!c.get("owner")) return c.json({ error: "UNAUTHENTICATED" }, 401);
    if (!c.get("ctx")?.tenantId || !c.get("ctx")?.actor) return c.json({ error: "TENANT_SCOPE_REQUIRED" }, 403);
    await next();
  });
  app.get("/capabilities",async(c)=>{
    c.header("Cache-Control","no-store");
    const {roleId}=z.strictObject({roleId:z.string().min(1).max(200)}).parse(c.req.query());
    return c.json(await gate.effectiveCatalog(c.get("ctx")!,roleId));
  });
  app.post("/", async (c) => {
    const ctx = c.get("ctx")!;
    const body = humanProposalSchema.parse(await c.req.json());
    const { surface, ...rest } = body;
    const proposal = operationProposalSchema.parse({ ...rest, tenantId: ctx.tenantId, authority: "none",
      proposer: { kind: "human", actorId: ctx.actor.id, surface }, createdAt: new Date().toISOString() });
    return c.json(await gate.authorize(proposal, { tenantId: ctx.tenantId, actor: ctx.actor }));
  });
  app.get("/tasks/:taskId/receipts/:stepId",async(c)=>{
    c.header("Cache-Control","no-store");
    const params=z.object({taskId:z.string().min(1).max(200),stepId:z.string().min(1).max(200)}).parse(c.req.param());
    return c.json(await gate.terminalReceipt(c.get("ctx")!,params.taskId,params.stepId));
  });
  app.get("/reviews",async(c)=>{
    c.header("Cache-Control","no-store");
    const q=z.strictObject({limit:z.coerce.number().int().min(1).max(100).default(50),cursorUpdatedAt:z.string().datetime({offset:true}).optional(),cursorId:z.string().regex(/^[a-f0-9]{64}$/).optional()}).refine(v=>Boolean(v.cursorUpdatedAt)===Boolean(v.cursorId),"Incomplete cursor").parse(c.req.query());
    return c.json(await gate.pendingReviews(c.get("ctx")!,q.limit,q.cursorUpdatedAt&&q.cursorId?{updatedAt:q.cursorUpdatedAt,id:q.cursorId}:undefined));
  });
  app.post("/reviews/:reviewId/decide", async (c) => {
    const ctx = c.get("ctx")!;
    const body = decideSchema.parse(await c.req.json());
    return c.json(await gate.decide(c.req.param("reviewId"), body.revision, body.decision, { tenantId: ctx.tenantId, actor: ctx.actor }));
  });
  return app;
}
