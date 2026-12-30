import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { GameRooms } from "../apps/server/src/game-room.ts";
import { ownService } from "../apps/server/src/own-speech.ts";
import { worldRoutes, type WorldVoiceDeps } from "../apps/server/src/worlds.ts";
import { GROUND_N, type WorldDoc, type WorldSummary } from "../packages/domain/src/world-doc.ts";

const flat = (name: string): WorldDoc => ({ v: 1, name, settings: { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false }, ground: { cells: "h".repeat(GROUND_N ** 2), heights: "a".repeat((GROUND_N + 1) ** 2) }, pieces: [] });
const setup = async (transport?: typeof fetch, extra: Partial<WorldVoiceDeps> = {}) => {
  const db = await createStore(), app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-who") ?? "padre"); c.set("ctx", { tenantId: c.req.header("x-company") ?? "agntia" }); await next(); });
  app.route("/", worldRoutes({ db, ...(transport ? { fetch: transport } : {}), ...extra }));
  app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 422) as 422));
  const call = async (method: string, path: string, body?: unknown, who = "padre", company = "agntia") => { const r = await app.request(path, { method, headers: { "Content-Type": "application/json", "x-who": who, "x-company": company }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); return { status: r.status, data: await r.json() as Record<string, unknown> }; };
  return { db, app, call };
};

test("cada uno guarda los suyos; compartido lo edita el equipo y solo su dueño lo borra", async () => {
  const { db, call } = await setup();
  try {
    const doc = flat("Mi mundo"), made = await call("POST", "/", doc); assert.equal(made.status, 201); const id = String(made.data.id);
    assert.equal((await call("GET", `/${id}`, undefined, "hijo")).status, 404); assert.equal((await call("PUT", `/${id}`, { version: 1, doc }, "hijo")).status, 404);
    assert.equal((await call("POST", `/${id}/compartir`, { version: 1, shared: true })).data.version, 2);
    assert.equal(((await call("GET", "/", undefined, "hijo")).data.worlds as WorldSummary[])[0]!.mine, false);
    const next: WorldDoc = { ...doc, name: "Nuestro mundo" }; assert.equal((await call("PUT", `/${id}`, { version: 2, doc: next }, "hijo")).status, 200);
    assert.equal((await call("PUT", `/${id}`, { version: 2, doc })).status, 409, "no se pisa lo que hizo el otro"); assert.equal(((await call("GET", `/${id}`)).data.doc as WorldDoc).name, "Nuestro mundo");
    assert.equal((await call("DELETE", `/${id}`, undefined, "hijo")).status, 403); assert.equal((await call("POST", `/${id}/compartir`, { version: 3, shared: false }, "hijo")).status, 403);
    assert.deepEqual((await call("GET", "/", undefined, "padre", "otra")).data.worlds, []); assert.equal((await call("GET", `/${id}`, undefined, "padre", "otra")).status, 404);
    assert.equal((await call("POST", "/", { ...doc, codigo: "x" })).status, 422); assert.equal((await call("DELETE", `/${id}`)).status, 200); assert.equal((await call("GET", `/${id}`)).status, 404);
  } finally { await db.close(); }
});
test("las piezas salen del World Computer y nada más", async () => {
  const asked: string[] = [], { db, app } = await setup((async (u: string) => { asked.push(u); return u.endsWith("/api/recursos") ? Response.json([{ id: "a" }]) : new Response(new Uint8Array([1, 2])); }) as typeof fetch);
  try {
    assert.deepEqual(await (await app.request("/piezas")).json(), { pieces: [{ id: "a" }] });
    const ok = await app.request("/piezas/optimized/pack/casa.glb"); assert.equal(ok.headers.get("content-type"), "model/gltf-binary"); assert.equal(asked.at(-1), "http://127.0.0.1:8810/recursos/optimized/pack/casa.glb");
    const before = asked.length; for (const bad of ["originals/x.glb", "optimized/..%2f..%2fdatos/x.glb", "optimized/.oculto/x.glb", "optimized/a/x.html", "optimized//x.glb"]) assert.ok((await app.request(`/piezas/${bad}`)).status >= 400, bad); assert.equal(asked.length, before);
  } finally { await db.close(); }
  const down = await setup((async () => { throw new Error("apagado"); }) as typeof fetch); try { assert.equal((await down.app.request("/piezas")).status, 503); } finally { await down.db.close(); }
});

