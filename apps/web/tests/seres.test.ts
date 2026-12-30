// Todos los habitantes del juego piensan, tienen historia, conflicto y motivos, y contesta quien toca. Y los agentes, con su chat de verdad.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHAT_AGENTS } from "../../../packages/domain/src/agent-timeline";
import { BIG_SEED, bigDocSchema, worldPersonSchema, type BigPiece } from "../../../packages/domain/src/world-doc";
import { pasoDe, type Turno } from "../src/hooks/useAgenteJuego";
import { CLAROS_BOSQUE, orillaDe } from "../src/workspaces/world-studio-v1/live/bosque";
import { trazarRamal } from "../src/workspaces/world-studio-v1/live/bosque-laberinto";
import { charactersFromBuilt, conHistoria, HISTORIA_DE_CATALOGO, Mastermind, type BrainRequest } from "../src/workspaces/world-studio-v1/live/characters";
import { person } from "../src/workspaces/world-studio-v1/live/doc";
import { readFileSync } from "node:fs";
import { FALLBACK_VOICES } from "../src/workspaces/world-studio-v1/live/voices";
import { MENTES_NUEVOS } from "../src/workspaces/world-studio-v1/live/mentes";
import { ELIA, habitanteRamal, LEJOS, nombreBosque, quienContesta, reparto, seresDelCampus, sinMarcas, soloOrden, vaEnMentes } from "../src/workspaces/world-studio-v1/live/seres";

const S = BIG_SEED;
const raices = Array.from({ length: 24 }, (_, i) => BigInt(i + 2)).map((s) => habitanteRamal(S, s, trazarRamal(S, s), undefined)!);
const TODOS = [...reparto(S, []), ...raices, ...seresDelCampus()];

