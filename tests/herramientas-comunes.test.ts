// HERRAMIENTAS_COMUNES_V1 - LAIA y los demás profesionales miran y preparan lo mismo; nada sale sin aprobación.
import { test } from "node:test";
import assert from "node:assert/strict";
import { currentTenantScope } from "../apps/server/src/tenant-scope.ts";
import { pintaFichas } from "../apps/server/src/fichas-contexto.ts";
import { sucesos, workToolset } from "../apps/server/src/engine/work-tools.ts";

function empresa({ google = true, whatsapp = true } = {}) {
  const propuesto: { owner: string; draft: { kind: string; data: Record<string, unknown> } }[] = [], guardado: Record<string, unknown>[] = [], empresas: (string | undefined)[] = [];
  const service = {
    db: { list: async (_owner: string, kind: string) => { empresas.push(currentTenantScope()?.tenantId); return kind === "tasks" ? [{ id: "t1", title: "Informe de Sol", status: "succeeded", createdAt: "2026-12-25T10:00:00.000Z" }] : []; }, put: async (_owner: string, _kind: string, row: Record<string, unknown>) => { guardado.push(row); } },
    workspace: { connection: async () => (google ? {} : null), calendars: async () => [{ id: "primary", timeZone: "Europe/Madrid" }] },
    actions: { propose: async (owner: string, draft: never) => { propuesto.push({ owner, draft }); return { id: "a1", status: "awaiting_review" }; } },
    whatsapp: { configured: whatsapp }, tenantService: { tenantIdFor: async () => "A" },
    systemContext: async () => ({ pendingApprovals: [{ id: "a1", title: "Correo a Sol" }], health: { google } }),
  };
  const set = (actorId = "ana", signal = new AbortController().signal) => workToolset(service as never, { tenantId: "A", actorId }, "ana", signal);
  return { propuesto, guardado, empresas, set };
}
const usa = async (set: Awaited<ReturnType<ReturnType<typeof empresa>["set"]>>, name: string, args: unknown = {}) => await set!.tools.find((t) => t.name === name)!.execute(args) as Record<string, unknown>;

test("un profesional ve lo pendiente y el día, y deja un evento y un WhatsApp por aprobar", async () => {
  const e = empresa(), set = await e.set();
  assert.deepEqual((await usa(set, "list_pending_approvals")).approvals, [{ id: "a1", title: "Correo a Sol" }]);
  assert.match(JSON.stringify(await usa(set, "explain_previous_day", { day: "2026-12-25" })), /task:t1/); assert.deepEqual([...new Set(e.empresas)], ["A"], "dentro de su empresa");
  const evento = await usa(set, "prepare_event", { title: "Visita", start: "2027-01-08T10:00:00", end: "2027-01-08T11:00:00" });
  assert.equal(evento.status, "awaiting_review"); assert.equal(e.propuesto[0]!.draft.data.timeZone, "Europe/Madrid"); assert.equal(e.propuesto[0]!.owner, "ana");
  assert.equal((await usa(set, "prepare_whatsapp", { to: "+34600000000", text: "Hola" })).status, "awaiting_review", "también con el + delante"); assert.equal(e.guardado[0]!.status, "awaiting_review");
  assert.match(set!.instructions, /hasta que la persona lo apruebe/);
});
test("lo que no está conectado no se ofrece, un dato malo no rompe y nadie usa lo de otro", async () => {
  const set = await empresa({ google: false, whatsapp: false }).set(), names = set!.tools.map((t) => t.name);
  assert.ok(!names.some((n) => n.startsWith("prepare_"))); assert.doesNotMatch(set!.instructions, /prepare_/);
  assert.deepEqual(await usa(await empresa().set(), "prepare_event", { title: "" }), { error: "Datos no válidos." });
  assert.equal(await empresa().set("berta"), null);
});
test("«¿qué ha pasado?» cuenta también lo hecho, lo que falló y lo que espera a la persona", async () => {
  const now = new Date("2026-12-26T12:00:00.000Z"), tasks = [
    { title: "Informe de Sol", status: "succeeded", updatedAt: "2026-12-26T09:00:00.000Z" }, { title: "Buscar locales", status: "waiting_input", updatedAt: "2026-12-01T09:00:00.000Z", question: "¿En qué ciudad?" },
    { title: "Muy viejo", status: "succeeded", updatedAt: "2026-11-01T09:00:00.000Z" }, { title: "Aún en cola", status: "queued", updatedAt: "2026-12-26T09:00:00.000Z" }, { title: "Copia", status: "failed", updatedAt: "2026-12-25T09:00:00.000Z" }];
  const actions = [{ title: "Correo a Sol", status: "awaiting_review", createdAt: "2026-12-26T10:00:00.000Z", expiresAt: "2026-12-27T10:00:00.000Z" }, { title: "Correo antiguo", status: "awaiting_review", createdAt: "2026-12-24T10:00:00.000Z", expiresAt: "2026-12-25T10:00:00.000Z" }];
  const s = await sucesos({ list: async (_o: string, kind: string) => (kind === "tasks" ? tasks : kind === "actions" ? actions : []) } as never, "ana", now);
  assert.deepEqual(s.esperan.map((x) => x.que), ["Correo a Sol", "Buscar locales"]); assert.equal(s.esperan[1]!.pregunta, "¿En qué ciudad?");
  assert.deepEqual(s.hechos.map((x) => `${x.que}: ${x.estado}`), ["Informe de Sol: hecho", "Copia: falló", "Correo antiguo: caducó sin respuesta"]);
  const versiones = pintaFichas({ directas: [], relacionadas: [], modulos: [], dia: { avisos: [], cambios: [], ...s } });
  assert.match(versiones[0]!, /esperan_a_la_persona[\s\S]*Correo a Sol[\s\S]*trabajos[\s\S]*Copia/); assert.match(versiones[2]!, /Correo a Sol/, "lo que espera va hasta en la versión breve");
});
