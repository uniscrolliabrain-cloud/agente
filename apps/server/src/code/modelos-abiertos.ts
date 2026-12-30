// Trae de OpenRouter la lista de modelos que saben usar herramientas, para elegir cualquiera en Agntia Code.
import { z } from "zod";
import { ETHICAL_MODEL } from "./ethical-hacker.ts";

const LISTA = "https://openrouter.ai/api/v1/models";
const ID = /^~?[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/;
/** Dolares por millon de palabras partidas: lo que entra y lo que sale. */
export interface ModeloAbierto { id: string; label: string; provider: "openrouter"; engines: readonly ["codex"]; configured: boolean; ve: boolean; entra: number; sale: number }

const uno = z.object({
  id: z.string().max(200).regex(ID), name: z.string().min(1).max(200),
  architecture: z.object({ input_modalities: z.array(z.string()).default([]), output_modalities: z.array(z.string()).default([]) }),
  pricing: z.object({ prompt: z.coerce.number(), completion: z.coerce.number() }),
  supported_parameters: z.array(z.string()).nullish(),
});
/** Solo los que escriben y manejan herramientas: sin ellas Codex no puede trabajar. Precio negativo = lo decide el reparto: fuera. */
export function leeModelos(value: unknown): Omit<ModeloAbierto, "configured">[] {
  const rows = z.object({ data: z.array(z.unknown()) }).parse(value).data;
  return rows.flatMap((row) => {
    const m = uno.safeParse(row);
    if (!m.success) return [];
    const { id, name, architecture: a, pricing: p, supported_parameters: s } = m.data;
    if (id.startsWith("~") || id === ETHICAL_MODEL || /:(?:batch|tee)$/.test(id) || !s?.includes("tools") || !a.output_modalities.includes("text") || a.output_modalities.length > 1 || !(p.prompt >= 0) || !(p.completion >= 0)) return [];
    return [{ id, label: name, provider: "openrouter" as const, engines: ["codex"] as const, ve: a.input_modalities.includes("image"), entra: p.prompt * 1e6, sale: p.completion * 1e6 }];
  });
}
export class ModelosAbiertos {
  private lista: Omit<ModeloAbierto, "configured">[] = [];
  private hasta = 0;
  private pidiendo: Promise<void> | undefined;
  constructor(private readonly pide: () => Promise<unknown> = async () => {
    const r = await fetch(LISTA, { signal: AbortSignal.timeout(10_000), redirect: "error" });
    if (!r.ok) throw Error("CODE_MODELS_UNAVAILABLE");
    return r.json();
  }) {}
  /** Se guarda seis horas. Si OpenRouter no contesta, vale la ultima lista y se reintenta al minuto. */
  async todos() {
    if (Date.now() >= this.hasta) await (this.pidiendo ??= this.pide().then(
      (value) => { this.lista = leeModelos(value); this.hasta = Date.now() + 6 * 3600_000; },
      () => { this.hasta = Date.now() + 60_000; },
    ).finally(() => { this.pidiendo = undefined; }));
    return this.lista;
  }
  async busca(id: string) { return (await this.todos()).find((m) => m.id === id); }
}
