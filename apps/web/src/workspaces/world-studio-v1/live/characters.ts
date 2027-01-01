// MASTERMIND_V1 - los personajes con IA del gran mundo: su memoria, su RAG, sus capacidades MCP y el reparto
// del motor de IA entre los que tienes cerca. La parte sin red ni motor: se puede probar entera.
import { txt, txtDato } from "../../../i18n";
import type { BigPiece } from "../../../../../../packages/domain/src/world-doc";
import type { CharacterDraft, CharacterMcp } from "../contracts";
import { person } from "./doc";
import { guionEnContexto } from "../../../../../../packages/domain/src/guion";
import type { ChatAgent } from "../../../../../../packages/domain/src/agent-timeline";
import { ordenCuerpo } from "../../../../../../packages/domain/src/planes";
import { CONFLICTO_GUIA, MENTES_NUEVOS } from "./mentes";
import { dockOf, islandLanding, SPAWN } from "./worldgen";

/** Lo que un personaje con IA puede hacer además de hablar. */
export interface Capability { id: string; name: string; descripcion: string }
export const MCP_CAPABILITIES: readonly Capability[] = [
  { id: "pista", name: txt("Dar una pista"), descripcion: txt("Cuenta un paso de la misión que tengas en marcha") },
  { id: "musica", name: txt("Cambiar la música"), descripcion: txt("Pone otro ambiente musical del mundo") },
  { id: "baile", name: txt("Bailar"), descripcion: txt("Se pone a bailar una canción") },
  { id: "faro", name: txt("Orientar"), descripcion: txt("Dice dónde estás y cuánto falta al muelle o a la isla") },
  { id: "brillar", name: txt("Brillar"), descripcion: txt("Lanza un destello de magia") },
];
/** ACOMPAÑAR_V1 - lo que cualquiera que piense sabe hacer con el cuerpo. No es un poder: no se quita ni se pone. */
export const CUERPO = ["seguir", "esperar", "llevar", "volver"] as const;
export type OrdenCuerpo = (typeof CUERPO)[number];
export const esDelCuerpo = (id: string): id is OrdenCuerpo => (CUERPO as readonly string[]).includes(id);
export const capability = (id: string): Capability | undefined => MCP_CAPABILITIES.find((c) => c.id === id);

/** MASTERMIND_V1 - el entrenamiento de Gonzo: cómo se usa el mastermind del gran mundo. */
export const MASTERMIND_TRAINING: readonly string[] = [
  txt("Habla con quien quieras: la gente, las criaturas y los animales contestan con su IA cuando te acercas y les dices algo. Si estás lejos, o no les hablas, no gastan nada."),
  txt("Tus agentes también están: LAIA, Marcos, Carla, Ana, Pedro, Antonio, Juan y Gonzo trabajan contigo con su chat de siempre, sin salir del juego."),
  txt("Cada personaje tiene su memoria de las últimas frases, su conocimiento (RAG) y solo las capacidades MCP que lleva: pista, música, bailar, orientar y brillar."),
  txt("Pídeles que te sigan, que te esperen, que te lleven a un sitio o que se vuelvan: lo hacen con el cuerpo. «Sígueme», «espérame aquí», «llévame al muelle», «vuelve a tu sitio»."),
  txt("Modo autónomo: los personajes que tienes cerca deciden y usan una de sus capacidades cada poco tiempo, sin que se lo pidas."),
  txt("Modo humano: tú eliges al personaje cercano, le das una orden escrita o pulsas una de sus capacidades y lo maneja el mastermind."),
  txt("Para crear uno, entra en Construir, pon un Personaje MCP delante de ti y personaliza su papel, su conocimiento, sus capacidades y su voz."),
];

export interface WorldCharacter {
  id: string; name: string; role: string; x: number; /** Piso donde está, si no es el terreno. */ y?: number; z: number; who: CharacterDraft;
  brain: "ia" | "script"; mcp?: CharacterMcp; default?: boolean;
  /** MENTES_V1 - quien no es un muñeco del mundo: de quién es el cuerpo. */ cuerpo?: { tipo: "vecino" | "criatura" | "animal"; id: string };
  /** Desde cuántos metros te oye. */ radio?: number; /** Lo que dice al verte. Vacío: no saluda. */ saludo?: string;
  /** Es también un agente de la empresa. */ agente?: ChatAgent; /** Con quién sale en la pantalla «Personajes». */ grupo?: string;
}
export interface CharacterProfile {
  id: string; name: string; role: string; personality: string; story: string; goals: string; conflict: string; prompt: string; knowledge: string;
  routine: string; model: string; voice: string; capabilities: string[];
}

