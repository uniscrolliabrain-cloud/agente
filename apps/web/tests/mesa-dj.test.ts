// MESA_DJ_V1 - la mesa sin navegador: que entienda las canciones, que el plato vaya clavado y que el Coach mida de verdad.
import assert from "node:assert/strict";
import { test } from "node:test";
import { analiza, desfase, golpeEn, iguala, ondas, pegan, segDe, siguiente } from "../../../packages/domain/src/dj/analiza";
import { MAQUETAS, maqueta, sabida } from "../../../packages/domain/src/dj/prueba";
import { Banda, cuantoPega, gustoDe, sugiere, type Momento } from "../src/dj/banda";
import { RETOS, type Vista } from "../src/dj/coach";
import { cruceDe, db, type EstadoMesa } from "../src/dj/motor";
import { entradaDe, Pinchadiscos, manos, relevo } from "../src/dj/pincha";

const HZ = 44100, corre = (x: Float32Array, s: number) => { const y = new Float32Array(x.length + Math.round(s * HZ)); y.set(x, Math.round(s * HZ)); return y; };
test("saca la velocidad exacta y dónde cae el golpe, también a contratiempo, lenta o rápida", () => {
  for (const bpm of [92, 122, 126.4, 174]) {
    const a = analiza(corre(maqueta({ ...MAQUETAS[0]!, bpm }, HZ, 6), 0.7), HZ), c = 240 / bpm, e = (((a.primero - 0.7) % c) + c) % c; assert.ok(Math.abs(a.bpm - bpm) <= 0.03, `${a.bpm} no es ${bpm}`); assert.ok(Math.min(e, c - e) < 0.012, `el uno se va ${e}`); assert.ok(a.fijo > 0.6);
  }
});
test("pone nombre a las partes y dibuja las ondas", () => {
  const x = maqueta(MAQUETAS[1]!, HZ), a = analiza(x, HZ), o = ondas(x, HZ); assert.deepEqual(a.partes.map((p) => p.que), ["entrada", "estribillo", "subida", "estribillo", "pausa", "final"]); assert.equal(o.graves.length, Math.ceil(a.segundos * o.porSegundo)); assert.ok(Math.max(...o.graves) > 150 && Math.max(...o.agudos) > 20); assert.ok(a.energia >= 1 && a.energia <= 10); assert.match(a.tono, /^\d+[AB]$/);
  const nada = analiza(new Float32Array(HZ), HZ); assert.equal(nada.bpm, 120); assert.equal(nada.fijo, 0);
});
test("sabe qué canciones pegan", () => {
  assert.equal(pegan("8A", "8A"), 1); assert.equal(pegan("8A", "9A"), 0.9); assert.equal(pegan("12B", "1B"), 0.9); assert.equal(pegan("8A", "8B"), 0.9); assert.ok(pegan("8A", "2A") < 0.3);
  const de = (bpm: number, tono: string, energia: number) => ({ segundos: 200, bpm, primero: 0, fijo: 1, tono, energia, partes: [] }); assert.ok(siguiente(de(124, "8A", 7), de(126, "9A", 7)) > siguiente(de(124, "8A", 7), de(98, "3B", 2)));
  assert.equal(iguala(170, 85), 1); assert.equal(desfase(4.1, 7.9).toFixed(2), "-0.20"); assert.equal(cruceDe(0, "a"), 1); assert.equal(cruceDe(-1, "b"), 0); assert.equal(db(-1), -60); assert.equal(db(0), 0);
});
type P = { oye(m: Record<string, unknown>): void; process(e: unknown, s: Float32Array[][]): boolean; pos: number; va: number; toca: boolean };
const nuevo = async (x: Float32Array): Promise<P> => { Object.assign(globalThis, { sampleRate: HZ, currentTime: 0 }); const { Plato } = await import("../src/dj/plato.js" as string) as { Plato: new () => P }, p = new Plato(), i = Int16Array.from(x, (v) => Math.max(-1, Math.min(1, v)) * 32767); p.oye({ que: "carga", l: i, r: i, pos: 0 }); return p; };
const rueda = (p: P, seg: number) => { const n = Math.floor(seg * HZ / 128), o = new Float32Array(n * 128); for (let k = 0; k < n; k++) { const L = new Float32Array(128); p.process([], [[L, new Float32Array(128)]]); o.set(L, k * 128); (globalThis as unknown as { currentTime: number }).currentTime += 128 / HZ; } return o; };
const seno = (f: number, s: number) => Float32Array.from({ length: HZ * s }, (_, i) => 0.5 * Math.sin(2 * Math.PI * f * i / HZ)), tono = (x: Float32Array) => { let c = 0; for (let i = 1; i < x.length; i++) if (x[i - 1]! < 0 && x[i]! >= 0) c++; return c * HZ / x.length; }, salto = (x: Float32Array) => { let m = 0; for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i]! - x[i - 1]!)); return m; };
test("el plato cambia de velocidad, y con el tono fijo no cambia la nota", async () => {
  const p = await nuevo(seno(440, 20)); p.oye({ que: "vel", v: 1.08 }); p.oye({ que: "toca" }); rueda(p, 0.5); assert.ok(Math.abs(tono(rueda(p, 2)) - 475.2) < 2); const antes = p.pos; rueda(p, 2); assert.ok(Math.abs((p.pos - antes) / HZ - 2 * 1.08) < 0.01);
  p.oye({ que: "candado", on: true }); rueda(p, 0.3); const x = rueda(p, 2), a = p.pos; assert.ok(Math.abs(tono(x) - 440) < 3, `suena a ${tono(x)}`); assert.ok(salto(x) < 0.09, "sin clics"); rueda(p, 1); assert.ok(Math.abs((p.pos - a) / HZ - 1.08) < 0.01, "pero va igual de rápido");
});
test("salta y repite sin clics, entra en el momento justo y obedece al dedo", async () => {
  const p = await nuevo(seno(200, 20)); p.oye({ que: "toca" }); rueda(p, 0.5); p.oye({ que: "bucle", a: HZ, b: HZ * 1.5 }); p.oye({ que: "salta", pos: HZ }); const x = rueda(p, 3); assert.ok(p.pos >= HZ && p.pos < HZ * 1.51); assert.ok(salto(x) < 0.05, `${salto(x)}`); p.oye({ que: "bucle", a: null });
  p.oye({ que: "dedo", pos: HZ * 3 }); rueda(p, 0.4); assert.ok(Math.abs(p.pos - HZ * 3) < HZ * 0.01, "llega donde está el dedo"); p.oye({ que: "dedo", pos: HZ * 2.8 }); rueda(p, 0.05); assert.ok(p.va < 0, "va hacia atrás"); p.oye({ que: "dedo", pos: null }); rueda(p, 0.1); assert.ok(Math.abs(p.va - 1) < 0.01, "al soltar, sigue");
  p.oye({ que: "para" }); rueda(p, 0.3); const t = (globalThis as unknown as { currentTime: number }).currentTime; p.oye({ que: "toca", en: t + 0.5, pos: HZ * 5 }); rueda(p, 0.49); assert.ok(Math.abs(p.pos - HZ * 5) < 130); rueda(p, 0.21); assert.ok(Math.abs((p.pos / HZ - 5) - 0.2) < 0.01); p.oye({ que: "salta", pos: HZ * 19.9 }); rueda(p, 0.5); assert.equal(p.toca, false, "al acabarse, para");
});
test("el DJ entra sin graves, los cambia de golpe y nunca suenan los dos bajos", () => {
  assert.equal(manos(0).cruce, -1); assert.equal(manos(64).cruce, 1); assert.ok(manos(64).acaba); for (let g = 0; g < 64; g += 0.1) { const x = manos(g); assert.ok(x.gravesSale + x.gravesEntra <= -0.99, `en ${g}`); assert.ok(Math.abs(x.cruce) <= 1); }
});
test("el Coach mide: dice cuánto te has ido y solo da por bueno lo que está bien", () => {
  const an = { segundos: 200, bpm: 120, primero: 0, fijo: 1, tono: "8A", energia: 7, partes: [] }, can = (toca: boolean, x = {}) => ({ cancion: { id: "x", nombre: "x", artista: "", analisis: an, puntos: [] }, cargando: false, toca, pitch: 0, rango: 8, candado: false, sync: false, cue: 0, bucle: null, agudos: 0, medios: 0, graves: 0, filtro: 0, volumen: 0.85, oye: false, efecto: null, ...x }), vista = (a: number, b: number, ea = {}, eb = {}, t = 0): Vista => ({ e: { a: can(true, ea), b: can(true, eb), cruce: 0, master: 1, cascos: false, graba: null } as unknown as EstadoMesa, a, b, t }), reto = (id: string) => RETOS.find((r) => r.id === id)!.mide();
  let m = reto("golpe"); m(vista(1, 0, {}, { toca: false })); assert.match(m(vista(1.1, 0)).dice, /100 milésimas tarde/); m(vista(2, 0, {}, { toca: false })); assert.ok(m(vista(2.02, 0)).hecho);
  m = reto("pitch"); assert.match(m(vista(0, 0, {}, { pitch: 0.02 })).dice, /2 % más rápida/); assert.ok(!m(vista(0, 0, {}, { pitch: 0.001 }, 1)).hecho); assert.ok(m(vista(0, 0, {}, { pitch: 0.001 }, 3)).hecho); assert.match(m(vista(0, 0, {}, { sync: true })).dice, /SYNC/);
  m = reto("frase"); m(vista(20, 0, {}, { toca: false })); assert.match(m(vista(18, 0)).dice, /4 golpes tarde/); m(vista(30, 0, {}, { toca: false })); assert.ok(m(vista(32.05, 0)).hecho);
  m = reto("graves"); m(vista(10, 10, {}, { graves: -1 })); m(vista(11, 11, { graves: -0.5 }, { graves: -0.5 })); assert.ok(m(vista(11.5, 11.5, { graves: -1 }, { graves: 0 })).hecho);
  m = reto("cuadra"); assert.match(m(vista(1.1, 1)).dice, /por detrás/); m(vista(2, 2)); assert.ok(m(vista(6.1, 6.1)).hecho); assert.equal(golpeEn(2, an), 4);
  assert.equal(new Set(RETOS.map((r) => r.id)).size, 7);
});

