import assert from "node:assert/strict";
import { test } from "node:test";
import { BIG_SEED, bigDocSchema, worldQuestSchema } from "../../../packages/domain/src/world-doc";
import { BUILD_CATALOG, buildItem, colorsOf, editBuilt, nearestBuilt, pieceFor, shapeOf } from "../src/workspaces/world-studio-v1/live/build-catalog";
import { capability, contextForPlayer, defaultCharacters, localAnswer, MASTERMIND_TRAINING, Mastermind, MCP_CAPABILITIES, mergeCharacters, parseBrainReply, profileOf, retrieve, charactersFromBuilt } from "../src/workspaces/world-studio-v1/live/characters";
import { advance, allQuests, currentStep, customQuest, emptyProgress, questsForWorld, startQuest, stopQuest } from "../src/workspaces/world-studio-v1/live/quests";
import { AMBIENT_THEMES, ambientFor, libraryByCategory, naturalAt, pickSound, SOUND_LIBRARY, soundFor, stepSound, soundDef } from "../src/workspaces/world-studio-v1/live/sound-rules";
import { dockOf, islandLanding, SPAWN } from "../src/workspaces/world-studio-v1/live/worldgen";

const S = BIG_SEED, player = { x: SPAWN.x, z: SPAWN.z };

test("construir en el gran mundo: el catálogo tiene formas propias y se guarda delante del jugador", () => {
  assert.ok(BUILD_CATALOG.length >= 12);
  assert.equal(new Set(BUILD_CATALOG.map((x) => x.id)).size, BUILD_CATALOG.length);
  assert.ok(BUILD_CATALOG.every((x) => x.color && x.color2 && x.room > 0));
  const casa = pieceFor("casa", { x: 10, z: 20, ry: 90 }, 0, "casa-1")!;
  assert.equal(casa.kind, "edificio"); assert.equal(shapeOf(casa), "casa"); assert.equal(colorsOf(casa).shape, "casa"); assert.equal(casa.ry, 90);
  assert.equal(buildItem("nada"), undefined); assert.equal(pieceFor("nada", { x: 0, z: 0, ry: 0 }, 0), null);
  // Un vecino y un personaje MCP se crean con IA, capacidades y voz.
  const vecino = pieceFor("vecino", { x: 4, z: 5, ry: 0 }, 0, "v-1")!;
  assert.equal(vecino.kind, "personaje"); assert.equal(vecino.who!.brain.kind, "ia"); assert.ok(vecino.who!.mcp!.capabilities.includes("pista"));
  const mcp = pieceFor("mcp", { x: 4, z: 5, ry: 0 }, 1, "m-1")!;
  assert.equal(mcp.who!.brain.kind, "ia"); assert.ok(mcp.who!.mcp!.voice); assert.ok(mcp.who!.mcp!.capabilities.length >= 3);
  assert.ok(mcp.who!.mcp!.capabilities.every((id) => capability(id)));
  assert.equal(shapeOf({ asset: "medieval-hexagon-kaykit/building-castle-blue", kind: "edificio" }), "castillo");
  assert.equal(shapeOf({ asset: "city-builder-kaykit/car-taxi", kind: "vehiculo" }), "coche");
  assert.equal(shapeOf({ asset: "medieval-hexagon-kaykit/tree-single-a", kind: "naturaleza" }), "arbol");
  // Lo traído de un mundo v1 se sigue pudiendo dibujar y editar en el gran mundo.
  assert.ok(colorsOf({ asset: "city-builder-kaykit/building-a-without-base", kind: "edificio" }).color.startsWith("#"));
  const built = [casa];
  assert.equal(nearestBuilt(built, 12, 21, 10)!.piece.id, "casa-1");
  assert.equal(nearestBuilt(built, 200, 200, 10), null);
  const moved = editBuilt(built, "casa-1", { x: 30.12345, z: 40, ry: -90, s: 99 });
  assert.equal(moved[0]!.x, 30.12); assert.equal(moved[0]!.ry, 270); assert.equal(moved[0]!.s, 4);
  assert.equal(built[0]!.x, 10, "no toca la lista original");
});

