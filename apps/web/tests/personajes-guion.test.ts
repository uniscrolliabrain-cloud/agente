// Lo que un personaje sabe hacer: obedecer, seguir su guion, llevarte a un sitio y entrar en los edificios nuevos.
import assert from "node:assert/strict";
import { test } from "node:test";
import { etapaSchema, guionEnContexto, pistaQueToca, toca, type Etapa } from "../../../packages/domain/src/guion";
import { ordenCuerpo, ordenDe } from "../../../packages/domain/src/planes";
import { bigDocSchema, type BigPiece } from "../../../packages/domain/src/world-doc";
import { Indice } from "../src/workspaces/world-studio-v1/live/campus/solidos";
import { CUERPO, defaultCharacters, localAnswer, Mastermind, profileOf } from "../src/workspaces/world-studio-v1/live/characters";
import interiores from "../src/workspaces/world-studio-v1/starter/interiores.json";
import { destinoDicho, destinos } from "../src/workspaces/world-studio-v1/live/viaje";

test("se entienden las órdenes como se dicen de verdad", () => {
  for (const t of ["Sígueme", "vamos a hacer esto", "vamos", "venga, vamos juntos", "quiero que me sigas", "¿puedes seguirme?", "ven, que te enseño una cosa", "¿me acompañas?"]) assert.equal(ordenCuerpo(t), "sigue", t);
  for (const t of ["espérame aquí", "quédate", "para", "no me sigas"]) assert.equal(ordenCuerpo(t), "quieta", t);
  for (const t of ["llévame al muelle", "vamos a la isla"]) assert.equal(ordenCuerpo(t), "lleva", t);
  for (const t of ["vuelve a tu sitio", "vete a casa"]) assert.equal(ordenCuerpo(t), "vuelve", t);
  // Lo que no es una orden no mueve a nadie.
  for (const t of ["¿quién eres?", "¿qué flor es esta para ti?", "el barco va para la isla", "cuéntame una historia", "espero que estés bien"]) assert.equal(ordenCuerpo(t), undefined, t);
  assert.equal(ordenDe("vete a casa"), "quieta");
});
test("cualquiera que piense puede mover el cuerpo, y contesta sin red en consonancia", async () => {
  const luna = defaultCharacters(1)[0]!, hechas: string[] = [], pedidas: string[][] = [];
  const mm = new Mastermind({ playerName: "Ana", model: async (r) => { pedidas.push(r.capabilities); return '{"decir":"¡Voy contigo!","accion":"seguir"}'; }, onLine() {}, onAction: (_, a) => { hechas.push(a); } }); mm.setCharacters([luna]);
  await mm.say(luna.id, "¿te vienes de paseo?", ""); assert.deepEqual(hechas, ["seguir"]); for (const c of CUERPO) assert.ok(pedidas[0]!.includes(c));
  assert.equal(localAnswer(profileOf(luna), "sígueme").accion, "seguir"); assert.equal(localAnswer(profileOf(luna), "espérame aquí").accion, "esperar");
});
test("las etapas esperan a lo suyo y la palabra secreta no se cuenta", () => {
  const e: Etapa[] = [{ cuando: "cerca", dice: "Hola", hace: "saluda" }, { cuando: "clave", clave: "Luciérnaga", dice: "¡Eso es!", hace: "lleva", sitio: "Muelle" }, { cuando: "llegar", dice: "", hace: "espera" }, { cuando: "recoger", clave: "flor", dice: "Gracias", hace: "baila" }];
  for (const x of e) etapaSchema.parse(x);
  assert.ok(toca(e[0], { tipo: "cerca" })); assert.ok(!toca(e[0], { tipo: "hablar", texto: "hola" }));
  assert.ok(toca(e[1], { tipo: "hablar", texto: "creo que es LUCIERNAGA, ¿no?" })); assert.ok(!toca(e[1], { tipo: "hablar", texto: "luciérnagas" })); assert.ok(!toca({ ...e[1]!, clave: "" }, { tipo: "hablar", texto: "" }));
  assert.ok(toca(e[3], { tipo: "recoger", cosas: new Set(["flor"]) })); assert.ok(!toca(e[3], { tipo: "recoger", cosas: new Set(["concha"]) })); assert.ok(!toca(undefined, { tipo: "cerca" }));
  assert.ok(!/luci/i.test(guionEnContexto(e, 1))); assert.match(guionEnContexto(e, 9), /terminado/); assert.equal(guionEnContexto(undefined, 0), "");
});
test("las pistas salen en orden y las de después esperan", () => {
  const p = [{ texto: "Una", desde: 0 }, { texto: "Dos", desde: 0 }, { texto: "Secreta", desde: 2 }, { texto: " ", desde: 0 }];
  assert.deepEqual([0, 1, 2].map((n) => pistaQueToca(p, 0, n)), ["Una", "Dos", "Una"]); assert.equal(pistaQueToca(p, 2, 2), "Secreta"); assert.equal(pistaQueToca([], 0, 0), null);
});
test("un sitio se reconoce por su nombre, también si lo has construido tú", () => {
  const lista = destinos(20261225, true, [{ id: "a", name: "Oficinas", kind: "edificio", x: 5, z: 6 }]);
  assert.equal(destinoDicho("llévame al muelle", lista)!.nombre, "Muelle"); assert.equal(destinoDicho("vamos a las oficinas", lista)!.x, 5); assert.match(destinoDicho("quiero ir a la biblioteca", lista)!.nombre, /Biblioteca/i);
  assert.equal(destinoDicho("llévame a Saturno", lista), null); assert.equal(new Set(lista.map((d) => d.nombre)).size, lista.length);
});
test("la voz, el guion y el cuerpo se guardan con el mundo; lo raro, no", () => {
  const who = { ...defaultCharacters(1)[0]!.who, voz: { tono: -7, cueva: 30 }, modelo: "traje", pistas: [{ texto: "Una", desde: 0 }], etapas: [{ cuando: "hablar" as const, dice: "Hola", hace: "sigue" as const }] };
  const doc = { v: 2, name: "x", seed: 1, settings: { hour: 12, weather: "Sol", light: 50, gravity: 50, players: 2, snap: true, names: true, avance: { a: 1 }, voces: { de: { elia: { voz: "vera", fx: { eco: 20 } } }, mias: [] } }, built: [{ id: "a", asset: "p", name: "A", kind: "personaje", x: 0, z: 0, ry: 0, s: 1, who }], cut: [] };
  const sale = bigDocSchema.parse(doc); assert.deepEqual(sale.built[0]!.who!.voz, { tono: -7, cueva: 30 }); assert.equal(sale.settings.avance!.a, 1);
  assert.throws(() => bigDocSchema.parse({ ...doc, built: [{ ...doc.built[0], who: { ...who, voz: { tono: 40 } } }] }));
});
test("en las oficinas y en la academia se entra andando y no se atraviesan las paredes", () => {
  const rad = Math.PI / 180;
  for (const asset of ["agntia/loft-oficina", "agntia/sala-academia"] as const) for (const ry of [0, 90]) {
    const p = { asset, x: 40, z: -30, ry, s: 1 } as BigPiece, h = interiores[asset], cos = Math.cos(ry * rad), sin = Math.sin(ry * rad), i = new Indice();
    const en = ([x, z, w, d]: number[]) => ({ x: p.x + x! * cos + z! * sin, z: p.z + z! * cos - x! * sin, hw: w!, hd: d!, cos, sin });
    i.poner("p", h.muros.map((m) => ({ ...en(m), y0: -h.hunde, y1: m[4]! - h.hunde })), [...h.suelos, ...h.techos].map((m) => ({ ...en(m), y0: m[4]! - h.hunde, y1: m[4]! - h.hunde })));
    // Se mancha todo lo que se pisa desde fuera, a pasos de 25 cm.
    const paso = 0.25, R = 48, visto = new Set<string>(), cola: [number, number, number][] = [[-R, -R, 0]]; let dentro = 0;
    while (cola.length) { const [a, b, y] = cola.pop()!, k = `${a},${b}`; if (visto.has(k) || Math.abs(a) > R || Math.abs(b) > R) continue; const x = p.x + a * paso, z = p.z + b * paso, s = i.suelo(x, z, y, 0); if (i.empuja(x, z, s, 0.3).tocado) continue; visto.add(k); if (s > 0.05) dentro++; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cola.push([a + u!, b + v!, s]); }
    assert.ok(dentro * paso * paso > 45, `${asset} a ${ry}°: solo se pisan ${dentro * paso * paso} m²`); assert.ok(visto.size < (2 * R + 1) ** 2 - 100, "hay paredes");
  }
});
