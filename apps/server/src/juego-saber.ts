// Lo que Maya sabe de cada materia: tarjetas escritas a mano y el buscador que le pone delante las que encajan con lo que le preguntan.
//
// SABER_MAYA_V1 - no llama a ningún modelo ni guarda nada. Compara con el analizador del buscador de la app (sin tildes y
// por raíces). Una materia nueva es su archivo de tarjetas y una línea en MATERIAS.
import { stem, words } from "./engine/search/analyzer.ts";
import { CIENCIAS_MATERIA } from "./juego-saber-ciencias.ts";
import { FRANCES_MATERIA } from "./juego-saber-frances.ts";
import { VALORES_MATERIA } from "./juego-saber-valores.ts";

export interface Tarjeta {
  id: string;
  titulo: string;
  /** Cómo lo diría quien pregunta, separado por comas: palabras o frases, en español o en el idioma que toque. */
  claves: string;
  texto: string;
  /** Fallos típicos: si se habla de la materia y lo escrito encaja, sale esta tarjeta aunque nadie pregunte por ella. Se compara en minúsculas y con tildes. */
  pilla?: readonly RegExp[];
}
export interface Materia {
  id: string;
  nombre: string;
  /** Señales de que se está hablando de esto. Sin ellas no sale ninguna tarjeta, salvo con `suelta`. */
  senal: RegExp;
  /** Saca también tarjetas sin señal si se dice entera una clave de varias palabras. Solo si esas frases no se usan para otra cosa. */
  suelta?: true;
  tarjetas: readonly Tarjeta[];
  /** Cómo enseña esta materia. Se le da cuando se habla de ella. */
  modo: string;
}
export const MATERIAS: readonly Materia[] = [FRANCES_MATERIA, CIENCIAS_MATERIA, VALORES_MATERIA];

const raices = (t: string) => ` ${words(t).map(stem).join(" ")} `;
/** `\b` no ve las letras con acento: «allé» acabaría en la l. Aquí un borde de palabra cuenta todas las letras. */
const BORDE = "(?:(?<=[\\p{L}\\p{N}])(?![\\p{L}\\p{N}])|(?<![\\p{L}\\p{N}])(?=[\\p{L}\\p{N}]))";
const conLetras = (r: RegExp) => new RegExp(r.source.replaceAll("\\b", BORDE), "u");
interface Ficha { tarjeta: Tarjeta; pilla: RegExp[]; cuerpo: Set<string>; claves: { raiz: string; largo: number; sueltas: string[] }[] }
const INDICE = MATERIAS.map((materia) => {
  const fichas: Ficha[] = materia.tarjetas.map((tarjeta) => ({ tarjeta, pilla: (tarjeta.pilla ?? []).map(conLetras), cuerpo: new Set(raices(tarjeta.texto).trim().split(" ").filter((r) => r.length > 3)), claves: [...new Set([tarjeta.titulo, ...tarjeta.claves.split(",")].map(raices))].filter((r) => r.trim()).map((raiz) => ({ raiz, largo: raiz.trim().split(" ").length, sueltas: raiz.trim().split(" ").filter((r) => r.length > 2).map((r) => ` ${r} `) })) }));
  const veces = new Map<string, number>();
  for (const f of fichas) for (const k of f.claves) veces.set(k.raiz, (veces.get(k.raiz) ?? 0) + 1);
  const enCuerpo = new Map<string, number>();
  for (const f of fichas) for (const r of f.cuerpo) enCuerpo.set(r, (enCuerpo.get(r) ?? 0) + 1);
  return { materia, fichas, veces, enCuerpo };
});

/** Busca en todas las materias. `ahora` manda; `antes` son los mensajes anteriores y solo ayudan a seguir el hilo. `abierta`: materia de la clase abierta. */
export function busca(ahora: string, antes = "", abierta?: string, cuantas = 4): { materia: Materia; tarjetas: Tarjeta[] }[] {
  const texto = ahora.slice(-4000), previo = antes.slice(-2000), q = raices(texto), corto = q.trim().split(" ").length < 7, palabras = new Set(q.trim().split(" ")), qa = raices(previo), llano = texto.normalize("NFC").replace(/[’‘´`]/g, "'").toLowerCase();
  const salen: { materia: Materia; tarjeta: Tarjeta; nota: number }[] = [], habla = new Set<Materia>();
  for (const { materia, fichas, veces, enCuerpo } of INDICE) {
    const directa = materia.senal.test(texto) || materia.id === abierta, seguido = materia.senal.test(previo);
    if (directa) habla.add(materia);
    for (const { tarjeta, claves, pilla, cuerpo } of fichas) {
      let nota = 0, frase = false;
      for (const k of claves) {
        const peso = k.largo * (1 + Math.log(fichas.length / veces.get(k.raiz)!));
        if (q.includes(k.raiz)) { nota += peso; frase ||= k.largo > 1; } else if (directa && k.sueltas.length > 1 && k.sueltas.every((r) => q.includes(r))) nota += peso * .5; // las mismas palabras, en otro orden
        else if ((directa || seguido) && qa.includes(k.raiz)) nota += peso * (corto ? .8 : .25);
      }
      const pillada = (directa || seguido) && pilla.some((r) => r.test(llano));
      // Una palabra rara de sus ejemplos también vale: «lapin», «chaussettes».
      if (directa) for (const p of palabras) if (cuerpo.has(p) && enCuerpo.get(p)! <= 3) nota += 1.6;
      if (pillada) nota += 12;
      if (nota > (directa || seguido ? 3 : 9) && (directa || seguido || materia.suelta && frase)) salen.push({ materia, tarjeta, nota });
    }
  }
  const mejores = salen.sort((a, b) => b.nota - a.nota || a.tarjeta.id.localeCompare(b.tarjeta.id)).slice(0, cuantas), tope = mejores[0]?.nota ?? 0;
  const utiles = mejores.filter((x) => x.nota >= tope * .2);
  for (const x of utiles) habla.add(x.materia);
  return MATERIAS.filter((m) => habla.has(m)).map((materia) => ({ materia, tarjetas: utiles.filter((x) => x.materia === materia).map((x) => x.tarjeta) }));
}

/** Lo que se le añade a Maya en este turno. Si no se habla de ninguna materia, solo sabe que puede enseñarlas. */
export function saberDe(ahora: string, antes = "", abierta?: string): string {
  const halladas = busca(ahora, antes, abierta);
  return [
    `TUS MATERIAS\n- Eres maestra de ${MATERIAS.map((m) => m.nombre).join(", ")}, y muy buena. Si toca, te lucen los apuntes; si no, no saques el tema a la fuerza.`,
    ...halladas.flatMap(({ materia, tarjetas }) => [materia.modo, tarjetas.length ? `TUS APUNTES DE ${materia.nombre.toUpperCase()} PARA ESTO\nSon tuyos y están revisados. Úsalos con tus palabras; no los recites enteros ni digas que los estás leyendo. Si lo que preguntan no está aquí y no lo sabes seguro, dilo.\n${tarjetas.map((t) => `## ${t.titulo}\n${t.texto}`).join("\n")}` : ""]),
  ].filter(Boolean).join("\n\n");
}
