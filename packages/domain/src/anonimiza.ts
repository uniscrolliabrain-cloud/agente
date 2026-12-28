// ANONIMIZADOR_V1 - quita de un texto lo que señala a una persona antes de que salga del espacio de su cliente.
//
// Correos, teléfonos, documentos, cuentas, tarjetas, direcciones de internet con datos y los nombres que se le digan.
// Mismo dato, misma marca («Persona 1»): se entiende la conversación sin saber de quién es. No guarda la correspondencia.
// No promete más de lo que hace: un nombre que nadie le ha dicho y que no se presenta como tal puede quedar.
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Una letra, con o sin tilde. */
const loose = (word: string) => Array.from(plain(word)).map((c) => ({ a: "[aáàä]", e: "[eéèë]", i: "[iíìï]", o: "[oóòö]", u: "[uúùü]", n: "[nñ]", c: "[cç]" } as Record<string, string>)[c] ?? escape(c)).join("\\p{M}*");
const RULES: [string, RegExp][] = [
  ["Correo", /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu],
  ["Enlace", /\bhttps?:\/\/[^\s<>"')]+/giu],
  ["Cuenta", /\b[A-Z]{2}\d{2}(?:[ -]?[A-Z0-9]{4}){3,7}(?:[ -]?[A-Z0-9]{1,3})?\b/gu],
  ["Tarjeta", /\b(?:\d[ -]?){15,18}\d\b/gu],
  ["Documento", /\b(?:[XYZ][ -]?\d{7}|\d{8})[ -]?[A-Z]\b|\b[ABCDEFGHJNPQRSUVW][ -]?\d{7}[0-9A-J]\b/giu],
  ["Teléfono", /(?<![\p{L}\p{N}.,€$-])(?:\+|00)?\d(?:[ .()-]{0,2}\d){8,13}(?![\p{L}\p{N}€%]|[.,]\d)/gu],
];
/** «Me llamo…», «soy…»: quien se presenta. Solo con mayúscula, para no llevarse palabras corrientes. */
const PRESENTA = /(?<=(?:[Mm]e llamo|[Mm]i nombre es|[Ss]e llama|[Ss]eñora?|[Dd]oña|[Dd]on|[Ss]ra?\.)\s+)\p{Lu}[\p{L}'’-]+(?:\s+(?:de\s+(?:la\s+|los\s+)?|del\s+)?\p{Lu}[\p{L}'’-]+){0,3}/gu;

export function anonimiza(text: string, names: readonly string[] = []): string {
  const marks = new Map<string, string>(), counts = new Map<string, number>();
  const mark = (kind: string, value: string) => {
    const key = `${kind}:${kind === "Persona" ? plain(value) : value.toLowerCase().replace(/[\s.()-]/g, "")}`; let out = marks.get(key);
    if (!out) { const n = (counts.get(kind) ?? 0) + 1; counts.set(kind, n); out = `[${kind} ${n}]`; marks.set(key, out); }
    return out;
  };
  let out = text;
  for (const [kind, rule] of RULES) out = out.replace(rule, (hit) => mark(kind, hit));
  // El nombre entero antes que sus trozos; cada trozo cuenta como la misma persona.
  const known = [...new Set([...names, ...(out.match(PRESENTA) ?? [])].map((n) => n.trim()).filter((n) => n.length > 2))].sort((a, b) => b.length - a.length);
  for (const name of known) {
    const parts = name.split(/\s+/).filter((p) => p.length > 2 && !/^(?:del|de|la|los|las|san|hotel|bar|casa)$/i.test(p)), found = mark.bind(null, "Persona", name);
    for (const [i, piece] of [name, ...parts].entries()) {
      const rule = new RegExp(`(?<![\\p{L}\\p{N}\\[])${piece.split(/\s+/).map(loose).join("\\s+")}(?![\\p{L}\\p{N}])`, i === 0 ? "giu" : "gu");
      // Un trozo suelto («Sol», «Rosa») solo se quita escrito como nombre.
      out = i === 0 ? out.replace(rule, () => found()) : out.replace(new RegExp(rule.source, "giu"), (hit) => /^\p{Lu}/u.test(hit) ? found() : hit);
    }
  }
  return out;
}
/** Igual para algo con forma de datos: se limpian los textos, no las claves ni los números. */
export function anonimizaTodo<T>(value: T, names: readonly string[] = []): T {
  const seen = (v: unknown): unknown => typeof v === "string" ? anonimiza(v, names) : Array.isArray(v) ? v.map(seen) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, seen(x)])) : v;
  return seen(value) as T;
}