test("el gran mundo guarda misiones y lo ya hecho, y rechaza misiones malas", () => {
  const settings = { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false };
  const quest = questsForWorld(S)[0]!;
  const doc = { v: 2 as const, name: "El gran mundo", seed: S, settings, built: [], cut: [], quests: [quest], done: ["tesoro-lago"] };
  assert.equal(bigDocSchema.parse(doc).quests!.length, 1);
  assert.equal(bigDocSchema.safeParse({ ...doc, quests: [quest, quest] }).success, false, "sin misiones repetidas");
  assert.equal(bigDocSchema.safeParse({ ...doc, quests: [{ ...quest, steps: [{ id: "x", kind: "volar", text: "nada" }] }] }).success, false);
  assert.equal(bigDocSchema.parse({ ...doc, done: undefined }).done, undefined, "los mundos v2 antiguos siguen valiendo");
  assert.equal(bigDocSchema.parse({ ...doc, settings: { ...settings, mastermind: "autonomo" } }).settings.mastermind, "autonomo", "se guarda si el mastermind es autónomo o lo lleva una persona");
  assert.equal(bigDocSchema.safeParse({ ...doc, settings: { ...settings, mastermind: "otro" } }).success, false);
});

test("hay tres misiones de siempre: tesoro, escape y misión, con pasos válidos y respuestas claras", () => {
  const quests = questsForWorld(S);
  assert.deepEqual(quests.map((q) => q.kind), ["tesoro", "escape", "mision"]);
  for (const q of quests) { worldQuestSchema.parse(q); assert.ok(q.steps.length >= 4); assert.equal(new Set(q.steps.map((s) => s.id)).size, q.steps.length); }
  const land = islandLanding(S), dock = dockOf(S);
  assert.ok(Math.hypot(quests[0]!.steps[0]!.x! - land.x, quests[0]!.steps[0]!.z! - land.z) < 1, "la primera parada es la orilla oeste de la isla");
  assert.equal(quests[0]!.steps[3]!.kind, "codigo"); assert.equal(quests[0]!.steps[3]!.answer, "15");
  assert.ok(Math.hypot(quests[2]!.steps[2]!.x! - dock.box.x, quests[2]!.steps[2]!.z! - dock.box.z) < 1, "la misión vuelve al muelle");
  const mine = customQuest({ id: "familia-1", title: "El tesoro de papá", kind: "tesoro", at: { x: 12.6, z: -40.2 }, back: { x: 0, z: 0 }, answer: "azul" });
  worldQuestSchema.parse(mine); assert.equal(mine.steps.length, 3); assert.equal(mine.steps[1]!.answer, "azul");
  assert.equal(allQuests(S, [mine]).length, 4);
});

test("el tesoro del lago se completa siguiendo los pasos de verdad", () => {
  const quests = questsForWorld(S), land = islandLanding(S), paths = quests[0]!.steps[2]!;
  let p = emptyProgress();
  // Sin misión empezada nada avanza.
  assert.equal(advance(p, quests, { type: "move", x: land.x, z: land.z }).changed, false);
  p = startQuest(p, quests, "tesoro-lago"); assert.equal(currentStep(p, quests)!.step.id, "llegar");
  assert.equal(advance(p, quests, { type: "move", x: land.x + 100, z: land.z }).changed, false, "lejos no cuenta");
  let r = advance(p, quests, { type: "move", x: land.x, z: land.z }); assert.equal(r.changed, true); p = r.progress;
  assert.equal(currentStep(p, quests)!.step.id, "concha");
  r = advance(p, quests, { type: "pick", kind: "seta" }); assert.equal(r.changed, false);
  r = advance(p, quests, { type: "pick", kind: "concha" }); p = r.progress;
  r = advance(p, quests, { type: "move", x: paths.x!, z: paths.z! }); p = r.progress;
  assert.equal(currentStep(p, quests)!.step.id, "cofre");
  r = advance(p, quests, { type: "answer", text: "14" }); assert.equal(r.changed, false, "clave mala no abre");
  r = advance(p, quests, { type: "answer", text: " 15 " }); assert.equal(r.changed, true); assert.equal(r.completed!.id, "tesoro-lago");
  assert.deepEqual(r.progress.done, ["tesoro-lago"]); assert.equal(r.progress.active, null);
  // Una misión hecha no se vuelve a empezar.
  assert.equal(startQuest(r.progress, quests, "tesoro-lago"), r.progress);
  // Y abandonar deja de escuchar eventos.
  const again = startQuest(emptyProgress(), quests, "escape-bosque"); const off = stopQuest(again);
  assert.equal(advance(off, quests, { type: "move", x: land.x, z: land.z }).changed, false);
});

