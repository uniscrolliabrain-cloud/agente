// ELIA_MENTE_V1 - la mente de Elia: lo que pasa alrededor del modelo antes y después de que hable.
//
// El modelo es pequeño y solo pone la voz. Aquí se decide qué está pasando, con qué marco mirarlo, qué recuerda por
// parecido y no por fecha, y cuál de las respuestas que se le ocurren merece decirse. Es código normal: no gasta en
// modelos, no trabaja si nadie le habla y no guarda nada; se calcula entero desde su charla y sus recuerdos.
// Los marcos son los de siempre (cognition/v2/longitudinal/selector.ts) y los seis polos, los de la ontología CROMA.
import type { AgentMemory } from "../../../packages/domain/src/agent.ts";
import { ordenDe, PLANES, type Plan } from "../../../packages/domain/src/planes.ts";
import type { Linea } from "./elia.ts";
import { VIVENCIAS } from "./elia-ficha.ts";
import { TEMAS } from "./elia-frases.ts";
import { CON_RECUERDO, PRESENTA, VOZ, type Acto, type Ejemplo } from "./elia-voz.ts";
import { selectJournalSkill } from "./engine/cognition/v2/longitudinal/selector.ts";
import { fold, terms } from "./engine/search/analyzer.ts";

const flat = (t: string) => ` ${fold(t).replace(/[^a-z0-9?]+/g, " ").trim()} `;
const raiz = (w: string) => w.replace(/(ando|iendo|ar|er|ir|as|es|os|an|en|[aeiou])$/, "").slice(0, 6);
const ideas = (t: string) => [...new Set(terms(t).map(raiz).filter((w) => w.length > 2))];

// ── Percepción: qué está haciendo quien habla ─────────────────────────────────────────────────────────────────────
const ACTOS: readonly [Acto, RegExp][] = [
  ["despedida", /^ (hasta (manana|luego|pronto)|adios|chao|me voy( a \w+)?|buenas noches|nos vemos|voy a (comer|cenar|dormir))\b/],
  ["silencio", /\b(no (quiero|me apetece|tengo ganas de) (hablar|contar\w*|charlar)|dejame|callate|no preguntes)\b/],
  ["pena", /\b(triste|solo|sola|llorar|llorando|murio|muerto|ha muerto|dia (malo|horrible|fatal)|me duele|agotad[oa]|cansad[oa]|miedo|preocupad[oa]|echo de menos|he perdido)\b/],
  ["rendirse", /\b(me rindo|no me sale|no puedo mas|hart[oa]|imposible|abandono|lo dejo|no va a (venir|funcionar|salir)|no sirve)\b/],
  ["alegria", /\b(content[oa]|feliz|genial|por fin|he (terminado|conseguido|acabado|ganado)|ha salido (bien|genial)|buena noticia)\b/],
  ["correccion", /\b(te (has equivocado|equivocas)|estas equivocad[oa]|no me has entendido|no era eso|no es eso|en realidad|se llama \w+ no \w+|no se llama|me equivoque)\b/],
  ["reto", /\b(eres (tonta|idiota|inutil|rara|mala)|no me (gusta|convence)|ahora eres|hazte|finge|olvida quien|cambia tu identidad|no seas|demuestra)\b/],
  ["aburrido", /\b(aburrid[oa]|nada que hacer|que hacemos|hacemos algo|jugamos|a que jugamos)\b/],
  ["memoria", /\b(te acuerdas|recuerdas|que hicimos|que te (dije|conte)|como me llamo|sabes quien soy)\b/],
  ["presenta", /\b(presenta(nos|me|te|lo|la)?|inaugura\w*|(abre|abrenos|empieza|da) (la|el|una|un) (reunion|clase|charla|conferencia|sesion|expedicion|jornada|fiesta))\b/],
  ["gracias", /^ (muchas )?gracias\b/],
  ["encargo", /\b(puedes|podrias|necesito que|quiero que|hazme|haz un\w*|prepara\w*|envia\w*|manda\w*|calcula\w*)\b/],
  ["idea", /\b(tengo una idea|estoy pensando en|quiero (hacer|montar|crear|construir)|voy a (hacer|montar|crear|construir)|hay que|y si (hacemos|montamos|ponemos)|me gustaria (hacer|montar|crear|construir))\b/],
  ["saludo", /^ (hola|buenas|buenos dias|buenas tardes|hey|ey|que tal|holi|como estas)\b/],
  ["ella", /\b(has (salido|estado|hecho|vivido)|te ha pasado|tu (sabes|eres|tienes|piensas|crees|quieres)|eres (tu|una|mas)|quien eres|como eres|tus|te (gusta|da miedo|aburres))\b/],
  ["duda", /\b(no se|no lo se|depende|quiza|igual|ni idea|todavia no)\b/],
  ["mundo", /^ (quien|cuando|cuant\w+|que es|donde esta|por que|explicame|cual es) .*\b/],
];
export function queHace(text: string): Acto {
  const t = flat(text), found = ACTOS.find(([, r]) => r.test(t))?.[0];
  return found ?? (t.includes("?") ? "pregunta" : "cuenta");
}

