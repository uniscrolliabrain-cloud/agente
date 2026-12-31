// Aplica los efectos a la toma guardada y saca las dos voces mezcladas en un archivo. Va por tramos para que quepa en un móvil.
// PODCAST_V1 - la grabación original no se toca nunca: se puede cambiar de idea y volver a sacar.
import { completa, limpia } from "../../../../../packages/domain/src/voz-fx";
import { monta } from "../../voz-fx/cadena";
import { cuantos, principio, trozo, type Ajustes, type Toma } from "./almacen";
import { desfaseReal, volumen, type Quien } from "./turnos";

const TRAMO = 20, /** Segundos que se calculan antes para que ecos y afinador lleguen ya en marcha. */ CARRERA = 3, CRUCE = 0.02, QUIENES = ["tu", "ella"] as const;

/** Un rato de cada voz, de `de` a `a` muestras. Lo que cae fuera de la toma es silencio. */
export async function lee(t: Toma, de: number, a: number): Promise<Record<Quien, Float32Array>> {
  const out = { tu: new Float32Array(a - de), ella: new Float32Array(a - de) }, cinta = t.hz * 2;
  for (let n = Math.max(0, Math.floor(de / cinta)); n * cinta < a; n += 1) {
    const datos = await trozo(t.id, "voces", n); if (!datos) break;
    const pcm = new Int16Array(datos instanceof Blob ? await datos.arrayBuffer() : datos), largo = pcm.length / 2;
    for (const [k, quien] of QUIENES.entries()) for (let i = Math.max(0, de - n * cinta), end = Math.min(largo, a - n * cinta); i < end; i += 1) out[quien][n * cinta + i - de] = pcm[k * largo + i]! / 32768;
  }
  return out;
}
/** El volumen de las dos voces a lo largo de toda la toma. */
export async function volumenes(t: Toma): Promise<Record<Quien, number[]>> {
  const out: Record<Quien, number[]> = { tu: [], ella: [] }, total = await cuantos(t.id, "voces");
  for (let n = 0; n < total; n += 1) { const datos = await trozo(t.id, "voces", n); if (!datos) break; const pcm = new Int16Array(datos instanceof Blob ? await datos.arrayBuffer() : datos), largo = pcm.length / 2; for (const [k, quien] of QUIENES.entries()) out[quien].push(...volumen(pcm.subarray(k * largo, (k + 1) * largo), t.hz)); }
  return out;
}

/** Lo que tarda de verdad un vídeo en empezar: compara su sonido con las voces. El reloj del navegador se equivoca casi una décima, y eso se ve en los labios. */
export async function sincroniza(t: Toma, quien: Quien): Promise<number> {
  const apuntado = t.video[quien]?.desfase ?? 0, HZ = 8000, salta = t.hz / HZ;
  try {
    const b = await principio(t, quien, 15); if (!b) return apuntado;
    const suena = await new OfflineAudioContext(1, 1, HZ).decodeAudioData(await b.arrayBuffer()), largo = Math.ceil((suena.duration + 1) * t.hz), voz = (await lee(t, 0, largo))[quien], baja = new Float32Array(Math.floor(largo / salta));
    for (let i = 0; i < baja.length; i += 1) { let s = 0; for (let k = 0; k < salta; k += 1) s += voz[i * salta + k]!; baja[i] = s / salta; }
    const n = desfaseReal(baja, suena.getChannelData(0), HZ, Math.round(apuntado * HZ), Math.round(0.4 * HZ)); return n === null ? apuntado : n / HZ;
  } catch { return apuntado; }
}

/** Sonido de locutor: quita el retumbe, da presencia, suaviza las eses y empareja lo flojo con lo fuerte. */
export function deEstudio(ctx: BaseAudioContext, sale: AudioNode, cuanto: number): AudioNode {
  const k = cuanto / 100; if (k <= 0) return sale;
  const filtro = (type: BiquadFilterType, hz: number, db = 0, q = 0.7) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.gain.value = db; f.Q.value = q; return f; };
  const aprieta = (umbral: number, ratio: number, ataque: number, suelta: number) => { const c = ctx.createDynamicsCompressor(); c.threshold.value = umbral; c.ratio.value = ratio; c.knee.value = 6; c.attack.value = ataque; c.release.value = suelta; return c; };
  const entra = filtro("highpass", 80), barro = filtro("peaking", 280, -3 * k, 1), presencia = filtro("peaking", 3500, 3 * k, 0.9), aire = filtro("highshelf", 9000, 2 * k), eses = filtro("peaking", 6800, -4 * k, 2.2), nivela = aprieta(-24, 1 + 2.5 * k, 0.008, 0.16);
  entra.connect(barro); barro.connect(presencia); presencia.connect(eses); eses.connect(aire); aire.connect(nivela); nivela.connect(sale); return entra;
}