/** Voz propia de repuesto cuando el personaje no trae una elegida. */
export function voiceFor(name: string): string {
  const voices = ["vera", "marius", "alba", "paul", "lola", "george", "estelle", "charles"];
  let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return voices[h % voices.length]!;
}
export function profileOf(c: Pick<WorldCharacter, "id" | "name" | "role" | "who" | "brain" | "mcp">): CharacterProfile {
  const b = c.who.brain, listed = c.mcp?.capabilities ?? c.who.mcp?.capabilities ?? [];
  return {
    id: c.id, name: c.name || c.who.name, role: c.role || c.who.role, personality: b.personality, story: b.story, goals: b.goals, conflict: b.conflict ?? "",
    prompt: b.prompt, knowledge: b.knowledge, routine: b.routine, model: b.model,
    voice: c.mcp?.voice ?? c.who.mcp?.voice ?? voiceFor(c.name || c.who.name),
    capabilities: c.brain === "ia" ? listed.filter((id) => capability(id)) : [],
  };
}

const guide = (id: string, name: string, role: string, x: number, z: number, look: Partial<CharacterDraft>, brain: { personality: string; story: string; goals: string; knowledge: string }, capabilities: string[], voice: string): WorldCharacter => {
  const who = person({
    id, name, role, ...look,
    brain: { kind: "ia", routine: "Saluda a quien se acerca y le enseña el mundo", personality: brain.personality, story: brain.story, goals: brain.goals, conflict: CONFLICTO_GUIA[id] ?? "", prompt: "", knowledge: brain.knowledge, memory: true, model: "El del mastermind" },
    mcp: { server: "gran-mundo", capabilities, voice },
  });
  return { id, name, role, x, z, who, brain: "ia", mcp: { server: "gran-mundo", capabilities, voice }, default: true };
};

/** Los tres guías del mundo: uno en el prado, otro en el muelle y otra en la isla. Se acercan a ti cuando llegas. */
export function defaultCharacters(seed: number): WorldCharacter[] {
  const dock = dockOf(seed), land = islandLanding(seed);
  return [
    guide("mcp-luna", "Luna", "Cuentacuentos del prado", SPAWN.x + 12, SPAWN.z + 7,
      { skin: "#8a5534", hair: "Rizado", hairColor: "#1f1410", top: "Chaqueta", topColor: "#c65bd1", bottomColor: "#2b2734", shoeColor: "#f2c14b", face: "Tranquilo" },
      { personality: "Dulce, curiosa y muy imaginativa", story: "Cuenta historias del lago desde que era pequeña y conoce cada leyenda del bosque mágico.", goals: "Que quien escuche quiera ir a la isla y descubra el tesoro.",
        knowledge: "El gran mundo tiene un prado al oeste, un muelle de madera y una barca. El lago es enorme y rodea una isla con bosque mágico. En la isla hay tres caminos de colores, setas que rebotan y un cofre con un tesoro. Las misiones te dan pistas si te atascas." },
      ["pista", "brillar"], "alba"),
    guide("mcp-nico", "Nico", "Farolero del muelle", dock.x - 10, dock.z + 5,
      { skin: "#c98a5e", hair: "Rapado", hairColor: "#2a1c17", top: "Sudadera", topColor: "#f0803c", bottomColor: "#3d8bea", shoeColor: "#2b2734", face: "Risa", accessory: "Gorra" },
      { personality: "Alegre, práctico y un poco bromista", story: "Enciende los faroles del muelle cada tarde y ayuda a quien quiere cruzar el lago.", goals: "Que la barca siempre esté lista para cruzar a la isla.",
        knowledge: "La barca está amarrada junto al muelle. Con ella se cruza el lago hasta la orilla oeste de la isla, donde empiezan los caminos de colores. El muelle está al este del prado." },
      ["faro", "pista"], "marius"),
    guide("mcp-vera", "Vera", "Guardiana del bosque mágico", land.x + 10, land.z + 8,
      { skin: "#eeb48f", hair: "Largo", hairColor: "#a9582a", top: "Camiseta", topColor: "#2fa8a0", bottomColor: "#f4f1ea", shoeColor: "#e5484d", face: "Alegre" },
      { personality: "Valiente, serena y misteriosa", story: "Cuida el bosque mágico de la isla y conoce sus setas que rebotan y sus plantas de luz.", goals: "Proteger el bosque y guiar a quien se atreva a entrar.",
        knowledge: "La isla tiene cinco zonas mágicas: cristal, setas, flores, agua y noche. Los tres caminos de colores salen de la orilla oeste. Las setas que rebotan están en la zona de setas y lanzan hacia arriba. Los árboles gigantes se pueden trepar." },
      ["pista", "musica", "baile"], "vera"),
  ];
}

