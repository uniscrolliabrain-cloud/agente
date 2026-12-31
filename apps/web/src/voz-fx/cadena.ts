// La caja de efectos: se pone entre una voz y el altavoz y la cambia mientras suena.
// VOZ_FX_V1 - todo se calcula en el aparato. Si el navegador no puede con el tono, los demás efectos siguen.
import { completa, limpia, type VozFx, type VozFxGuardado } from "../../../../packages/domain/src/voz-fx";
import { crearAfinador, type Afinado } from "./afinador";

const PROCESO = `const crear=${crearAfinador.toString()};registerProcessor("voz-afinador",class extends AudioWorkletProcessor{constructor(){super();this.a=crear(sampleRate);this.z=new Float32Array(128);this.viva=true;this.port.onmessage=({data})=>{if(data===null)this.viva=false;else this.a.poner(data)}}process(i,o){const s=o[0][0];if(!s)return this.viva;const e=i[0][0];this.a.pasar(e||(this.z.length===s.length?this.z:this.z=new Float32Array(s.length)),s);for(let c=1;c<o[0].length;c+=1)o[0][c].set(s);return this.viva}})`;
const listos = new WeakMap<BaseAudioContext, Promise<boolean>>();
/** Prepara el cambio de tono en ese altavoz. Conviene llamarla antes de que haga falta. */
export function prepara(ctx: BaseAudioContext): Promise<boolean> {
  let va = listos.get(ctx);
  if (!va) listos.set(ctx, va = (async () => {
    if (!ctx.audioWorklet || typeof AudioWorkletNode === "undefined") return false;
    const url = URL.createObjectURL(new Blob([PROCESO], { type: "text/javascript" }));
    try { await ctx.audioWorklet.addModule(url); return true; } catch { return false; } finally { URL.revokeObjectURL(url); }
  })());
  return va;
}
const usaTono = (fx: VozFx) => fx.tono !== 0 || fx.cuerpo !== 0 || fx.afinar > 0 || fx.robot > 0;
const curva = (cuanto: number) => { const k = 1 + cuanto * 24, out = new Float32Array(1025); for (let i = 0; i < 1025; i += 1) { const x = i / 512 - 1; out[i] = Math.tanh(k * x) / Math.tanh(k); } return out; };
function sala(ctx: BaseAudioContext, dura = 2.2): AudioBuffer {
  const n = Math.floor(ctx.sampleRate * dura), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c += 1) { const d = b.getChannelData(c); let s = 0x1f123bb5 + c * 977, y = 0; for (let i = 0; i < n; i += 1) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; y += (s / 2147483648 - 1 - y) * 0.45; d[i] = y * Math.pow(1 - i / n, 3.2); } }
  return b;
}

export interface Cadena { entra: AudioNode; pon(fx: VozFxGuardado): void; quita(): void; /** Milisegundos que añade. */ retraso(): number; /** Si el cambio de tono está disponible. */ tono: boolean }

