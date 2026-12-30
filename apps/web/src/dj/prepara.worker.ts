// MESA_DJ_V1 - prepara las canciones en segundo plano, para que la pantalla no se pare.
import { analiza, ondas } from "../../../../packages/domain/src/dj/analiza";
import { MAQUETAS, maqueta, sabida } from "../../../../packages/domain/src/dj/prueba";
export type Encargo = { id: number; hz: number; escucha: boolean } & ({ l: Float32Array; r: Float32Array } | { maqueta: number });
const corto = (x: Float32Array) => { const o = new Int16Array(x.length); for (let i = 0; i < x.length; i++) o[i] = Math.max(-1, Math.min(1, x[i]!)) * 32767; return o; };
self.onmessage = (e: MessageEvent<Encargo>) => {
  const m = e.data; try {
    let l: Float32Array, r: Float32Array; if ("maqueta" in m) l = r = maqueta(MAQUETAS[m.maqueta]!, m.hz); else { l = m.l; r = m.r; }
    const mono = m.escucha ? Float32Array.from(l, (v, i) => (v + r[i]!) / 2) : null, oye = mono ? analiza(mono, m.hz) : null, a = oye && "maqueta" in m ? sabida(MAQUETAS[m.maqueta]!, oye) : oye, o = mono ? ondas(mono, m.hz) : null, i = corto(l), d = l === r ? i.slice() : corto(r);
    (self as unknown as Worker).postMessage({ id: m.id, l: i, r: d, analisis: a, ondas: o }, [i.buffer, d.buffer]);
  } catch { (self as unknown as Worker).postMessage({ id: m.id, error: true }); }
};
