// ESTUDIO_V1 - oír en el móvil lo mismo que saldrá en el archivo, y grabar con el micro.
import { txt } from "../../../../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import { HZ, type Onda } from "../../../../../../../packages/domain/src/estudio/audio";
import { baja } from "../api";

const ondas = new Map<string, Promise<Onda>>();
export function ondaDe(id: string): Promise<Onda> {
  let v = ondas.get(id); if (!v) { ondas.set(id, v = baja(id).then((b) => b.arrayBuffer()).then((b) => new OfflineAudioContext(2, 1, HZ).decodeAudioData(b)).then((b) => [b.getChannelData(0), b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)])); v.catch(() => ondas.delete(id)); }
  return v;
}
export function useSuena() {
  const [seg, setSeg] = useState<number | null>(null), [prepara, setPrepara] = useState(false), vivo = useRef<{ c: AudioContext; f: AudioBufferSourceNode } | null>(null), turno = useRef(0);
  const para = useCallback(() => { turno.current++; const v = vivo.current; vivo.current = null; if (v) { v.f.onended = null; try { v.f.stop(); } catch { /* ya ha parado */ } void v.c.close(); } setSeg(null); setPrepara(false); }, []); useEffect(() => para, [para]);
  const oye = useCallback(async (medios: string[], hace: (o: (id: string) => Onda | undefined) => Onda, bucle = false) => {
    para(); const mio = turno.current, c = new AudioContext({ sampleRate: HZ }); setPrepara(true);
    try {
      const hay = new Map<string, Onda>(); await Promise.all([...new Set(medios)].map(async (m) => hay.set(m, await ondaDe(m)))); await new Promise((r) => setTimeout(r, 30));
      if (mio !== turno.current) { void c.close(); return; } const [a, b] = hace((m) => hay.get(m)), buf = c.createBuffer(2, Math.max(1, a.length), HZ); buf.copyToChannel(a as Float32Array<ArrayBuffer>, 0); buf.copyToChannel(b as Float32Array<ArrayBuffer>, 1);
      const f = c.createBufferSource(); f.buffer = buf; f.loop = bucle; f.connect(c.destination); f.onended = para; const desde = c.currentTime; f.start(); vivo.current = { c, f }; setPrepara(false);
      const late = () => { if (vivo.current?.f !== f) return; setSeg((c.currentTime - desde) % buf.duration); requestAnimationFrame(late); }; late();
    } catch { void c.close(); setPrepara(false); }
  }, [para]);
  return { seg, prepara, suena: seg !== null, oye, para };
}
export function useGraba(listo: (b: Blob) => void, falla: (texto: string) => void) {
  const [desde, setDesde] = useState<number | null>(null), g = useRef<MediaRecorder | null>(null); useEffect(() => () => { g.current?.stream.getTracks().forEach((t) => t.stop()); }, []);
  const empieza = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), r = new MediaRecorder(s), trozos: Blob[] = []; g.current = r;
      r.ondataavailable = (x) => trozos.push(x.data); r.onstop = () => { s.getTracks().forEach((t) => t.stop()); setDesde(null); const b = new Blob(trozos, { type: (r.mimeType || "audio/webm").split(";")[0]! }); if (b.size) listo(b); }; r.start(); setDesde(Date.now());
    } catch { falla(txt("No puedo usar el micro. Dale permiso en el navegador.")); }
  };
  return { graba: desde !== null, desde, empieza: () => void empieza(), para: () => { if (g.current?.state === "recording") g.current.stop(); } };
}
