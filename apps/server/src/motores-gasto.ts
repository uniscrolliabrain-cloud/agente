// GASTO_A_LA_VISTA_V1 - lo gastado hoy, esta semana y este mes, por agente y por modelo, para Ajustes › Modelos.
//
// Dos cuentas distintas y dichas como tales: lo cobrado lo dice OpenRouter por cada llave; el reparto por agente y modelo
// se calcula con lo que apunta cada llamada y el precio público de hoy. Preguntar esto no cuesta nada.
import { IMAGENES_IA, VIDEOS_IA } from "../../../packages/domain/src/estudio/ia.ts";
import type { Store } from "./db.ts";
import { NAMES, professionalOf } from "./engine/agents/personas/professional-brief.ts";
import { type UsoDeModelo, usoPorModelo } from "./engine/observation/provider-usage.ts";
import { laneEnvironment, OPENROUTER_BASE_URL } from "./llm-config.ts";
import { MOTORES } from "./motores.ts";

export type Periodo = "hoy" | "semana" | "mes";
/** `usd` nulo: ese modelo no tiene precio conocido. */
export interface LineaGasto { nombre: string; usd: number | null; veces: number; palabras: number; dentro?: LineaGasto[] }
export interface Gasto { saldo: number | null; periodos: Record<Periodo, { cobrado: { app: number | null; code: number | null }; agentes: LineaGasto[]; modelos: LineaGasto[] }> }
type Precio = { in: number; out: number };

const NOMBRES = new Map<string, string>([...MOTORES.map((m) => [m.id.replace(/^nvidia-gratis\//, "nvidia/").replace(/^gratis\//, ""), m.nombre] as const), ...IMAGENES_IA.map((m) => [m.modelo, m.nombre] as const), ...VIDEOS_IA.map((m) => [m.modelo, m.nombre] as const)]);
/** Mismos cortes que OpenRouter: día, semana desde el lunes y mes, en hora universal. */
export function desde(now: Date): Record<Periodo, string> {
  const y = now.getUTCFullYear(), m = now.getUTCMonth(), d = now.getUTCDate(), at = (...v: [number, number, number]) => new Date(Date.UTC(...v)).toISOString();
  return { hoy: at(y, m, d), semana: at(y, m, d - (now.getUTCDay() + 6) % 7), mes: at(y, m, 1) };
}
const quien = (r: UsoDeModelo) => { if (r.lane === "slow") return "Slow"; if (r.persona === "modelos") return "Apps de modelos"; if (r.persona === "code") return "Agntia Code"; const p = r.persona ? professionalOf(r.persona) : "laia"; return p ? NAMES[p] : "Otros"; };
export function costeDe(r: UsoDeModelo, precios: ReadonlyMap<string, Precio>): number | null {
  // Google, NVIDIA y el de casa van con llave gratis.
  if (r.provider !== "openrouter") return 0;
  const p = precios.get(r.model ?? "") ?? (r.model?.endsWith(":free") ? { in: 0, out: 0 } : undefined), palabras = r.inputTokens + r.outputTokens;
  return p ? r.usd + r.inputTokens * p.in + r.outputTokens * p.out : palabras ? null : r.usd;
}
const suma = (a: number | null, b: number | null) => a === null || b === null ? a ?? b : a + b;
function agrupa(rows: readonly UsoDeModelo[], precios: ReadonlyMap<string, Precio>, clave: (r: UsoDeModelo) => string, dentro?: (r: UsoDeModelo) => string): LineaGasto[] {
  const groups = new Map<string, UsoDeModelo[]>(); for (const r of rows) groups.set(clave(r), [...groups.get(clave(r)) ?? [], r]);
  return [...groups].map(([nombre, own]): LineaGasto => ({
    nombre, usd: own.reduce<number | null>((n, r, i) => i ? suma(n, costeDe(r, precios)) : costeDe(r, precios), null),
    veces: own.reduce((n, r) => n + r.calls, 0), palabras: own.reduce((n, r) => n + r.inputTokens + r.outputTokens, 0), ...(dentro ? { dentro: agrupa(own, precios, dentro) } : {}),
  })).sort((a, b) => (b.usd ?? 0) - (a.usd ?? 0) || b.palabras - a.palabras);
}

export function creaGasto(db: Store, o: { env?: NodeJS.ProcessEnv; fetch?: typeof fetch; now?: () => Date } = {}) {
  const env = o.env ?? process.env, http = o.fetch ?? fetch; let precios = new Map<string, Precio>(), leidos = 0;
  const lee = async (ruta: string, llave?: string): Promise<unknown> => {
    try { const r = await http(OPENROUTER_BASE_URL + ruta, { redirect: "error", signal: AbortSignal.timeout(8000), ...(llave ? { headers: { authorization: `Bearer ${llave}` } } : {}) }); if (r.ok) return (await r.json() as { data?: unknown }).data; await r.body?.cancel(); } catch { /* sin OpenRouter se enseña lo demás */ }
    return null;
  };
  const alDia = async () => {
    if (Date.now() - leidos < 6 * 3_600_000) return;
    const all = await lee("/models"); if (!Array.isArray(all)) return;
    precios = new Map((all as { id: string; pricing?: { prompt?: string; completion?: string } }[]).map((m) => [m.id, { in: Math.max(0, Number(m.pricing?.prompt) || 0), out: Math.max(0, Number(m.pricing?.completion) || 0) }])); leidos = Date.now();
  };
  return async (tenantId: string): Promise<Gasto> => {
    const code = env.AGNTIA_CODE?.trim(), app = [...new Set((["fast", "slow"] as const).map((l) => laneEnvironment(l, env)).filter((p) => p.provider === "openrouter" && p.apiKey).map((p) => p.apiKey!))].filter((k) => k !== code);
    type Uso = { usage_daily?: number; usage_weekly?: number; usage_monthly?: number } | null;
    const cortes = desde((o.now ?? (() => new Date()))()), [, usos, usoCode, credito, hoy, semana, mes] = await Promise.all([alDia(), Promise.all(app.map((k) => lee("/key", k) as Promise<Uso>)), code ? lee("/key", code) as Promise<Uso> : null, app[0] ? lee("/credits", app[0]) as Promise<{ total_credits?: number; total_usage?: number } | null> : null,
      usoPorModelo(db, tenantId, cortes.hoy), usoPorModelo(db, tenantId, cortes.semana), usoPorModelo(db, tenantId, cortes.mes)]);
    const de = (u: Uso, k: "usage_daily" | "usage_weekly" | "usage_monthly") => typeof u?.[k] === "number" ? u[k] : null;
    const periodo = (rows: UsoDeModelo[], k: "usage_daily" | "usage_weekly" | "usage_monthly") => {
      const modelo = (r: UsoDeModelo) => NOMBRES.get(r.model ?? "") ?? r.model ?? "Otro";
      return { cobrado: { app: usos.reduce<number | null>((n, u) => suma(n, de(u, k)), null), code: de(usoCode, k) }, agentes: agrupa(rows, precios, quien, modelo), modelos: agrupa(rows, precios, modelo) };
    };
    return { saldo: typeof credito?.total_credits === "number" && typeof credito.total_usage === "number" ? credito.total_credits - credito.total_usage : null, periodos: { hoy: periodo(hoy, "usage_daily"), semana: periodo(semana, "usage_weekly"), mes: periodo(mes, "usage_monthly") } };
  };
}