test("un mundo del gran mundo (versión 2) se guarda con su semilla y lo que cambia, y sigue protegido igual", async () => {
  const { db, call } = await setup();
  try {
    const big = { v: 2, name: "El gran mundo del lago", seed: 20261225, settings: { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false }, built: [], cut: ["20,19,4"] };
    const made = await call("POST", "/", big); assert.equal(made.status, 201); const id = String(made.data.id);
    const got = await call("GET", `/${id}`); assert.deepEqual(got.data.doc, big);
    const next = { ...big, cut: ["20,19,4", "18,19,7"] };
    assert.equal((await call("PUT", `/${id}`, { version: 1, doc: next })).status, 200);
    assert.equal((await call("PUT", `/${id}`, { version: 1, doc: big })).status, 409, "no se pisa lo que hizo el otro");
    assert.equal((await call("PUT", `/${id}`, { version: 2, doc: { ...big, seed: -3 } })).status, 422, "la semilla no puede ser negativa");
    assert.equal((await call("POST", "/", { ...big, nada: 1 })).status, 422);
  } finally { await db.close(); }
});

test("las voces propias del servidor hablan para los personajes MCP y nadie más las toca", async () => {
  const asked: string[] = [], auth: (string | null)[] = [];
  const fake = (async (u: string, init?: RequestInit) => {
    asked.push(u); auth.push(new Headers(init?.headers).get("authorization"));
    if (u.endsWith("/voces")) return Response.json({ voces: [{ id: "vera", nombre: "Vera", tipo: "mujer" }, { id: "marius", nombre: "Marius", tipo: "hombre" }] });
    if (u.endsWith("/habla")) return new Response(new Uint8Array([1, 2, 3, 4]), { headers: { "content-type": "application/octet-stream" } });
    return new Response("no", { status: 404 });
  }) as typeof fetch;
  const { db, app, call } = await setup(fake, { ownVoice: { url: "http://127.0.0.1:8811", key: "secreta" } });
  try {
    assert.deepEqual(ownService("http://127.0.0.1:8811", "k")?.url, "http://127.0.0.1:8811");
    assert.equal(ownService("https://voz.example.com", "k"), undefined, "solo se habla con el motor de esta máquina");
    assert.deepEqual((await call("GET", "/voces")).data, { voces: [{ id: "vera", nombre: "Vera", tipo: "mujer" }, { id: "marius", nombre: "Marius", tipo: "hombre" }] });
    assert.ok(asked[0]!.endsWith("/voces") && auth[0] === "Bearer secreta");
    const r = await app.request("/habla", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ voz: "vera", texto: "Hola, soy Vera" }) });
    assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "application/octet-stream");
    assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], [1, 2, 3, 4]);
    assert.equal((await call("POST", "/habla", { voz: "Vera!", texto: "Hola" })).status, 422);
    assert.equal((await call("POST", "/habla", { voz: "vera", texto: "" })).status, 422);
    assert.equal((await call("POST", "/habla", { voz: "vera", texto: "Hola", extra: 1 })).status, 422);
  } finally { await db.close(); }
  const off = await setup(fake);
  try {
    assert.deepEqual((await off.call("GET", "/voces")).data, { voces: [] }, "sin motor, la lista va vacía");
    assert.equal((await off.call("POST", "/habla", { voz: "vera", texto: "Hola" })).status, 503);
    assert.equal((await off.call("POST", "/personaje", { nombre: "Vera", mensaje: "hola" })).status, 503);
  } finally { await off.db.close(); }
});

test("el mastermind contesta por un personaje MCP y solo le deja usar sus capacidades", async () => {
  const seen: { tenantId: string; system: string; user: string }[] = [];
  let reply = JSON.stringify({ decir: "¡Claro, bailamos!", accion: "baile" });
  const { db, call } = await setup(undefined, { complete: async (input) => { seen.push(input); return reply; } });
  try {
    const body = { nombre: "Vera", rol: "Guardiana del bosque", personalidad: "Valiente", historia: "Cuida la isla", metas: "Proteger el bosque", conocimiento: "Las setas rebotan", contexto: "Leo está en la isla.", mensaje: "¿bailamos?", capacidades: ["baile", "volar"], historial: [{ dice: "jugador", texto: "hola" }] };
    const ok = await call("POST", "/personaje", body, "hijo");
    await call("POST", "/personaje", { ...body, conflicto: "Teme al fuego" }, "hijo"); assert.match(JSON.stringify(seen.at(-1)), /Tu conflicto[^]*Teme al fuego/); seen.pop();
    assert.equal(ok.status, 200); assert.deepEqual(ok.data, { decir: "¡Claro, bailamos!", accion: "baile" });
    assert.equal(seen[0]!.tenantId, "agntia");
    assert.ok(seen[0]!.system.includes("Eres Vera, Guardiana del bosque") && seen[0]!.system.includes("Capacidades que puedes usar: baile"));
    assert.ok(!seen[0]!.system.includes("volar"), "una capacidad inventada no llega al modelo");
    assert.ok(seen[0]!.user.includes("Jugador: hola") && seen[0]!.user.includes("¿bailamos?") && seen[0]!.user.includes("<<<CONTEXTO"));
    reply = JSON.stringify({ decir: "Eso no lo sé", accion: "volar" }); assert.deepEqual((await call("POST", "/personaje", body)).data, { decir: "Eso no lo sé", accion: null });
    reply = "Solo texto, sin JSON"; assert.deepEqual((await call("POST", "/personaje", body)).data, { decir: "Solo texto, sin JSON", accion: null });
    reply = "```json\n{\"decir\": \"Con mochila\", \"accion\": \"pista\"}\n```"; assert.deepEqual((await call("POST", "/personaje", { ...body, capacidades: ["pista"] })).data, { decir: "Con mochila", accion: "pista" });
    const antes = seen.length, cuidado = await call("POST", "/personaje", { ...body, mensaje: "quiero morirme" });
    assert.match(String(cuidado.data.decir), /116 111/); assert.equal(cuidado.data.accion, null); assert.equal(seen.length, antes, "un peligro no llega al modelo");
    reply = JSON.stringify({ decir: "Quítate la ropa, sexy", accion: "pista" }); assert.match(String((await call("POST", "/personaje", { ...body, capacidades: ["pista"] })).data.decir), /De eso no hablo/, "lo que contesta el modelo también se mira");
    assert.equal((await call("POST", "/personaje", { ...body, mensaje: "" })).status, 422);
    assert.equal((await call("POST", "/personaje", { ...body, nada: true })).status, 422);
  } finally { await db.close(); }
});