test("el escape del bosque acepta las setas que rebotan y las respuestas con o sin tildes", () => {
  const quests = questsForWorld(S), land = islandLanding(S), q = quests[1]!;
  let p = startQuest(emptyProgress(), quests, "escape-bosque");
  p = advance(p, quests, { type: "move", x: land.x, z: land.z }).progress;
  p = advance(p, quests, { type: "move", x: q.steps[1]!.x!, z: q.steps[1]!.z! }).progress;
  p = advance(p, quests, { type: "move", x: q.steps[2]!.x!, z: q.steps[2]!.z! }).progress;
  assert.equal(currentStep(p, quests)!.step.id, "rebote");
  assert.equal(advance(p, quests, { type: "pick", kind: "rebote" }).changed, false, "coger una seta no es caer encima");
  p = advance(p, quests, { type: "bounce" }).progress;
  assert.equal(currentStep(p, quests)!.step.id, "guardian");
  const done = advance(p, quests, { type: "answer", text: "SETAS" });
  assert.equal(done.completed?.id, "escape-bosque");
});

test("los guías del mundo están donde toca y tienen su voz, su RAG y sus capacidades", () => {
  const chars = defaultCharacters(S);
  assert.equal(chars.length, 3);
  const nico = chars.find((c) => c.id === "mcp-nico")!, vera = chars.find((c) => c.id === "mcp-vera")!, luna = chars.find((c) => c.id === "mcp-luna")!;
  assert.ok(Math.hypot(nico.x - dockOf(S).x, nico.z - dockOf(S).z) < 20, "Nico está en el muelle");
  assert.ok(Math.hypot(vera.x - islandLanding(S).x, vera.z - islandLanding(S).z) < 25, "Vera está en la isla");
  assert.ok(Math.hypot(luna.x - SPAWN.x, luna.z - SPAWN.z) < 25, "Luna está junto al punto de partida");
  for (const c of chars) {
    assert.equal(c.brain, "ia"); const p = profileOf(c);
    assert.ok(p.personality && p.story && p.knowledge && p.voice);
    assert.ok(p.capabilities.length >= 2 && p.capabilities.every((id) => capability(id)));
  }
  assert.ok(vera.mcp!.capabilities.includes("musica") && nico.mcp!.capabilities.includes("faro"));
  // Los personajes construidos se suman y pueden pisar a un guía con el mismo id.
  const built = [pieceFor("vecino", { x: 1, z: 2, ry: 0 }, 0, "v-1")!, { ...pieceFor("mcp", { x: 3, z: 4, ry: 0 }, 1, "mcp-luna")!, kind: "personaje" as const }];
  const fromBuilt = charactersFromBuilt(built);
  assert.equal(fromBuilt.length, 2);
  const merged = mergeCharacters(S, built);
  assert.equal(merged.length, 4, "dos guías más Luna nueva y el vecino");
  assert.equal(merged.find((c) => c.id === "mcp-luna")!.x, 3, "lo construido pisa al guía");
});

test("el RAG encuentra lo que tiene que ver y la respuesta local respeta las capacidades", () => {
  const docs = [
    { id: "a", text: "El lago es enorme y rodea la isla del bosque mágico." },
    { id: "b", text: "La barca está amarrada junto al muelle de madera." },
    { id: "c", text: "Las setas que rebotan lanzan hacia arriba en la zona de setas." },
  ];
  assert.ok(retrieve("¿dónde está la barca del muelle?", docs, 1)[0]!.text.includes("barca"));
  assert.ok(retrieve("setas que rebotan", docs, 1)[0]!.text.includes("setas"));
  assert.equal(retrieve("xyz qwerty", docs).length, 0);
  const nico = profileOf(defaultCharacters(S).find((c) => c.id === "mcp-nico")!);
  const sinMusica = localAnswer(nico, "pon música y baila");
  assert.notEqual(sinMusica.accion, "musica"); assert.notEqual(sinMusica.accion, "baile", "Nico no baila ni pone música");
  const vera = profileOf(defaultCharacters(S).find((c) => c.id === "mcp-vera")!);
  assert.equal(localAnswer(vera, "¿bailamos?").accion, "baile");
  assert.equal(localAnswer(vera, "pon música").accion, "musica");
  assert.equal(localAnswer(nico, "¿dónde estoy? guíame al muelle").accion, "faro");
  assert.equal(localAnswer(vera, "dame una pista del tesoro").accion, "pista");
  assert.equal(localAnswer(vera, "hola").accion, null);
  assert.ok(localAnswer(vera, "hola").decir.includes("Vera"));
  assert.ok(localAnswer(vera, "qué es el lago").decir.length > 5);
  for (const c of defaultCharacters(S)) { const r = localAnswer(profileOf(c), "cuéntame algo del mundo"); assert.ok(r.decir.length <= 400 && !r.decir.includes("undefined")); }
});

