// MUNDO_3D_V1 - piezas para construir: las que trae la app, siempre a mano, y las del World Computer cuando responde.
import { apiFetch, captureSession, isDemoSession } from "../../../api/client";
import type { AssetCategory, EntityKind, WorldAsset } from "../contracts";
import starter from "../starter/catalogo.json";
import { PERSON } from "./doc";
import personThumb from "../assets/personaje.webp";

const FILES = import.meta.glob<string>("../starter/*.glb", { eager: true, query: "?url", import: "default" });
const THUMBS = import.meta.glob<string>("../starter/mini/*.webp", { eager: true, query: "?url", import: "default" });
export type PieceKind = Exclude<EntityKind, "terreno">;
export interface Part { id: string; name: string; variant: string; category: AssetCategory; kind: PieceKind; url: string; thumb?: string; private: boolean }
interface RemotePiece { id: string; name: string; category: string; thumb?: string; url?: string }

const KIND: Partial<Record<string, PieceKind>> = { Edificios: "edificio", Naturaleza: "naturaleza", Vehículos: "vehiculo", Personajes: "personaje", Objetos: "objeto", Interiores: "objeto", Terrenos: "objeto", Animales: "naturaleza" };
/** Los packs vienen en inglés. Palabra a palabra basta para encontrarlos; lo que falte se queda como está. */
const WORDS: Record<string, string> = Object.fromEntries(`building edificio|skyscraper rascacielos|house casa|chimney chimenea|tree árbol|pine pino|bush arbusto|flower flor|grass hierba|rock roca|stone piedra|stones piedras|cliff acantilado|cactus cactus|crop cultivo|crops cultivos|mushroom seta|log tronco|stump tocón|plant planta|fern helecho|clover trébol|pebble guijarro|petal pétalo|lily nenúfar|road calle|bridge puente|tile baldosa|sign señal|light farola|fence valla|path camino|driveway entrada|planter jardinera|car coche|truck camión|taxi taxi|police policía|van furgoneta|tractor tractor|ambulance ambulancia|firetruck bomberos|kart kart|race carreras|sedan berlina|suv todoterreno|delivery reparto|wheel rueda|cone cono|box caja|barrel barril|crate cajón|bench banco|bed cama|chair silla|table mesa|desk escritorio|couch sofá|sofa sofá|armchair sillón|lamp lámpara|rug alfombra|pillow cojín|shelf estantería|bookcase librería|books libros|book libro|cabinet armario|kitchen cocina|fridge nevera|stove fogones|oven horno|sink fregadero|bathroom baño|bathtub bañera|shower ducha|toilet váter|washer lavadora|dryer secadora|television televisión|computer ordenador|door puerta|doorway puerta|window ventana|wall pared|floor suelo|stairs escaleras|ceiling techo|fan ventilador|mirror espejo|plate plato|bowl cuenco|pan sartén|pot olla|jar tarro|food comida|burger hamburguesa|tomato tomate|cheese queso|carrot zanahoria|lettuce lechuga|onion cebolla|potato patata|ham jamón|steak filete|bun pan|tent tienda|campfire hoguera|canoe canoa|statue estatua|platform plataforma|dumpster contenedor|firehydrant boca de riego|streetlight farola|trafficlight semáforo|traffic tráfico|trash basura|watertower depósito|water agua|tower torre|windmill molino|tank tanque|parasol sombrilla|awning toldo|electricity electricidad|pole poste|wires cables|construction obra|barrier barrera|sword espada|shield escudo|axe hacha|bow arco|arrow flecha|crossbow ballesta|dagger daga|staff bastón|wand varita|mug jarra|spellbook libro mágico|quiver carcaj|knight caballero|mage maga|barbarian bárbaro|rogue ladrona|hooded encapuchada|bear oso|large grande|big grande|small pequeño|medium mediano|tall alto|short corto|long largo|wide ancho|low bajo|high alto|round redondo|square cuadrado|corner esquina|curve curva|curved curva|straight recta|crossing paso|bend codo|junction cruce|crossroad cruce|intersection cruce|roundabout rotonda|end final|side lado|double doble|single individual|open abierto|closed cerrado|red rojo|yellow amarillo|purple morado|blue azul|green verde|white blanco|dark oscuro|orange naranja|wood madera|wooden madera|metal metal|autumn otoño|fall otoño|snow nieve|palm palmera|oak roble|dead seco|common común|group grupo|detailed con detalle|decorated decorada|modern moderno|rounded redondeado|cushion con cojín|garbage basura|sports deportivo|luxury de lujo|future futurista|shovel con pala|flat plana|panel panel|solar solar|shipping de carga|container contenedor|low detail lejano`.split("|").map((x) => { const i = x.indexOf(" "); return [x.slice(0, i), x.slice(i + 1)]; }));
const NAMES: [RegExp, string][] = [[/^city-suburban-kenney\/building/, "Casa"], [/^city-commercial-kenney\/building-skyscraper/, "Rascacielos"], [/^city-commercial-kenney\/low-detail/, "Edificio lejano"], [/^city-commercial-kenney\/building/, "Comercio"], [/^city-industrial-kenney\/building/, "Fábrica"]];
const cap = (t: string) => t.charAt(0).toLocaleUpperCase("es") + t.slice(1);
/** «Tree pine tall A» → pieza «Árbol pino alto», variante «A». */
export function spanish(id: string, name: string): { name: string; variant: string } {
  const words = name.trim().split(/\s+/), tail: string[] = [];
  while (words.length > 1 && (/^(?:[a-z]|\d+|r\d+)$/i.test(words.at(-1)!) || /^type$/i.test(words.at(-1)!))) { const w = words.pop()!; if (!/^type$/i.test(w)) tail.unshift(w.toUpperCase()); }
  const known = NAMES.find(([r]) => r.test(id))?.[1];
  return { name: known ?? cap(words.map((w) => WORDS[w.toLowerCase()] ?? w.toLowerCase()).join(" ")), variant: tail.join(" ") || "Normal" };
}

