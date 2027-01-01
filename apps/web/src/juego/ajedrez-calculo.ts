// Encarga las cuentas del ajedrez al hilo de atrás y espera la respuesta. Si el hilo no arranca, las hace aquí mismo.
import type { Analisis, Nivel } from "../../../../packages/domain/src/ajedrez/motor";
import type { Jugada } from "../../../../packages/domain/src/ajedrez/reglas";
import type { Cuenta, Encargo } from "./ajedrez.worker";

type SinId<T> = T extends unknown ? Omit<T, "id"> : never;
export class Calculo {
  private hilo: Worker | null = null; private roto = false; private n = 0; private espera = new Map<number, { e: Encargo; da: (c: Cuenta) => void }>();
  private abre(): Worker | null {
    if (this.hilo || this.roto) return this.hilo;
    try { this.hilo = new Worker(new URL("./ajedrez.worker.ts", import.meta.url), { type: "module" }); } catch { this.roto = true; return null; }
    this.hilo.onmessage = (m: MessageEvent<Cuenta>) => { this.espera.get(m.data.id)?.da(m.data); this.espera.delete(m.data.id); };
    this.hilo.onerror = () => { this.roto = true; this.hilo?.terminate(); this.hilo = null; for (const { e, da } of this.espera.values()) void this.aqui(e).then(da); this.espera.clear(); };
    return this.hilo;
  }
  private aqui = async (e: Encargo): Promise<Cuenta> => (await import("./ajedrez.worker")).calcula(e);
  private pide(x: SinId<Encargo>): Promise<Cuenta> { const e = { ...x, id: ++this.n } as Encargo, h = this.abre(); return h ? new Promise((da) => { this.espera.set(e.id, { e, da }); h.postMessage(e); }) : this.aqui(e); }
  async mira(jugadas: string[], ms = 700): Promise<Analisis> { const r = await this.pide({ que: "mira", jugadas, ms }); if (!r.analisis) throw new Error("No me salen las cuentas. Prueba otra vez."); return r.analisis; }
  async juega(jugadas: string[], nivel: Nivel): Promise<Jugada> { const r = await this.pide({ que: "juega", jugadas, nivel }); if (r.jugada === undefined) throw new Error("No me salen las cuentas. Prueba otra vez."); return r.jugada; }
  cierra() { this.hilo?.terminate(); this.hilo = null; this.espera.clear(); }
}