/** `fijo`: solo se monta lo que esa receta usa, para gastar lo mínimo. Sin él está todo, para mover los mandos. */
export async function monta(ctx: BaseAudioContext, sale: AudioNode, receta: VozFxGuardado, fijo = false): Promise<Cadena> {
  let fx = completa(receta);
  const hay = (k: boolean) => !fijo || k, puede = hay(usaTono(fx)) && await prepara(ctx), nodos: AudioNode[] = [], giran: OscillatorNode[] = [], ponen: ((f: VozFx, a: (p: AudioParam, v: number) => void) => void)[] = [];
  const nodo = <T extends AudioNode>(n: T): T => { nodos.push(n); return n; };
  const gana = (v = 1) => { const g = nodo(ctx.createGain()); g.gain.value = v; return g; };
  const filtro = (type: BiquadFilterType, hz: number, q?: number) => { const f = nodo(ctx.createBiquadFilter()); f.type = type; f.frequency.value = hz; if (q !== undefined) f.Q.value = q; return f; };
  const gira = (hz: number, tipo: OscillatorType = "sine") => { const o = nodo(ctx.createOscillator()); o.type = tipo; o.frequency.value = hz; o.start(); giran.push(o); return o; };
  const entra = gana(); let va: AudioNode = entra; const sigue = <T extends AudioNode>(n: T): T => { va.connect(n); va = n; return n; };
  /** Mezcla lo de antes con un efecto en paralelo. */
  const mezcla = (dentro: AudioNode, fuera: AudioNode, pon: (f: VozFx) => readonly [seco: number, mojado: number]) => {
    const seco = gana(), mojado = gana(0), junta = gana(); va.connect(seco); va.connect(dentro); fuera.connect(mojado); seco.connect(junta); mojado.connect(junta); va = junta;
    ponen.push((f, a) => { const [s, m] = pon(f); a(seco.gain, s); a(mojado.gain, m); });
  };

  if (puede) {
    // Lo hondo confunde al oído que busca la nota.
    sigue(filtro("highpass", 60)); const w = sigue(nodo(new AudioWorkletNode(ctx, "voz-afinador", { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: "explicit" })));
    ponen.push((f) => { const { tono, cuerpo, afinar, robot, nota, escala } = f; w.port.postMessage({ tono, cuerpo, afinar, robot, nota, escala } satisfies Afinado); });
  }
  if (hay(fx.rasgado > 0)) {
    const w = nodo(ctx.createWaveShaper()), suave = filtro("lowpass", 5200); w.oversample = "2x"; w.connect(suave); let puesta = -1;
    mezcla(w, suave, (f) => { const c = f.rasgado / 100; if (puesta !== c) { puesta = c; w.curve = curva(c); } return [1 - c * 0.75, c * 0.5]; });
  }
  if (hay(fx.metal > 0)) {
    const anillo = gana(0), peine = nodo(ctx.createDelay(0.05)), vuelve = gana(0.6), junta = gana(); gira(58).connect(anillo.gain); peine.delayTime.value = 0.007;
    anillo.connect(junta); anillo.connect(peine); peine.connect(vuelve); vuelve.connect(peine); peine.connect(junta);
    mezcla(anillo, junta, (f) => [1 - f.metal / 100 * 0.8, f.metal / 100 * 0.95]);
  }
  if (hay(fx.radio > 0)) { const uno = filtro("highpass", 480), dos = filtro("lowpass", 2900), pico = filtro("peaking", 1500, 1.2); pico.gain.value = 9; uno.connect(dos); dos.connect(pico); mezcla(uno, pico, (f) => [1 - f.radio / 100, f.radio / 100 * 1.1]); }
  if (hay(fx.grave !== 0)) { const g = sigue(filtro("lowshelf", 220)); ponen.push((f, a) => a(g.gain, f.grave * 0.14)); }
  if (hay(fx.brillo !== 0)) { const g = sigue(filtro("highshelf", 3200)); ponen.push((f, a) => a(g.gain, f.brillo * 0.14)); }
  if (hay(fx.temblor > 0)) { const t = sigue(gana()), hondo = gana(0); gira(6.2).connect(hondo); hondo.connect(t.gain); ponen.push((f, a) => { a(hondo.gain, f.temblor / 100 * 0.48); a(t.gain, 1 - f.temblor / 100 * 0.48); }); }
  if (hay(fx.coro > 0)) {
    const dentro = gana(), fuera = gana(0.7);
    for (const [ms, hz] of [[17, 0.7], [23, 1.1], [31, 0.5]] as const) { const d = nodo(ctx.createDelay(0.1)), hondo = gana(0.0028); d.delayTime.value = ms / 1000; gira(hz).connect(hondo); hondo.connect(d.delayTime); dentro.connect(d); d.connect(fuera); }
    mezcla(dentro, fuera, (f) => [1 - f.coro / 100 * 0.35, f.coro / 100 * 0.8]);
  }
  if (hay(fx.eco > 0)) {
    const d = nodo(ctx.createDelay(1)), vuelve = gana(0), suave = filtro("lowpass", 3000); d.delayTime.value = 0.27; d.connect(suave); suave.connect(vuelve); vuelve.connect(d);
    mezcla(d, suave, (f) => [1, f.eco / 100 * 0.6]); ponen.push((f, a) => a(vuelve.gain, f.eco / 100 * 0.55));
  }
  if (hay(fx.cueva > 0)) { const c = nodo(ctx.createConvolver()); c.buffer = sala(ctx); mezcla(c, c, (f) => [1 - f.cueva / 100 * 0.4, f.cueva / 100 * 1.5]); }
  // Ninguna mezcla puede reventar el altavoz.
  const tope = sigue(nodo(ctx.createDynamicsCompressor())); tope.threshold.value = -10; tope.knee.value = 8; tope.ratio.value = 8; tope.attack.value = 0.003; tope.release.value = 0.18;
  va.connect(sale);
  const pon = (nuevo: VozFxGuardado, golpe = false) => { fx = completa(nuevo); for (const p of ponen) p(fx, (param, v) => { if (golpe) param.value = v; else param.setTargetAtTime(v, ctx.currentTime, 0.02); }); };
  pon(receta, true);
  return { entra, tono: puede, pon: (n) => pon(n), retraso: () => puede ? (Math.ceil(Math.ceil(ctx.sampleRate / 80) * 2.5) + 128) / ctx.sampleRate * 1000 : 0,
    quita() { for (const o of giran) try { o.stop(); } catch { /* ya parado */ } for (const n of nodos) { if (n instanceof AudioWorkletNode) n.port.postMessage(null); n.disconnect(); } } };
}

