// MUSICA_IA_V1 - pedir canciones a la IA desde la mesa: se encargan al servidor, se espera y se guardan en este aparato con su ficha.
import { txt } from "../i18n";
import { apiFetch } from "../api/client";

export interface Encargo { id: string; nombre: string; estado: "haciendo" | "lista" | "fallo"; fallo?: string }
export interface MusicaIa { encendida: boolean; modelo: string; precio: number; encargos: Encargo[] }
export interface PideCancion { nombre: string; descripcion: string; instrumental: boolean; letra?: string; minutos: number }
export const miraIa = () => apiFetch<MusicaIa>("/api/musica");
export const encarga = (body: PideCancion) => apiFetch<Encargo>("/api/musica", { method: "POST", body });
/** La canción, si ya está. Se borra del servidor solo después de guardarla aquí. */
export const recoge = async (id: string): Promise<Encargo & { archivo?: File }> => {
  const { audio, ...e } = await apiFetch<Encargo & { audio?: string }>(`/api/musica/${id}`); if (!audio) return e; const b = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0));
  const wav = b[0] === 0x52 && b[1] === 0x49; return { ...e, archivo: new File([b], `${e.nombre}.${wav ? "wav" : "mp3"}`, { type: wav ? "audio/wav" : "audio/mpeg" }) };
};
export const olvida = (id: string) => apiFetch(`/api/musica/${id}`, { method: "DELETE" });
/** Los estilos que se pueden tocar. Lo de dentro va en inglés porque el modelo lo entiende mejor. */
export const ESTILOS: readonly [string, string][] = [[txt("House"), "house, 124 BPM, warm bassline"], [txt("Techno"), "melodic techno, 130 BPM"], [txt("Chill out"), "chill out downtempo, 90 BPM, soft pads"], ["Lo-fi", "lo-fi hip hop, 82 BPM, dusty drums"], [txt("Flamenco"), "modern flamenco with Spanish guitar and handclaps"], [txt("Rumba"), "Spanish rumba, guitars and palmas"], [txt("Reguetón"), "reggaeton, 95 BPM"], [txt("Orquesta"), "cinematic orchestral adventure"], [txt("Ambiente"), "ambient, no drums, slow evolving pads"], [txt("Funk"), "disco funk, 112 BPM, slap bass"]];