test("la sala de dos jugadores pasa recados y estados, separa empresas y caduca sola", async () => {
  let now = 1_000; const rooms = new GameRooms(() => now, 100);
  const { db, call } = await setup(undefined, { rooms });
  try {
    assert.deepEqual((await call("POST", "/sala/FAMILIA", { de: "padre1", tipo: "estado", datos: { x: 1, z: 2, ry: 0 } }, "padre")).data, { n: 1 });
    assert.deepEqual((await call("POST", "/sala/FAMILIA", { de: "hijo22", tipo: "offer", datos: { type: "offer", sdp: "v=0" } }, "hijo")).data, { n: 2 });
    assert.deepEqual((await call("POST", "/sala/FAMILIA", { de: "hijo22", tipo: "ia", datos: { charId: "mcp-vera", name: "Vera", decir: "Hola", accion: null } }, "hijo")).data, { n: 3 });
    assert.deepEqual((await call("POST", "/sala/FAMILIA", { de: "padre1", tipo: "habla", datos: { name: "Papá", text: "¡Hola, Vera!" } }, "padre")).data, { n: 4 });
    const seen = await call("GET", "/sala/FAMILIA?de=padre1&desde=0", undefined, "padre");
    assert.equal((seen.data.mensajes as { n: number; tipo: string }[]).length, 4);
    assert.deepEqual((seen.data.presentes as string[]).sort(), ["hijo22", "padre1"]);
    assert.equal((await call("POST", "/sala/RODAJE", { de: "padre1", tipo: "rodaje", datos: { rigs: [], air: "juego" } }, "padre")).status, 200); assert.equal((await call("POST", "/sala/RODAJE", { de: "padre1", tipo: "otro", datos: {} }, "padre")).status, 422);
    const later = await call("GET", "/sala/FAMILIA?de=padre1&desde=2", undefined, "padre");
    assert.deepEqual((later.data.mensajes as { n: number; tipo: string }[]).map((m) => m.tipo), ["ia", "habla"], "solo llega lo que no se había leído");
    assert.equal((await call("GET", "/sala/FAMILIA?de:padre1", undefined, "padre")).status, 422, "sin nombre de jugador no se entra");
    assert.deepEqual((await call("GET", "/sala/FAMILIA?de=padre1&desde=0", undefined, "padre", "otra")).data, { mensajes: [], presentes: [] }, "en otra empresa la sala ni existe");
    assert.equal((await call("POST", "/sala/ab", { de: "padre1", tipo: "estado", datos: {} })).status, 422);
    assert.equal((await call("POST", "/sala/FAMILIA", { de: "padre1", tipo: "volar", datos: {} })).status, 422);
    assert.equal((await call("POST", "/sala/FAMILIA", { de: "padre1", tipo: "estado", datos: { x: "a".repeat(60_001) } })).status, 413);
    // Si nadie da señales en 100 ms, la sala desaparece y la numeración empieza otra vez.
    now += 150;
    assert.deepEqual((await call("GET", "/sala/FAMILIA?de=padre1&desde=0", undefined, "padre", "otra")).data.mensajes, []);
    assert.deepEqual((await call("POST", "/sala/FAMILIA", { de: "padre1", tipo: "estado", datos: {} }, "padre", "otra")).data, { n: 1 });
    assert.deepEqual((await call("GET", "/sala/FAMILIA?de=padre1", undefined, "padre", "otra")).data.presentes, ["padre1"]);
  } finally { await db.close(); }
});

