// ARCHIVOS_V1 - pruebas de Neo, la ficha a medias, los permisos que se enseñan y el ejemplo.
import assert from "node:assert/strict";
import test from "node:test";
import type { EstadoPermisos, FichaEnLista, FichaVista } from "../src/api/archivos";
import { demoArchivos } from "../src/demo/archivos";
import { centro, vecinos } from "../../../packages/domain/src/neo";
import { VACIA } from "../../../packages/domain/src/ficha-archivo";
import { decide } from "../../../packages/domain/src/permisos-agentes";
import { EN_ORBITA, enElTiempo, orbita, redDeFichas } from "../src/workspaces/patrimonio-v1/viaje";

const pide = <T,>(method: string, path: string, body: Record<string, unknown> = {}) => structuredClone(demoArchivos(method, new URL(`http://demo${path}`), body)) as T;
const fichas = () => pide<{ items: FichaEnLista[] }>("GET", "/api/archivos/fichas").items;
test("Neo une por lo que dicen las fichas y marca lo que nadie ha aprobado", () => {
  const red = redDeFichas(fichas()), c = centro(red)!;
  assert.equal(c.nombre, "Campaña de Navidad"); assert.ok(vecinos(red, c.id).some((v) => v.union.propuesta && v.nodo.nombre.startsWith("Presentación")));
  const { astros, resto } = orbita(red, c.id); assert.equal(astros.length + resto, vecinos(red, c.id).length); assert.ok(astros.length <= EN_ORBITA);
  for (const a of astros) for (const p of [a, ...a.lejos]) assert.ok(p.x > 0 && p.x < 100 && p.y > 0 && p.y < 100);
  assert.equal(new Set(astros.map((a) => `${a.x.toFixed(2)} ${a.y.toFixed(2)}`)).size, astros.length);
});
test("la órbita no esconde lo que no cabe: dice cuántos faltan", () => {
  const red = redDeFichas(Array.from({ length: 12 }, (_, i) => ({ clave: `drive:${i}`, nombre: `a${i}`, at: `2026-12-${10 + i}`, autor: "x", version: 1, updatedAt: null, propuesta: null, ficha: { ...VACIA, temas: ["Obra"] } })));
  assert.equal(orbita(red, "tema:obra").resto, 12 - EN_ORBITA); assert.deepEqual(enElTiempo(red, "drive:3").slice(0, 2).map((x) => x.nodo.nombre), ["a11", "a10"]); assert.ok(enElTiempo(red, "drive:3").some((x) => x.nodo.id === "drive:3"));
  assert.deepEqual(enElTiempo(red, "no-esta"), []); assert.deepEqual(orbita(redDeFichas([]), "x"), { astros: [], resto: 0 });
});
test("guardar una ficha exige la versión buena, y la propuesta de un agente se puede descartar", () => {
  const video = fichas().find((x) => x.propuesta)!, ruta = `/api/archivos/fichas/${encodeURIComponent(video.clave)}`;
  assert.throws(() => pide("PUT", ruta, { version: 9, ficha: VACIA }));
  assert.equal(pide<FichaVista>("DELETE", `${ruta}/propuesta`).propuesta, null);
  const v = pide<FichaVista>("PUT", ruta, { version: 0, ficha: { ...VACIA, temas: ["Marca"] } }); assert.equal(v.version, 1); assert.deepEqual(v.ficha!.temas, ["Marca"]);
});
test("los permisos bajan de la carpeta al archivo, y el pedido se contesta una vez", () => {
  const { pedidos } = pide<EstadoPermisos>("GET", "/api/archivos/permisos"), clave = pedidos[0]!.clave, ver = () => pide<EstadoPermisos>("GET", `/api/archivos/permisos?en=${encodeURIComponent(clave)}`), e = ver();
  assert.deepEqual(e.camino!.map((x) => x.nombre), ["Propuesta para Clínica Ruiz", "Clientes", "Todos los archivos"]);
  pide("PUT", "/api/archivos/permisos", { en: e.camino![1]!.en, quien: "todos", permisos: { leer: "no" } });
  const cadena = e.camino!.map((x) => x.en); assert.equal(decide(ver().reglas, cadena, "carla", "memoria").valor, "no");
  pide("PUT", "/api/archivos/permisos", { en: clave, quien: "carla", permisos: { leer: "si" } }); assert.equal(decide(ver().reglas, cadena, "carla", "leer").valor, "si"); assert.equal(decide(ver().reglas, cadena, "pedro", "leer").valor, "no");
  assert.equal(pide<EstadoPermisos>("POST", `/api/archivos/permisos/pedidos/${pedidos[0]!.id}`, { vale: true }).pedidos.length, 0);
});
