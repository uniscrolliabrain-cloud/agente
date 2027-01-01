// Calcula el ajedrez en segundo plano, para que la pantalla no se pare mientras se piensa.
import { analiza, responde, type Analisis, type Nivel } from "../../../../packages/domain/src/ajedrez/motor";
import { rehace, type Jugada } from "../../../../packages/domain/src/ajedrez/reglas";
export type Encargo = { id: number; jugadas: string[] } & ({ que: "mira"; ms: number } | { que: "juega"; nivel: Nivel });
export type Cuenta = { id: number; analisis?: Analisis; jugada?: Jugada; mal?: true };
export function calcula(e: Encargo): Cuenta {
  const p = rehace(e.jugadas)?.p; if (!p) return { id: e.id, mal: true };
  return e.que === "mira" ? { id: e.id, analisis: analiza(p, { ms: e.ms }) } : { id: e.id, jugada: responde(p, e.nivel) };
}
if (typeof document === "undefined") self.onmessage = (e: MessageEvent<Encargo>) => { let r: Cuenta; try { r = calcula(e.data); } catch { r = { id: e.data.id, mal: true }; } (self as unknown as Worker).postMessage(r); };