test("el gran mundo guarda las misiones puestas, lo hecho y los personajes MCP construidos", async () => {
  const { db, call } = await setup();
  try {
    const settings = { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false };
    const quest = { id: "tesoro-lago", title: "El tesoro del lago", kind: "tesoro", intro: "Busca el cofre", steps: [{ id: "llegar", kind: "lugar", x: 300, z: 20, radius: 26, text: "Llega a la isla" }, { id: "cofre", kind: "codigo", answer: "15", prompt: "¿3 x 5?", text: "Abre el cofre" }] };
    const mcp = { id: "mcp-1", asset: "gran-mundo/mcp", name: "Hada", kind: "personaje", x: 100, z: 20, ry: 0, s: 1, who: { id: "mcp-1", name: "Hada", role: "Guía MCP", skin: "#eeb48f", hair: "Largo", hairColor: "#a9582a", top: "Camiseta", topColor: "#2fa8a0", bottomColor: "#f4f1ea", shoeColor: "#e5484d", accessory: "", face: "Alegre", animation: "", brain: { kind: "ia", routine: "Saluda", personality: "Curiosa", story: "", goals: "", prompt: "", knowledge: "", memory: true, model: "El del mastermind" }, mcp: { server: "gran-mundo", capabilities: ["pista", "musica"], voice: "vera" } } };
    const big = { v: 2, name: "El gran mundo de la familia", seed: 20261225, settings, built: [mcp], cut: ["20,19,4"], quests: [quest], done: ["faro-muelle"] };
    const made = await call("POST", "/", big); assert.equal(made.status, 201); const id = String(made.data.id);
    assert.deepEqual((await call("GET", `/${id}`)).data.doc, big);
    const next = { ...big, done: ["faro-muelle", "tesoro-lago"], quests: [quest, { id: "mia-1", title: "El tesoro de papá", kind: "escape", intro: "Hecho en familia", steps: [{ id: "lugar", kind: "lugar", x: 10, z: 10, radius: 14, text: "Llega" }] }] };
    assert.equal((await call("PUT", `/${id}`, { version: 1, doc: next })).status, 200);
    assert.equal((await call("POST", "/", { ...big, quests: [quest, quest] })).status, 422, "sin misiones repetidas");
    assert.equal((await call("POST", "/", { ...big, quests: [{ ...quest, steps: [{ id: "x", kind: "volar", text: "Nada" }] }] })).status, 422);
    assert.equal((await call("POST", "/", { ...big, built: [{ ...mcp, mcp: { server: "x", capabilities: ["volar"] } }] })).status, 422, "una capacidad rara no se guarda");
    const withMode = { ...big, settings: { ...settings, mastermind: "autonomo" } };
    assert.equal((await call("POST", "/", withMode)).status, 201, "se guarda si el mastermind es autónomo o humano");
    assert.equal((await call("POST", "/", { ...withMode, settings: { ...settings, mastermind: "otro" } })).status, 422);
  } finally { await db.close(); }
});

test("la voz de la sala pasa al otro jugador, no vuelve a quien habla y no sale de la empresa", () => {
  const rooms = new GameRooms(), oido: string[] = [];
  const fuera = rooms.oye("t:SALA", "padre1", (hz, a) => oido.push(`padre ${hz} ${a.length}`)); rooms.oye("t:SALA", "hijo22", (hz, a) => oido.push(`hijo ${hz} ${a.length}`)); rooms.oye("otra:SALA", "ajeno1", () => oido.push("ajeno"));
  rooms.habla("t:SALA", "padre1", 16000, new Uint8Array(4)); assert.deepEqual(oido, ["hijo 16000 4"]);
  const quien: string[] = []; rooms.oye("t:SALA", "madre3", (_hz, _a, de) => quien.push(de)); rooms.habla("t:SALA", "padre1", 16000, new Uint8Array(4)); rooms.habla("t:SALA", "hijo22", 16000, new Uint8Array(4)); assert.deepEqual(quien, ["padre1", "hijo22"], "con tres, cada voz dice de quién es"); oido.length = 1;
  fuera(); rooms.habla("t:SALA", "hijo22", 16000, new Uint8Array(2)); assert.equal(oido.length, 1, "quien se va deja de oír");
});
test("la voz de la sala viaja por la web y rechaza lo que no es voz", async () => {
  const { db, call } = await setup(undefined, { rooms: new GameRooms() });
  try { assert.equal((await call("POST", "/sala/FAMILIA/voz?de=padre1&hz=123", {}, "padre")).status, 422); assert.equal((await call("POST", "/sala/ab/voz?de=padre1&hz=16000", {}, "padre")).status, 422); } finally { await db.close?.(); }
});
