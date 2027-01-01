// El ajedrez, la mesa de DJ y la escuela de francés en los tres idiomas: no falta ninguna frase y en español no cambia nada.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CURSO_DJ } from "../../../packages/domain/src/dj/curso.ts";
import { di, ponHabla } from "../../../packages/domain/src/ajedrez/habla.ts";
import { lee } from "../../../packages/domain/src/ajedrez/lee.ts";
import { legales, rehace } from "../../../packages/domain/src/ajedrez/reglas.ts";
import { motivos } from "../../../packages/domain/src/ajedrez/temas.ts";
import { FRANCES } from "../../server/src/juego-frances-datos.ts";
import { alEspanol, apuntada } from "../src/juego/ajedrez-habla.ts";
import { FRASES } from "../src/juego/ajedrez-textos.ts";

const huecos = (t: string) => [...t.matchAll(/\{\w+\}/g)].map((x) => x[0]).sort().join();
const json = (ruta: string) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), "utf8")) as Record<string, string>;

test("el ajedrez tiene todas sus frases en inglés y francés, con los mismos huecos", () => {
  const codigo = ["lee", "temas", "tutor"].map((f) => readFileSync(new URL(`../../../packages/domain/src/ajedrez/${f}.ts`, import.meta.url), "utf8")).join("\n");
  const dichas = [...codigo.matchAll(/\bdi\("((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]!); assert.ok(dichas.length > 30);
  for (const l of ["en", "fr"] as const) { for (const f of dichas) assert.ok(FRASES[l][f], `${l}: ${f}`); for (const [es, t] of Object.entries(FRASES[l])) assert.equal(huecos(t), huecos(es), es); }
  assert.deepEqual(Object.keys(FRASES.en), Object.keys(FRASES.fr));
});
test("sin elegir idioma los tutores hablan español; con uno puesto, en ese", () => {
  const p = rehace(["e2e4", "e7e5"])!.p, m = legales(p).find((x) => motivos(p, x).some((y) => y.tema === "desarrollo"))!;
  assert.match(motivos(p, m)[0]!.explica, /sale de casa/);
  try { ponHabla({ lengua: "en", frase: (es) => FRASES.en[es] ?? es }); assert.match(motivos(p, m)[0]!.explica, /leaves home/); assert.equal(di("frase sin traducir"), "frase sin traducir"); } finally { ponHabla(null); }
});
test("se entiende una jugada dicha en inglés o en francés", () => {
  const p = rehace(["e2e4", "e7e5"])!.p, bien = lee("caballo a f3", p); assert.equal(bien.que, "jugada");
  for (const [l, t] of [["en", "knight to f3"], ["en", "Nf3"], ["fr", "cavalier en f3"], ["fr", "Cf3"]] as const) assert.deepEqual(lee(alEspanol(t, l), p), bien, t);
  assert.deepEqual(lee(alEspanol("Fc4", "fr"), p), lee("alfil a c4", p)); assert.equal(lee(alEspanol("how does the knight move?", "en"), p).que, "charla"); assert.deepEqual([apuntada("Cxf3+", "en"), apuntada("Ac4", "fr"), apuntada("Ac4", "es"), apuntada("O-O", "en")], ["Nxf3+", "Fc4", "Ac4", "O-O"]); assert.equal(alEspanol("Caballo a f3", "es"), "Caballo a f3");
});
test("el curso de DJ está entero y traducirlo no toca las órdenes de la mesa", () => {
  for (const l of ["en", "fr"]) { const c = json(`../src/i18n/catalogos/${l}.json`); for (const p of CURSO_DJ) for (const k of p.clases) { for (const t of [p.titulo, p.lema, k.titulo, k.dice, k.mientras, k.haz, k.pista]) assert.ok(c[`dato|${t}`], `${l}: ${t}`); for (const t of [k.id, k.reto, k.ensena, ...k.monta]) assert.equal(c[`dato|${t}`], undefined, t); } }
});
test("la escuela de francés se explica en los tres idiomas y las opciones no se confunden", () => {
  for (const l of ["en", "fr"]) { const c = json(`../src/juego/textos/cursos-${l}.json`), en = (t: string) => c[t] ?? t;
    for (const m of FRANCES.mundos) for (const x of [...m.lecciones, m.reto]) { for (const t of [m.titulo, m.lema, x.titulo, x.objetivo, x.guion]) assert.ok(c[t] || !/[áíóúñ¿¡]/.test(t), `${l}: ${t}`);
      for (const e of x.ejercicios) { assert.ok(c[e.pregunta], `${l}: ${e.pregunta}`); assert.ok(c[e.incorrecto], `${l}: ${e.incorrecto}`); if (e.opciones) assert.equal(new Set(e.opciones.map(en)).size, e.opciones.length, e.id); if (e.parejas) for (const i of [0, 1] as const) assert.equal(new Set(e.parejas.map((q) => en(q[i]!))).size, e.parejas.length, e.id); } } }
});
