// Reconciliacion AG02 + AG10 + AG12 en un turno Fast real: la referencia de
// workspace la resuelve el servidor, comparte el presupuesto global y el
// proveedor recibe exactamente los mensajes del sobre durable.
import assert from "node:assert/strict";
import { test } from "node:test";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../apps/server/src/engine/cognition/v2/runtime.ts";
import { assembleFastPromptWithinBudget, FAST_GLOBAL_INPUT_BYTES } from "../apps/server/src/engine/cognition/v2/prompts.ts";
import { renderAuthorizedWorkspaceReference } from "../apps/server/src/engine/cognition/v2/professional-prompt.ts";
import { installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { parseViewEnvelope } from "../packages/domain/src/view-envelope.ts";
import { testConfig } from "./helpers/config.ts";

const HINT = { workspaceId: "obras", viewId: "detalle", entityId: "project-a" };
const view = (tenantId: string, generatedAt: string, title = "Dato reservado de la fila") => {
  const envelope = parseViewEnvelope({ id: "obras:detalle", tenantId, workspaceId: "obras",
    spec: { kind: "detail", title, entityId: "project-a", properties: [] },
    provenance: [{ source: "workspace", ref: "obras/detalle" }], freshness: { generatedAt, stale: true },
    permissions: { canView: true, canAct: [] }, source: { provider: "workspace", workspaceId: "obras", entityId: "project-a" }, generatedAt });
  assert.ok(envelope, "fixture de vista valida");
  return envelope;
};

async function fixture() {
  const db = await createStore();
  await installCognitionV2(db);
  const memberships = new TenantService(db, testConfig());
  await memberships.addMembership("alice", "A", "member");
  await db.put("system", "users", { id: "alice", data: { active: true } });
  const seen: { prompt: string; request: RunAgentInput }[] = [];
  const runtime = new CognitionV2Runtime(db, db, new Set(["A"]), memberships, {
    stream: async (request, prompt, _lane, _signal, emit) => {
      seen.push({ prompt, request });
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "response", delta: "Respuesta" });
      return "Respuesta";
    },
  });
  const chat = (runId: string, state: Record<string, unknown>, content = "¿Qué tengo delante?") => new Promise<BaseEvent[]>((resolve, reject) => {
    const events: BaseEvent[] = [];
    runInTenantScope({ tenantId: "A", actorId: "alice" }, () => runtime.chat("alice", { runId, threadId: "thread-" + runId, state, tools: [], context: [],
      forwardedProps: {}, messages: [{ id: "m-" + runId, role: "user", content }] }))
      .subscribe({ next: (event) => events.push(event), error: reject, complete: () => resolve(events) });
  });
  return { db, runtime, seen, chat };
}

test("Fast usa la referencia autorizada sin filas y despacha los mensajes del sobre", async () => {
  const f = await fixture();
  try {
    const asked: unknown[] = [];
    f.runtime.resolveWorkspaceReference = async (principal, hint) => {
      asked.push([principal, hint]);
      return view("A", new Date().toISOString()); // la hora de render cambia; la fuente no
    };
    assert.equal((await f.chat("ok", { workspaceReference: HINT })).at(-1)?.type, EventType.RUN_FINISHED);
    assert.equal(f.seen.length, 1);
    const { prompt, request } = f.seen[0]!;
    assert.match(prompt, /Referencia situacional autorizada/);
    assert.match(prompt, /"entityId":"project-a"/);
    assert.ok(!prompt.includes("Dato reservado"), "las filas nunca llegan al modelo");
    assert.deepEqual(asked[0], [{ tenantId: "A", actorId: "alice", owner: "alice" }, HINT]);
    assert.ok(asked.length > 1, "se revalida antes de entregar");
    assert.deepEqual(request.messages.map((m) => [m.role, m.content]), [["user", "¿Qué tengo delante?"]]);

    await f.chat("plain", {});
    assert.ok(!f.seen[1]!.prompt.includes("Referencia situacional"), "sin pista no hay referencia");
  } finally { await f.db.close(); }
});

test("Fast no llega al modelo con una referencia denegada, ajena o sin resolvedor", async () => {
  const f = await fixture();
  try {
    for (const [runId, resolver] of [["none", undefined], ["denied", async () => null],
      ["foreign", async () => view("B", new Date().toISOString())]] as const) {
      f.runtime.resolveWorkspaceReference = resolver;
      const events = await f.chat(runId, { workspaceReference: HINT });
      assert.ok(!events.some((e) => e.type === EventType.RUN_FINISHED), runId);
    }
    assert.equal(f.seen.length, 0);
  } finally { await f.db.close(); }
});

test("la referencia comparte el presupuesto global: se omite entera y con aviso, sin tumbar el turno", () => {
  const identity = { tenantId: "A", actorId: "alice", owner: "alice", purpose: "chat" as const, policyRevision: "1" };
  const reference = renderAuthorizedWorkspaceReference(identity, view("A", new Date().toISOString()));
  const messages = [{ role: "user", content: "hola" }];
  const used = Buffer.byteLength(JSON.stringify(messages));
  const fits = "b".repeat(FAST_GLOBAL_INPUT_BYTES - used - Buffer.byteLength(reference));
  assert.equal(assembleFastPromptWithinBudget(fits, messages, [reference]), fits + reference);
  const tight = assembleFastPromptWithinBudget(fits + "b", messages, [reference]);
  assert.match(tight, /Contexto complementario omitido/);
  assert.ok(!tight.includes("Referencia situacional"), "nunca se corta a medias");
  assert.ok(Buffer.byteLength(tight) + used <= FAST_GLOBAL_INPUT_BYTES);
});
