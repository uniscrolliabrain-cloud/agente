// EXAMEN_MEMORIA_V1 - una empresa inventada sobre el runtime real, con modelo simulado. Mide el recorrido:
// qué le llega a Fast cuando alguien pregunta. La calidad del modelo se mide aparte y con tope de gasto.
import { randomUUID } from "node:crypto";
import { EventType, type RunAgentInput } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { PersonaRegistry } from "../../apps/server/src/engine/agents/personas/registry.ts";
import { agentPersonaSchema, agentStatsSchema } from "../../packages/domain/src/agent-persona.ts";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { installLongitudinal } from "../../apps/server/src/engine/cognition/v2/longitudinal/memory.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { emptyOntologyProposal } from "../../apps/server/src/engine/cognition/chromatic/card-ontology.ts";
import type { SlowInferenceInput } from "../../apps/server/src/engine/cognition/v2/slow.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";
import { persistentKernel } from "../fixtures/cognition-v2/kernel.ts";

type Note = { title: string; body: string; family?: "observation" | "decision" | "risk"; [more: string]: unknown };
export async function mundo(note: (input: SlowInferenceInput) => Note | null = () => null) {
  const db = await createStore();
  await installCognitionV2(db); await installLongitudinal(db);
  const memberships = new TenantService(db, testConfig());
  await memberships.addMembership("alicia", "A", "owner");
  await db.put("system", "users", { id: "alicia", data: { active: true } });
  const prompts: string[] = [], turns: { role: string; content: string }[][] = [], slow: SlowInferenceInput[] = [];
  let answer = "Entendido.";
  const runtime = new CognitionV2Runtime(db, db, new Set(["A"]), memberships, {
    infer: async (input) => {
      slow.push(input);
      const own = note(input), ontology = emptyOntologyProposal(input.evidence);
      ontology.contextDigest = input.contextDigest; ontology.family = own?.family ?? "observation";
      const { title, body, family: _family, ...more } = own ?? { title: "Sin novedad", body: "Nada nuevo que anotar." };
      return { title, body, epistemic: "inference", evidence: input.evidence.slice(0, 1), ontology, ...more };
    },
    stream: async (request, prompt, _lane, _signal, emit) => {
      prompts.push(prompt); turns.push(request.messages.map((m) => ({ role: m.role, content: String(m.content) })));
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "r", delta: answer }); return answer;
    },
  }, undefined, true);
  const kernel = persistentKernel(db);
  runtime.slow.capture = (identity, input) => kernel.captureAsyncResult({ tenantId: identity.tenantId, owner: identity.owner, actorId: identity.actorId, role: "system", requestId: input.operationId }, input);
  const registry = new PersonaRegistry();
  runtime.personaRegistry = registry;
  /** Publica un profesional; repetirlo con otros datos es republicar su perfil. */
  const profesional = (id: string, name: string, role = "Ventas", enabled = true) => {
    const persona = agentPersonaSchema.parse({ id, displayName: name, role, personality: { tone: "Claro" }, capabilities: { domains: ["ventas"], scope: "Consulta interna" } });
    registry.register("A", persona, agentStatsSchema.parse({ archetype: "assistant", status: "idle" }), { enabled, owners: enabled ? ["alicia"] : [] });
  };
  const identity = () => runtime.identity("A", "alicia", "alicia", "chat");
  const di = (content: string, threadId = "chat-1", personaId?: string, reply = "Entendido.") => {
    answer = reply;
    return new Promise<void>((resolve, reject) => runInTenantScope({ tenantId: "A", actorId: "alicia" }, () => runtime.chat("alicia", {
      threadId, runId: randomUUID(), state: personaId ? { personaId } : {}, context: [], tools: [], forwardedProps: {},
      messages: [{ id: randomUUID(), role: "user", content }] } as RunAgentInput)).subscribe({ error: reject, complete: resolve,
      next: (event) => { if (event.type === EventType.RUN_ERROR) reject(Error(String((event as { message?: string }).message))); } }));
  };
  /** El trabajo de fondo: Slow, proyección y memorias. */
  const reposo = async () => {
    while (await runtime.observeCompletedTurn("A", 1000)); while (await runtime.slow.tick("A"));
    for (let i = 0; i < 6; i++) { while (await runtime.projector.tick("A")); while (await runtime.receiptMemories.tick("A")); }
  };
  /** Lo que llega a Fast: contexto y conversación, sin la pregunta. */
  const pregunta = async (content: string, threadId = "chat-nuevo", personaId?: string) => {
    await di(content, threadId, personaId);
    return { contexto: prompts.at(-1)!, historial: turns.at(-1)!.slice(0, -1).map((m) => m.content).join("\n") };
  };
  return { db, runtime, memberships, registry, prompts, slow, profesional, identity, di, reposo, pregunta, close: () => db.close() };
}
