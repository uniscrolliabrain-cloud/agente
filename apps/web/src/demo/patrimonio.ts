// PATRIMONIO_V1 - patrimonio de ejemplo, solo en memoria. En una empresa real no aparece.
import type { MediaItem } from "../api/mediateca";
import type { EstadoPatrimonio, Propuesta } from "../api/patrimonio";

const hace = (horas: number) => new Date(Date.now() - horas * 3_600_000).toISOString();
const pieza = (n: number, title: string, mimeType: string, size: number, horas: number, more: Partial<MediaItem> = {}): MediaItem => ({ id: `demo-medio-${n}`, fileId: `demo-archivo-${n}`, collection: "otros", title, description: "", tags: [], createdAt: hace(horas + 30), updatedAt: hace(horas), name: title, mimeType, size, url: "", ...more });
export const demoMedios = (): { items: MediaItem[] } => ({ items: [
  pieza(1, "casa-del-arbol-en-espiral.glb", "model/gltf-binary", 12_900_000, 2, { tags: ["mundo 3D"] }),
  pieza(2, "coche-morado-y-dorado.glb", "model/gltf-binary", 11_200_000, 5, { tags: ["mundo 3D"] }),
  pieza(3, "tienda-de-ejemplo-con-un-nombre-largo-para-la-portada.webp", "image/webp", 943_000, 20, { url: "/cartera/shop.webp", collection: "fotos", tags: ["campaña"] }),
  pieza(4, "reunion-del-equipo.webp", "image/webp", 815_000, 22, { url: "/cartera/meeting.webp", collection: "fotos" }),
  pieza(5, "portada-de-la-web.webp", "image/webp", 748_000, 26, { url: "/cartera/web.webp", collection: "marca", tags: ["campaña"] }),
  pieza(6, "Propuesta de ejemplo.pdf", "application/pdf", 2_300_000, 50, { collection: "documentos", tags: ["campaña"] }),
  pieza(7, "Mapa de ejemplo.pdf", "application/pdf", 227_000, 75, { collection: "documentos" }),
  pieza(8, "Presentación de la marca.mp4", "video/mp4", 184_000_000, 80, { collection: "videos", tags: ["campaña"] }),
  pieza(9, "Nota de voz.m4a", "audio/mp4", 1_400_000, 120, { collection: "audio" }),
] });
/** La papelera del ejemplo: vive solo en la pestaña. */
const tirados = new Map<string, string>(), borrados = new Set<string>();
export const demoMediosVivos = () => ({ items: demoMedios().items.filter((m) => !tirados.has(m.id) && !borrados.has(m.id)) });
export function demoPapelera(method: string, p: string): unknown {
  const id = p.split("/")[3];
  if (!id) {
    if (method === "DELETE") { const cuantos = tirados.size; for (const k of [...tirados.keys()]) borrados.add(k); tirados.clear(); return { borrados: cuantos }; }
    return { items: demoMedios().items.flatMap((m) => tirados.has(m.id) ? [{ id: m.id, nombre: m.title, mimeType: m.mimeType, size: m.size, at: tirados.get(m.id)! }] : []) };
  }
  if (method === "PUT") tirados.set(id, new Date().toISOString()); else { tirados.delete(id); if (method === "DELETE") borrados.add(id); }
  return { ok: true };
}
const inicial = (): Propuesta => ({
  id: "demo-propuesta", titulo: "Ordenar las fuentes de 1897", origen: "laia/patrimonio", destino: "main", autor: "Laia", creadaAt: hace(2), estado: "esperando", revision: 1,
  archivos: [{ ruta: "patrimonio/fuentes/procedencia.md", mas: 48, menos: 6 }, { ruta: "grafos/relaciones/relaciones.json", mas: 32, menos: 4 }, { ruta: "versiones/v12/ficha_1897.md", mas: 18, menos: 2 }, { ruta: "patrimonio/archivo/plano_1897.jpg", mas: 0, menos: 0 }],
  versionesNuevas: 3, relaciones: 2, revisada: { quien: "Laia", at: hace(1), texto: "He revisado las fuentes y las relaciones nuevas del grafo. Todo está trazado.", aprobada: true },
  comprobaciones: [{ id: "identidad", estado: "ok", detalle: "Laia, verificada" }, { id: "permiso", estado: "ok", detalle: "Puede cambiar el patrimonio" }, { id: "procedencia", estado: "ok", detalle: "Fuentes trazadas" }, { id: "firma", estado: "espera", detalle: "Falta tu decisión" }],
  puede: { aprobar: true, pedirCambios: true },
});
let guardadas: Propuesta[] | null = null;
const todas = () => guardadas ??= [inicial()];
/** Lo montado en el taller nace como propuesta nueva. Devuelve su identificador. */
export function demoMontaje(archivo: string, autores: readonly string[], partes: number): string {
  const lista = todas(), id = `demo-montaje-${lista.length}`;
  guardadas = [{ ...inicial(), id, titulo: `Versión montada de «${archivo}»`, origen: `montaje/${lista.length}`, autor: "Tú", creadaAt: new Date().toISOString(), archivos: [{ ruta: `documentos/${archivo}`, mas: partes, menos: partes }], versionesNuevas: 1, relaciones: 0, revisada: null, comprobaciones: inicial().comprobaciones.map((c) => c.id === "identidad" ? { ...c, detalle: "Tú, verificado" } : c.id === "procedencia" ? { ...c, detalle: `Escrita por ${autores.join(", ")}` } : c) }, ...lista];
  return id;
}
export function demoPatrimonio(method: string, path: string, body: Record<string, unknown>): EstadoPatrimonio | Propuesta {
  const lista = todas();
  if (path === "/api/patrimonio") return { ramas: [{ nombre: "main", principal: true, cambios: 0 }, ...lista.map((p) => ({ nombre: p.origen, principal: false, cambios: p.archivos.length }))], propuestas: lista };
  const p = lista.find((x) => x.id === path.split("/")[4]);
  if (!p) throw new Error("Esa propuesta ya no está");
  if (method === "POST") {
    if (body.revision !== p.revision) throw new Error("La propuesta ha cambiado. Vuelve a mirarla.");
    const si = body.decision === "aprobar";
    // Aprobar no es unir: queda esperando la firma, como hará el kernel.
    const nueva: Propuesta = { ...p, revision: p.revision + 1, estado: si ? "esperando" : "cambios_pedidos", puede: { aprobar: false, pedirCambios: false }, comprobaciones: p.comprobaciones.map((c) => c.id === "firma" ? { ...c, detalle: si ? "Tu sí ha llegado. El kernel la está validando" : "No se firma: has pedido cambios" } : c) };
    guardadas = lista.map((x) => x.id === p.id ? nueva : x);
    return nueva;
  }
  return p;
}
