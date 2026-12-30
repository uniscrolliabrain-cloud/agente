// Prueba que en la sala del juego caben más de dos: todos se ven, la voz pasa al servidor y, si alguien se va, los demás siguen.
import assert from "node:assert/strict";
import test from "node:test";
import { GameRooms } from "../../server/src/game-room";
import { CoopRoom, type PeerState } from "../src/workspaces/world-studio-v1/live/coop";

test("tres en la sala: se ven todos y al irse uno los otros dos siguen", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "Date"], now: 1_000_000 });
  const rooms = new GameRooms(), g = globalThis as any, antes = { window: g.window, fetch: g.fetch, localStorage: g.localStorage };
  g.window = globalThis;
  g.localStorage = { getItem: () => JSON.stringify({ token: "prueba", mode: "live", tenantId: "prueba" }), setItem() {}, removeItem() {} };
  g.fetch = async (url: string, init?: RequestInit) => {
    const u = new URL(String(url), "http://x.test"), sala = u.pathname.split("/")[4]!;
    if (u.pathname.endsWith("/voz")) return new Response(null, { status: 503 });
    if (init?.method === "POST") { const b = JSON.parse(String(init.body)); return Response.json({ n: rooms.post(sala, b.de, b.tipo, b.datos) }); }
    return Response.json(rooms.since(sala, u.searchParams.get("de")!, Number(u.searchParams.get("desde"))));
  };
  t.after(() => { Object.assign(g, antes); });
  const entra = () => { const ve = new Set<string>(), dicho: string[] = []; const sala = new CoopRoom({ onPeer: (id, s) => { if (s) ve.add(id); else ve.delete(id); }, onIa() {}, onStatus: (x) => dicho.push(x) }); return { sala, ve, dicho }; };
  const gente = [entra(), entra(), entra()], [a, b, c] = gente as [typeof gente[0], typeof gente[0], typeof gente[0]];
  const pasa = async (veces: number, quienes = gente) => { for (let i = 0; i < veces; i++) { for (const q of quienes) q.sala.state({ x: i } as PeerState); t.mock.timers.tick(420); for (let k = 0; k < 20; k++) await new Promise((r) => setImmediate(r)); } };
  await a.sala.join("FAMILIA"); await b.sala.join("FAMILIA"); await pasa(6, [a, b]);
  assert.deepEqual([a.sala.others, b.sala.others], [1, 1]);
  await c.sala.join("FAMILIA"); await pasa(6);
  for (const q of gente) { assert.equal(q.sala.others, 2); assert.equal(q.ve.size, 2); assert.equal(q.sala.peer, null, "en grupo no hay llamada directa"); assert.ok(q.dicho.includes("Conectados: os oís los 3.")); }
  c.sala.leave(); assert.equal(c.ve.size, 0); await pasa(20, [a, b]);
  assert.deepEqual([...a.ve], [b.sala.me]); assert.deepEqual([...b.ve], [a.sala.me]);
  const [llama, otro] = a.sala.me < b.sala.me ? [a, b] : [b, a]; assert.equal(llama.sala.peer, otro.sala.me, "al quedar dos se vuelve a la llamada directa");
  a.sala.leave(); b.sala.leave();
});