/** La historia con la que salen los del catálogo: no la ha escrito nadie. */
export const HISTORIA_DE_CATALOGO = "Llegó al lago para ayudar a quien pasea por el mundo.";
/** MENTES_V1 - a quien no tiene historia se le da una, siempre la misma. Lo que haya escrito una persona no se toca. */
export function conHistoria(who: CharacterDraft): CharacterDraft {
  const b = who.brain; if (b.conflict !== undefined) return who;
  if (CONFLICTO_GUIA[who.id]) return { ...who, brain: { ...b, conflict: CONFLICTO_GUIA[who.id]! } };
  const vacia = !b.story.trim() && !b.personality.trim() && !b.goals.trim(); if (!vacia && b.story !== HISTORIA_DE_CATALOGO) return who;
  let h = 0; for (const ch of who.id + who.name) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const m = MENTES_NUEVOS[h % MENTES_NUEVOS.length]!;
  return { ...who, brain: { ...b, story: m.historia, conflict: m.conflicto, goals: m.quiere, personality: vacia ? m.es : b.personality, prompt: b.prompt || m.habla } };
}
/** Personajes puestos con el catálogo de construir: los que no son el jugador. Los guardados pisan a los guías si repiten id. */
export function charactersFromBuilt(built: readonly BigPiece[]): WorldCharacter[] {
  const out: WorldCharacter[] = [];
  for (const p of built) {
    if (p.kind !== "personaje" || !p.who || p.who.brain.kind === "jugador") continue;
    const brain: "ia" | "script" = p.who.mcp || p.who.brain.kind === "ia" ? "ia" : "script";
    out.push({ id: p.id, name: p.who.name, role: p.who.role, x: p.x, z: p.z, ...(p.y === undefined ? {} : { y: p.y }), who: conHistoria({ ...p.who, id: p.id }), brain, ...(p.who.mcp ? { mcp: p.who.mcp } : {}) });
  }
  return out;
}
/** Todos los personajes del mundo: los guías de siempre más los construidos, sin repetir id. */
export function mergeCharacters(seed: number, built: readonly BigPiece[]): WorldCharacter[] {
  const map = new Map<string, WorldCharacter>();
  for (const c of defaultCharacters(seed)) map.set(c.id, c);
  for (const c of charactersFromBuilt(built)) map.set(c.id, c);
  return [...map.values()];
}

// ───────── RAG diminuto: buscar lo que más tiene que ver con lo que se pregunta ─────────
const STOP = new Set("de la el en y a los las un una que por con para del al se su lo como mas pero es está esta este eso eso me te le nos mi tu yo si no ni o u".split(" "));
export function tokens(text: string): string[] {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").split(/[^a-z0-9ñ]+/).filter((w) => w.length > 2 && !STOP.has(w));
}
export interface RagDoc { id: string; text: string }
export interface RagHit { text: string; score: number }
/** Devuelve hasta `k` trozos que comparten palabras con la pregunta, los que más primero. */
export function retrieve(query: string, docs: readonly RagDoc[], k = 3): RagHit[] {
  const q = tokens(query); if (!q.length) return [];
  const pairs = q.slice(1).map((w, i) => `${q[i]} ${w}`);
  const scored = docs.map((d) => {
    const words = tokens(d.text), set = new Set(words), joined = ` ${words.join(" ")} `;
    let score = 0; for (const w of q) if (set.has(w)) score += 1;
    for (const pair of pairs) if (joined.includes(` ${pair} `)) score += 1.5;
    return { text: d.text, score };
  }).filter((d) => d.score > 0).sort((a, b) => b.score - a.score || b.text.length - a.text.length);
  return scored.slice(0, k);
}
export function knowledgeDocs(c: Pick<WorldCharacter, "who" | "name" | "role">): RagDoc[] {
  const raw = `${c.who.brain.knowledge}\n${c.who.brain.story}\n${c.who.brain.goals}\n${c.who.brain.conflict ?? ""}`;
  return raw.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 8).map((text, i) => ({ id: `${c.name}-${i}`, text }));
}