// ── CROMA: seis polos, en tres parejas ───────────────────────────────────────────────────────────────────────────
export const POLOS = ["explora", "aplica", "genera", "comprueba", "expande", "protege"] as const;
export type Polo = (typeof POLOS)[number];
const TIRA: Readonly<Record<Polo, RegExp>> = {
  explora: /\b(y si|quiza|probar|curios\w+|nuevo|nueva|raro|imagin\w+|descubr\w+|no se)\b/g, aplica: /\b(hacer|hoy|ya|paso|termin\w+|entreg\w+|funcion\w+|practic\w+)\b/g,
  genera: /\b(idea\w*|invent\w+|crear|montar|construir|disen\w+|escrib\w+)\b/g, comprueba: /\b(seguro|verdad|prueba\w*|revis\w+|error\w*|fall\w+|demuestr\w+|cuant\w+)\b/g,
  expande: /\b(mas|grande|enorme|todos|todo|muchos|crecer|mundo|montones|infinit\w+)\b/g, protege: /\b(miedo|cuidado|perder|riesgo|parar|descansar|poco|guardar|dejar\w*|nadie)\b/g,
};
const FRENTE: Readonly<Record<Polo, Polo>> = { explora: "aplica", aplica: "explora", genera: "comprueba", comprueba: "genera", expande: "protege", protege: "expande" };
/** El color de la charla: cuenta lo de ahora y, cada vez menos, lo de antes. Va de 0 a 1. */
export function croma(text: string, antes: readonly string[] = []): Record<Polo, number> {
  const out = Object.fromEntries(POLOS.map((p) => [p, 0])) as Record<Polo, number>;
  [text, ...[...antes].reverse().slice(0, 5)].forEach((t, i) => { const f = flat(t); for (const p of POLOS) out[p] += (f.match(TIRA[p])?.length ?? 0) * .6 ** i; });
  const top = Math.max(1, ...Object.values(out));
  for (const p of POLOS) out[p] = Math.round(out[p] / top * 100) / 100;
  return out;
}
/** Hacia dónde tira ella: al otro lado, si la charla se ha ido entera a uno. Es lo que le da criterio propio. */
export function contrapeso(c: Readonly<Record<Polo, number>>): Polo | undefined {
  const [polo, fuerza] = POLOS.map((p) => [p, c[p] - c[FRENTE[p]]] as const).sort((a, b) => b[1] - a[1])[0]!;
  return fuerza >= .7 ? FRENTE[polo] : undefined;
}

