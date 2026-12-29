// EL_LIBRO_V1 - cómo es el libro de Agntia: sus partes, sus páginas y su buscador. Sin efectos: lo usan el servidor, la pantalla y los agentes.
export const PARTES = [
  { id: "empieza", titulo: "Empieza aquí", que: "Qué es Agntia y cómo se usa" },
  { id: "apps", titulo: "Las aplicaciones", que: "Una a una, con todo lo que pone en su pantalla" },
  { id: "agentes", titulo: "Tus agentes", que: "Quién es quién y todo lo que saben hacer" },
  { id: "recetas", titulo: "Recetas", que: "Los procedimientos, paso a paso" },
  { id: "juego", titulo: "El juego", que: "Sitios, criaturas, misiones y secretos" },
  { id: "documentos", titulo: "Los documentos", que: "El manual, el mapa y lo pensado" },
  { id: "dentro", titulo: "Por dentro", que: "Cada archivo, función, ruta, aviso e interruptor" },
  { id: "garantias", titulo: "Lo que está comprobado", que: "Cada prueba automática y qué asegura" },
  { id: "historia", titulo: "Historia", que: "Qué ha ido cambiando" },
] as const;
export type ParteId = (typeof PARTES)[number]["id"];
/** `cuerpo` es texto con marcas sencillas; un enlace a otra página se escribe `[[id|texto]]`. */
export interface PaginaLibro {
  id: string; parte: ParteId; grupo: string; titulo: string; resumen: string; cuerpo: string; mira: string[];
  /** Qué aplicación abre. */ app?: string; palabras?: string;
  /** De dónde sale, `ruta` o `ruta:línea`. */ fuente?: string;
  /** Detalle técnico al final de una página para todos. */ tecnico?: string | undefined;
  /** Solo para quien fundó la empresa: explica el programa por dentro. */ interna?: true;
}
export interface Libro { version: string; hecho: string; archivos: string[]; paginas: PaginaLibro[] }
export interface Entrada { id: string; parte: ParteId; grupo: string; titulo: string; resumen: string }

const VACIAS = new Set("a al algo como con cual cuando de del desde donde el ella en entre es esa ese eso esta este esto estoy hace hacer hago funciona funcionan explica explicame hay la las le les lo los me mi mis muy no nos o para pero por porque puede puedo que quien quiero se ser si sin sirve sobre son su sus te tengo tiene tu tus un una uno y ya yo the of to is".split(" "));
const plano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");
/** «borrar», «borro» y «borrado» son la misma duda. Corta la terminación si queda bastante palabra. */
const raiz = (w: string) => { if (w.length > 3 && w.endsWith("s")) w = w.slice(0, -1); const c = w.replace(/(?:aciones|acion|iendo|ando|ados|adas|ado|ada|idos|ido|ida|ar|er|ir|a|o|e)$/, ""); return c.length >= 4 ? c : w; };
/** Palabras que cuentan: sin tildes, sin plurales y separando los nombres pegados del código. */
export function terminos(s: string): string[] {
  const out: string[] = [];
  for (const w of plano(s).replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/)) if (w.length > 1 && !VACIAS.has(w)) out.push(raiz(w));
  return out;
}
/** El peso de cada parte: ante una duda igual de buena, primero lo que está escrito para personas. */
const PESO: Record<ParteId, number> = { empieza: 1.5, apps: 1.45, agentes: 1.2, recetas: 1.2, juego: 1.15, documentos: 1, dentro: 0.85, garantias: 0.7, historia: 0.8 };
export class Buscador {
  private readonly de = new Map<string, Map<number, number>>(); private readonly largo: number[] = []; private media = 1;
  constructor(private readonly paginas: readonly PaginaLibro[]) {
    paginas.forEach((p, i) => {
      const cuenta = new Map<string, number>(), suma = (t: string, k: number) => { for (const w of terminos(t)) cuenta.set(w, (cuenta.get(w) ?? 0) + k); };
      suma(p.titulo, 9); suma(p.palabras ?? "", 5); suma(p.resumen, 3); suma(p.id, 2); suma(p.cuerpo.slice(0, 9000).replace(/\[\[[^|\]]*\|/g, " "), 1);
      let n = 0; for (const [w, k] of cuenta) { n += k; (this.de.get(w) ?? this.de.set(w, new Map()).get(w)!).set(i, k); } this.largo[i] = n;
    });
    this.media = this.largo.reduce((a, b) => a + b, 0) / Math.max(1, this.largo.length);
  }
  busca(texto: string, vale: (p: PaginaLibro) => boolean, cuantas = 20): PaginaLibro[] {
    const puntos = new Map<number, number>(), pide = [...new Set(terminos(texto))], N = this.paginas.length;
    for (const w of pide) {
      // Mientras se escribe, vale el principio de una palabra.
      const listas = this.de.has(w) ? [{ m: this.de.get(w)!, k: 1 }] : w.length > 2 ? [...this.de].filter(([x]) => x.startsWith(w)).slice(0, 40).map(([, m]) => ({ m, k: 0.5 })) : [];
      for (const { m, k } of listas) { const idf = Math.log(1 + (N - m.size + 0.5) / (m.size + 0.5)); for (const [i, f] of m) puntos.set(i, (puntos.get(i) ?? 0) + k * idf * ((f * 2.3) / (f + 1.3 * (0.35 + 0.65 * (this.largo[i]! / this.media))))); }
    }
    const junto = plano(texto).toLowerCase().trim();
    return [...puntos].filter(([i]) => vale(this.paginas[i]!)).map(([i, n]) => { const p = this.paginas[i]!, t = plano(p.titulo).toLowerCase(); return { p, n: n * PESO[p.parte] * (p.fuente?.startsWith("docs/manual/") || p.fuente?.startsWith("docs/mapa/") ? 1.25 : p.parte === "documentos" ? 0.8 : 1) * (t === junto ? 2.5 : pide.length > 0 && terminos(p.titulo).every((w) => pide.includes(w)) ? 1.5 : 1) }; }).sort((a, b) => b.n - a.n).slice(0, cuantas).map((x) => x.p);
  }
}
export const entrada = ({ id, parte, grupo, titulo, resumen }: PaginaLibro): Entrada => ({ id, parte, grupo, titulo, resumen });
/** El cuerpo sin marcas de enlace, para leerlo un agente o un ebook. */
export const sinEnlaces = (t: string) => t.replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, "$1");