/** MINI_ECO_V1 - una habitación pequeña para las voces de una llamada: quita lo seco sin retrasar ni una muestra lo que se dice. */
export function miniEco(ctx: BaseAudioContext, sale: AudioNode): AudioNode {
  const entra = ctx.createGain(), antes = ctx.createDelay(0.1), cuarto = ctx.createConvolver(), moja = ctx.createGain();
  entra.gain.value = 0.9; antes.delayTime.value = 0.014; cuarto.buffer = sala(ctx, 0.6); moja.gain.value = 0.5;
  entra.connect(sale); entra.connect(antes).connect(cuarto).connect(moja).connect(sale);
  return entra;
}

/** Una voz con su receta hacia `sale`. Sin receta no se toca nada. */
export async function porEfectos(ctx: AudioContext, sale: AudioNode, fx: VozFxGuardado | undefined): Promise<{ entra: AudioNode; quita(): void }> {
  if (!fx || limpia(completa(fx))) return { entra: sale, quita() {} };
  try {
    const c = await monta(ctx, sale, fx, true);
    // El eco sigue sonando un poco después de la última palabra.
    return { entra: c.entra, quita: () => { setTimeout(() => c.quita(), 3500); } };
  } catch { return { entra: sale, quita() {} }; }
}

/** Tu micrófono con efectos, para mandarlo a otra persona. */
export async function microConEfectos(micro: MediaStream, fx: VozFxGuardado | undefined): Promise<{ stream: MediaStream; close(): void }> {
  if (!fx || limpia(completa(fx))) return { stream: micro, close() {} };
  const ctx = new AudioContext();
  try {
    void ctx.resume().catch(() => undefined);
    const sale = ctx.createMediaStreamDestination(), c = await monta(ctx, sale, fx, true); ctx.createMediaStreamSource(micro).connect(c.entra);
    return { stream: sale.stream, close() { c.quita(); void ctx.close().catch(() => undefined); } };
  } catch { void ctx.close().catch(() => undefined); return { stream: micro, close() {} }; }
}