test("el DJ elige el momento de entrar una vez, y si queda poca canción hace la mezcla más corta", () => {
  const an = analiza(maqueta(MAQUETAS[0]!, 22050), 22050), total = golpeEn(an.segundos, an);
  for (const empieza of [0, total - 55, total - 30]) {
    let seg = segDe(empieza, an), entro: number | null = null, acabo: number | null = null; const plato = (toca: boolean) => ({ cancion: { analisis: an }, toca, cargando: false, sync: true });
    const mesa = { estado: { a: plato(true), b: plato(false) }, ctx: { currentTime: 0 }, donde: () => seg, bpm: () => an.bpm, gira() {}, cruza() {}, sync() {}, salta() {}, para() { acabo ??= golpeEn(seg, an); mesa.estado.a.toca = false; }, play() { entro ??= golpeEn(seg, an); mesa.estado.b.toca = true; } };
    const dj = new Pinchadiscos(mesa as never, { cuenta() {}, fin() {} }) as unknown as { paso: () => void };
    for (; seg < an.segundos && acabo === null; seg += 0.04) dj.paso();
    assert.ok(entro !== null && acabo !== null, `desde el golpe ${empieza} tiene que entrar y acabar antes de que se pare la canción`);
    const en = Math.round((entro as number) + 1.4), n = empieza ? 8 : 32; assert.ok(Math.min(en % n, n - en % n) <= 1, `entra en ${entro}`);
  }
});

