// AJEDREZ_V1 - las reglas cuadran con las cuentas conocidas, el tutor no sopla la jugada y lo dicho sale de la partida.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { ajedrezRoutes } from "../apps/server/src/juego-ajedrez.ts";
import { cuida } from "../apps/server/src/juego-cuidado.ts";
import { DE_SERIE, promptDe } from "../apps/server/src/juego-gonzo.ts";
import { lee } from "../packages/domain/src/ajedrez/lee.ts";
import { analiza, enCuantas, responde } from "../packages/domain/src/ajedrez/motor.ts";
import { clave, desdeFen, deshace, escrita, huella, INICIO, inicio, legales, mueve, rehace, tras, type Posicion } from "../packages/domain/src/ajedrez/reglas.ts";
import { apertura, escritas, motivos, neto } from "../packages/domain/src/ajedrez/temas.ts";
import { avisa, aviso, chiva, comenta, cuentaRival, explicaFallo, pista, pistaDe, valora } from "../packages/domain/src/ajedrez/tutor.ts";

const KIWI = "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", hondo = (n: number) => ({ hondo: n, ms: 60_000 });
const cuenta = (p: Posicion, n: number): number => n ? legales(p).reduce((s, m) => { const v = mueve(p, m), x = cuenta(p, n - 1); deshace(p, v); return s + x; }, 0) : 1;
const jugada = (p: Posicion, s: string) => { const m = legales(p).find((x) => clave(x) === s || escrita(p, x) === s); assert.ok(m !== undefined, s); return m; };