// ───────── Respuestas del cerebro ─────────
export interface BrainReply { decir: string; accion: string | null }
export type MemoryLine = { dice: "jugador" | "personaje"; texto: string };
export interface BrainRequest { profile: CharacterProfile; message: string; context: string; history: MemoryLine[]; capabilities: string[] }
export type CharacterModel = (input: BrainRequest) => Promise<string>;

const cleanLine = (s: string) => s.replace(/```[\s\S]*?```/g, " ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim().slice(0, 400);
/** Acepta el JSON pedido al modelo o, si viene texto suelto, lo usa como lo que dice. Nunca deja pasar una acción no permitida. */
export function parseBrainReply(raw: string, allowed: readonly string[]): BrainReply {
  const clean = raw.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  const braces = clean.slice(clean.indexOf("{"), clean.lastIndexOf("}") + 1);
  if (braces.startsWith("{") && braces.endsWith("}")) {
    try {
      const value = JSON.parse(braces) as { decir?: unknown; accion?: unknown };
      const decir = typeof value.decir === "string" ? cleanLine(value.decir) : "";
      const accion = typeof value.accion === "string" && allowed.includes(value.accion) ? value.accion : null;
      if (decir) return { decir, accion };
    } catch { /* texto suelto */ }
  }
  return { decir: cleanLine(clean) || "…", accion: null };
}

const HAS = (text: string, words: readonly string[]) => words.some((w) => text.includes(w));
/** Respuesta sin modelo: sirve cuando no hay IA configurada o falla la red. Sigue el papel y solo usa sus capacidades. */
export function localAnswer(profile: CharacterProfile, text: string, context = ""): BrainReply {
  const t = tokens(text).join(" "), caps = profile.capabilities;
  const has = (id: string) => caps.includes(id), can = (id: string) => (has(id) ? id : null);
  const introduce = txt("{personality}Soy {name}, {tolowercase}. ¿Quieres que te ayude con algo del mundo?", { personality: profile.personality ? "" : "", name: profile.name, tolowercase: profile.role.toLowerCase() });
  const orden = ordenCuerpo(text);
  if (orden === "sigue") return { decir: txt("¡Voy contigo! Tú delante."), accion: "seguir" };
  if (orden === "quieta") return { decir: txt("Vale, aquí te espero."), accion: "esperar" };
  if (orden === "vuelve") return { decir: txt("Me vuelvo a mi sitio. ¡Hasta luego!"), accion: "volver" };
  if (!t) return { decir: txt("Soy {name}. Dime algo y te contesto.", { name: profile.name }), accion: null };
  if (HAS(t, ["hola", "buenas", "hey", "saludos"])) return { decir: txt("¡Hola! Soy {name}, {tolowercase}. ¿Paseamos por el lago?", { name: profile.name, tolowercase: profile.role.toLowerCase() }), accion: null };
  if (HAS(t, ["quien eres", txt("como te llamas"), txt("tu nombre")])) return { decir: introduce, accion: null };
  if (HAS(t, ["baila", "baile", "bailar", "fiesta", "musica", "cancion", "suena"]) && (has("baile") || has("musica"))) {
    const accion = HAS(t, ["baila", "baile", "bailar", "fiesta"]) ? can("baile") : can("musica");
    return { decir: accion === "baile" ? txt("¡Me encanta bailar! Mira qué ritmo.") : txt("¡Marchando! Te pongo otra música del mundo."), accion: accion ?? can("baile") };
  }
  if (HAS(t, ["pista", "ayuda", "tesoro", "mision", txt("que hago"), "escapar", "secreto", "cofre"]) && has("pista")) {
    const hit = retrieve(text, context.split("\n").map((s, i) => ({ id: String(i), text: s })), 1)[0];
    return { decir: hit ? `Te doy una pista: ${cleanLine(hit.text)}`.slice(0, 240) : txt("Mira el panel de Misiones: ahí dice el paso que toca. Si te pierdes, busca los caminos de colores de la isla."), accion: "pista" };
  }
  if (HAS(t, ["donde estoy", txt("donde esta"), "muelle", "isla", "lejos", "guia", "orienta", "barco", "lago"]) && has("faro")) {
    return { decir: txt("Mira tu brújula arriba: te digo dónde estás y cuánto te falta. El muelle está al este del prado y la barca te lleva a la isla."), accion: "faro" };
  }
  if (HAS(t, ["brilla", "luz", "magia", "hechizo", "sorpresa"]) && has("brillar")) return { decir: txt("¡Abracadabra! Un destello para ti."), accion: "brillar" };
  const docs = knowledgeDocs({ who: { ...person(), brain: { ...person().brain, knowledge: profile.knowledge } }, name: profile.name, role: profile.role });
  const hit = retrieve(text, docs, 1)[0];
  if (hit) return { decir: `Sobre eso sé esto: ${cleanLine(hit.text)}`.slice(0, 240), accion: null };
  const lines = [txt("No estoy seguro de eso, pero {lago}. ¿Te doy una pista?", { lago: profile.goals ? profile.goals.toLowerCase() : "me gusta pasear por el lago" }), txt("¡Qué buena pregunta! Dame otra vuelta por el mundo y te cuento más."), txt("Soy {name}. Si quieres, te ayudo con {paseo}.", { name: profile.name, paseo: caps.map((c) => capability(c)?.name.toLowerCase()).filter(Boolean).join(" o ") || "un paseo" })];
  let h = 0; for (const ch of text) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  return { decir: lines[h % lines.length]!, accion: null };
}

/** El contexto que se le da al cerebro: dónde está el jugador, qué misión tiene y qué se le pide. */
export function contextForPlayer(info: { heading: string; at: string; playerName: string; quest?: string | null; near?: string | null }): string {
  return [
    `${info.playerName} está en ${info.heading} (${info.at}).`,
    info.near ? `Está hablando contigo, ${info.near}.` : "",
    info.quest ? `Misión en marcha: ${info.quest}.` : "No tiene ninguna misión empezada.",
  ].filter(Boolean).join(" ");
}

export interface MastermindOptions {
  playerName: string;
  model?: CharacterModel;
  onLine(char: WorldCharacter, text: string): void;
  onAction(char: WorldCharacter, cap: string): void;
  /** Radio donde los personajes «se despiertan» y empiezan a saludar. */
  radius?: number;
  /** Cada cuántos milisegundos puede actuar un personaje por su cuenta en modo autónomo. */
  autoGap?: number;
}
/** MASTERMIND_V1 - lo que hace un personaje por su cuenta en modo autónomo. */
export interface AutonomousAct { char: WorldCharacter; cap: string; line: string }
const AUTO_LINES: Record<string, string> = {
  pista: "¿Buscas algo? Te doy una pista.",
  musica: "Voy a cambiar la música del mundo.",
  baile: "¡Me apetece bailar un rato!",
  faro: "Te oriento: mira tu brújula, te digo dónde estás.",
  brillar: "¡Un destello de magia!",
};
/** Reparte el motor de IA entre los personajes que tienes cerca: cada uno con su memoria, su RAG y sus capacidades. */
export class Mastermind {
  private chars = new Map<string, WorldCharacter>();
  private nearIds = new Set<string>();
  private memory = new Map<string, MemoryLine[]>();
  private readonly radius: number;
  private readonly autoGap: number;
  private lastAuto = -Infinity;
  private autoIndex = 0;
  constructor(private readonly opts: MastermindOptions) { this.radius = opts.radius ?? 16; this.autoGap = opts.autoGap ?? 24_000; }

  setCharacters(list: readonly WorldCharacter[]): void {
    const keep = new Set(list.map((c) => c.id));
    this.chars = new Map(list.map((c) => [c.id, c]));
    for (const id of [...this.nearIds]) if (!keep.has(id)) this.nearIds.delete(id);
    for (const id of [...this.memory.keys()]) if (!keep.has(id)) this.memory.delete(id);
  }
  get characters(): WorldCharacter[] { return [...this.chars.values()]; }
  /** Los que están lo bastante cerca como para contestar con todo su cerebro. */
  near(player: { x: number; z: number }): { char: WorldCharacter; distance: number }[] {
    return [...this.chars.values()].map((char) => ({ char, distance: Math.hypot(char.x - player.x, char.z - player.z) }))
      .filter((x) => x.distance <= (x.char.radio ?? this.radius)).sort((a, b) => a.distance - b.distance);
  }
  nearest(player: { x: number; z: number }, radius = 20): WorldCharacter | null {
    let best: { char: WorldCharacter; d: number } | null = null;
    for (const char of this.chars.values()) { const d = Math.hypot(char.x - player.x, char.z - player.z); if (d <= Math.min(radius, char.radio ?? radius) && (!best || d < best.d)) best = { char, d }; }
    return best?.char ?? null;
  }
  /** Se llama a menudo: devuelve los que acaban de entrar en tu radio (para saludar) y olvida a los que se fueron. */
  approach(player: { x: number; z: number }): WorldCharacter[] {
    const near = this.near(player), ids = new Set(near.map((x) => x.char.id));
    const fresh: WorldCharacter[] = [];
    for (const { char } of near) if (!this.nearIds.has(char.id)) { this.nearIds.add(char.id); fresh.push(char); }
    for (const id of [...this.nearIds]) {
      const char = this.chars.get(id); if (!char) { this.nearIds.delete(id); continue; }
      if (!ids.has(id) && Math.hypot(char.x - player.x, char.z - player.z) > (char.radio ?? this.radius) * 1.7) this.nearIds.delete(id);
    }
    return fresh;
  }
  greeting(char: WorldCharacter): string {
    if (char.saludo !== undefined) return txtDato(char.saludo);
    const caps = profileOf(char).capabilities.map((c) => capability(c)?.name.toLowerCase()).filter(Boolean);
    const extra = caps.length ? (" " + `Puedo ${caps.slice(0, 2).join(" o ")}.`) : "";
    return `¡Hola, ${this.opts.playerName}! Soy ${char.name}, ${char.role.toLowerCase()}.${extra} Habla conmigo cuando quieras.`;
  }
  /** Modo autónomo: el personaje más cercano con capacidades hace algo por su cuenta cada `autoGap` ms. */
  autonomous(player: { x: number; z: number }, now: number, quest?: string | null): AutonomousAct | null {
    if (now - this.lastAuto < this.autoGap) return null;
    const near = this.near(player).filter((x) => x.char.brain === "ia" && profileOf(x.char).capabilities.length > 0);
    const first = near[0]; if (!first) return null;
    const char = first.char, caps = profileOf(char).capabilities;
    // Con una misión en marcha, la pista va primero; si no, se reparten las demás capacidades.
    const pool = quest && caps.includes("pista") ? ["pista", ...caps.filter((c) => c !== "pista")] : caps.filter((c) => c !== "pista");
    const usable = pool.length ? pool : caps;
    const cap = usable[this.autoIndex % usable.length]!;
    this.autoIndex = (this.autoIndex + 1) % usable.length;
    this.lastAuto = now;
    return { char, cap, line: AUTO_LINES[cap] ?? `${char.name} hace algo especial.` };
  }
  history(id: string): MemoryLine[] { return this.memory.get(id) ?? []; }
  /** Lo que se le manda al modelo o a la respuesta local, con el RAG ya buscado. */
  prepare(id: string, text: string, context: string, va = 0): (BrainRequest & { profile: CharacterProfile }) | null {
    const char = this.chars.get(id); if (!char) return null;
    const profile = profileOf(char), past = this.history(id);
    const docs = [...knowledgeDocs(char), ...past.map((m, i) => ({ id: `m-${i}`, text: m.texto })), { id: "ctx", text: context }];
    const rag = retrieve(text, docs, 3).map((h) => h.text);
    return { profile, message: text, history: past, capabilities: [...profile.capabilities, ...CUERPO], context: [context, guionEnContexto(char.who.etapas, va), ...rag].filter(Boolean).join("\n") };
  }
  async say(id: string, text: string, context: string, va = 0): Promise<BrainReply | null> {
    const char = this.chars.get(id); if (!char) return null;
    const clean = text.trim().slice(0, 600); if (!clean) return null;
    const req = this.prepare(id, clean, context, va); if (!req) return null;
    let reply: BrainReply;
    // Todos piensan, también los de rutina sencilla: la rutina es solo lo que hace su cuerpo.
    if (!this.opts.model) reply = localAnswer(req.profile, clean, req.context);
    else {
      try { reply = parseBrainReply(await this.opts.model(req), req.capabilities); }
      catch { reply = localAnswer(req.profile, clean, req.context); }
    }
    const memory = [...req.history, { dice: "jugador" as const, texto: clean }, { dice: "personaje" as const, texto: reply.decir }].slice(-10);
    this.memory.set(id, memory);
    this.opts.onLine(char, reply.decir);
    if (reply.accion) this.opts.onAction(char, reply.accion);
    return reply;
  }
  /** Guarda una frase dicha por otro jugador de la sala, para que el personaje la recuerde. */
  remember(id: string, line: MemoryLine): void {
    if (!this.chars.has(id)) return;
    this.memory.set(id, [...this.history(id), line].slice(-10));
  }
}