/** Lo que se contesta al leer: lo usan igual el servidor y el espacio de ejemplo. `ve` decide qué páginas existen para quien pregunta. */
type Ve = (p: PaginaLibro) => boolean;
export interface Indice { hecho: string; funda: boolean; total: number; partes: { id: ParteId; titulo: string; que: string; paginas: number }[] }
export interface Parte { id: ParteId; grupos: { nombre: string; paginas: number }[]; paginas: Entrada[] }
export interface Leida extends Entrada { cuerpo: string; app?: string | undefined; tecnico?: string | undefined; fuente?: string | undefined; mira: Entrada[]; antes: Entrada | null; luego: Entrada | null }
export const indice = (l: Libro, ve: Ve, funda: boolean): Indice => { const ven = l.paginas.filter(ve); return { hecho: l.hecho, funda, total: ven.length, partes: PARTES.map((p) => ({ ...p, paginas: ven.filter((x) => x.parte === p.id).length })).filter((p) => p.paginas > 0) }; };
/** Una parte pequeña se enseña entera; en una grande se elige primero el grupo. */
export function deParte(l: Libro, ve: Ve, id: ParteId, grupo?: string): Parte {
  const mias = l.paginas.filter((p) => p.parte === id && ve(p)), grupos = new Map<string, number>(); for (const p of mias) grupos.set(p.grupo, (grupos.get(p.grupo) ?? 0) + 1);
  const sale = grupo ? mias.filter((p) => p.grupo === grupo) : mias.length <= 120 ? mias : [];
  return { id, grupos: [...grupos].map(([nombre, paginas]) => ({ nombre, paginas })), paginas: sale.map((p) => ({ ...entrada(p), resumen: p.resumen.slice(0, 140) })) };
}
export function lee(l: Libro, ve: Ve, funda: boolean, id: string): Leida | null {
  const p = l.paginas.find((x) => x.id === id); if (!p || !ve(p)) return null;
  const vecinas = l.paginas.filter((x) => x.parte === p.parte && x.grupo === p.grupo && ve(x)), i = vecinas.indexOf(p), de = (x?: PaginaLibro) => (x ? entrada(x) : null);
  return { ...entrada(p), cuerpo: p.cuerpo, app: p.app, ...(funda ? { tecnico: p.tecnico, fuente: p.fuente } : {}), mira: l.paginas.filter((m) => p.mira.includes(m.id) && ve(m)).map(entrada), antes: de(vecinas[i - 1]), luego: de(vecinas[i + 1]) };
}
