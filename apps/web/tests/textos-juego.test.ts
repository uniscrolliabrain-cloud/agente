// Los textos largos de la app del hijo en otros idiomas: nada se queda sin dueño y cada respuesta vuelve en español para que el servidor la corrija.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { COMPETENCIAS, INSIGNIAS, MUNDOS } from "../../server/src/juego-academia-datos.ts";
import { FRANCES } from "../../server/src/juego-frances-datos.ts";
import { CURSOS } from "../../server/src/juego-cursos-datos.ts";
import { CUESTIONARIOS } from "../../server/src/juego-conocete-datos.ts";
import { historia, NOMBRE_GOLPE, prompt, TALLER, type Elegidas } from "../../../packages/domain/src/manga/taller.ts";
import { piezasDelMuro, TEMAS } from "../../../packages/domain/src/muro/index.ts";
import { dicho, enEspanol, prepara, recuerda } from "../src/juego/textos.ts";

const lee = (l: string, parte = "cursos") => JSON.parse(readFileSync(new URL(`../src/juego/textos/${parte}-${l}.json`, import.meta.url), "utf8")) as Record<string, string>;
const ejerciciosDe = (mundos: readonly (typeof MUNDOS)[number][]) => mundos.flatMap((m) => [...m.lecciones, ...(m.reto ? [m.reto] : [])]).flatMap((l) => l.ejercicios);
const ejercicios = ejerciciosDe(MUNDOS);
const frases = (x: unknown, v = new Set<string>()): Set<string> => { if (typeof x === "string") v.add(x); else if (x && typeof x === "object") for (const y of Object.values(x)) frases(y, v); return v; };

for (const idioma of ["en", "fr"]) {
  test(`${idioma}: todo lo que se ve de los cursos está traducido`, () => {
    const t = lee(idioma), faltan = CURSOS.flatMap((c) => [c.titulo, c.lema, c.aprende, ...c.reglas, ...c.modulos.flatMap((m) => [m.titulo, ...m.pasos.flatMap((p) => [p.titulo, p.hace, p.logrado])])]).concat(Object.values(COMPETENCIAS), ejercicios.flatMap((e) => [e.pregunta, ...e.pistas])).filter((f) => !t[f] && f.includes(" ") && !/[=()]/.test(f));
    assert.deepEqual(faltan, []);
  });
  test(`${idioma}: no sobra ninguna frase y las variables coinciden`, () => {
    const t = lee(idioma), hay = frases([CURSOS, MUNDOS, COMPETENCIAS, INSIGNIAS, FRANCES]), propias = readFileSync(new URL("../../server/src/juego-academia.ts", import.meta.url), "utf8") + readFileSync(new URL("../../server/src/juego-escuelas.ts", import.meta.url), "utf8");
    for (const [k, v] of Object.entries(t)) { assert.ok(hay.has(k) || propias.includes(k) || /^Repaso del Mundo \d+$/.test(k), k); assert.equal(v.split("{quien}").length, k.split("{quien}").length, k); assert.ok(v.trim(), k); }
  });
  test(`${idioma}: cada opción vuelve a su frase española`, () => {
    prepara(lee(idioma));
    for (const e of [...ejercicios, ...ejerciciosDe(FRANCES.mundos)]) for (const grupo of [e.opciones ?? [], e.piezas ?? [], (e.parejas ?? []).map((p) => p[0]), (e.parejas ?? []).map((p) => p[1])]) {
      assert.equal(new Set(grupo.map(dicho)).size, new Set(grupo).size, `${e.id}: dos opciones dicen lo mismo`);
      recuerda([...(e.opciones ?? []), ...(e.piezas ?? []), ...(e.parejas ?? []).flat()]);
      assert.deepEqual(enEspanol(grupo.map(dicho)), [...grupo], e.id);
    }
  });
  test(`${idioma}: el nombre de quien juega se conserva`, () => { prepara(lee(idioma)); assert.match(dicho("Leo mira y no ayuda"), /^Leo /); assert.equal(dicho("Una frase que no está"), "Una frase que no está"); });
  test(`${idioma}: el muro, «Conócete» y el taller de manga están enteros y los consejos caben en la foto`, () => {
    const t = lee(idioma, "casa"), suyo = frases([TEMAS, CUESTIONARIOS, TALLER, NOMBRE_GOLPE]), dominio = readFileSync(new URL("../../../packages/domain/src/manga/taller.ts", import.meta.url), "utf8"), agentes = readFileSync(new URL("../../server/src/juego-gonzo.ts", import.meta.url), "utf8");
    assert.deepEqual([...suyo].filter((f) => !t[f] && (f.includes(" ") || /^\p{Lu}\p{Ll}/u.test(f))), []);
    for (const [k, v] of Object.entries(t)) { assert.ok(suyo.has(k) || dominio.includes(k) || agentes.includes(`"${k}"`), k); assert.ok(v.trim(), k); }
    for (const p of piezasDelMuro()) if (p.tipo === "consejos") for (const c of p.consejos) assert.ok(t[c.dice]!.length <= 125, `${t[c.dice]!.length}: ${t[c.dice]}`);
    for (const p of TALLER) for (const e of p.elige) assert.equal(new Set(e.opciones.map((o) => t[o.texto])).size, e.opciones.length, e.id);
  });
  test(`${idioma}: el prompt de manga sale entero en su idioma y respeta lo que escribe cada uno`, () => {
    prepara(lee(idioma, "casa")); const e: Elegidas = Object.fromEntries(TALLER.flatMap((p) => p.elige.map((x) => [x.id, { op: x.opciones[0]!.id }]))); e.mundo = { mia: "Niebla" };
    for (const golpe of ["empieza", "lio", "giro", "final"] as const) for (const linea of prompt(e, golpe).split("\n")) assert.ok(!prompt(e, golpe, dicho).split("\n").includes(linea), linea);
    assert.match(historia(e, dicho).split("\n")[0]!, /Niebla\.$/);
  });
}
