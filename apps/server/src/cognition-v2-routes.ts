import { changeNote, forgetNote, listNotes } from "./engine/cognition/v2/notes.ts";
import { giveOpinion } from "./engine/cognition/v2/opinions.ts";
import { turnSources } from "./engine/cognition/v2/sources.ts";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { toldInMemory } from "./engine/cognition/v2/receipt-kinds.ts";
import { contextRequestV2Schema, memoryKindSchema } from "../../../packages/domain/src/cognition-v2.ts";
import type { CognitionV2Runtime } from "./engine/cognition/v2/runtime.ts";
import { AppError } from "./errors.ts";
type Vars = { owner: string; ctx?: { tenantId: string; actorId: string } };
type AdmitDrafts = (identity: import("../../../packages/domain/src/cognition-v2.ts").CognitiveIdentity,
  origin: { threadId: string; runId: string; inputEventId: string }, jobId: string) =>
  Promise<import("../../../packages/domain/src/operation-proposal.ts").AuthorityDecision[]>;
export function cognitionV2Routes(runtime: CognitionV2Runtime, admitDrafts?: AdmitDrafts) {
  const app = new Hono<{ Variables: Vars }>();
  const migration = async <T>(work: () => Promise<T>): Promise<T> => {
    try { return await work(); }
    catch (error) {
      const reason = error instanceof Error ? error.message : "";
      if (reason === "BACKFILL_PLAN_DENIED") throw new AppError("Plan no disponible", 404);
      if (reason === "DENIED") throw new AppError("Acceso denegado", 403);
      if (reason === "BACKFILL_PLAN_EXPIRED") throw new AppError("El plan ha caducado", 410);
      if (["BACKFILL_PLAN_VERSION_UNSUPPORTED", "BACKFILL_PLAN_KEY_CONFLICT", "BACKFILL_PLAN_CORRUPTED", "BACKFILL_SOURCE_CHANGED", "BACKFILL_EVIDENCE_CHANGED", "BACKFILL_SOURCE_REVISION_CONFLICT", "BACKFILL_UNRESOLVED_EVIDENCE"].includes(reason))
        throw new AppError("El plan no puede aplicarse; genera otra previsualización", 409);
      throw error;
    }
  };
  const identity = async (c: Context<{ Variables: Vars }>) => {
    const ctx = c.get("ctx");
    if (!ctx) throw new AppError("Sesion requerida", 401);
    try { return await runtime.identity(ctx.tenantId, ctx.actorId, c.get("owner"), "chat"); }
    catch { throw new AppError("Acceso denegado", 403); }
  };
  app.post("/rag/prepare", async (c) => {
    const actor = await identity(c);
    const input = z.strictObject({ query: z.string().min(1).max(4000), personaId: z.string().min(1).max(200).optional() }).parse(await c.req.json());
    if (!runtime.preparedRag) return c.json({ error: "Fuente no configurada" }, 503);
    if (!input.personaId) return c.json(await runtime.preparedRag.prepare(actor, input.query));
    if (!runtime.readProfessionalRagBindings) throw new AppError("Corpus profesional desactivado", 404);
    try {
      return c.json(await runtime.prepareProfessionalKnowledge(actor, input.personaId, input.query));
    } catch (error) {
      if (error instanceof Error && ["ACTOR_CONTEXT_DENIED", "DENIED", "RAG_PROFESSIONAL_PUBLICATION_UNAVAILABLE"].includes(error.message))
        throw new AppError("El profesional no está disponible para esta cuenta", 403);
      throw error;
    }
  });
  app.post("/working", async (c) => {
    const actor = await identity(c);
    const input = z.strictObject({ body: z.string().min(1).max(4000) }).parse(await c.req.json());
    return c.json(await runtime.memories.working(actor, input.body, 300000), 202);
  });
  app.post("/migration/legacy-cards/prepare", async (c) => {
    const input = z.strictObject({ key: z.string().min(1).max(200), afterId: z.string().max(200).optional(), limit: z.number().int().min(1).max(100).optional() }).parse(await c.req.json());
    const actor = await identity(c);
    return c.json(await migration(() => runtime.legacyBackfill.prepare(actor, input)));
  });
  app.post("/migration/legacy-cards/:id/apply", async (c) => {
    const input = z.strictObject({ planDigest: z.string().regex(/^[a-f0-9]{64}$/) }).parse(await c.req.json());
    const actor = await identity(c);
    return c.json(await migration(() => runtime.legacyBackfill.apply(actor, c.req.param("id"), input.planDigest)), 202);
  });
  app.get("/memories", async (c) => {
    const actor=await identity(c);
    const kind=memoryKindSchema.parse(c.req.query("kind"));
    const limit=c.req.query("limit");
    if(limit===undefined)return c.json(await runtime.memories.recall(actor,kind));
    const max=z.coerce.number().int().min(1).max(50).parse(limit);
    const result=await runtime.memories.recall(actor,kind);
    // Las notas internas de análisis no son para leer: aquí solo salen las que se pueden contar.
    const legible=result.hits.filter(row=>toldInMemory(row)!==null);
    const hits=[];
    for(const row of legible.slice(0,max)){
      const current=await runtime.context.resolve(actor,row.id,row.revision);
      if(!current||current.kind!=="memory"||current.memoryKind!==kind)throw new AppError("El conocimiento cambió durante la consulta",409);
      const {id,tenantId,revision,title,epistemic,memoryKind,lifecycle,createdAt,expiresAt}=current;
      hits.push({id,tenantId,revision,title,epistemic,memoryKind,lifecycle,createdAt,expiresAt});
    }
    await runtime.context.assertAuthorized(actor);
    c.header("Cache-Control","no-store");
    return c.json({hits,degraded:result.degraded||legible.length>max,reason:result.reason??(legible.length>max?"PILOT_LIMIT":null)});
  });
  // MEMORIA_QUE_MADURA_V1 - the question an agent has already put to this person, and their answer.
  // MEMORIA_A_LA_VISTA_V1 - las notas de quien ha entrado, y de nadie más.
  app.get("/notes", async (c) => {
    const text = z.string().trim().max(200).default("").parse(c.req.query("texto") ?? undefined);
    c.header("Cache-Control", "no-store");
    return c.json({ notes: await listNotes(runtime, await identity(c), text) });
  });
  app.patch("/notes/:id", bodyLimit({ maxSize: 16_384 }), async (c) => {
    const input = z.strictObject({ revision: z.number().int().positive(), text: z.string().trim().min(3).max(2000).optional(), pinned: z.boolean().optional() }).parse(await c.req.json());
    const note = await changeNote(runtime, await identity(c), c.req.param("id"), input.revision, input);
    return note ? c.json({ note }) : c.json({ error: "Esa nota ha cambiado. Vuelve a abrir la pantalla." }, 409);
  });
  app.delete("/notes/:id", async (c) => await forgetNote(runtime, await identity(c), c.req.param("id")) ? c.json({ forgotten: true }) : c.json({ error: "Esa nota ya no está." }, 404));
  // FUENTES_DE_LA_RESPUESTA_V1 - en qué se apoya cada respuesta de la conversación.
  app.get("/sources", async (c) => {
    const thread = z.string().min(1).max(200).parse(c.req.query("thread"));
    c.header("Cache-Control", "no-store");
    return c.json({ turns: await turnSources(runtime, await identity(c), thread) });
  });
  // PULGARES_QUE_ENSENAN_V1 - si la respuesta a ese mensaje le sirvió y, con sus palabras, qué falló.
  app.put("/turns/:id/opinion", bodyLimit({ maxSize: 8_192 }), async (c) => {
    const { good, comment } = z.strictObject({ good: z.boolean(), comment: z.string().trim().max(600).optional() }).parse(await c.req.json());
    return await giveOpinion(runtime, await identity(c), c.req.param("id"), { good, ...(comment ? { comment } : {}) }) ? c.json({ saved: true }) : c.json({ error: "Esa respuesta ya no está." }, 404);
  });
  app.get("/doubts", async (c) => {
    const actor = await identity(c), thread = z.string().min(1).max(200).parse(c.req.query("conversacion"));
    c.header("Cache-Control", "no-store");
    return c.json({ doubts: (await runtime.doubts.list(actor)).filter((d) => d.shown?.[thread]).slice(0, 2).map(({ id, before, since, now, at }) => ({ id, before, since, now, at })) });
  });
  app.post("/doubts/:id", async (c) => {
    const actor = await identity(c), { keeps } = z.strictObject({ keeps: z.enum(["new", "old"]) }).parse(await c.req.json());
    const result = await runtime.doubts.resolve(actor, c.req.param("id"), keeps);
    return result ? c.json(result) : c.json({ error: "Ya no hace falta: esta duda está resuelta." }, 409);
  });
  app.post("/attention", async (c) => {
    const input = contextRequestV2Schema.parse(await c.req.json());
    return c.json(await runtime.attention.select(await identity(c), input.query, input.maxTokens, input.maxRefs));
  });
  app.get("/attention/:id/related",async(c)=>{
    const actor=await identity(c);
    const id=z.string().min(1).max(200).parse(c.req.param("id"));
    c.header("Cache-Control","no-store");
    const result=await runtime.attention.related(actor,id);
    return result?c.json(result):c.json({error:"No disponible"},404);
  });
  app.post("/representation/discover", async (c) => {
    await identity(c);
    const { semanticIdentitySchema } = await import("../../../packages/domain/src/semantic-lexicon.ts");
    semanticIdentitySchema.parse(await c.req.json());
    c.header("Cache-Control", "no-store");
    // The graph's internal discovery is descriptive, not a per-surface PDP.
    // Do not expose candidates until the authorized selection port is wired.
    return c.json({error:"Representacion autorizada no disponible",code:"REPRESENTATION_POLICY_REQUIRED"},503);
  });
  // A17: a human-selected semantic target and origin, never an executable
  // instruction. The trusted composition port supplies the existing PDP.
  app.post("/representation/select",async(c)=>{
    const actor=await identity(c);
    c.header("Cache-Control","no-store");
    const {representationRequestSchema}=await import("./engine/cognition/v2/representation-selection.ts");
    const id=z.string().min(1).max(200);
    const input=z.strictObject({origin:z.strictObject({threadId:id,runId:id,inputEventId:id}),request:representationRequestSchema}).parse(await c.req.json());
    if(!runtime.representationReceipts)return c.json({error:"Representacion autorizada no disponible",code:"REPRESENTATION_POLICY_REQUIRED"},503);
    const decision=await runtime.representationReceipts.selectAndRecord(actor,input.origin,input.request);
    if(!decision)return c.json({error:"No disponible"},404);
    await runtime.context.assertAuthorized(actor);
    return c.json(decision);
  });
  // Read-only projection of the common runtime's published actor profile.
  // Never replace a missing source with demo data or expose private thoughts.
  app.get("/actors/:personaId/screens/:screen",async(c)=>{
    c.header("Cache-Control","no-store");
    const actor=await identity(c);
    if(!runtime.personaRegistry||!runtime.reconcilePersonaActivation)
      return c.json({error:"Representacion profesional no disponible",code:"ACTOR_SCREEN_SOURCE_REQUIRED"},503);
    const {ActorScreenReader}=await import("./engine/agents/personas/screen-reader.ts");
    const result=await new ActorScreenReader(runtime.context,runtime.personaRegistry,runtime.reconcilePersonaActivation)
      .read(actor,c.req.param("personaId"),c.req.param("screen"));
    return result?c.json(result):c.json({error:"No disponible"},404);
  });
  app.post("/graphql", bodyLimit({ maxSize: 8192 }), async (c) => {
    const actor = await identity(c);
    c.header("Cache-Control", "no-store");
    const { executeGraphQuery } = await import("./engine/cognition/v2/graph-graphql.ts");
    const result = await executeGraphQuery(runtime.context, actor, await c.req.json().catch(() => null));
    return c.json(result.body, result.status);
  });
  app.get("/graph/:id", async (c) => {
    const { CognitiveGraphQuery } = await import("./engine/cognition/v2/graph.ts");
    const actor=await identity(c);
    const result = await new CognitiveGraphQuery(runtime.context).neighbors(actor, c.req.param("id"), 2);
    c.header("Cache-Control","no-store");
    if(!result)return c.json({error:"No disponible"},404);
    // Opt-in minimal read projection for the study UI. Preserve old contract.
    if(c.req.query("projection")!=="study")return c.json(result);
    const revision=z.coerce.number().int().positive().parse(c.req.query("revision"));
    const root=result.nodes[0];
    if(!root||root.id!==c.req.param("id")||root.revision!==revision||!["memory","card","claim"].includes(root.kind))return c.json({error:"No disponible"},404);
    const nodes=result.nodes.filter(n=>["memory","card","claim"].includes(n.kind)).map(n=>({
      id:n.id,tenantId:n.tenantId,revision:n.revision,kind:n.kind,title:n.title,epistemic:n.epistemic,lifecycle:n.lifecycle,createdAt:n.createdAt,...(n.expiresAt?{expiresAt:n.expiresAt}:{})
    }));
    const keys=new Set(nodes.map(n=>JSON.stringify([n.id,n.revision,n.kind])));
    const {cognitiveEdgeSchema}=await import("../../../packages/domain/src/cognition-v2.ts");
    const edges=result.edges.map(e=>cognitiveEdgeSchema.parse(e)).filter(e=>e.relation==="derived_from"&&keys.has(JSON.stringify([e.from.id,e.from.revision,e.from.kind]))&&keys.has(JSON.stringify([e.to.id,e.to.revision,e.to.kind])));
    await runtime.context.assertAuthorized(actor);
    return c.json({tenantId:actor.tenantId,root:{id:root.id,revision:root.revision,kind:root.kind},nodes,edges,truncated:result.truncated||nodes.length!==result.nodes.length||edges.length!==result.edges.length,authority:"none",generatedAt:new Date().toISOString(),sourceAsOf:null});
  });
  app.delete("/references/:id", async (c) => {
    const actor = await identity(c);
    const source = await runtime.context.resolve(actor, c.req.param("id"));
    if (!source) return c.json({ error: "No disponible" }, 404);
    const event = { id: `revoke:${source.id}:${source.revision}`, tenantId: actor.tenantId, owner: actor.actorId,
      schemaVersion: "1.0" as const, type: "cognition.v2.source.revoked" as const,
      source: { kind: "system" as const, id: "authorized-revocation" }, emittedAt: new Date().toISOString(), payload: { sourceId: source.id } };
    await runtime.db.transaction(async () => {
      await runtime.context.assertAuthorized(actor, source);
      await runtime.context.projections.revoke(actor.tenantId, source.id);
      await runtime.sink.write(event);
    });
    return c.json({ revoked: true });
  });
  app.post("/snapshots", async (c) => c.json(await runtime.context.getSnapshot(await identity(c), contextRequestV2Schema.parse(await c.req.json()))));
  app.get("/snapshots/:id", async (c) => {
    const result = await runtime.context.readSnapshot(await identity(c), c.req.param("id"));
    return result ? c.json(result) : c.json({ error: "No disponible" }, 404);
  });
  app.get("/references/:id", async (c) => {
    const result = await runtime.context.resolve(await identity(c), c.req.param("id"));
    if (!result) return c.json({ error: "No disponible" }, 404);
    const said = toldInMemory(result); return c.json(typeof said === "string" ? { ...result, said } : result);
  });
  app.post("/slow", async (c) => {
    const actor = await identity(c);
    const input = z.strictObject({ prompt: z.string().min(1).max(4000), snapshotId: z.string().min(1).max(200), key: z.string().min(1).max(200), origin: z.strictObject({ threadId: z.string().min(1).max(200), runId: z.string().min(1).max(200), inputEventId: z.string().min(1).max(200) }).optional() }).parse(await c.req.json());
    const snapshot = await runtime.context.readSnapshot(actor, input.snapshotId);
    if (!snapshot?.refs.length) return c.json({ error: "Contexto autorizado requerido" }, 409);
    const evidence = [];
    for (const ref of snapshot.refs) {
      const record = await runtime.context.resolve(actor, ref.id, ref.revision);
      if (record?.kind === "card" || record?.kind === "memory") evidence.push({ tenantId: actor.tenantId, kind: record.kind, id: ref.id, revision: ref.revision });
    }
    // SLOW_EVIDENCE_ADMISSION_V1 (core-06 PS-02, L04): reject unsupported evidence counts explicitly.
    if (!evidence.length) return c.json({ error: "Contexto sin evidencia utilizable por Slow", code: "SLOW_EVIDENCE_REQUIRED" }, 409);
    if (evidence.length > 30) return c.json({ error: "Reduce el contexto a 30 referencias", code: "SLOW_EVIDENCE_LIMIT" }, 409);
    const job = await runtime.slow.enqueue({ identity: actor, prompt: input.prompt, evidence, ...(input.origin ? { origin: input.origin } : {}) }, input.key);
    return c.json(job, 202);
  });
  app.post("/slow/:id/submit", bodyLimit({ maxSize: 2048 }), async (c) => {
    const actor = await identity(c);
    if (!admitDrafts) throw new AppError("SLOW_AUTHORITY_PORT_UNAVAILABLE", 503);
    const id = z.string().min(1).max(200);
    const origin = z.strictObject({ threadId: id, runId: id, inputEventId: id }).parse(await c.req.json());
    const decisions = await admitDrafts(actor, origin, id.parse(c.req.param("id")));
    return c.json({ decisions });
  });
  app.post("/slow/:id/cancel", async (c) => c.json({ cancelled: await runtime.slow.cancel(await identity(c), c.req.param("id")) }));
  app.get("/journey", async (c) => {
    const { presentCognitiveJourney } = await import("./engine/cognition/v2/presenter.ts");
    return c.json(await presentCognitiveJourney(runtime.context, await identity(c), c.req.query("after") ?? "0"));
  });
  // C16_PROMPT_RUNTIME_V2 - el prompt exacto que recibio cada lane, por run.
  // Es texto autorizado del actor: nunca sale por metricas ni por el bus.
  app.get("/prompts", async (c) => {
    const actor = await identity(c);
    const runKey = z.string().min(1).max(200).parse(c.req.query("runKey"));
    return c.json({ prompts: await runtime.prompts.list(actor, runKey) });
  });
  app.get("/prompts/:id", async (c) => {
    const result = await runtime.prompts.resolve(await identity(c), c.req.param("id"));
    return result ? c.json(result) : c.json({ error: "No disponible" }, 404);
  });
  // Local authorized diagnostic evidence, independent of Observer LLM/egress.
  app.get("/telemetry-health",async(c)=>{
    c.header("Cache-Control","no-store");
    const actor=await identity(c);
    // Global counters are not tenant metrics. Explicit deployment-operator binding.
    if(!process.env.AGENTE_TELEMETRY_OPERATOR_TENANT||!process.env.AGENTE_TELEMETRY_OPERATOR_ACTOR||
       actor.tenantId!==process.env.AGENTE_TELEMETRY_OPERATOR_TENANT||
       actor.actorId!==process.env.AGENTE_TELEMETRY_OPERATOR_ACTOR)
      return c.json({error:"No disponible"},403);
    const member=await runtime.memberships.findMembership(actor.actorId,actor.tenantId);
    if(!member||!["owner","admin"].includes(member.role))return c.json({error:"No disponible"},403);
    const {readProcessTelemetryHealth}=await import("./engine/observability/lifecycle.ts");
    await runtime.context.assertAuthorized(actor);
    const health=readProcessTelemetryHealth();
    return health?c.json(health):c.json({error:"No disponible"},503);
  });
  app.post("/turn-dossier",async(c)=>{
    c.header("Cache-Control","no-store");
    const actor=await identity(c);
    const id=z.string().trim().min(1).max(200);
    const query=z.strictObject({threadId:id,runId:id,inputEventId:id}).parse(await c.req.json());
    const raw=await runtime.turnEvidence.read(actor,query);
    if(!raw)return c.json({error:"No disponible"},404);
    const {evidenceSchema}=await import("./engine/observer/diagnostic-session.ts");
    const {buildObserverDossier}=await import("./engine/observer/dossier.ts");
    const evidence=evidenceSchema.parse(raw);
    if(evidence.conversation)throw Error("OBSERVER_METADATA_ONLY");
    await runtime.context.assertAuthorized(actor);
    c.req.raw.signal.throwIfAborted();
    return c.json({corpus:query,evidence,dossier:buildObserverDossier(evidence),authority:"none"});
  });
  app.post("/turn-evidence", async (c) => {
    const actor = await identity(c);
    const id = z.string().trim().min(1).max(200);
    const input = z.strictObject({ threadId: id, runId: id, inputEventId: id }).parse(await c.req.json());
    const result = await runtime.turnEvidence.readConversation(actor, input);
    c.header("Cache-Control", "no-store");
    return result ? c.json(result) : c.json({ error: "No disponible" }, 404);
  });
  // Delivery ACK is deliberately internal to the verified consumer boundary.
  return app;
}
