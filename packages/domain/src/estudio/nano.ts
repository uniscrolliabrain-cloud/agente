// ESTUDIO_NANO_V1 - los modelos de NanoGPT que hacen muñecos en 3D, los arreglan y ponen a hablar a alguien, con su precio. El primero sale puesto.
// Precios en dólares mirados el 28-12-2026 en su catálogo. Lo que manda es lo que NanoGPT dice que ha cobrado: se apunta en el trabajo.
// Los Hunyuan no están: su licencia no vale en la Unión Europea.
type Opciones = Record<string, unknown>;
export interface ModeloNano { id: string; nombre: string; modelo: string; precio: number; que: string; pone: Opciones }

/** De una foto o un dibujo a un muñeco. `huesos`: ya viene listo para moverse. */
export const MUNECOS_IA: readonly (ModeloNano & { huesos: boolean })[] = [
  { id: "idol", nombre: "Idol Max Turbo", modelo: "speridlabs/idol/max/turbo", precio: 0.125, huesos: true, que: "Personas enteras, ya con huesos", pone: { rig: true, image_type: "synthetic" } },
  { id: "hyper", nombre: "Hyper3D Low Poly", modelo: "hyper3d/lowpoly", precio: 0.2, huesos: false, que: "Pocos polígonos, estilo juego", pone: { input_mode: "generate", face_count: 8000, mesh_mode: "Raw", geometry_file_format: "glb", material: "Shaded" } },
  { id: "trellis", nombre: "TRELLIS 2", modelo: "wavespeed-ai/trellis-2/image-to-3d", precio: 0.2, huesos: false, que: "Vale también para objetos", pone: { resolution: "1024", texture_size: 1024, target_face_count: 20000, remove_background: true } },
  { id: "tripo", nombre: "Tripo 2.5", modelo: "tripo3d/v2.5", precio: 0.3, huesos: false, que: "Formas limpias", pone: { texture: true } },
  { id: "tripo35", nombre: "Tripo 3.5", modelo: "tripo3d/h3.5", precio: 0.4, huesos: false, que: "Más detalle", pone: { texture: true, face_limit: 15000 } },
  { id: "tripop1", nombre: "Tripo P1", modelo: "tripo3d/p1", precio: 0.6, huesos: false, que: "Pocos polígonos bien puestos", pone: { texture: true, texture_quality: "standard", face_limit: 12000 } },
  { id: "meshy", nombre: "Meshy T3", modelo: "meshy/t3-preview", precio: 0.8, huesos: false, que: "El más caro", pone: {} },
];
export const ANIMACIONES_TRIPO = ["idle", "walk", "run", "dive", "climb", "jump", "slash", "shoot", "hurt", "fall", "turn"] as const;
/** Lo que se le hace a un modelo que ya tienes. */
export const ARREGLOS_IA: readonly (ModeloNano & { hace: "huesos" | "aligerar" | "pintar" | "partir" | "mover" })[] = [
  { id: "huesos-hyper", hace: "huesos", nombre: "Hyper3D", modelo: "hyper3d/rigging", precio: 0.2, que: "Poner huesos", pone: { bone_template: "human", skinning_method: "shell", geometry_file_format: "glb" } },
  { id: "huesos-meshy", hace: "huesos", nombre: "Meshy", modelo: "meshy/rigging", precio: 0.24, que: "Poner huesos", pone: {} },
  { id: "huesos-tripo", hace: "huesos", nombre: "Tripo", modelo: "tripo3d/rig", precio: 0.3, que: "Poner huesos", pone: { out_format: "glb", rig_type: "biped", spec: "mixamo" } },
  { id: "aligerar-hyper", hace: "aligerar", nombre: "Hyper3D", modelo: "hyper3d/lowpoly", precio: 0.2, que: "Dejarlo ligero", pone: { input_mode: "mesh", face_count: 8000, mesh_mode: "Raw", geometry_file_format: "glb", transfer_texture: true } },
  { id: "aligerar-tripo", hace: "aligerar", nombre: "Tripo", modelo: "tripo3d/retopology", precio: 0.42, que: "Rehacer la malla, más limpia", pone: { bake: true, face_limit: 8000 } },
  { id: "pintar-tripo", hace: "pintar", nombre: "Tripo", modelo: "tripo3d/texture", precio: 0.12, que: "Pintarlo de nuevo", pone: {} },
  { id: "partir-tripo", hace: "partir", nombre: "Tripo", modelo: "tripo3d/segment", precio: 0.48, que: "Separarlo en piezas", pone: {} },
  { id: "mover-tripo", hace: "mover", nombre: "Tripo", modelo: "tripo3d/animate", precio: 0.42, que: "Darle movimientos", pone: { out_format: "glb", rig_type: "biped", spec: "mixamo", animate_in_place: true } },
  { id: "mover-meshy", hace: "mover", nombre: "Meshy", modelo: "meshy/animation", precio: 0.384, que: "Un movimiento de su catálogo, por número", pone: {} },
];
/** Vídeo para cine. `entra` dice qué necesita; `segundo` es lo que se calcula por segundo y `minimo` lo menos que cobra. */
export type EntraCine = "foto+voz" | "video+voz" | "foto+video" | "foto";
export const CINE_IA: readonly { id: string; nombre: string; modelo: string; entra: EntraCine; segundo: number; minimo: number; max: number; que: string; pone: Opciones }[] = [
  { id: "longcat", nombre: "LongCat Avatar 1.5", modelo: "wavespeed-ai/longcat-avatar-1.5", entra: "foto+voz", segundo: 0.03, minimo: 0.12, max: 30, que: "El más barato para hablar", pone: { resolution: "480p" } },
  { id: "heygen", nombre: "HeyGen Avatar IV", modelo: "heygen/avatar-iv", entra: "foto+voz", segundo: 0.1, minimo: 0.1, max: 60, que: "Presentador", pone: {} },
  { id: "kling", nombre: "Kling Avatar", modelo: "kling-v2-avatar-standard", entra: "foto+voz", segundo: 0.06, minimo: 0.28, max: 60, que: "Habla con gestos", pone: {} },
  { id: "kling-pro", nombre: "Kling Avatar Pro", modelo: "kling-v2-avatar-pro", entra: "foto+voz", segundo: 0.12, minimo: 0.56, max: 60, que: "Habla con gestos, más nítido", pone: {} },
  { id: "omni", nombre: "OmniHuman 1.5", modelo: "bytedance-avatar-omni-human-1.5", entra: "foto+voz", segundo: 0.18, minimo: 0.72, max: 30, que: "Cuerpo entero", pone: {} },
  { id: "omni2", nombre: "OmniHuman V2", modelo: "bytedance/omnihuman/v2", entra: "foto+voz", segundo: 0.18, minimo: 0.714, max: 30, que: "Cuerpo entero, el nuevo", pone: {} },
  { id: "latentsync", nombre: "LatentSync", modelo: "latentsync", entra: "video+voz", segundo: 0.01, minimo: 0.03, max: 60, que: "Cambia la boca de un vídeo", pone: {} },
  { id: "kling-boca", nombre: "Kling LipSync", modelo: "kling-lipsync-a2v", entra: "video+voz", segundo: 0.05, minimo: 0.25, max: 60, que: "Cambia la boca de un vídeo", pone: {} },
  { id: "veed", nombre: "VEED Lipsync", modelo: "veed/lipsync-v2", entra: "video+voz", segundo: 0.075, minimo: 0.225, max: 60, que: "Cambia la boca de un vídeo", pone: {} },
  { id: "dreamactor", nombre: "DreamActor 2", modelo: "bytedance/dreamactor-v2", entra: "foto+video", segundo: 0.05, minimo: 0.05, max: 30, que: "La foto copia lo que haces en un vídeo", pone: {} },
  { id: "wan", nombre: "Wan 2.2 Animate", modelo: "wan-wavespeed-22-animate", entra: "foto+video", segundo: 0.08, minimo: 0.4, max: 30, que: "La foto copia lo que haces en un vídeo", pone: {} },
  { id: "seedance", nombre: "Seedance 2.5", modelo: "bytedance/seedance-2.5", entra: "foto", segundo: 0.3, minimo: 1.52, max: 15, que: "Plano de película desde una foto", pone: { resolution: "720p" } },
  { id: "seedance-flash", nombre: "Seedance 2.6 Flash", modelo: "seedance-2.6-flash", entra: "foto", segundo: 0.13, minimo: 0.64, max: 15, que: "Plano de película, más barato", pone: { resolution: "720p" } },
];
/** Dibujar también con la llave de NanoGPT, para no depender de otra casa. */
export const DIBUJOS_NANO: readonly { id: string; nombre: string; modelo: string; precio: number }[] = [
  { id: "klein", nombre: "Flux 2 Klein", modelo: "flux-2-klein-4b", precio: 0.0102 },
  { id: "gptflare", nombre: "GPT Image 2.6", modelo: "gpt-image-2.6-flare", precio: 0.0896 },
];
const alza = (usd: number) => Math.ceil(usd * 1000 - 1e-6) / 1000;
export const precioCine = (id: string, segundos: number) => { const m = CINE_IA.find((x) => x.id === id)!; return alza(Math.max(m.minimo, m.segundo * Math.ceil(segundos))); };
/** Tripo cobra 0,42 por un movimiento y 0,12 más por cada otro. */
export const precioArreglo = (id: string, movimientos = 1) => { const m = ARREGLOS_IA.find((x) => x.id === id)!; return alza(m.precio + (id === "mover-tripo" ? 0.12 * (Math.max(1, Math.min(5, movimientos)) - 1) : 0)); };
/** Cuánto cuesta un grupo de habitantes: dibujo, muñeco y, si no trae, huesos. El Blender de casa no cobra. */
export function precioPueblo(cuantos: number, modelo: string, dibujo: number, pruebas = 1) {
  const m = MUNECOS_IA.find((x) => x.id === modelo)!, uno = (dibujo + m.precio) * pruebas + (m.huesos ? 0 : ARREGLOS_IA[0]!.precio); return { uno: alza(uno), todos: Math.ceil(uno * cuantos * 100 - 1e-6) / 100 };
}
/** El dibujo del que sale un buen muñeco: de cuerpo entero, de frente y con los brazos separados. */
export const paraMuneco = (idea: string) => `Full body character reference sheet, single character, front view, A-pose with arms away from the body, legs slightly apart, hands open and empty, neutral face with closed mouth, stylized low-poly 3D game character, chunky friendly proportions, big head, flat clean colors, plain light grey background, even lighting, no text, no shadow. Original character: ${idea}`;