const own: Part[] = starter.map((x) => ({ id: x.id, name: x.name, variant: x.variant, category: x.category as AssetCategory, kind: x.kind as PieceKind, url: FILES[`../starter/${x.file}.glb`] ?? "", private: false,
  ...(THUMBS[`../starter/mini/${x.file}.webp`] ? { thumb: THUMBS[`../starter/mini/${x.file}.webp`]! } : {}) }));
const people: Part = { id: PERSON, name: "Vecino", variant: "A tu gusto", category: "Personajes", kind: "personaje", url: "", thumb: personThumb, private: false };
const parts = new Map<string, Part>([people, ...own].map((x) => [x.id, x]));
export const partOf = (id: string): Part | undefined => parts.get(id);

/** Lo mismo con otra variante va en una sola ficha. La variante elegida dice qué pieza es. */
export function group(list: readonly Part[]): { assets: WorldAsset[]; pick: (assetId: string, variant?: string) => Part | undefined } {
  const groups = new Map<string, Part[]>();
  for (const x of list) { const key = `${x.id.split("/")[0]}|${x.category}|${x.name}`; groups.set(key, [...(groups.get(key) ?? []), x]); }
  const label = (all: Part[], x: Part) => { const same = all.filter((y) => y.variant === x.variant); return same.length > 1 ? `${x.variant} ${same.indexOf(x) + 1}` : x.variant; };
  const byId = new Map([...groups.values()].map((all) => [all[0]!.id, all]));
  return {
    assets: [...byId].map(([id, all]) => ({ id, name: all[0]!.name, category: all[0]!.category, status: "disponible", variants: all.length > 1 ? all.map((x) => label(all, x)) : [], ...(all[0]!.thumb ? { thumb: all[0]!.thumb } : {}) })),
    pick: (id, variant) => { const all = byId.get(id); return all?.find((x) => label(all, x) === variant) ?? all?.[0]; },
  };
}
export const starterParts = (): Part[] => [...own.slice(), people];
export function fromServer(list: readonly RemotePiece[]): Part[] {
  const mine = new Set(own.map((x) => x.id));
  return list.flatMap((r) => {
    const kind = KIND[r.category], url = r.url?.replace(/^\/recursos\//, "/api/mundos/piezas/");
    // Sueltos sin cuerpo (pelo, cejas) y lo que no es un modelo no se puede colocar.
    if (!kind || !url?.endsWith(".glb") || mine.has(r.id) || /base-characters/.test(r.id) || typeof r.id !== "string" || r.id.length > 160) return [];
    return [{ id: r.id, ...spanish(r.id, r.name), category: r.category as AssetCategory, kind, url, private: true, ...(r.thumb ? { thumb: r.thumb.replace(/^\/recursos\//, "/api/mundos/piezas/") } : {}) }];
  });
}
export async function loadCatalog(signal?: AbortSignal): Promise<Part[]> {
  if (isDemoSession()) return [];
  const { pieces } = await apiFetch<{ pieces: RemotePiece[] }>("/api/mundos/piezas", { signal });
  const list = fromServer(pieces);
  for (const x of list) parts.set(x.id, x);
  return list;
}
/** Lo que pide sesión no se puede poner en un `src`: se trae y se guarda mientras la pestaña esté abierta. */
export async function readFile(url: string, isPrivate: boolean, signal?: AbortSignal): Promise<ArrayBuffer> {
  const session = isPrivate ? captureSession().session : null;
  const response = await fetch(url, { signal, ...(session ? { headers: { Authorization: `Bearer ${session.token}`, ...(session.tenantId ? { "X-Tenant-Id": session.tenantId } : {}) } } : {}) });
  if (!response.ok) throw new Error("No se ha podido traer la pieza");
  return response.arrayBuffer();
}
const pictures = new Map<string, Promise<string>>();
export function picture(url: string): Promise<string> {
  let saved = pictures.get(url);
  if (!saved) { saved = readFile(url, true).then((data) => URL.createObjectURL(new Blob([data], { type: "image/webp" }))); saved.catch(() => pictures.delete(url)); pictures.set(url, saved); }
  return saved;
}