async function tramo(t: Toma, a: Ajustes, de: number, largo: number, solo?: Quien): Promise<Float32Array> {
  const carrera = Math.min(de, CARRERA * t.hz), ctx = new OfflineAudioContext(1, carrera + largo, t.hz), voces: { quien: Quien; entra: AudioNode; antes: number }[] = [];
  let afina = false;
  for (const quien of QUIENES) {
    if (solo && solo !== quien || a.volumen[quien] <= 0) continue;
    const nivel = ctx.createGain(); nivel.gain.value = a.volumen[quien] / 100; nivel.connect(ctx.destination);
    let sale: AudioNode = nivel, antes = 0;
    if (!limpia(completa(a.fx[quien]))) { const c = await monta(ctx, nivel, a.fx[quien], true); sale = c.entra; antes = Math.round(c.retraso() / 1000 * t.hz); afina ||= c.tono; }
    voces.push({ quien, entra: deEstudio(ctx, sale, a.estudio[quien]), antes });
  }
  const tope = Math.max(0, ...voces.map((v) => v.antes)), datos = await lee(t, de - carrera, de + largo + tope);
  for (const { quien, entra, antes } of voces) { const b = ctx.createBuffer(1, carrera + largo, t.hz), f = ctx.createBufferSource(); b.copyToChannel(datos[quien].subarray(antes, antes + carrera + largo) as Float32Array<ArrayBuffer>, 0); f.buffer = b; f.connect(entra); f.start(); }
  // El afinador recibe su receta por mensaje: se para el reloj un momento para que le llegue antes de empezar a calcular.
  if (afina) void ctx.suspend(0).then(async () => { await new Promise((ok) => setTimeout(ok, 60)); await ctx.resume(); });
  return (await ctx.startRendering()).getChannelData(0).subarray(carrera);
}

/** Un trozo ya con efectos, para oírlo antes de sacar el archivo entero. */
export async function prueba(t: Toma, a: Ajustes, desde: number, segundos: number): Promise<Float32Array> { const de = Math.round(desde * t.hz); return tramo(t, a, de, Math.min(Math.round(segundos * t.hz), Math.max(1, t.muestras - de))); }

export function cabeceraWav(bytes: number, hz: number): ArrayBuffer {
  const b = new ArrayBuffer(44), v = new DataView(b), pon = (at: number, s: string) => { for (let i = 0; i < s.length; i += 1) v.setUint8(at + i, s.charCodeAt(i)); };
  pon(0, "RIFF"); v.setUint32(4, 36 + bytes, true); pon(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); pon(36, "data"); v.setUint32(40, bytes, true); return b;
}
/** La toma entera, con efectos, en WAV. `solo` saca una sola voz. */
export async function saca(t: Toma, a: Ajustes, avance: (parte: number) => void, corta?: AbortSignal, solo?: Quien): Promise<Blob> {
  const total = t.muestras, paso = TRAMO * t.hz, cruce = Math.round(CRUCE * t.hz), partes: Blob[] = []; let cola: Float32Array | null = null;
  if (!total) throw new Error("Esta toma no tiene sonido.");
  for (let de = 0; de < total; de += paso) {
    corta?.throwIfAborted(); const largo = Math.min(paso, total - de), sobra = Math.min(cruce, total - de - largo), y = await tramo(t, a, de, largo + sobra, solo), out = new Int16Array(largo);
    for (let i = 0; i < largo; i += 1) { let v = y[i]!; if (cola && i < cola.length) { const k = i / cola.length; v = cola[i]! * (1 - k) + v * k; } out[i] = Math.max(-1, Math.min(1, v)) * 32767; }
    cola = sobra ? y.slice(largo, largo + sobra) : null; partes.push(new Blob([out])); avance((de + largo) / total);
  }
  return new Blob([cabeceraWav(total * 2, t.hz), ...partes], { type: "audio/wav" });
}