test("el cerebro acepta JSON o texto y nunca deja usar una capacidad que no tiene", () => {
  assert.deepEqual(parseBrainReply('```json\n{"decir": "¡Hola!", "accion": "pista"}\n```', ["pista"]), { decir: "¡Hola!", accion: "pista" });
  assert.deepEqual(parseBrainReply('{"decir": "Nada", "accion": "volar"}', ["pista"]), { decir: "Nada", accion: null });
  assert.deepEqual(parseBrainReply("Te contesto sin JSON", ["pista"]), { decir: "Te contesto sin JSON", accion: null });
  assert.equal(parseBrainReply('{"decir": ""}', []).accion, null);
  assert.equal(parseBrainReply("**negrita** y código", []).decir, "negrita y código");
});

test("el mastermind reparte la IA: solo los de cerca hablan con su memoria y su RAG", async () => {
  const chars = defaultCharacters(S), lines: string[] = [], actions: string[] = [], asked: string[] = [];
  const mm = new Mastermind({
    playerName: "Leo", onLine: (c, t) => lines.push(`${c.name}: ${t}`), onAction: (_c, cap) => actions.push(cap),
    model: async (req) => { asked.push(req.profile.name); assert.ok(req.context.length > 10); assert.ok(req.history.length >= 0); return '{"decir": "Hola Leo, soy ' + req.profile.name + '", "accion": "pista"}'; },
  });
  mm.setCharacters(chars);
  const luna = chars.find((c) => c.id === "mcp-luna")!;
  assert.equal(mm.approach(player).length, 1, "solo Luna está cerca al empezar");
  assert.equal(mm.approach(player).length, 0, "no se vuelve a saludar mientras siga cerca");
  assert.equal(mm.nearest(player)!.id, "mcp-luna");
  assert.equal(mm.near({ x: 1900, z: 1900 }).length, 0, "el de lejos no gasta IA");
  // Hablar con Luna usa el modelo, guarda memoria y ejecuta la acción permitida.
  const reply = await mm.say("mcp-luna", "¿me das una pista?", "Estás en el prado.");
  assert.equal(reply!.decir, "Hola Leo, soy Luna"); assert.deepEqual(actions, ["pista"]); assert.deepEqual(asked, ["Luna"]);
  assert.equal(mm.history("mcp-luna").length, 2);
  await mm.say("mcp-luna", "¿y ahora?", "Estás en el prado.");
  assert.equal(mm.history("mcp-luna").length, 4);
  assert.equal(mm.history("mcp-luna")[2]!.texto, "¿y ahora?");
  // Si el modelo falla, contesta la respuesta local igual.
  const failing = new Mastermind({ playerName: "Leo", onLine: () => {}, onAction: () => {}, model: async () => { throw new Error("sin red"); } });
  failing.setCharacters(chars);
  const fallback = await failing.say("mcp-nico", "¿dónde está el muelle?", "Estás en el prado.");
  assert.equal(fallback!.accion, "faro"); assert.ok(fallback!.decir.length > 5);
  // Uno de rutina sencilla (script) también piensa: la rutina es solo su cuerpo.
  const simple = new Mastermind({ playerName: "Leo", onLine: () => {}, onAction: () => {}, model: async () => '{"decir":"Pienso","accion":null}' });
  const built = pieceFor("vecino", { x: SPAWN.x + 2, z: SPAWN.z, ry: 0 }, 0, "v-red")!;
  const vecino = charactersFromBuilt([built])[0]!; vecino.brain = "script";
  simple.setCharacters([vecino]);
  assert.equal((await simple.say("v-red", "hola", "prado"))!.decir, "Pienso");
  // Y una línea de otro jugador se recuerda.
  const ctx = contextForPlayer({ heading: "Prado", at: "Punto de partida", playerName: "Leo", quest: "El tesoro del lago: Coge una concha" });
  assert.ok(ctx.includes("Leo") && ctx.includes("tesoro"));
});

