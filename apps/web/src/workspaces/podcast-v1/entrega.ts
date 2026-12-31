// Lleva una toma al editor de vídeo: sube las dos imágenes y las voces ya filtradas, y deja montado quién sale en cada momento.
// PODCAST_V1 - podcast.recording.save: usa el editor de siempre, con su permiso y sus subidas por trozos. Aquí no se publica nada.
import * as video from "../code-v1/adapters/CodeVideo";
import { extensionOf, fileName } from "../world-studio-v1/live/rodaje-salida";
import { pelicula, type Toma } from "./almacen";
import { saca, sincroniza, volumenes } from "./mezcla";
import { montaje, turnos, type Pista, type Quien } from "./turnos";

/** Devuelve el nombre del montaje. */
export async function alEditor(t: Toma, formato: "horizontal" | "vertical", paso: (texto: string) => void, corta: AbortSignal): Promise<string> {
  const voces = await saca(t, t.ajustes, (p) => paso(`Preparando las voces: ${Math.round(p * 100)} %`), corta), medida = await volumenes(t), base = fileName(t.titulo);
  const archivos: { quien: Quien | null; file: File }[] = [{ quien: null, file: new File([voces], `${base}-voces.wav`, { type: "audio/wav" }) }];
  for (const quien of ["tu", "ella"] as const) { const b = await pelicula(t, quien); if (b) archivos.push({ quien, file: new File([b], `${base}-${quien}.${extensionOf(b.type)}`, { type: b.type }) }); }
  corta.throwIfAborted();
  const proyecto = await video.createVideo(t.titulo.slice(0, 80)), puerto = video.uploadPort(proyecto.id), subidos: { quien: Quien | null; id: string }[] = [];
  for (const [i, { quien, file }] of archivos.entries()) {
    corta.throwIfAborted(); const asset = await video.uploadVideo(puerto, file, (p) => paso(`Subiendo ${i + 1} de ${archivos.length}: ${Math.round(p * 100)} %`));
    if (!asset) throw new Error(`La subida se quedó a medias. El montaje «${proyecto.name}» está en Vídeo, sin terminar.`); subidos.push({ quien, id: asset.id });
  }
  paso("Montando…");
  const ahora = (await video.readVideo(proyecto.id)).project, dura = (id: string) => ahora.assets.find((a) => a.id === id)?.duration ?? 0, pistas: Partial<Record<Quien, Pista>> = {};
  for (const { quien, id } of subidos) if (quien) pistas[quien] = { id, desfase: await sincroniza(t, quien), dura: dura(id) };
  const son = subidos.find((s) => s.quien === null)!.id, cortes = montaje(turnos(medida.tu, medida.ella), pistas, { id: son, dura: dura(son) });
  if (!cortes.length) throw new Error(`El editor no ha podido leer la grabación. El montaje «${proyecto.name}» está en Vídeo.`);
  await video.updateVideo(proyecto.id, ahora.revision, { settings: { format: formato, fit: "crop", voice_enhancement: "off", audio_profile: "v2", style: "interview" }, plan: { ...ahora.plan, segments: cortes } });
  // Los subtítulos son una ayuda: si el motor no los tiene, el montaje vale igual.
  await video.captionsVideo(proyecto.id, t.clase === "entrevista" ? "en" : "auto").catch(() => undefined);
  return proyecto.name;
}
