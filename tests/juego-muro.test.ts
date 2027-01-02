// MURO_TEMAS_V1 - las materias del muro: turnos, contenido guardado, fotos que existen y textos que caben.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { piezasDelMuro, TEMAS } from "../packages/domain/src/muro/index.ts";
import type { Pieza } from "../packages/domain/src/muro/tipos.ts";

const foto = (f: string) => existsSync(new URL(`../apps/web/src/juego/img/muro/${f}.webp`, import.meta.url));

test("el muro reparte las materias por turnos y no enseña lo guardado", () => {
  const p = (id: string, reserva?: true): Pieza => ({ tipo: "entrada", id, tema: "T", titulo: id, gancho: "g", foto: "x/y", parrafos: ["p"], va: "academia", ...(reserva && { reserva }) });
  assert.deepEqual(piezasDelMuro({ a: [p("a1"), p("a2", true), p("a3")], b: [p("b1")], c: [] }).map((x) => x.id), ["a1", "b1", "a3"]);
});

test("cada pieza del muro tiene su foto, cabe y no repite nombre", () => {
  const todas = Object.values(TEMAS).flat();
  assert.equal(new Set(todas.map((p) => p.id)).size, todas.length, "ids repetidos");
  for (const p of todas) {
    assert.equal(p.va === "maya" || p.va === "gonzo", Boolean(p.pregunta), `${p.id}: la pregunta es para Maya o Gonzo`);
    if (p.tipo === "consejos") for (const k of p.consejos) { assert.ok(foto(k.foto) || p.reserva, k.foto); assert.ok(k.quien && k.dice.length <= 110, `${k.foto}: no cabe en la foto (${k.dice.length})`); assert.ok(k.x >= 0 && k.x <= 100); }
    else { assert.ok(foto(p.foto) || p.reserva, p.foto); assert.ok(p.parrafos.length && p.parrafos.join(" ").length <= 900, `${p.id}: es para leer en un minuto`); if (p.prueba) assert.ok(p.prueba.opciones[p.prueba.buena] && new Set(p.prueba.opciones).size === p.prueba.opciones.length, p.id); }
  }
});