const aqui = (x: Partial<Momento> = {}): Momento => ({ sitio: "Prado", detalle: "A 300 m del muelle", hora: 12, mision: null, vuela: false, fiesta: 900, charla: "", ...x });
test("cada momento pide su música, y siempre hay una de la casa que le va", () => {
  const pide = (x: Partial<Momento>) => gustoDe(aqui(x)).clave; assert.equal(pide({}), "prado"); assert.equal(pide({ hora: 23 }), "noche"); assert.equal(pide({ sitio: "Nadando en el lago" }), "lago"); assert.equal(pide({ sitio: "Campus AgntiaPro" }), "campus"); assert.equal(pide({ sitio: "Bosque de las Dos Orillas" }), "bosque");
  assert.equal(pide({ mision: "El tesoro" }), "mision"); assert.equal(pide({ vuela: true }), "vuelo"); assert.equal(pide({ charla: "¡Cuidado, un monstruo!" }), "peligro"); assert.equal(pide({ charla: "Estoy triste" }), "calma"); assert.equal(pide({ fiesta: 10, hora: 23, mision: "x" }), "fiesta-noche"); assert.equal(pide({ fiesta: 10 }), "fiesta-dia");
  for (const x of [{}, { hora: 23 }, { sitio: "Nadando en el lago" }, { sitio: "Campus AgntiaPro" }, { sitio: "Bosque mágico" }, { detalle: "En la isla" }, { mision: "x" }, { fiesta: 5, hora: 23 }]) { const q = gustoDe(aqui(x)); assert.ok(MAQUETAS.some((k) => cuantoPega({ ...k, casa: true }, q) >= 60), q.clave); }
  const q = gustoDe(aqui()); assert.ok(cuantoPega({ sitios: ["Prado"], energia: 3, casa: false }, q) > cuantoPega({ sitios: ["Prado"], energia: 3, casa: true }, q), "las tuyas van delante"); assert.deepEqual(sugiere({ bpm: 124, energia: 8 }), ["Fiesta"]); assert.ok(sugiere({ bpm: 80, energia: 2 }).includes("Noche"));
});
test("las canciones de la casa suenan, no saturan y se conoce su paso", () => {
  for (const q of MAQUETAS) { const x = maqueta(q, 22050), a = sabida(q, analiza(x, 22050)); let alto = 0, s = 0, d = 0; for (const v of x) { alto = Math.max(alto, Math.abs(v)); s += v * v; d += v; } const rms = Math.sqrt(s / x.length); assert.ok(alto < 0.98 && rms > 0.03, `${q.nombre}: ${alto.toFixed(2)} y ${rms.toFixed(3)}`); assert.ok(Math.abs(d / x.length) < 0.01); assert.equal(a.bpm, q.bpm); assert.ok(a.partes.length > 2); const e = entradaDe(a, 32); assert.ok(e >= 0 && e < a.segundos / 2); }
});
test("la banda no cambia a lo loco: espera a que el momento dure y solo si la canción no pega", () => {
  let n = 0, cambios = 0, mezcla = false; const p = { setTargetAtTime() {}, value: 0 }, nodo = () => ({ type: "", frequency: p, gain: p, connect() {}, disconnect() {} }), temas = MAQUETAS.map((q, i) => ({ id: `${i}`, nombre: q.nombre, casa: true, ficha: null, sitios: q.sitios, energia: q.energia }));
  const s = { mesa: { ctx: { currentTime: 0, createBiquadFilter: nodo, createGain: nodo }, estado: {} }, gusto: null, temas, sonando: { id: "3" }, dj: { activo: true, get mezclando() { return mezcla; }, empieza() {}, cambia() { cambios++; return true; } } }, b = new Banda(s as never, () => n);
  b.siente(aqui()); b.empieza(); const pasa = (seg: number, x: Partial<Momento>) => { for (let i = 0; i < seg * 2; i++) { n += 500; b.siente(aqui(x)); } };
  pasa(3, { hora: 23 }); pasa(3, {}); assert.equal(cambios, 0, "un momento corto no cuenta"); mezcla = true; pasa(8, { hora: 23 }); assert.equal(cambios, 0, "a media mezcla no"); mezcla = false; pasa(2, { hora: 23 }); assert.equal(cambios, 1);
  pasa(15, { mision: "x" }); assert.equal(cambios, 1, "descansa un rato entre cambios"); pasa(20, { mision: "x" }); assert.equal(cambios, 2); pasa(60, { mision: "x" }); assert.equal(cambios, 2);
});
test("el DJ, si van a distinto paso, saca una con eco; y al cambiar el momento entra pronto por la parte buena", async () => {
  assert.equal(relevo(-4).volumenSale, 0.85); assert.equal(relevo(0).volumenSale, 0); assert.ok(relevo(8).acaba);
  const an = { ...analiza(maqueta(MAQUETAS[0]!, 22050), 22050) }, otra = { ...an, bpm: 84, primero: 0, partes: [{ que: "entrada" as const, en: 0 }, { que: "estribillo" as const, en: 60 * 32 / 84 }] }, visto: string[] = []; let seg = segDe(10, an), entro = -1, pos = -1;
  const c = (a: typeof an, toca: boolean) => ({ cancion: { analisis: a }, toca, cargando: false, sync: false, pitch: 0, efecto: null as string | null }), estado = { a: c(an, true), b: c(an, false) };
  const mesa = { estado, ctx: { currentTime: 0 }, donde: () => seg, bpm: () => an.bpm, gira() {}, cruza() {}, sync() { visto.push("sync"); }, pitch() {}, salta() {}, efecto: (_: string, e: string | null) => { visto.push(`efecto ${e}`); }, para() { estado.a.toca = false; }, play(_: string, _c: number, p: number) { entro = golpeEn(seg, an); pos = p; estado.b.toca = true; } };
  Object.assign(globalThis, { window: { setInterval: () => 1, clearInterval() {} } }); const dj = new Pinchadiscos(mesa as never, { cuenta() {}, fin() {}, trae: async () => { estado.b = c(otra, false); return true; } }); dj.empieza(); assert.ok(dj.cambia()); assert.equal(dj.cambia(), false); await new Promise((ya) => setTimeout(ya, 0));
  for (; seg < 40 && estado.a.toca; seg += 0.04) (dj as unknown as { paso: () => void }).paso(); assert.ok(entro > 14 && entro <= 32, `entra en ${entro}`); assert.ok(visto.includes("efecto eco") && visto.includes("efecto null") && !visto.includes("sync")); assert.ok(Math.abs(pos - 60 * 24 / 84) < 0.02, `entra por ${pos}`); dj.deja();
});