test("cada habitante tiene historia, conflicto, motivos, carácter y prompt, y cabe en lo que se guarda", () => {
  assert.equal(new Set(raices.map((c) => c.name)).size, 12);
  for (const c of TODOS) {
    if (c.id === ELIA) continue; const b = c.who.brain;
    for (const [k, v] of Object.entries({ historia: b.story, conflicto: b.conflict, motivos: b.goals, caracter: b.personality, sabe: b.knowledge })) assert.ok(v && v.trim().length > 8, `${c.name} (${c.id}): falta ${k}`);
    if (!c.id.startsWith("mcp-")) assert.ok(b.prompt.length > 5, c.id);
    assert.equal(c.brain, "ia"); worldPersonSchema.parse(c.who); assert.ok(c.id.length <= 60);
  }
  const ids = [...reparto(S, []), ...seresDelCampus()].map((c) => c.id); assert.equal(new Set(ids).size, ids.length);
  const conflictos = TODOS.filter((c) => c.id !== ELIA && !c.id.startsWith("raiz-")).map((c) => c.who.brain.conflict); assert.equal(new Set(conflictos).size, conflictos.length, "no se repite ningún conflicto");
});
test("los ocho agentes de la app están en el juego y solo ellos llevan su chat", () => {
  assert.deepEqual(seresDelCampus().flatMap((c) => c.agente ?? []).sort(), [...CHAT_AGENTS].sort());
});
test("lo cambiado en una ficha manda, se guarda con el mundo y los mundos de antes siguen valiendo", () => {
  const brasa = seresDelCampus().find((c) => c.id === "criatura-brasa")!, who = { ...brasa.who, name: "Lumbre", brain: { ...brasa.who.brain, prompt: "Habla en verso" } };
  const otra = seresDelCampus({ "criatura-brasa": who }).find((c) => c.id === "criatura-brasa")!;
  assert.equal(otra.name, "Lumbre"); assert.equal(otra.who.brain.prompt, "Habla en verso"); assert.equal(otra.saludo, undefined, "con otro nombre no saluda como antes"); assert.ok(vaEnMentes(otra.id)); assert.ok(!vaEnMentes("bosque-umbral-0"));
  const settings = { hour: 12, weather: "Sol", light: 50, gravity: 50, players: 2, snap: true, names: true }, doc = { v: 2, name: "x", seed: 1, settings, built: [], cut: [] };
  assert.equal(bigDocSchema.parse({ ...doc, settings: { ...settings, mentes: { "criatura-brasa": who } } }).settings.mentes!["criatura-brasa"]!.name, "Lumbre"); assert.equal(bigDocSchema.parse(doc).settings.mentes, undefined);
  const { conflict: _, ...viejo } = who.brain; worldPersonSchema.parse({ ...who, brain: viejo });
});
test("un vecino del bosque cambiado pasa a ser tuyo y no sale dos veces", () => {
  const b = reparto(S, []).find((c) => c.id === "bosque-umbral-0")!, pieza = { id: b.id, asset: "persona", name: "Bruna", kind: "personaje", x: 1, z: 2, ry: 0, s: 1, who: { ...b.who, name: "Brunilda" } } as BigPiece, l = reparto(S, [pieza]);
  assert.equal(l.filter((c) => c.id === b.id).length, 1); assert.equal(l.find((c) => c.id === b.id)!.name, "Brunilda"); assert.equal(nombreBosque(b.id), "Bruna", "las misiones le siguen conociendo");
  assert.equal(l.length, reparto(S, []).length); assert.equal(CLAROS_BOSQUE.flatMap((c) => c.vecinos).every((v) => l.some((c) => c.id.startsWith("bosque-") && (c.name === v.nombre || v.nombre === "Bruna"))), true);
  assert.equal(habitanteRamal(S, 1n, null, undefined), null); assert.equal(raices[0]!.name, orillaDe(2n, S).habitante);
});
test("a quien pones sin historia se le da una; lo que escribe una persona no se toca", () => {
  const vacio = person({ id: "p1", name: "Teo", brain: { ...person().brain, kind: "script", personality: "", story: "", goals: "", prompt: "" } }), con = conHistoria(vacio);
  assert.ok(MENTES_NUEVOS.some((m) => m.conflicto === con.brain.conflict)); assert.deepEqual(conHistoria(vacio), con, "siempre la misma");
  assert.ok(conHistoria(person({ id: "p2", brain: { ...person().brain, story: HISTORIA_DE_CATALOGO } })).brain.conflict);
  const mio = person({ id: "p3", brain: { ...person().brain, story: "La escribí yo" } }); assert.equal(conHistoria(mio), mio);
  const borrado = person({ id: "p4", brain: { ...person().brain, story: "", personality: "", goals: "", conflict: "" } }); assert.equal(conHistoria(borrado), borrado);
  assert.ok(charactersFromBuilt([{ id: "p1", asset: "persona", name: "Teo", kind: "personaje", x: 0, z: 0, ry: 0, s: 1, who: vacio } as BigPiece])[0]!.who.brain.story);
});
test("contesta quien nombras, con quien venías hablando o quien está más cerca", () => {
  const de = (id: string) => TODOS.find((c) => c.id === id)!, cerca = [{ char: de("animal-ovejas-1"), distance: 1 }, { char: de("campus-marcos"), distance: 3 }, { char: de("campus-ana-publicista"), distance: 4 }];
  assert.equal(quienContesta("¿qué tal?", cerca, null)!.id, "animal-ovejas-1"); assert.equal(quienContesta("¿qué tal?", cerca, "campus-marcos")!.id, "campus-marcos");
  assert.equal(quienContesta("Oye Marcos, ¿cómo va la venta?", cerca, "campus-ana-publicista")!.id, "campus-marcos"); assert.equal(quienContesta("hola, Ana", cerca, "campus-marcos")!.id, "campus-ana-publicista");
  assert.equal(quienContesta("mañana llamo a Ana", cerca, "campus-marcos")!.id, "campus-marcos", "hablar de alguien no es llamarle"); assert.equal(quienContesta("hola", [], "campus-marcos"), null);
});
test("acercarse no gasta: solo se pregunta al modelo cuando hablas, y le llega su conflicto", async () => {
  const pedidas: BrainRequest[] = [], mm = new Mastermind({ playerName: "Leo", onLine() {}, onAction() {}, model: async (r) => { pedidas.push(r); return '{"decir":"Muuu","accion":null}'; } }), lista = seresDelCampus(), vaca = lista.find((c) => c.id === "animal-vacas-3")!;
  mm.setCharacters(lista); assert.equal(mm.near({ x: 0, z: 0 }).length, 0, "sin motor no hay nadie cerca"); assert.equal(vaca.x, LEJOS);
  vaca.x = 2; vaca.z = 0; assert.equal(mm.approach({ x: 0, z: 0 })[0], vaca); assert.ok(mm.greeting(vaca).startsWith("Muuu")); assert.equal(pedidas.length, 0);
  vaca.x = 6; assert.equal(mm.near({ x: 0, z: 0 }).length, 0, "un animal solo oye de cerca"); await mm.say(vaca.id, "hola", ""); assert.equal(pedidas.length, 1); assert.match(pedidas[0]!.profile.conflict, /volar/);
});
test("un sígueme a un agente no gasta un turno; un encargo sí llega", () => {
  assert.ok(soloOrden("sígueme")); assert.ok(soloOrden("espérame aquí")); assert.ok(!soloOrden("vamos a hacer el presupuesto")); assert.ok(!soloOrden("sígueme y cuéntame cómo van las ventas de hoy"));
  assert.equal(sinMarcas("## Hoy\n\n- **Llamar** a [Luis](https://x.y)\n- `ok`"), "Hoy\n\n· Llamar a Luis\n· ok");
});
test("hablar con un agente: espera a su chat, manda una vez y entrega solo una respuesta entera", () => {
  const t: Turno = { agente: "marcos", texto: "hola", enviado: false, visto: false, reabierto: false }, c = { agent: "laia" as const, ready: true, busy: false, sendDisabled: false, historyBlocked: false, error: null, messages: [] }, suyo = { ...c, agent: "marcos" as const };
  assert.equal(pasoDe(t, c), "espera", "nunca se manda al chat de otro"); assert.equal(pasoDe(t, { ...suyo, busy: true }), "espera"); assert.equal(pasoDe(t, suyo), "manda"); assert.equal(pasoDe(t, { ...suyo, historyBlocked: true, sendDisabled: true }), "reabre");
  const va = { ...t, enviado: true }; assert.equal(pasoDe(va, suyo), "espera", "aún no se le ha visto contestar"); const visto = { ...va, visto: true };
  assert.equal(pasoDe(visto, { ...suyo, busy: true }), "espera"); assert.deepEqual(pasoDe(visto, { ...suyo, messages: [{ id: "1", role: "assistant", content: "Listo" }] }), { ok: "Listo" });
  assert.deepEqual(pasoDe(visto, { ...suyo, error: "Sin modelo", messages: [{ id: "1", role: "assistant", content: "A med", partial: "failed" }] }), { fallo: "Sin modelo" }, "lo cortado no pasa por bueno"); assert.ok("fallo" in (pasoDe(visto, c) as object));
});
test("todos tienen una voz de las propias del servidor, se usan todas y ningún animal suena igual que otro", () => {
  const motor = /VOCES = \{([^]*?)\n\}/.exec(readFileSync(new URL("../../../infra/servidor/voz/voz.py", import.meta.url), "utf8"))![1]!, propias = [...motor.matchAll(/"([a-z_]+)": \("/g)].map((m) => m[1]!).sort();
  assert.deepEqual(FALLBACK_VOICES.map((v) => v.id).sort(), propias);
  const usadas = new Set<string>(); for (const c of TODOS) { if (c.id === ELIA) continue; const v = c.mcp?.voice; assert.ok(v && propias.includes(v), `${c.name} (${c.id}): ${v}`); usadas.add(v); assert.ok(c.saludo === undefined || c.saludo.length > 0, c.id); }
  assert.deepEqual([...usadas].sort(), propias);
  const animales = TODOS.filter((c) => c.id.startsWith("animal-")).map((c) => `${c.role}|${c.mcp!.voice}|${JSON.stringify(c.who.voz)}`); assert.equal(new Set(animales).size, animales.length);
});
