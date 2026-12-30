// CULTURA_V1 - los libros y las películas de la Biblioteca y la Filmoteca. Solo dominio público, con de dónde sale cada uno.
export interface Libro { id: string; titulo: string; autor: string; ano: string; que: string }
export const LIBROS: readonly Libro[] = [
  { id: "lazarillo", titulo: "Lazarillo de Tormes", autor: "Anónimo", ano: "1554", que: "Un niño pasa de amo en amo y aprende a buscarse la vida. Corto y con mucha guasa." },
  { id: "becquer", titulo: "Leyendas", autor: "Gustavo Adolfo Bécquer", ano: "1858–1871", que: "Once cuentos de misterio: órganos que tocan solos, ciervas blancas y ánimas." },
  { id: "marianela", titulo: "Marianela", autor: "Benito Pérez Galdós", ano: "1878", que: "La amistad de una chica pobre y un chico ciego que va a poder ver." },
  { id: "trafalgar", titulo: "Trafalgar", autor: "Benito Pérez Galdós", ano: "1873", que: "La gran batalla del mar contada por un chaval de Cádiz que se cuela en el barco." },
  { id: "quijote", titulo: "Don Quijote de la Mancha", autor: "Miguel de Cervantes", ano: "1605 y 1615", que: "El hidalgo, Sancho y todos los molinos. Entero, las dos partes." },
];
export interface Pelicula { id: string; titulo: string; original: string; director: string; ano: string; minutos: number; que: string; /** El nombre del archivo en Wikimedia Commons. */ archivo: string;porque: string }
export const PELICULAS: readonly Pelicula[] = [
  { id: "luna", titulo: "Viaje a la Luna", original: "Le Voyage dans la Lune", director: "Georges Méliès", ano: "1902", minutos: 13, que: "Seis sabios se meten en una bala de cañón y acaban en el ojo de la Luna.", archivo: "Le Voyage dans la lune (black and white, 1902).webm", porque: "Dominio público: Méliès murió en 1938" },
  { id: "hotel", titulo: "El hotel eléctrico", original: "Hôtel électrique", director: "Segundo de Chomón", ano: "1908", minutos: 7, que: "Un hotel en el que las maletas se deshacen solas. Lo hizo un aragonés, fotograma a fotograma.", archivo: "L'Hotel électrique (1908).webm", porque: "Dominio público: Chomón murió en 1929" },
  { id: "gertie", titulo: "Gertie, la dinosaurio", original: "Gertie the Dinosaur", director: "Winsor McCay", ano: "1914", minutos: 14, que: "Uno de los primeros dibujos animados con carácter: Gertie baila, come y se enfada.", archivo: "Gertie the Dinosaur.ogv", porque: "Dominio público: McCay murió en 1934" },
];
export const fichaCommons = (p: Pelicula) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.archivo.replaceAll(" ", "_"))}`;
/** El reproductor oficial de Commons elige él la calidad y sabe si una versión existe. */
export const reproductor = (p: Pelicula) => `${fichaCommons(p)}?embedplayer=yes`;

export interface Capitulo { titulo: string; parrafos: string[] }
/** El texto trae cada párrafo en un renglón y los capítulos con «# » delante. */
export function capitulos(texto: string): Capitulo[] {
  const sale: Capitulo[] = []; for (const l of texto.split("\n")) { if (l.startsWith("# ")) sale.push({ titulo: l.slice(2), parrafos: [] }); else if (l.trim()) { if (!sale.length) sale.push({ titulo: "Principio", parrafos: [] }); sale.at(-1)!.parrafos.push(l); } } return sale;
}
