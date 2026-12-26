import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { MODULO_IDS } from "@agente/domain/fichas";
import { FICHAS_ELIA } from "../../server/src/elia-ficha";
import { isMetaappConnected, isSpaceConnected, SPACE_LABELS } from "../src/lib/connected-spaces";
import { MI_EMPRESA } from "../src/components/mi-empresa";
import { MI_ESPACIO } from "../src/components/mi-espacio";
import { APP, APPS, CABEN, CARPETAS, encuentra, lista, mueve, ordena, reparte } from "../src/workspaces/escritorio-v1/catalogo";

test("cada aplicación abre algo que funciona o dice qué falta, y ninguna se queda fuera", () => {
  assert.equal(APP.size, APPS.length, "ids únicos");
  for (const { id, nombre, abre } of APPS) { assert.match(id, /^[a-z-]+$/); assert.ok(nombre.length <= 12, `${nombre} no cabe`); if ("va" in abre) assert.ok(abre.va === "command-studio" || isSpaceConnected(abre.va), id); else if ("falta" in abre) assert.ok(abre.falta.length > 10, id); }
  assert.ok(isMetaappConnected("observability") && isMetaappConnected("company"));
  const views = new Set(APPS.flatMap((a) => "va" in a.abre ? [a.abre.va] : [])); for (const { id } of [...MI_ESPACIO, ...MI_EMPRESA]) assert.ok(views.has(id), id);
  const inside = CARPETAS.flatMap((c) => [...c.dentro]); assert.equal(new Set(inside).size, inside.length); for (const id of inside) assert.ok(APP.has(id), id); for (const a of APPS.filter((x) => !lista(x))) assert.ok(inside.includes(a.id), "lo que falta va en carpeta"); for (const id of MODULO_IDS) assert.ok(views.has(id), id);
  const home = ordena(null).flat(); assert.equal(new Set(home).size, home.length); for (const { id } of APPS) assert.ok(home.includes(id) !== inside.includes(id), id);
});
test("Elia solo lleva a pantallas que existen", () => { for (const f of FICHAS_ELIA) if (f.va) assert.ok(SPACE_LABELS[f.va as keyof typeof SPACE_LABELS] && isSpaceConnected(f.va as never) || f.va === "memory", f.id); });
test("los logos se llaman como su aplicación", () => { for (const f of readdirSync(new URL("../src/workspaces/escritorio-v1/logos", import.meta.url))) if (f !== "LEEME.md") assert.ok(APP.has(f.replace(/\.webp$/, "")), f); });
test("el orden guardado se respeta, se limpia y recibe lo nuevo", () => {
  const all = ordena(null).flat(); for (const bad of [null, "x", [], [[]], [["inventada"]], { a: 1 }]) assert.deepEqual(ordena(bad).flat(), all);
  const mine = ordena([["pdf", "pdf", "agenda", 7, "inventada"], ["correo"]]); assert.deepEqual(mine[0]!.slice(0, 2), ["pdf", "agenda"]); assert.equal(mine[1]![0], "correo"); assert.deepEqual([...mine.flat()].sort(), [...all].sort());
  for (const [i, p] of ordena([all]).entries()) assert.ok(p.length <= CABEN(i));
  assert.deepEqual(reparte([["a"], [], ["b"]]), [["a"], ["b"]]);
});
test("mover un icono", () => {
  const p = [["a", "b", "c", "d"], ["e"]];
  assert.deepEqual(mueve(p, "a", 0, "c"), [["b", "c", "a", "d"], ["e"]]); assert.deepEqual(mueve(p, "d", 0, "b"), [["a", "d", "b", "c"], ["e"]]); assert.deepEqual(mueve(p, "a", 1, "e"), [["b", "c", "d"], ["a", "e"]]);
  assert.deepEqual(mueve(p, "a", 2, null), [["b", "c", "d"], ["e"], ["a"]]); assert.deepEqual(mueve(p, "a", 0, "a"), p);
});
test("buscar encuentra por nombre o por para qué sirve", () => {
  assert.equal(encuentra("excel")[0]!.id, "hojas"); assert.equal(encuentra("GESTION").length, 0); assert.equal(encuentra("analitica")[0]!.id, "analitica"); assert.equal(encuentra("correo")[0]!.id, "correo"); assert.deepEqual(encuentra("  "), []); assert.equal(encuentra("co").at(-1)!.id === "correo", false);
});
