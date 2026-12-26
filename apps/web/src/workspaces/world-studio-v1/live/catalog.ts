// MUNDO_3D_V1 - piezas para construir: las que trae la app, siempre a mano, y las del World Computer cuando responde.
import { apiFetch, captureSession, isDemoSession } from "../../../api/client";
import type { AssetCategory } from "../contracts";
import starter from "../starter/catalogo.json";
import { PERSON } from "./doc";
import { fromServer, type Part, type PieceKind, type RemotePiece } from "./names";
import personThumb from "../assets/personaje.webp";

const FILES = import.meta.glob<{ default: string }>("../starter/*.glb", { eager: true, query: "?url" });
const THUMBS = import.meta.glob<{ default: string }>("../starter/mini/*.webp", { eager: true, query: "?url" });
const own: Part[] = starter.map((x) => ({ id: x.id, name: x.name, variant: x.variant, category: x.category as AssetCategory, kind: x.kind as PieceKind, url: FILES[`../starter/${x.file}.glb`]?.default ?? "", private: false,
  ...(THUMBS[`../starter/mini/${x.file}.webp`] ? { thumb: THUMBS[`../starter/mini/${x.file}.webp`]!.default } : {}) }));
const people: Part = { id: PERSON, name: "Vecino", variant: "A tu gusto", category: "Personajes", kind: "personaje", url: "", thumb: personThumb, private: false };
const parts = new Map<string, Part>([people, ...own].map((x) => [x.id, x]));
export const partOf = (id: string): Part | undefined => parts.get(id);

export const starterParts = (): Part[] => [...own.slice(), people];
export async function loadCatalog(signal?: AbortSignal): Promise<Part[]> {
  if (isDemoSession()) return [];
  const { pieces } = await apiFetch<{ pieces: RemotePiece[] }>("/api/mundos/piezas", { signal });
  const list = fromServer(pieces, new Set(own.map((x) => x.id)));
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
