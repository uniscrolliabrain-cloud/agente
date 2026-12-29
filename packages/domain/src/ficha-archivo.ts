// FICHA_ARCHIVO_V1 - la ficha de un archivo (de qué trata, quién sale, datos) y cómo se convierte en tarjetas que la IA encuentra. La usan el servidor y la pantalla.
export interface TarjetaPregunta { pregunta: string; respuesta: string; /** Frase literal del archivo de la que sale. */ cita?: string | undefined }
export interface FichaArchivo {
  resumen: string; tipo: string; etiquetas: string[]; temas: string[]; personas: string[]; empresas: string[]; fechas: string[];
  datos: { nombre: string; valor: string }[]; tarjetas: TarjetaPregunta[];
}
export const VACIA: FichaArchivo = { resumen: "", tipo: "", etiquetas: [], temas: [], personas: [], empresas: [], fechas: [], datos: [], tarjetas: [] };
export const TOPES = { resumen: 1200, tipo: 60, lista: 20, palabra: 60, datos: 30, valor: 300, tarjetas: 20, pregunta: 140, respuesta: 700, cita: 300 } as const;
export const estaVacia = (f: FichaArchivo) => !f.resumen && !f.tipo && ![f.etiquetas, f.temas, f.personas, f.empresas, f.fechas, f.datos, f.tarjetas].some((x) => x.length);
export const llano = (s: string) => s.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

/** Una tarjeta: se entiende sola, sin el resto del archivo. */
export interface Tarjeta { titulo: string; texto: string }
const linea = (s: string) => s.replace(/\s+/g, " ").replace(/^#+\s*/, "").trim();
export function tarjetasDe(nombre: string, f: FichaArchivo): Tarjeta[] {
  const de = linea(nombre).slice(0, 100), out: Tarjeta[] = [], fila = (t: string, xs: readonly string[]) => xs.length ? `${t}: ${xs.map(linea).join(", ")}.` : "";
  const que = [linea(f.resumen), f.tipo && `Tipo: ${linea(f.tipo)}.`, fila("Temas", f.temas), fila("Etiquetas", f.etiquetas)].filter(Boolean).join("\n");
  if (que) out.push({ titulo: `De qué trata «${de}»`, texto: que });
  const quien = [fila("Personas", f.personas), fila("Empresas", f.empresas), fila("Fechas", f.fechas)].filter(Boolean).join("\n");
  if (quien) out.push({ titulo: `Quién y cuándo en «${de}»`, texto: quien });
  if (f.datos.length) out.push({ titulo: `Datos de «${de}»`, texto: f.datos.map((d) => `${linea(d.nombre)}: ${linea(d.valor)}`).join("\n") });
  for (const t of f.tarjetas) if (t.pregunta && t.respuesta) out.push({ titulo: linea(t.pregunta), texto: `${linea(t.respuesta)}${t.cita ? `\nLo pone así: «${linea(t.cita)}»` : ""}\nSale de «${de}».` });
  return out;
}
/** Lo que se guarda en la memoria. Cada título abre una tarjeta aparte. */
export const textoDeTarjetas = (nombre: string, f: FichaArchivo) => tarjetasDe(nombre, f).map((t) => `# ${t.titulo}\n${t.texto}`).join("\n\n");

const cifras = (s: string) => (s.match(/\d+(?:[.,:/-]\d+)*/g) ?? []).map((n) => n.replace(/\D/g, ""));
/** Lo que propone la IA se contrasta con el archivo: una cifra o una cita que no está en él no entra. */
export function contrasta(f: FichaArchivo, fuente: string): { ficha: FichaArchivo; quitado: number } {
  const texto = llano(fuente), numeros = new Set(cifras(texto)), vale = (s: string) => cifras(s).every((n) => numeros.has(n));
  let quitado = 0;
  const quita = <T>(xs: T[], ok: (x: T) => boolean) => xs.filter((x) => { const bien = ok(x); if (!bien) quitado++; return bien; });
  const tarjetas = quita(f.tarjetas, (t) => vale(t.respuesta)).map(({ cita, ...t }) => cita && texto.includes(llano(cita)) ? { ...t, cita } : t);
  const frases = f.resumen.split(/(?<=[.!?])\s+/), resumen = quita(frases, vale).join(" ");
  return { ficha: { ...f, resumen, fechas: quita(f.fechas, vale), datos: quita(f.datos, (d) => vale(d.valor)), tarjetas }, quitado };
}
