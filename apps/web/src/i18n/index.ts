// Los textos de la app en el idioma de la persona. El español del código es la clave: si falta la traducción, se ve el español.
export const IDIOMAS = { es: { nombre: "Español", local: "es-ES" }, en: { nombre: "English", local: "en-GB" }, fr: { nombre: "Français", local: "fr-FR" } } as const;
export type Idioma = keyof typeof IDIOMAS;
/** Una frase, o sus formas de plural según `Intl.PluralRules` (one, few, many, other…). */
export type Catalogo = Readonly<Record<string, string | Readonly<Record<string, string>>>>;
type Datos = Readonly<Record<string, string | number>>;
const GUARDADO = "agntia.idioma";
let actual: Idioma = "es", catalogo: Catalogo = {};

const esIdioma = (x: unknown): x is Idioma => typeof x === "string" && Object.hasOwn(IDIOMAS, x);
const pon = (t: string, d?: Datos) => d ? t.replace(/\{(\w+)\}/g, (todo, k: string) => Object.hasOwn(d, k) ? String(d[k]) : todo) : t;
/** Países por su zona horaria, sin pedir permiso de ubicación ni preguntar a nadie. */
const ZONAS: readonly (readonly [Idioma, RegExp])[] = [
  ["es", /^(Europe\/(Madrid|Andorra)|Atlantic\/Canary|Africa\/(Ceuta|Malabo)|America\/(Argentina\/.+|Buenos_Aires|Bogota|Lima|Santiago|Punta_Arenas|Caracas|Guayaquil|Montevideo|Asuncion|La_Paz|Havana|Panama|Costa_Rica|Managua|Tegucigalpa|El_Salvador|Guatemala|Santo_Domingo|Puerto_Rico|Mexico_City|Monterrey|Merida|Cancun|Tijuana|Hermosillo|Chihuahua|Ciudad_Juarez|Mazatlan|Matamoros|Ojinaga|Bahia_Banderas)|Pacific\/(Easter|Galapagos))$/],
  ["fr", /^(Europe\/(Paris|Monaco|Brussels|Luxembourg)|America\/(Martinique|Guadeloupe|Cayenne|Port-au-Prince|St_Barthelemy|Marigot|Miquelon|Montreal)|Indian\/(Reunion|Mayotte|Antananarivo)|Pacific\/(Noumea|Tahiti|Marquesas|Gambier|Wallis)|Africa\/(Abidjan|Dakar|Algiers|Tunis|Casablanca|Bamako|Ouagadougou|Niamey|Lome|Porto-Novo|Douala|Libreville|Brazzaville|Kinshasa|Bangui|Ndjamena|Conakry))$/],
];
/** IDIOMA_DE_LLEGADA_V1 - la primera vez manda el idioma del aparato; si no lo tenemos, el país. En los demás países, inglés. */
export function idiomaDeLlegada(lenguas: readonly string[], zona: string): Idioma {
  for (const l of lenguas) { const x = l.toLowerCase().split("-")[0]!; if (esIdioma(x)) return x; if (x === "ca" || x === "gl" || x === "eu") return "es"; }
  return ZONAS.find(([, z]) => z.test(zona))?.[0] ?? "en";
}
/** Lo elegido por la persona. Sin elegir, el de llegada. Abrir la app con ?idioma=en lo deja puesto. */
export function idiomaElegido(): Idioma {
  try {
    const pedido = new URLSearchParams(location.search).get("idioma");
    if (esIdioma(pedido)) localStorage.setItem(GUARDADO, pedido);
    const x = localStorage.getItem(GUARDADO); return esIdioma(x) ? x : idiomaDeLlegada(navigator.languages ?? [navigator.language], Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch { return "es"; }
}
let vuelta: Map<string, string> | null = null, formas: { lee: RegExp; pon: string; nombres: string[] }[] | null = null;
/** Se llama una vez, antes de cargar la app: así también salen traducidos los textos de las listas que se crean al importar un archivo. */
export async function cargaIdioma(cual: Idioma = idiomaElegido()): Promise<void> {
  if (cual !== "es") try { catalogo = (await import(`./catalogos/${cual}.json`) as { default: Catalogo }).default; actual = cual; } catch { catalogo = {}; actual = "es"; }
  else { catalogo = {}; actual = "es"; }
  vuelta = null; formas = null;
  if (typeof document !== "undefined") document.documentElement.lang = actual;
}
/** IDIOMA_CUENTA_V1 - si la cuenta trae idioma y no es el que está puesto, lo guarda para el siguiente arranque. Devuelve true si hace falta recargar. */
export function aplicaIdiomaDeCuenta(cual: unknown): boolean {
  if (!esIdioma(cual)) return false;
  try { localStorage.setItem(GUARDADO, cual); } catch { /* sin memoria se queda el de la carga */ }
  return cual !== actual;
}
/** Cambiar de idioma recarga la página: es lo que evita textos a medias. */
export function cambiaIdioma(cual: Idioma): void {
  localStorage.setItem(GUARDADO, cual);
  // Si la dirección lleva ?idioma=, mandaría sobre lo que se acaba de elegir.
  const aqui = new URL(location.href); aqui.searchParams.delete("idioma"); history.replaceState(history.state, "", aqui);
  location.reload();
}
/** La bandera que toca `pasos` más allá, dando la vuelta. */
export const banderaA = (desde: number, pasos: number, cuantas = Object.keys(IDIOMAS).length): number => ((desde + pasos) % cuantas + cuantas) % cuantas;
export const idioma = (): Idioma => actual;
/** Para fechas y números: `toLocaleDateString(local(), …)`. */
export const local = (): string => IDIOMAS[actual].local;
/** Una frase. `nota` separa dos usos de la misma palabra: txt("Abierto", undefined, "tienda"). */
export function txt(es: string, d?: Datos, nota?: string): string { const t = catalogo[nota ? `${nota}|${es}` : es] ?? es; return pon(typeof t === "string" ? t : es, d); }
/** Con número. La clave es la forma de varios: txtN(n, "{n} tarea", "{n} tareas"). */
export function txtN(n: number, una: string, varias: string, d?: Datos): string {
  const t = catalogo[varias], forma = new Intl.PluralRules(local()).select(n), dicho = t && typeof t !== "string" ? t[forma] ?? t.other : undefined;
  return pon(dicho ?? (n === 1 ? una : varias), { n: n.toLocaleString(local()), ...d });
}
/** De lo que se ve al español: para buscar por el nombre de un botón. Las frases con variables se quedan igual. */
export function original(dicho: string): string {
  if (actual === "es") return dicho;
  vuelta ??= new Map(Object.entries(catalogo).filter((x): x is [string, string] => typeof x[1] === "string").reverse().map(([k, v]) => [v, k.slice(k.indexOf("|") + 1)]));
  return vuelta.get(dicho) ?? dicho;
}
/** Un valor que también es un dato guardado («Por aprobar»): se traduce al pintarlo y nunca al guardarlo ni al compararlo. */
export const txtDato = (valor: string): string => { const t = catalogo[`dato|${valor}`]; return typeof t === "string" ? t : valor; };
/** Una frase ya montada que llega de fuera («Manzana: +3 créditos»): se busca por su forma entre los `dato|` con variables y se traduce también lo de dentro. */
export function txtForma(frase: string): string {
  if (actual === "es" || !frase) return frase;
  const igual = txtDato(frase); if (igual !== frase) return igual;
  formas ??= Object.entries(catalogo).flatMap(([k, v]) => { if (!k.startsWith("dato|") || !/\{\w+\}/.test(k) || typeof v !== "string") return []; const nombres: string[] = []; const lee = k.slice(5).split(/\{(\w+)\}/).map((t, i) => i % 2 ? (nombres.push(t), "(.+?)") : t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(""); return [{ lee: new RegExp(`^${lee}$`), pon: v, nombres }]; }).sort((a, b) => b.lee.source.length - a.lee.source.length);
  for (const f of formas) { const m = f.lee.exec(frase); if (m) return pon(f.pon, Object.fromEntries(f.nombres.map((n, i) => { const t = m[i + 1]!; return [n, minuscula(t)]; }))); }
  return frase;
}
/** Dentro de una frase, «manzana» también es «Manzana». */
const minuscula = (t: string): string => { const d = txtDato(t); if (d !== t) return d; const M = t.charAt(0).toUpperCase() + t.slice(1), q = txtDato(M); return q === M ? t : q.charAt(0).toLowerCase() + q.slice(1); };
const hechos = new WeakMap<object, unknown>();
/** Un contenido entero (nombres, consejos, diálogos) con sus textos traducidos. Las claves no se tocan y, en español, es el mismo objeto. */
export function datosDe<T extends object>(x: T): T {
  if (actual === "es") return x;
  const ve = (y: unknown): unknown => typeof y === "string" ? txtDato(y) : Array.isArray(y) ? y.map(ve) : y && typeof y === "object" && Object.getPrototypeOf(y) === Object.prototype ? Object.fromEntries(Object.entries(y).map(([k, z]) => [k, k === "id" ? z : ve(z)])) : y;
  if (!hechos.has(x)) hechos.set(x, ve(x)); return hechos.get(x) as T;
}