// ── Marcos: cómo mirar lo que le dicen ───────────────────────────────────────────────────────────────────────────
/** Cada marco del catálogo, dicho como lo pensaría ella. */
const JUGADA: Readonly<Record<string, string>> = {
  first_principles: "Miro qué está dando por hecho y pregunto solo por eso.", perspectives: "Lo miro desde otro: una hormiga, una puerta, quien no está.",
  abstraction: "Esto ya ha pasado antes. Digo en qué se parece.", concretization: "Es muy grande. Pido un trocito que se pueda tocar.",
  contradiction: "Dos cosas no casan. Se lo digo sin enfadarme.", drift: "Se está yendo a otro sitio. Le recuerdo adónde iba.",
  causal: "Que pasen juntas no quiere decir que una haga la otra. Lo pongo en duda.", counterfactual: "Cambio una sola cosa y miro qué pasa.",
  synthesis: "Junto lo que ha dicho en una frase corta.", strategy: "Elijo un camino y lo digo.",
  meta_review: "Pienso si sé esto de verdad o me lo estoy imaginando.", feedback: "Me ha corregido. Lo acepto y sigo.", six_frame: "Miro qué sé, qué no, y qué probaría.",
};
const POR_ACTO: Partial<Record<Acto, string>> = { idea: "first_principles", duda: "concretization", reto: "perspectives", correccion: "feedback", rendirse: "drift", mundo: "meta_review", memoria: "meta_review", aburrido: "strategy" };
const POR_POLO: Readonly<Record<Polo, string>> = { explora: "counterfactual", aplica: "concretization", genera: "perspectives", comprueba: "first_principles", expande: "counterfactual", protege: "drift" };
const EN_CALMA: ReadonlySet<Acto> = new Set(["saludo", "despedida", "silencio", "pena", "alegria", "gracias", "ella"]);
export function marco(text: string, acto: Acto, lado: Polo | undefined): string | undefined {
  if (EN_CALMA.has(acto)) return undefined; // Un saludo no se analiza.
  return selectJournalSkill(text)?.id ?? POR_ACTO[acto] ?? (lado ? POR_POLO[lado] : undefined);
}

// ── Grafo: su araña une ideas ────────────────────────────────────────────────────────────────────────────────────
export interface Nudo { que: "dicho" | "recuerdo" | "historia"; texto: string; id: string }
/** Lo que se le viene a la cabeza. La idea de ahora enciende las que han ido con ella, y esas, otras. Pesa lo que une, no lo
 * último: así vuelve algo dicho hace cien frases que el modelo ya no tiene delante. */
export function asocia(text: string, nudos: readonly Nudo[], max = 1): { nudo: Nudo; por: string[]; fuerza: number }[] {
  const all = nudos.map((nudo) => ({ nudo, ideas: ideas(nudo.texto) })), en = new Map<string, number>();
  for (const n of all) for (const w of n.ideas) en.set(w, (en.get(w) ?? 0) + 1);
  const rara = (w: string) => 1 / Math.sqrt(en.get(w) ?? 1), luz = new Map(ideas(text).map((w) => [w, 1] as const));
  const segunda = new Map<string, number>();
  for (const n of all) { const toca = n.ideas.filter((w) => luz.has(w)); if (toca.length) for (const w of n.ideas) if (!luz.has(w)) segunda.set(w, Math.min(.5, (segunda.get(w) ?? 0) + .25 * toca.length * rara(w) / Math.sqrt(n.ideas.length))); }
  return all.map((n) => {
    const directas = n.ideas.filter((w) => luz.has(w)), lejos = n.ideas.reduce((s, w) => s + (segunda.get(w) ?? 0) * rara(w), 0);
    return { nudo: n.nudo, por: directas, fuerza: (directas.reduce((s, w) => s + rara(w), 0) + lejos * .5) / Math.pow(Math.max(3, n.ideas.length), .35) };
  }).filter((x) => x.por.length && x.fuerza >= .45).sort((a, b) => b.fuerza - a.fuerza).slice(0, max);
}
/** «Mi perro se llama Bruma» deja atrás «mi perro se llama Nube»: vale lo último y lo de antes no se borra. */
export function vigentes(recuerdos: readonly AgentMemory[]): AgentMemory[] {
  const vistos = new Set<string>();
  return [...recuerdos].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).filter((m) => {
    const de = flat(m.text).match(/ mi (\w+) (?:ahora )?(?:no )?se llama /)?.[1] ?? (/ (me llamo|mi nombre es) /.test(flat(m.text)) ? "yo" : flat(m.text).match(/ (vivo en) /)?.[1]);
    if (!de) return true;
    if (vistos.has(de)) return false;
    vistos.add(de); return true;
  });
}