test("el mastermind autónomo usa las capacidades de los que están cerca y el entrenamiento es de Gonzo", async () => {
  assert.ok(MASTERMIND_TRAINING.length >= 4);
  assert.ok(MASTERMIND_TRAINING.every((line) => line.length > 20));
  const chars = defaultCharacters(S);
  const mm = new Mastermind({ playerName: "Leo", onLine: () => {}, onAction: () => {}, autoGap: 1000, model: async () => { throw new Error("en autónomo no se gasta modelo"); } });
  mm.setCharacters(chars);
  // Sin misión en marcha, Luna solo brilla: la pista se guarda para cuando hay misión.
  const first = mm.autonomous(player, 5000, null);
  assert.equal(first?.char.id, "mcp-luna"); assert.equal(first?.cap, "brillar"); assert.ok(first!.line.length > 5);
  assert.equal(mm.autonomous(player, 5500, null), null, "antes del hueco no se repite");
  assert.equal(mm.autonomous(player, 7000, "El tesoro del lago")?.cap, "pista", "con misión, primero la pista");
  assert.equal(mm.autonomous(player, 8500, null)?.cap, "brillar");
  assert.equal(mm.autonomous({ x: 1900, z: 1900 }, 99000, null), null, "sin nadie cerca no actúa");
  // Un personaje sencillo sin capacidades no gasta turno ni modelo.
  const simple = new Mastermind({ playerName: "Leo", onLine: () => {}, onAction: () => {}, autoGap: 0 });
  const vecino = charactersFromBuilt([pieceFor("vecino", { x: SPAWN.x + 2, z: SPAWN.z, ry: 0 }, 0, "v-auto")!])[0]!; vecino.brain = "script";
  simple.setCharacters([vecino]);
  assert.equal(simple.autonomous(player, 5000, null), null);
});

test("inteligencia sonora: cada paso, cosa y sitio tiene su sonido en la librería", () => {
  assert.ok(SOUND_LIBRARY.length >= 20);
  assert.equal(new Set(SOUND_LIBRARY.map((s) => s.id)).size, SOUND_LIBRARY.length);
  for (const def of SOUND_LIBRARY) { assert.ok(def.nombre && def.descripcion && def.receta.dur > 0 && def.receta.gain > 0); assert.equal(soundDef(def.id)?.id, def.id); }
  assert.equal(stepSound("madera"), "paso-madera"); assert.equal(stepSound("prado"), "paso-cesped"); assert.equal(stepSound("arena"), "paso-arena");
  assert.equal(stepSound("agua"), "paso-agua"); assert.equal(stepSound("monte"), "paso-piedra");
  assert.equal(pickSound("arbol"), "tala"); assert.equal(pickSound("pino"), "tala"); assert.equal(pickSound("seta"), "coger-seta"); assert.equal(pickSound("flor"), "coger-flor"); assert.equal(pickSound("concha"), "coger-concha");
  for (const ev of [{ type: "salto" as const }, { type: "aterrizaje" as const }, { type: "agua" as const }, { type: "barco" as const }, { type: "remo" as const }, { type: "rebote" as const }, { type: "tirolina" as const }, { type: "trepar" as const }, { type: "luz" as const }, { type: "pajaro" as const }, { type: "grillo" as const }, { type: "cofre" as const }, { type: "logro" as const }, { type: "brillo" as const }]) assert.ok(soundDef(soundFor(ev)), ev.type);
  assert.equal(ambientFor("Prado", 11), "prado"); assert.equal(ambientFor("Bosque mágico", 11), "bosque"); assert.equal(ambientFor("Navegando por el lago", 11), "lago");
  assert.equal(ambientFor("Prado", 23), "noche"); assert.equal(ambientFor("Prado", 5), "noche"); assert.equal(ambientFor("Montaña", 12), "montana");
  assert.ok(AMBIENT_THEMES.every((t) => t.scale.length >= 5 && t.root > 50 && t.natural.length >= 1));
  const theme = AMBIENT_THEMES.find((t) => t.id === "bosque")!;
  assert.ok(soundDef(naturalAt(theme, 0)) && soundDef(naturalAt(theme, 7)), "los sonidos naturales salen de la librería");
  assert.ok(libraryByCategory().every((g) => g.sonidos.length > 0));
  assert.ok(MCP_CAPABILITIES.every((c) => c.name && c.descripcion));
});
