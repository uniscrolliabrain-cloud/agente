// Busca qué mundo abrir al entrar en el juego. Si el servidor falla un momento, espera y vuelve a probar.
//
// ENTRADA_V1 - antes, un solo fallo (por ejemplo, el servidor reiniciándose al publicar) dejaba a la vista el estudio
// antiguo. Ahora se reintenta y, si no hay manera, se lanza el error: ni se enseña otro juego ni se crea un mundo de más.
import { isBigDoc, toBigDoc, type BigDoc, type WorldSummary } from "../../../../../../packages/domain/src/world-doc";
import type { Worlds } from "./worlds";

export interface Entrada { list: WorldSummary[]; summary: WorldSummary; doc: BigDoc }
const ESPERAS = [1000, 2000, 4000, 8000, 8000];
const estado = (e: unknown) => (e as { status?: number } | null)?.status;
/** Sin respuesta, o con el servidor ocupado o arrancando: merece la pena volver a probar. */
const pasajero = (e: unknown) => { const s = estado(e); return s === undefined || s >= 500 || s === 408 || s === 429; };

/** El último mundo abierto en este aparato. La clave de antes (`agntia.mundo.ultimo`) dejó de escribirse con el gran mundo y se tira. */
const ULTIMO = "agntia.mundo.abierto", VIEJA = "agntia.mundo.ultimo";
export function ultimoMundo(): string | null { try { localStorage.removeItem(VIEJA); return localStorage.getItem(ULTIMO); } catch { return null; } }
export function apuntaUltimo(id: string): void { try { localStorage.setItem(ULTIMO, id); } catch { /* sin almacenamiento se abre el más reciente */ } }

export async function entraEnMundo(api: Worlds, last: string | null, nuevo: () => BigDoc, espera: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms))): Promise<Entrada> {
  const insiste = async <T,>(pide: () => Promise<T>): Promise<T> => {
    for (let n = 0; ; n++) try { return await pide(); } catch (e) { if (n >= ESPERAS.length || !pasajero(e)) throw e; await espera(ESPERAS[n]!); }
  };
  const list = await insiste(() => api.list());
  // Se abre siempre el gran mundo: el último que jugaste o el más reciente.
  const ordered = [...list].sort((a, b) => Number(b.id === last) - Number(a.id === last) || b.updatedAt.localeCompare(a.updatedAt)), antiguos: (WorldSummary & { doc: Parameters<typeof toBigDoc>[0] })[] = [];
  for (const w of ordered) {
    // Un mundo que ya no está no impide abrir los demás; cualquier otro fallo sí se cuenta.
    const found = await insiste(() => api.open(w.id)).catch((e: unknown) => { if (estado(e) === 404) return null; throw e; });
    if (!found) continue;
    const { doc, ...summary } = found;
    if (isBigDoc(doc)) return { list, summary, doc };
    antiguos.push(found);
  }
  // Si solo hay mundos antiguos (v1), se trae el más reciente al gran mundo: así construir y jugar es el mismo mundo.
  for (const w of antiguos) {
    const doc = toBigDoc(w.doc);
    try { const saved = await api.save(w.id, w.version, doc); return { list: [saved, ...list.filter((x) => x.id !== saved.id)], summary: saved, doc }; } catch { /* si no se puede guardar, se crea un gran mundo nuevo */ }
  }
  // Todavía no hay gran mundo (primera vez). Crear no se repite: si la respuesta se pierde, saldrían dos.
  const doc = nuevo(), made = await api.create(doc);
  return { list: [made, ...list.filter((w) => w.id !== made.id)], summary: made, doc };
}
