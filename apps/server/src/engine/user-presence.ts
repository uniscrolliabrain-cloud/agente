// USER_PRESENCE_V1 - "sin ti no se gasta". Con AGENT_PAUSE_AFTER_MINUTES, el trabajo de fondo que usa
// modelos (tareas, Slow, recados entre agentes, indexado) solo corre si una persona de la empresa ha
// escrito o mandado algo en esos minutos. Si no, espera en su cola y sigue cuando vuelve.
// La aplicación abre diez minutos por defecto para los carriles de modelo. El chat se atiende en directo.
import type { Store } from "../db.ts";
import { backgroundFailure } from "../log.ts";

const KIND = "user-presence";
const WRITE_EVERY_MS = 10_000;
const READ_EVERY_MS = 1_000;

/** Lo que hace una persona al pedir trabajo. Leer, abrir la app o tener una pestana abierta no cuenta. */
const ASKS = [
  /^\/api\/copilotkit(?:\/.*)?\/run\/?$/,
  /^\/api\/agent\/(?:tasks|goals|monitors|actions|code-work|code-campaigns)(?:\/|$)/,
  /^\/api\/agent\/ideas\/(?!refresh(?:\/|$))/,
  /^\/api\/(?:actions|operations|assignments|sops|drafts|files|rag|mediateca|agenda|profesionales|company\/notebook)(?:\/|$)/,
  /^\/api\/drive\/files\/[^/]+\/index$/,
];
export function asksForWork(method: string, path: string): boolean {
  return !["GET", "HEAD", "OPTIONS"].includes(method) && ASKS.some((route) => route.test(path));
}

export function pauseAfterMs(raw = process.env.AGENT_PAUSE_AFTER_MINUTES): number | null {
  if (!raw?.trim()) return null;
  const minutes = Number(raw);
  if (!Number.isFinite(minutes) || minutes <= 0) throw Error("AGENT_PAUSE_AFTER_MINUTES debe ser un numero mayor que cero");
  return minutes * 60_000;
}

export class UserPresence {
  private readonly wrote = new Map<string, number>();
  private readonly read = new Map<string, { checkedAt: number; seenAt: number }>();
  constructor(private readonly db: Pick<Store, "get" | "put">, private readonly windowMs: number | null = pauseAfterMs(),
    private readonly clock = () => Date.now()) {}

  async mark(tenantId: string): Promise<void> {
    if (this.windowMs === null) return;
    const now = this.clock();
    if (now - (this.wrote.get(tenantId) ?? -Infinity) < WRITE_EVERY_MS) return;
    await this.db.put("system", KIND, { id: tenantId, at: new Date(now).toISOString() });
    this.wrote.set(tenantId, now);
    this.read.delete(tenantId);
  }

  /** Si no se puede leer, no se gasta. */
  async active(tenantId: string): Promise<boolean> {
    if (this.windowMs === null) return true;
    const now = this.clock();
    let known = this.read.get(tenantId);
    if (!known || now - known.checkedAt >= READ_EVERY_MS) {
      try {
        const row = await this.db.get<{ id: string; at: string }>("system", KIND, tenantId);
        known = { checkedAt: now, seenAt: Date.parse(row?.at ?? "") };
        this.read.set(tenantId, known);
      } catch (error) { backgroundFailure("user presence", error); return false; }
    }
    return now - known.seenAt < this.windowMs;
  }
}