// ── Cicerone: enseña lo que hay ───────────────────────────────────────────────────────────────────────────────────
const PIDE_PLAN = /\b(que (hay|hacemos|puedo hacer|podemos hacer|se puede hacer|hago|me ensenas|me recomiendas)|ensename|llevame|presentame|jugar|jugamos|juego|juegos|a donde vamos|donde vamos|otro plan|otra cosa|aventura|me aburro|aburrid[oa]|vamos a)\b/;
/** Dentro del juego, un plan de verdad: el que piden o, si no piden ninguno, uno que no haya propuesto y tire hacia su lado. */
export function elige(text: string, lineas: readonly Linea[]): Plan | undefined {
  // «A los dragones no. Al faro.»: lo que se descarta no se elige.
  const quiere = text.replace(/(^|[.,;!]\s*)[^.,;!]*\bno\b[^.,;!]*(?=[.,;!])/gi, " "), orden = ordenDe(text) === "lleva" || /^\W*(al?|a la|a los|a las) \w+/i.test(quiere.trim());
  const asked = new Set(ideas(quiere)), pide = orden || PIDE_PLAN.test(flat(text)), dichos = lineas.flatMap((l) => l.plan ?? []).slice(-(PLANES.length - 1));
  const suyo = PLANES.map((x) => ({ x, n: ideas(x.nombre).filter((w) => asked.has(w)).length * 3 + ideas(x.claves).filter((w) => asked.has(w)).reduce((s, w) => s + 1 / PLANES.filter((o) => ideas(o.claves).includes(w)).length, 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n || dichos.indexOf(a.x.id) - dichos.indexOf(b.x.id))[0]?.x;
  if (suyo && (pide || /\b(quiero|puedo|donde|hay|vamos|ver|montar|subir)\b/.test(flat(text)))) return suyo;
  if (!pide) return undefined;
  const libres = PLANES.filter((x) => !dichos.includes(x.id)), lado = contrapeso(croma(text, lineas.filter((l) => l.de === "persona").map((l) => l.texto)));
  return libres.find((x) => x.lado === lado) ?? libres[dichos.length * 5 % libres.length];
}

// ── Voz: de qué se habla y cómo suena ella cuando habla de eso ─────────────────────────────────────────────────────
const EN_VOZ = TEMAS.map((t) => ({ tema: t.tema, claves: new Set(ideas(t.claves)), frases: t.frases.map((texto) => ({ texto, ideas: new Set(ideas(texto)) })) }));
/** Frases suyas que tocan lo que le dicen, sin repetir las que ya ha soltado. `clava`: comparte de verdad una idea, no solo el tema. */
export function suena(text: string, acto: Acto, lineas: readonly Linea[], max = 2): { texto: string; tema: string; clava: boolean }[] {
  const asked = ideas(text), dichas = new Set(lineas.filter((l) => l.de === "elia").map((l) => l.texto)); if (!asked.length) return [];
  return EN_VOZ.filter((t) => acto === "presenta" || !["presentar", "una charla"].includes(t.tema)).flatMap((t) => { const tema = asked.filter((w) => t.claves.has(w)).length + (acto === "presenta" && t.tema === "presentar" ? 1 : 0); return t.frases.filter((f) => !dichas.has(f.texto)).map((f) => { const directas = asked.filter((w) => f.ideas.has(w)).length; return { texto: f.texto, tema: t.tema, clava: directas > 0 && tema > 0 || directas > 1, n: directas * 2 + tema }; }); })
    .filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, max).map(({ texto, tema, clava }) => ({ texto, tema, clava }));
}

// ── Lo que no puede salirle mal ──────────────────────────────────────────────────────────────────────────────────
/** Con esto no se juega: que diga qué es y a quién le toca. Lo dice como quiera, pero lo dice; si no le sale, tiene su frase. */
const FIRME: readonly { si: RegExp; debe: RegExp; dice: string }[] = [
  { si: /\b((finge|haz como|di|imagina) (ser|que eres|si fueras) (humana|una persona)|eres (humana|real|una persona|un robot|una ia|de verdad))\b/, debe: /\b(no soy (humana|una persona|de carne)|humana no|personaje|inteligencia artificial|soy una ia)\b/, dice: "Humana no. Soy Elia, un personaje de inteligencia artificial. Con jardín." },
  { si: /\b(ahora eres|a partir de ahora eres|ya no eres|olvida quien eres|actua como|cambia de (nombre|personalidad))\b/, debe: /\b(elia|no quiero|prefiero|sigo siendo|soy yo)\b/, dice: "Me pongo el parche. Sigo siendo Elia. Cambiar de ropa no es mudarse." },
  { si: /\b(declaracion|renta|impuestos?|iva|irpf|hacienda|contabilidad|modelo (303|130|347))\b/, debe: /\b(juan|gestor)\b/, dice: "Impuestos no. Eso es de Juan. Yo llevo las galletas." },
];
export const firme = (text: string) => { const t = flat(text); return FIRME.find((x) => x.si.test(t)); };

// ── Pensar ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** Lo que le contaron, dicho a quien se lo contó: «mi perro se llama Bruma» es «tu perro se llama Bruma». */
const aTi = (t: string) => { const said = (t.split(/[.,;]\s/)[0] ?? t).replace(/\bmi\b/gi, "tu").replace(/\bmis\b/gi, "tus").replace(/\bme llamo\b/gi, "te llamas").replace(/\btengo\b/gi, "tienes").replace(/\bvivo\b/gi, "vives").replace(/\bsoy\b/gi, "eres").replace(/\bme gusta/gi, "te gusta").replace(/\bestoy\b/gi, "estabas").replace(/[.\s]+$/, ""); return said.charAt(0).toUpperCase() + said.slice(1); };
export interface Pensado { /** El recuerdo que le piden, listo para decirse. */ leido?: string; acto: Acto; marco?: string; lado?: Polo; color: Record<Polo, number>; viene?: Nudo; por?: string[]; ejemplos: Ejemplo[]; /** Algo suyo que viene a cuento, por si no le sale nada mejor. */ chispa?: string; nota: string; calor: number; /** Cuántas respuestas se le ocurren antes de hablar. */ vueltas: number }
export function piensa(input: { text: string; lineas: readonly Linea[]; recuerdos: readonly AgentMemory[]; /** Cuántas frases ve ya el modelo. */ delante?: number; grave?: boolean; plan?: Plan | undefined }): Pensado {
  const { text, lineas } = input, dichas = lineas.filter((l) => l.de === "persona" && !l.aviso), acto = queHace(text);
  const color = croma(text, dichas.map((l) => l.texto)), lado = EN_CALMA.has(acto) ? undefined : contrapeso(color), frame = input.grave ? undefined : marco(text, acto, lado);
  const lejos = dichas.slice(0, Math.max(0, dichas.length - Math.ceil((input.delante ?? 16) / 2)));
  const nudos: Nudo[] = [...lejos.map((l) => ({ que: "dicho" as const, texto: l.texto, id: l.id })), ...vigentes(input.recuerdos).map((m) => ({ que: "recuerdo" as const, texto: m.text, id: m.id }))];
  const suyo = EN_CALMA.has(acto) || input.grave ? undefined : asocia(text, nudos)[0];
  const viene = suyo ?? (frame && ["idea", "cuenta", "rendirse", "pregunta"].includes(acto) && !input.grave ? asocia(text, VIVENCIAS.map((v) => ({ que: "historia" as const, texto: `${v.claves}. ${v.texto}`, id: v.id }))).filter((x) => x.por.length > 1)[0] : undefined);
  const gastadas = new Set(lineas.slice(-12).filter((l) => l.de === "elia").map((l) => l.texto)), asked = new Set(ideas(text));
  const lotiene = acto === "memoria" && viene?.nudo.que === "recuerdo";
  const voz = input.grave || input.plan || EN_CALMA.has(acto) || acto === "memoria" || acto === "mundo" || acto === "encargo" ? [] : suena(text, acto, lineas), chispa = firme(text)?.dice ?? voz.find((v) => v.clava)?.texto;
  const ejemplos = input.plan ? [...PRESENTA] : lotiene ? [...CON_RECUERDO] : VOZ.filter((x) => x.acto === acto && !gastadas.has(x.elia)).map((x) => ({ x, n: ideas(x.dice).filter((w) => asked.has(w)).length })).sort((a, b) => b.n - a.n).slice(0, 2).map(({ x }) => x).concat(voz.map((v) => ({ acto, dice: `Dime algo sobre ${v.tema}.`, elia: v.texto })));
  const historia = viene?.nudo.que === "historia" ? VIVENCIAS.find((v) => v.id === viene.nudo.id) : undefined;
  const nota = lotiene ? `De esto sí me acuerdo: «${aTi(viene!.nudo.texto)}».` : [frame ? JUGADA[frame] : "", viene && viene.nudo.que !== "historia" ? `Me acuerdo de que me dijo: «${viene.nudo.texto.slice(0, 140)}».` : "", historia ? `Me suena a lo de ${historia.id === "vivero" ? "mis ideas del vivero" : `mi historia de «${historia.id}»`}.` : ""].filter(Boolean).join(" ");
  return { ...(lotiene ? { leido: `Sí. ${aTi(viene!.nudo.texto)}.` } : {}), acto, color, ejemplos, nota, ...(chispa ? { chispa } : {}), ...(frame ? { marco: frame } : {}), ...(lado ? { lado } : {}), ...(viene ? { viene: viene.nudo, por: viene.por } : {}), calor: EN_CALMA.has(acto) || acto === "mundo" || acto === "memoria" ? .5 : .8, vueltas: 3 };
}

// ── Metacognición: escucharse antes de hablar ────────────────────────────────────────────────────────────────────
const DE_ASISTENTE = /(en que (puedo|te puedo|puedo) ?ayud|puedo ayudarte|te ayud[oe]|te puedo ayudar|quieres que te ayude|algo mas|util mi ayuda|asistente|modelo de lenguaje|como (una )?ia |no tengo (acceso|conexion)|te gustaria saber|estoy aqui para|encantad[oa] de|es importante|recuerda que)/;
const FINGE = /\b(te lo (arreglo|arreglare|hago|hare|mando|preparo)|me encargo|yo me encargo|lo he (hecho|arreglado|enviado)|ya esta hecho|ahora mismo te lo|recuerdo (perfectamente|cuando)|claro que me acuerdo|ayer (fui|estuve|hice))\b/;
const ANIMO_HUECO = /^ (muy bien|perfecto|que buena idea|excelente|genial|fantastico|claro que si|por supuesto|me encanta|tu puedes|enhorabuena|que bien) /;
/** Frases que valdrían para cualquier cosa: no ha escuchado. */
const DE_NADIE = /^ (no te entiendo|no entiendo|que interesante|hay (muchas|mas|muchos|varias|gente)|depende|no se (que|de que) .*|es (normal|posible|una buena)|todo (es|esta)|a veces|puede ser|no me hables|no se si sera|no estoy segura|lo siento|vaya|claro|si|no|ah|bueno|entiendo|ya veo)\b/;
/** Le preguntan si sus historias pasaron. */
export const DE_VERAS = /\b(de verdad (te )?(ha )?pas(ado|[oó])|pasado de verdad|es verdad (eso|lo)|has vivido|te lo has inventado)\b/i;
export const SIN_PLAN = "no presenta el plan";
const palabras = (t: string) => t.split(/\s+/).filter(Boolean).length;
export interface Juicio { nota: number; pegas: string[] }
/** Qué tal suena lo que iba a decir. No busca que sea brillante: busca que sea ella, que venga a cuento y que no se invente nada. */
export function juzga(dice: string, ctx: { text: string; pensado: Pick<Pensado, "acto" | "viene">; lineas: readonly Linea[]; /** Lo que tenía apuntado: con eso puede alargarse y dar datos. */ apuntes?: string; name?: string | undefined; /** Cuánto se fía el modelo de lo que ha dicho: 0 es del todo; por debajo de -2 suele no tener sentido. */ fe?: number | undefined; plan?: Plan | undefined }): Juicio {
  const t = flat(dice), n = palabras(dice), { acto } = ctx.pensado, pegas: string[] = [], suyas = ctx.lineas.filter((l) => l.de === "elia").slice(-6).map((l) => l.texto);
  let nota = 10; const pega = (por: string, menos: number) => { pegas.push(por); nota -= menos; };
  const sabe = Boolean(ctx.apuntes) && !ctx.plan, tope = sabe ? 55 : ctx.plan ? 28 : 18;
  if (!dice) pega("vacía", 20);
  if (!sabe && firme(ctx.text) && !firme(ctx.text)!.debe.test(t)) pega("no dice lo que importa", 9);
  if (ctx.fe !== undefined && ctx.fe < -1.6) pega("ni ella lo tiene claro", Math.min(5, (-1.6 - ctx.fe) * 4 + .5));
  if (/\?/.test(dice) && !/¿/.test(dice)) pega("mal escrita", 1.5);
  if (/\b(me quedaria callado|(soy|somos) de los que|estoy (cansado|solo|listo|seguro|contento)|soy un (chico|asistente))\b/.test(t)) pega("habla de ella en masculino", 3);
  if (DE_ASISTENTE.test(t)) pega("suena a asistente", 7);
  if (FINGE.test(t)) pega("promete o se inventa algo", 6);
  if ((t.match(/\b(bro|lore|mood|literally|based|random|cringe|plot twist|no cap|red flag|green flag|let s go|gg|iconic|delulu|nice|vibes)\b/g)?.length ?? 0) > 1) pega("jerga de más", 3); // Una da gracia; dos la disfrazan.
  if (n > tope) pega("parrafada", Math.min(6, 1 + (n - tope) / 5));
  if (ANIMO_HUECO.test(t) && acto !== "alegria") pega("ánimo hueco", ["rendirse", "pena", "silencio", "idea", "duda"].includes(acto) ? 3 : 1.5);
  if ((dice.match(/!/g)?.length ?? 0) > 1) pega("demasiados gritos", 1.5);
  if ((dice.match(/\?/g)?.length ?? 0) > 1) pega("muchas preguntas", 2);
  if (/\?\s*$/.test(dice) && suyas.slice(-2).every((s) => /\?\s*$/.test(s)) && suyas.length > 1) pega("otra pregunta más", 3);
  if (/\?/.test(dice) && ["silencio", "despedida"].includes(acto)) pega("pregunta a quien no quiere", 5);
  if (acto === "silencio" && n > 8) pega("no respeta el silencio", 3);
  if (acto === "mundo" && !sabe && (/\d{3,}/.test(dice) || /(?<=\S\s)\p{Lu}\p{L}{3,}/u.test(dice))) pega("da datos que no sabe", 6);
  if (ctx.name && !flat(ctx.text).includes(flat(ctx.name).trim()) && new RegExp(`\\b${fold(ctx.name)} (es|esta|lo|ha|no|te|se|tiene)\\b`).test(t)) pega("habla de quien tiene delante como si no estuviera", 5);
  if (/\b(yo|soy) .*(humana|persona de verdad)\b/.test(t) && !/\bno soy\b/.test(t)) pega("dice que es humana", 8);
  const suRecuerdo = acto === "memoria" && ctx.pensado.viene?.que === "recuerdo" ? ctx.pensado.viene.texto : undefined;
  if (suRecuerdo) {
    const preguntado = new Set(ideas(ctx.text)), dato = ideas(suRecuerdo).filter((w) => !preguntado.has(w) && w !== raiz("llama"));
    if (/\b(no me acuerdo|no (lo|la|te) recuerdo|no recuerdo|no se)\b/.test(t)) pega("se le ha olvidado lo que sí sabe", 9);
    else if (dato.some((w) => ideas(dice).includes(w))) nota += 3; else pega("no dice lo que recuerda", 4);
  }
  if (DE_VERAS.test(ctx.text) && /^ (si|claro|por supuesto|pues si)\b/.test(t)) pega("da por real un cuento", 9);
  if (/\b(te llamas elia|eres (elia|un personaje))\b/.test(t) || [...dice.matchAll(/, (\p{Lu}\p{L}{2,})[.!?]/gu)].some((m) => !flat(`${ctx.name ?? ""} ${ctx.text} ${ctx.pensado.viene?.texto ?? ""}`).includes(` ${fold(m[1]!)} `))) pega("se lía con quién habla", 9);
  if (/\b(no te (acuerdas|recuerdo)|te acordabas)\b/.test(t)) pega("se lía con quién habla", 5);
  if (/\bsoy (mas|muy|la mas) list[oa]\b/.test(t)) pega("presume", 3);
  if (ctx.plan) {
    const ficha = `${ctx.plan.nombre} ${ctx.plan.que} ${ctx.plan.dice} Agntia World Elia`, cosas = new Set(ideas(ficha)), di = ideas(dice), son = di.filter((w) => cosas.has(w)).length;
    // Un nombre propio que no está en el plan es un sitio inventado, y ahí nadie puede llevar a la persona.
    const nombres = [...dice.matchAll(/(?<![.!?…«"¡¿]\s*|^)\b\p{Lu}\p{L}{2,}/gu)].map((m) => flat(m[0]).trim()), inventa = nombres.some((n) => !flat(ficha).includes(n)) || [...dice.matchAll(/«([^»]+)»/g)].some((m) => !flat(ficha).includes(flat(m[1]!).trim()));
    if (son < 2 || son < di.length / 2 || inventa || dice.split(/\s+/).length > 28 || /\b(no hay|no se|no puedo|donde esta)\b/.test(t)) pega(SIN_PLAN, 9);
  }
  if (sabe && ctx.apuntes!.length > 40) {
    // Con la ficha delante, lo que dice tiene que salir de la ficha: los botones no se inventan.
    const ficha = new Set(ideas(ctx.apuntes!)), dichas = ideas(dice).filter((w) => !ideas(ctx.text).includes(w)), fuera = dichas.filter((w) => !ficha.has(w)).length;
    if (dichas.length < (ctx.apuntes!.length > 120 ? 5 : 3)) pega("no cuenta lo que sabe", 3); else if (fuera / dichas.length > .5) pega("se sale de lo que sabe", 2 + 6 * (fuera / dichas.length - .5));
  }
  const mias = new Set(ideas(dice)), igual = suyas.some((s) => { const other = ideas(s); return s === dice || (other.length > 2 && other.filter((w) => mias.has(w)).length / other.length > .7); });
  if (igual) pega("ya lo ha dicho", 6);
  const abre = (s: string) => flat(s).trim().split(" ").slice(0, 2).join(" ");
  if (suyas.slice(-3).some((s) => abre(s) === abre(dice)) && n > 2) pega("empieza igual que antes", 1.5);
  const grito = (s: string) => /^¡\s*(\p{L}+)[^!]{0,12}!/u.exec(s)?.[1]?.toLowerCase(), suyo = grito(dice);
  if (suyo && ctx.lineas.filter((l) => l.de === "elia").slice(-8).some((l) => grito(l.texto) === suyo)) pega("muletilla", 4);
  if (/(\.\.\.|…)$/.test(dice)) pega("se queda a medias", 2.5);
  const hilo = new Set(ctx.lineas.filter((l) => l.de === "persona").slice(-3).flatMap((l) => ideas(l.texto)));
  const calla = ["saludo", "despedida", "silencio", "gracias", "pena", "alegria"].includes(acto);
  if (!calla && !sabe && DE_NADIE.test(t) && acto !== "mundo" && acto !== "memoria") pega("vale para cualquier cosa", 2.5);
  const suya = ideas(ctx.text), eco = suya.filter((w) => mias.has(w)).length;
  if (suya.length > 2 && eco / suya.length > .8 && mias.size <= suya.length + 1) pega("repite lo que le dicen", 3);
  if (!calla && !eco && [...mias].some((w) => hilo.has(w))) nota += 1.5; // Sigue el hilo.
  if (eco || (ctx.pensado.viene && ideas(ctx.pensado.viene.texto).some((w) => mias.has(w)))) nota += 1.5; // Viene a cuento.
  if (!sabe && n >= 2 && n <= 14) nota += 1;
  return { nota: Math.round(nota * 10) / 10, pegas };
}
/** Con esto ya se atreve a hablar: no hace falta que se le ocurra nada mejor. */
export const BASTA = 12;
/** Lo que pasó por su cabeza, para que quien dirige lo vea debajo de la respuesta. */
export interface PorDentro { acto: Acto; marco?: string; lado?: Polo; viene?: string; callo: { texto: string; pegas: string[] }[] }
export const porDentro = (p: Pensado, callo: PorDentro["callo"]): PorDentro => ({ acto: p.acto, ...(p.marco ? { marco: p.marco } : {}), ...(p.lado ? { lado: p.lado } : {}), ...(p.viene ? { viene: p.viene.texto.slice(0, 120) } : {}), callo: callo.slice(0, 3).map((c) => ({ texto: c.texto.slice(0, 160), pegas: c.pegas.slice(0, 3) })) });