test("las jugadas que valen son exactamente las que tienen que ser", () => {
  for (const [fen, n, son] of [[INICIO, 3, 8902], [KIWI, 3, 97862], ["8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", 4, 43238], ["r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", 3, 9467], ["rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", 3, 62379]] as const) { const p = desdeFen(fen), h = huella(p); assert.equal(cuenta(p, n), son, fen); assert.equal(huella(p), h); }
});
test("mate, ahogado, repetición, material y partida guardada con trampas", () => {
  const loco = rehace(["f2f3", "e7e5", "g2g4", "d8h4"])!; assert.equal(loco.fin, "mate"); assert.deepEqual(escritas(loco.antes, loco.jugadas), ["f3", "e5", "g4", "Dh4#"]);
  const vueltas = ["g1f3", "g8f6", "f3g1", "f6g8"]; assert.equal(rehace(vueltas)!.fin, null); assert.equal(rehace([...vueltas, ...vueltas])!.fin, "repetida"); assert.equal(rehace(["e2e5"]), null);
  assert.equal(legales(desdeFen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1")).length, 0);
});
test("se entiende la jugada como se habla, y si no se puede se dice por qué", () => {
  const p = inicio(), da = (t: string, q = p) => { const x = lee(t, q); return x.que === "jugada" ? clave(x.m) + (x.duda ? "?" : "") : x.que === "imposible" ? x.por : x.que; };
  for (const [t, k] of [["voy a mover la E2 al E4", "e2e4"], ["e4", "e2e4"], ["caballo a f3", "g1f3"], ["Cf3", "g1f3"], ["Nf3", "g1f3"], ["muevo el caballo de b1 a c3", "b1c3"], ["peón e cuatro", "e2e4"], ["¿y si saco el caballo a f3?", "g1f3?"], ["¿qué tal si juego d4?", "d2d4?"], ["hola Maya", "charla"], ["¿cómo se mueve el caballo?", "charla"], ["¿qué es el enroque?", "charla"], ["no quiero mover el peón a e4", "charla"], ["¿por qué has dicho lo de f7?", "charla"]] as const) assert.equal(da(t), k, t);
  assert.match(da("voy a mover la C4 al F5"), /En c4 no hay ninguna pieza/); assert.match(da("torre a a5"), /pieza en medio|línea recta/); assert.match(da("a1 a a5"), /en medio/); assert.match(da("caballo a e5"), /en forma de L/); assert.match(da("me enroco"), /nada entre el rey y la torre/); assert.match(da("e7 e5"), /no es tuyo/);
  const k = desdeFen(KIWI); assert.equal(da("enroque largo", k), "e1c1"); assert.equal(da("me enroco", k), "varias"); assert.equal(da("la reina come en f6", k), "f3f6"); assert.equal(da("me como el alfil", k), "e2a6"); assert.equal(da("dxe6", k), "d5e6");
  const c = desdeFen("8/P6k/8/8/8/8/8/K7 w - - 0 1"); assert.equal(da("a8", c), "a7a8d"); assert.equal(da("a8 y corona caballo", c), "a7a8c"); assert.equal(da("a8=T", c), "a7a8t");
  assert.match(da("e2 a d3", desdeFen("4r2k/8/8/8/8/8/4B3/4K3 w - - 0 1")), /clavado/);
});
test("cada movimiento se llama como es", () => {
  const de = (fen: string, k: string) => { const p = desdeFen(fen); return motivos(p, jugada(p, k)).map((x) => x.tema); };
  assert.equal(de("r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1", "Cc7+")[0], "horquilla"); assert.equal(de("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", "Td8#")[0], "mate"); assert.equal(motivos(desdeFen("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"), jugada(desdeFen("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"), "Td8#"))[0]!.nombre, "mate del pasillo");
  assert.ok(de("4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1", "Ab5").includes("clavada")); assert.ok(de("4k3/8/8/8/4N3/8/8/K3R3 w - - 0 1", "Cg5+").includes("descubierta")); assert.ok(de("4k3/8/8/8/4N3/8/8/K3R3 w - - 0 1", "Cf6+").includes("doble")); assert.ok(de("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", "exd6").includes("paso")); assert.ok(de("q7/8/2k5/8/8/8/8/2K2B2 w - - 0 1", "Ag2+").includes("enfilada")); assert.ok(de(KIWI, "0-0").includes("enroque"));
  assert.equal(apertura(["e4", "e5", "Cf3", "Cc6", "Ab5"]), "apertura española, o Ruy López"); const p = desdeFen("4k3/8/3p4/4p3/8/5N2/8/4K3 w - - 0 1"); assert.equal(neto(p, jugada(p, "Cxe5")), -220);
});
test("el cálculo ve los mates y las piezas regaladas, y el rival siempre juega algo legal", () => {
  const p = desdeFen("r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1"), x = analiza(p, hondo(3)); assert.equal(escrita(p, x.opciones[0]!.m), "Dxf7#"); assert.equal(enCuantas(x.opciones[0]!.puntos), 1); assert.equal(x.opciones.length, legales(p).length);
  const dos = desdeFen("2rr3k/pp3pp1/1nnqbN1p/3pN3/2pP4/2P3Q1/PPB4P/R4RK1 w - - 0 1"); assert.equal(escrita(dos, analiza(dos, hondo(3)).opciones[0]!.m), "Dg6");
  for (const n of ["facil", "normal"] as const) for (const azar of [0, 0.99]) assert.ok(legales(p).includes(responde(p, n, () => azar, 60_000)));
  assert.equal(escrita(p, responde(p, "facil", () => 0.99)), "Dxf7#");
});
test("regalar la reina se avisa siempre; un fallo menor, uno sí y otro no; una buena, nunca", () => {
  const p = rehace(["e2e4", "e7e5"])!.p, { opciones } = analiza(p, hondo(3)), v = valora(opciones, jugada(p, "Dg4")), mala = valora(opciones, jugada(p, "Dh5")), regalo = tras(p, jugada(p, "Dg4"));
  assert.ok(["gordo", "fallo", "floja"].includes(v.grado)); assert.ok(legales(regalo).length); assert.notEqual(mala.grado, "gordo"); assert.ok(["mejor", "bien"].includes(valora(opciones, jugada(p, "Cf3")).grado));
  const q = rehace(["e2e4", "e7e5", "d1h5", "b8c6"])!.p, w = valora(analiza(q, hondo(3)).opciones, jugada(q, "Dxh7")); assert.equal(w.grado, "gordo"); assert.ok(avisa(w, false)); assert.match(aviso(q, jugada(q, "Dxh7"), w, jugada(tras(q, jugada(q, "Dxh7")), "Txh7"), "Gonzo", 0), /¿Seguro\?.*¿qué se puede comer Gonzo\?/);
  assert.equal(avisa({ grado: "fallo", mejor: 0, mate: false }, false), false); assert.equal(avisa({ grado: "fallo", mejor: 0, mate: false }, true), true); assert.equal(avisa({ grado: "bien", mejor: 0, mate: false }, true), false);
});
test("ni los avisos ni las pistas dicen la jugada, en partidas enteras, y nada de lo dicho salta el cuidado", () => {
  let n = 7; const azar = () => (n = (n * 16807) % 2147483647) / 2147483647; let vistas = 0;
  for (let partida = 0; partida < 6; partida++) { let p = inicio(); for (let i = 0; i < 40; i++) {
    const ms = legales(p); if (!ms.length) break; const { opciones } = analiza(p, { hondo: 1, ms: 60_000 }), m = ms[Math.floor(azar() * ms.length)]!, v = valora(opciones, m), q = tras(p, m), r = legales(q)[0] ?? null, x = pistaDe(p, v.mejor);
    for (const t of [aviso(p, m, v, r, "Gonzo", i), pista(x, 0), pista(x, 1), pista(x, 2)]) { vistas++; assert.doesNotMatch(t, /\b[a-h][1-8]\b/, t); assert.equal(cuida(t), null, t); }
    for (const t of [comenta(p, m, v.grado), cuentaRival(p, m, "Maya"), r === null ? null : explicaFallo(p, m, v.mejor, r, r, "Gonzo")]) if (t) { assert.equal(cuida(t), null, t); assert.doesNotMatch(t, /undefined|\bde el\b|\ba el\b/, t); }
    p = q;
  } } assert.ok(vistas > 400);
});
test("si a la IA se le escapa la jugada buena, se nota", () => {
  const p = inicio(), m = jugada(p, "Cf3"); for (const t of ["Juega Cf3.", "¿Y el caballo a f3?", "Prueba g1 a f3"]) assert.ok(chiva(t, p, m), t); for (const t of ["Mira el caballo.", "El centro es e4 y d4."]) assert.ok(!chiva(t, p, m), t);
});

function casa(contesta = "Mira tu caballo.") {
  const datos = new Map<string, any>(), pedido: { system: string; user: string }[] = [], avisos: string[] = [], app = new Hono<any>(); app.onError((e, c) => c.json({ error: e.message }, (e as any).statusCode ?? (e as any).status ?? 500));
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-yo")); c.set("ctx", { tenantId: "juego", actor: { kind: "human" } }); await next(); });
  app.route("/", ajedrezRoutes({ db: { get: async (o: string, k: string, id: string) => structuredClone(datos.get(`${o}/${k}/${id}`) ?? null), put: async (o: string, k: string, v: any) => { datos.set(`${o}/${k}/${v.id}`, structuredClone(v)); return v; } } as never, agente: async (q) => DE_SERIE[q], completa: async (x) => { pedido.push(x); return contesta; }, avisa: async (yo) => { avisos.push(yo); } }) as never);
  const pide = async (yo: string, metodo: string, ruta: string, body?: unknown) => { const r = await app.request(ruta, { method: metodo, headers: { "x-yo": yo, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  return { pide, pedido, avisos };
}
test("cada persona guarda su partida, y una partida imposible no entra", async () => {
  const { pide } = casa(), v = { jugadas: ["e2e4", "e7e5"], blancas: true, nivel: "facil", tutor: "maya" }; assert.equal((await pide("hijo", "GET", "/ajedrez")).json.partida, null); assert.equal((await pide("hijo", "PUT", "/ajedrez", v)).status, 200);
  assert.deepEqual((await pide("hijo", "GET", "/ajedrez")).json.partida, v); assert.equal((await pide("padre", "GET", "/ajedrez")).json.partida, null); assert.equal((await pide("hijo", "PUT", "/ajedrez", { ...v, jugadas: ["e2e5"] })).status, 422); assert.equal((await pide("hijo", "PUT", "/ajedrez", { ...v, nivel: "dios" })).status, 422);
});
test("el tutor contesta con la partida comprobada delante, y ante algo delicado no se llama al modelo", async () => {
  const { pide, pedido, avisos } = casa(), v = { quien: "maya", antes: [], jugadas: ["e2e4", "d7d5"], blancas: true }; assert.equal((await pide("hijo", "POST", "/ajedrez/habla", { ...v, dicho: "¿qué hago?" })).json.decir, "Mira tu caballo.");
  assert.match(pedido[0]!.user, /1\. e4 d5/); assert.match(pedido[0]!.user, /En peligro, de quien aprende: el peón de e4/); assert.match(pedido[0]!.system, /Nunca digas qué jugada hacer/); assert.match(pedido[0]!.system, /LÍMITES/); assert.doesNotMatch(pedido[0]!.system, /Aquí no lo ves/);
  const mal = await pide("hijo", "POST", "/ajedrez/habla", { ...v, dicho: "me quiero morir" }); assert.equal(pedido.length, 1); assert.deepEqual(avisos, ["hijo"]); assert.match(mal.json.decir, /112|adulto|padres/); assert.equal((await pide("hijo", "POST", "/ajedrez/habla", { ...v, jugadas: ["a1a8"], dicho: "hola" })).status, 422);
  assert.match(promptDe(DE_SERIE.maya, "maya", false, undefined, false, true), /«Ajedrez», en el menú[\s\S]*LÍMITES/);
});
