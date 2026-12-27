// DESPERTADOR_V1 - el reloj despierta una sola vez, el tope apaga y nadie trabaja sin alarma.
import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import { Observable } from "rxjs";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { Despertador, DESPERTAR_KIND, despiertoAhora, toca, vistos, type Alarma, type Despertar, type DespertadorPuertos } from "../apps/server/src/despertador.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { testConfig } from "./helpers/config.ts";

const item = (p: Partial<Alarma> = {}): Alarma => ({ id: "t1", person: "marcos", title: "Escribe tu cuaderno", date: "2026-12-27", time: "12:50", minutes: 15, category: "", priority: "media", repeat: "no", done: [], despierta: true, zona: "Atlantic/Canary", updatedAt: "2026-12-27T01:00:00Z", ...p });
const at = (t: string) => Date.parse(t);

test("suena a la hora del reloj de quien la puso, y solo si tiene alarma", () => {
  assert.equal(toca(item(), at("2026-12-27T12:49:59Z")), null); assert.equal(toca(item(), at("2026-12-27T12:50:00Z")), "2026-12-27");
  assert.equal(toca(item({ zona: "Europe/Madrid" }), at("2026-12-27T11:50:00Z")), "2026-12-27", "en Madrid es una hora antes"); assert.equal(toca(item(), at("2026-12-27T13:50:00Z")), null, "una hora tarde ya no");
  assert.equal(toca(item({ despierta: false }), at("2026-12-27T12:50:00Z")), null); assert.equal(toca(item({ person: "yo" }), at("2026-12-27T12:50:00Z")), null); assert.equal(toca(item({ done: ["2026-12-27"] }), at("2026-12-27T12:50:00Z")), null);
  assert.equal(toca(item({ updatedAt: "2026-12-27T13:00:00Z" }), at("2026-12-27T13:01:00Z")), null, "una hora que ya había pasado al ponerla no suena");
  assert.equal(toca(item({ repeat: "laborables" }), at("2026-12-28T12:55:00Z")), "2026-12-28"); assert.equal(toca(item({ repeat: "laborables", date: "2026-12-25" }), at("2026-12-27T12:55:00Z")), null, "domingo");
  assert.equal(toca(item({ time: "23:50" }), at("2026-12-28T00:10:00Z")), "2026-12-27", "la de anoche, si hubo cola"); assert.equal(toca(item({ zona: "Atlantic/Canary", date: "2026-07-01", updatedAt: "2026-06-30T00:00:00Z" }), at("2026-07-01T11:50:00Z")), "2026-07-01", "horario de verano");
});

type Turno = { dice?: string; usa?: number; error?: string; nunca?: boolean };
async function monta(t: TestContext, turnos: Turno[], extra: Partial<DespertadorPuertos> = {}) {
  const raw = await createStore(), db = new TenantScopedStore(raw, new TenantService(raw, testConfig())), pedidos: RunAgentInput[] = [], avisos: string[] = []; let cortado = 0; const reloj = { now: at("2026-12-27T12:50:05Z") };
  t.after(() => raw.close());
  const d = new Despertador(db, { chat: () => ({ run: (input) => new Observable<BaseEvent>((s) => { pedidos.push(structuredClone(input)); const q = turnos[Math.min(pedidos.length, turnos.length) - 1]!; if (q.nunca) return () => { cortado++; };
    for (let i = 0; i < (q.usa ?? 0); i++) s.next({ type: EventType.TOOL_CALL_START, toolCallId: `c${i}`, toolCallName: "github_write_file" } as BaseEvent);
    if (q.usa) despiertoAhora()!.apunta({ repo: "o/r", rama: "cuaderno/marcos", archivo: "README.md", commit: "abc123" }); if (q.dice) s.next({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: q.dice } as BaseEvent); if (q.error) s.next({ type: EventType.RUN_ERROR, message: q.error } as BaseEvent); s.complete(); return undefined; }) }),
    identidad: () => "agntia-marcos", impide: async () => null, avisa: async (_o, titulo, texto) => { avisos.push(`${titulo} | ${texto}`); }, ahora: () => reloj.now, vigila: 20, ...extra });
  const en = <T,>(f: () => Promise<T>) => runInTenantScope({ tenantId: "agntia", actorId: "ana" }, f);
  const pon = (i: Alarma) => en(() => db.put("ana", "agenda-items", { ...i, status: i.despierta ? "alarma" : "agenda" }));
  const visto = async () => (await en(() => db.list<Despertar>("ana", DESPERTAR_KIND)));
  return { d, db, en, pon, visto, pedidos, avisos, reloj, cortado: () => cortado };
}

