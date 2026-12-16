// Costuras de la campana circuito-completo: las rutas estan montadas y exigen
// sesion, y el runtime usa el puerto de hechos operativos con seguridad.
// No comprueba cada pieza: eso lo hace la prueba de su agente.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { EventType, type BaseEvent } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { OperationalFactsPort } from "../../apps/server/src/engine/cognition/v2/operational-facts.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import type { OperationalFacts } from "../../packages/domain/src/circuito.ts";
import { arrancar } from "../capacidades/harness.ts";
import { testConfig } from "../helpers/config.ts";

let h: Awaited<ReturnType<typeof arrancar>>;
before(async () => { process.env.COGNITION_V2_TENANTS = "empresa-a"; h = await arrancar(); });
after(async () => { delete process.env.COGNITION_V2_TENANTS; await h?.cerrar?.(); });

const routes = [["GET", "/api/team"], ["GET", "/api/tenant-capabilities"], ["POST", "/api/view-match"],
  ["GET", "/api/cognition-v2/slow-drafts"], ["POST", "/api/cognition-v2/slow-drafts/job/submit"]] as const;
test("las rutas nuevas estan montadas y ninguna responde sin sesion", async () => {
  for (const [method, path] of routes) {
    const init = { method, headers: { "Content-Type": "application/json" }, ...(method === "POST" ? { body: JSON.stringify({ intent: "hola" }) } : {}) };
    assert.equal((await h.server.app.request(path, init)).status, 401, `${path} sin sesion`);
    const response = await h.pedir("a", path, method === "POST" ? { method, body: { intent: "hola" } } : {});
    const body = await response.json() as { code?: string };
    assert.ok(body && typeof body === "object", path);
    assert.notEqual(body.code, "AUTHZ_CONTEXT_UNAVAILABLE", path);
  }
});

async function turn(port: OperationalFactsPort | undefined) {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const memberships = new TenantService(db, testConfig());
    await memberships.addMembership("alice", "A", "member");
    await db.put("system", "users", { id: "alice", data: { active: true } });
    const prompts: string[] = [];
    const runtime = new CognitionV2Runtime(db, db, new Set(["A"]), memberships, {
      stream: async (_request, prompt, _lane, _signal, emit) => {
        prompts.push(prompt);
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "response", delta: "Respuesta" });
        return "Respuesta";
      },
    });
    if (port) runtime.operationalFacts = port;
    const events = await new Promise<BaseEvent[]>((resolve, reject) => {
      const seen: BaseEvent[] = [];
      runInTenantScope({ tenantId: "A", actorId: "alice" }, () => runtime.chat("alice", { runId: "r", threadId: "t", state: {}, tools: [], context: [],
        forwardedProps: {}, messages: [{ id: "m", role: "user", content: "¿Cuántas citas hay?" }] }))
        .subscribe({ next: (event) => seen.push(event), error: reject, complete: () => resolve(seen) });
    });
    return { prompts, last: events.at(-1)?.type };
  } finally { await db.close(); }
}
const facts = (tenantId: string): OperationalFacts => ({ tenantId, question: "appointments_confirmed", range: null,
  facts: [{ label: "Citas confirmadas", value: "3", source: { kind: "booking", id: "b1", at: null } }],
  missing: ["zona horaria"], generatedAt: new Date().toISOString() });

test("los hechos operativos llegan al modelo con su origen y lo que falta", async () => {
  const result = await turn({ read: async () => ({ facts: facts("A"), assertCurrent: async () => {} }) });
  assert.equal(result.last, EventType.RUN_FINISHED);
  assert.match(result.prompts[0]!, /Citas confirmadas/);
  assert.match(result.prompts[0]!, /zona horaria/);
});
test("una lectura fallida se dice; una charla normal no cambia", async () => {
  const failed = await turn({ read: async () => { throw Error("caido"); } });
  assert.equal(failed.last, EventType.RUN_FINISHED);
  assert.match(failed.prompts[0]!, /No se han podido consultar los datos operativos/);
  const plain = await turn({ read: async () => null });
  assert.doesNotMatch(plain.prompts[0]!, /datos operativos|Hechos operativos/);
});
test("hechos de otra empresa o un permiso retirado nunca llegan al modelo", async () => {
  const foreign = await turn({ read: async () => ({ facts: facts("B"), assertCurrent: async () => {} }) });
  assert.equal(foreign.last, EventType.RUN_ERROR);
  assert.equal(foreign.prompts.length, 0);
  const revoked = await turn({ read: async () => ({ facts: facts("A"), assertCurrent: async () => { throw Error("REVOKED"); } }) });
  assert.equal(revoked.last, EventType.RUN_ERROR);
  assert.equal(revoked.prompts.length, 0);
});
