// Los textos de la app en el idioma de la persona. El español del código es la clave: si falta la traducción, se ve el español.
export const IDIOMAS = { es: { nombre: "Español", local: "es-ES" }, en: { nombre: "English", local: "en-GB" }, pt: { nombre: "Português", local: "pt-PT" } } as const;
export type Idioma = keyof typeof IDIOMAS;
/** Una frase, o sus formas de plural según `Intl.PluralRules` (one, few, many, other…). */
export type Catalogo = Readonly<Record<string, string | Readonly<Record<string, string>>>>;
type Datos = Readonly<Record<string, string | number>>;
const GUARDADO = "agntia.idioma";
let actual: Idioma = "es", catalogo: Catalogo = {};

const esIdioma = (x: unknown): x is Idioma => typeof x === "string" && Object.hasOwn(IDIOMAS, x);
const pon = (t: string, d?: Datos) => d ? t.replace(/\{(\w+)\}/g, (todo, k: string) => Object.hasOwn(d, k) ? String(d[k]) : todo) : t;
/** Lo elegido por la persona. Sin elegir, español: el navegador no decide. Abrir la app con ?idioma=en lo deja puesto, para revisar antes de que haya botón. */
export function idiomaElegido(): Idioma {
  try {
    const pedido = new URLSearchParams(location.search).get("idioma");
    if (esIdioma(pedido)) localStorage.setItem(GUARDADO, pedido);
    const x = localStorage.getItem(GUARDADO); return esIdioma(x) ? x : "es";
  } catch { return "es"; }
}
/** Se llama una vez, antes de cargar la app: así también salen traducidos los textos de las listas que se crean al importar un archivo. */
export async function cargaIdioma(cual: Idioma = idiomaElegido()): Promise<void> {
  if (cual !== "es") try { catalogo = (await import(`./catalogos/${cual}.json`) as { default: Catalogo }).default; actual = cual; } catch { catalogo = {}; actual = "es"; }
  if (typeof document !== "undefined") document.documentElement.lang = actual;
}
/** Cambiar de idioma recarga la página: es lo que evita textos a medias. */
export function cambiaIdioma(cual: Idioma): void {
  localStorage.setItem(GUARDADO, cual);
  // Si la dirección lleva ?idioma=, mandaría sobre lo que se acaba de elegir.
  const aqui = new URL(location.href); aqui.searchParams.delete("idioma"); history.replaceState(history.state, "", aqui);
  location.reload();
}
/** El que toca al pulsar el botón: va pasando por todos. */
export const idiomaSiguiente = (): Idioma => { const todos = Object.keys(IDIOMAS) as Idioma[]; return todos[(todos.indexOf(actual) + 1) % todos.length]!; };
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
/** Un valor que también es un dato guardado («Por aprobar»): se traduce al pintarlo y nunca al guardarlo ni al compararlo. */
export const txtDato = (valor: string): string => { const t = catalogo[`dato|${valor}`]; return typeof t === "string" ? t : valor; };
