// MODELOS_POR_AGENTE_V1 - el unico sitio donde se decide que modelo usa cada agente.
//
// Todo va por OpenRouter: un modelo es su id de OpenRouter
// (https://openrouter.ai/models), por ejemplo "meta/muse-spark-1.3-contributor".
//
//   porDefecto  respaldo cuando el carril Fast no declara un modelo OpenRouter válido.
//   agentes     por id de persona (la carpeta en clientes/<empresa>/personas),
//               para todas las empresas. "principal" es el chat sin persona (LAIA).
//   empresas    por empresa y persona; pisa a `agentes`.
//
// Cada linea es un modelo y, opcionalmente, sus reservas: si el modelo falla antes
// de escribir nada, se prueba la siguiente. Si todas fallan, el chat sigue con su
// cadena de siempre (FAST_LLM_* y MODEL).
//
// La clave es la de OpenRouter de los carriles (FAST_LLM_API_KEY o SLOW_LLM_API_KEY
// con proveedor openrouter). Sin ella este archivo no se aplica: no se presta la
// clave de JEV (OPENROUTER_API_KEY) ni la de otro proveedor.
//
// Las tareas y Agntia Code no leen este archivo.
import { z } from "zod";
import { type LaneProfile, laneEnvironment, OPENROUTER_BASE_URL } from "./llm-config.ts";

export const MODELOS: ModelosConfig = {
  porDefecto: "meta/muse-spark-1.3-contributor",
  agentes: {
    // Lucas usa siempre el contributor, el barato. Meta puede usar lo que se le envía para mejorar
    // sus productos. Si no responde, sigue con Ember, de precio parecido.
    "agntia-lucas": { modelo: "meta/muse-spark-1.3-contributor", reserva: ["meta/muse-ember-1.1"] },
    // Ejemplo: Juan con otro modelo y una reserva.
    // juan: { modelo: "deepseek/deepseek-v3.2", reserva: ["meta/muse-spark-1.3-contributor"] },
  },
  empresas: {
    // Ejemplo: solo en agntia-iadev.
    // "agntia-iadev": { antonia: { modelo: "qwen/qwen3-235b-a22b-2507" } },
  },
};

/** Una referencia de OpenRouter "autor/modelo", con variante opcional (":free"). */
const modelId = z
  .string()
  .regex(/^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._:-]*$/i, "id de OpenRouter autor/modelo")
  .max(120);
const lineaSchema = z.object({ modelo: modelId, reserva: z.array(modelId).max(4).optional() }).strict();
const agentesSchema = z.record(z.string().min(1).max(200), lineaSchema);
export const modelosSchema = z
  .object({
    porDefecto: modelId,
    agentes: agentesSchema,
    empresas: z.record(z.string().min(1).max(200), agentesSchema),
  })
  .strict();
export type ModelosConfig = z.infer<typeof modelosSchema>;

/** Clave reservada para el chat sin persona. */
export const PRINCIPAL = "principal";

/** Modelos de los sprints (preparar y revisar): primero el gratis con 45 s, luego DeepSeek. */
export const SPRINT_MODELOS = ["z-ai/glm-5.3:free", "deepseek/deepseek-v4.1-flash-1214"] as const;

/** OpenRouter key of the lanes. JEV's account and other providers' keys are never borrowed. */
export function openRouterLaneKey(env: NodeJS.ProcessEnv = process.env): string | undefined {
  for (const lane of ["fast", "slow"] as const) {
    const profile = laneEnvironment(lane, env);
    if (
      profile.provider === "openrouter" &&
      profile.apiKey &&
      (profile.baseUrl ?? OPENROUTER_BASE_URL) === OPENROUTER_BASE_URL
    )
      return profile.apiKey;
  }
  return undefined;
}

/**
 * Ordered OpenRouter profiles for one agent of one company: its model, then its reserves.
 * Undefined when there is no OpenRouter key, so callers keep their existing chain.
 * Throws on an invalid table: a typo must not silently pick another model.
 */
export function modelosDeAgente(
  tenantId: string,
  personaId: string | undefined,
  env: NodeJS.ProcessEnv = process.env,
  config?: ModelosConfig,
): LaneProfile[] | undefined {
  const fast = laneEnvironment("fast", env);
  const usesOpenRouterFast = fast.provider === "openrouter" && fast.apiKey
    && (fast.baseUrl ?? OPENROUTER_BASE_URL) === OPENROUTER_BASE_URL;
  const table = modelosSchema.parse(config ?? {
    ...MODELOS,
    porDefecto: (usesOpenRouterFast ? fast.model : undefined) ?? MODELOS.porDefecto,
  });
  const apiKey = openRouterLaneKey(env);
  if (!apiKey) return undefined;
  const agent = personaId?.trim() || PRINCIPAL;
  const linea = table.empresas[tenantId]?.[agent] ?? table.agentes[agent] ?? { modelo: table.porDefecto };
  return [...new Set([linea.modelo, ...(linea.reserva ?? [])])].map((model) => ({
    provider: "openrouter",
    model,
    apiKey,
    baseUrl: OPENROUTER_BASE_URL,
  }));
}