test("se despierta, trabaja varios turnos, termina, avisa y no vuelve a sonar", async (t) => {
  const m = await monta(t, [{ dice: "Voy por la mitad", usa: 1 }, { dice: "Cuaderno escrito. TERMINADO", usa: 1 }]); await m.pon(item({ notes: "En la rama cuaderno/marcos" }));
  await Promise.all([m.d.tick(), m.d.tick()]); await m.d.quietos(); await m.d.tick(); await m.d.quietos();
  const [v, ...mas] = await m.visto(); assert.equal(mas.length, 0); assert.equal(v!.estado, "terminado"); assert.equal(v!.turnos, 2); assert.equal(v!.guardado.length, 2); assert.equal(m.pedidos.length, 2);
  assert.match(String(m.pedidos[0]!.messages[0]!.content), /En la rama cuaderno\/marcos[\s\S]*15 minutos, hasta las 13:05/); assert.deepEqual(m.pedidos[0]!.state, { personaId: "agntia-marcos" }); assert.equal(m.pedidos[1]!.messages.length, 3);
  assert.equal(m.avisos.length, 1); assert.match(m.avisos[0]!, /Marcos dice que ha terminado.*2 archivos en GitHub/); assert.equal((await m.en(() => m.db.get<{ messages: unknown[] }>("ana", "conversations", v!.threadId)))!.messages.length, 4);
});
test("al llegar a su tope se apaga aunque siga trabajando", async (t) => {
  const m = await monta(t, [{ nunca: true }]); await m.pon(item({ minutes: 0.002 })); await m.d.tick(); await m.d.quietos();
  const [v] = await m.visto(); assert.equal(v!.estado, "tiempo"); assert.equal(m.cortado(), 1, "el turno se corta de verdad"); assert.match(m.avisos[0]!, /no ha terminado.*No ha guardado nada/);
});
test("quitar la alarma lo apaga en el momento", async (t) => {
  const m = await monta(t, [{ nunca: true }]); await m.pon(item()); await m.d.tick(); await m.pon(item({ despierta: false })); await m.d.quietos(); assert.equal((await m.visto())[0]!.estado, "parado"); assert.equal(m.cortado(), 1);
});
test("un fallo no se repite, y quien solo habla se vuelve a dormir", async (t) => {
  const a = await monta(t, [{ error: "Se cayó" }]); await a.pon(item()); await a.d.tick(); await a.d.quietos(); await a.d.tick(); await a.d.quietos(); assert.equal(a.pedidos.length, 1); assert.equal((await a.visto())[0]!.motivo, "Se cayó");
  const b = await monta(t, [{ dice: "Lo haré luego" }]); await b.pon(item()); await b.d.tick(); await b.d.quietos(); assert.equal(b.pedidos.length, 2); assert.equal((await b.visto())[0]!.estado, "fallo");
});
test("sin alarma o con algo que lo impida no se gasta nada", async (t) => {
  const a = await monta(t, [{ dice: "TERMINADO" }]); await a.pon(item({ despierta: false })); await a.d.tick(); await a.d.quietos(); assert.equal(a.pedidos.length, 0); assert.equal((await a.visto()).length, 0);
  const b = await monta(t, [{ dice: "TERMINADO" }], { impide: async () => "Marcos está en pausa." }); await b.pon(item()); await b.d.tick(); await b.d.quietos(); assert.equal(b.pedidos.length, 0); assert.match(b.avisos[0]!, /en pausa/);
});
test("como mucho tres a la vez; los demás esperan su turno", async (t) => {
  const m = await monta(t, [{ nunca: true }]); for (const n of [1, 2, 3, 4]) await m.pon(item({ id: `t${n}`, minutes: 0.005 })); await m.d.tick(); assert.equal((await m.visto()).length, 3); await m.d.quietos(); await m.d.tick(); await m.d.quietos(); assert.equal((await m.visto()).length, 4);
});
test("si el servidor se reinició a medias, se dice", () => {
  const d: Despertar = { id: "x", tarea: "t", dia: "2026-12-27", person: "marcos", estado: "despierto", desde: "2026-12-27T12:50:00Z", hasta: "2026-12-27T13:05:00Z", turnos: 1, guardado: [], threadId: "h" };
  assert.equal(vistos([d], at("2026-12-27T13:00:00Z"))[0]!.estado, "despierto"); assert.equal(vistos([d], at("2026-12-27T13:10:00Z"))[0]!.motivo, "Se cortó a medias."); assert.equal(despiertoAhora(), null);
});
