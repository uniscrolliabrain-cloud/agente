// ESTADO_INTELIGENCIA_V1 - cada pieza de la inteligencia con su color y su motivo. Verde exige una prueba reciente de que
// trabaja, no solo que esté encendida. Lee configuración y recibos: nunca enseña claves, notas ni conversaciones.
import type { Store } from "../../../db.ts";
import { laneEnvironment } from "../../../llm-config.ts";
import { embeddingsConfigured } from "../../embeddings.ts";
import { COGNITION_WORKER_LANES } from "./workers.ts";
import type { CognitionV2Runtime } from "./runtime.ts";

type Env = NodeJS.ProcessEnv;
export interface Pieza { id: string; nombre: string; color: "verde" | "ambar" | "rojo"; motivo: string; interruptor: string }
const list = (value: string | undefined) => (value ?? "").split(",").map((x) => x.trim()).filter(Boolean);
const on = (value: string | undefined) => value === "true" || value === "1";

/** Lo que está encendido y no puede funcionar porque le falta algo. Se dice al arrancar y en la pantalla. */
export function faltas(env: Env = process.env): { id: string; falta: string }[] {
  const out: { id: string; falta: string }[] = [], tenants = [...list(env.COGNITION_V2_TENANTS), ...list(env.COGNITION_V2_PERSONA_TENANTS)];
  const cognition = tenants.length > 0, worker = on(env.COGNITION_V2_EMBEDDED_WORKER) || env.COGNITION_V2_EXTERNAL_WORKER === "true";
  const need = (id: string, when: boolean, falta: string) => { if (when) out.push({ id, falta }); };
  const slow = laneEnvironment("slow", env);
  need("slow", cognition && !slow.provider, "falta SLOW_LLM_PROVIDER");
  need("slow", cognition && Boolean(slow.provider) && !slow.model, "falta SLOW_LLM_MODEL");
  need("slow", cognition && Boolean(slow.provider) && !slow.apiKey, "falta la clave de Slow");
  need("slow", cognition && !(Number(env.SLOW_CALLS_PER_HOUR ?? "60") > 0), "SLOW_CALLS_PER_HOUR no deja hacer ninguna nota");
  need("proceso", cognition && !worker, "falta el proceso de fondo: sin COGNITION_V2_EMBEDDED_WORKER las notas se quedan en cola");
  need("proceso", !cognition && worker, "el proceso de fondo está encendido pero no hay ninguna empresa en Cognition V2");
  need("frases", on(env.COGNITION_V2_LONGITUDINAL_ENABLED) && !cognition, "está encendida pero no hay ninguna empresa en Cognition V2");
  need("equipo", on(env.TRANSVERSAL_V3) && !list(env.TRANSVERSAL_V3_TENANTS).length, "falta TRANSVERSAL_V3_TENANTS");
  need("equipo", on(env.TRANSVERSAL_V3) && !cognition, "necesita Cognition V2 en la misma empresa");
  need("jev", list(env.JEV_TENANTS).length > 0 && !(env.JEV_API_KEY || env.JEV_OPENROUTER_API_KEY || env.OPENROUTER_API_KEY)?.trim(), "falta JEV_API_KEY");
  need("documentos", Boolean(env.EMBEDDINGS_LLM_MODEL?.trim()) && !(env.EMBEDDINGS_LLM_API_KEY || env.GEMINI_API_KEY || env.GOOGLE_API_KEY)?.trim(), "falta EMBEDDINGS_LLM_API_KEY");
  need("observador", on(env.OBSERVER_LLM_ENABLED) && !cognition, "necesita Cognition V2");
  return out;
}
export function avisaFaltas(env: Env = process.env, warn: (line: string) => void = console.warn): void {
  for (const { id, falta } of faltas(env)) warn(`[inteligencia] ENCENDIDO PERO NO FUNCIONA: ${id}: ${falta}`);
}

const ago = (at: string | Date | null | undefined, now: number) => {
  if (!at) return "";
  const minutes = Math.max(0, Math.round((now - new Date(at).getTime()) / 60000));
  return minutes < 60 ? `hace ${minutes} min` : minutes < 2880 ? `hace ${Math.round(minutes / 60)} h` : `hace ${Math.round(minutes / 1440)} días`;
};

export async function estadoInteligencia(db: Pick<Store, "rawQuery"> & { pgvectorReady?: boolean }, runtime: CognitionV2Runtime | null, tenant: string, env: Env = process.env, executor = false, now = Date.now()): Promise<Pieza[]> {
  const missing = new Map(faltas(env).map((f) => [f.id, f.falta]));
  const one = async <T extends object>(sql: string, params: unknown[] = [tenant]): Promise<Partial<T>> => (await db.rawQuery<T>(sql, params))[0] ?? {};
  const mine = Boolean(runtime?.tenants.has(tenant));
  const day = new Date(now - 86400000).toISOString();
  const nada = {} as Record<string, never>;
  const [beats, slow, jev, frases, documentos, notas, recados] = await Promise.all([
    mine ? db.rawQuery<{ consumer: string }>("SELECT consumer FROM cognition_v2_cursors WHERE tenant=$1 AND consumer LIKE 'worker-health-v2:%' AND lease_until>$2", [tenant, new Date(now).toISOString()]) : [],
    mine ? one<{ done: string; failed: string; waiting: string; last: string; code: string }>(`SELECT count(*) FILTER (WHERE j.state='completed')::text AS done, count(*) FILTER (WHERE j.state='failed')::text AS failed,
      count(*) FILTER (WHERE j.state='queued' OR j.state='running')::text AS waiting, (SELECT max(o.data->>'createdAt') FROM cognition_v2_objects o WHERE o.tenant=$1 AND o.id LIKE 'slow:%') AS last,
      (SELECT f.failure_code FROM cognition_v2_slow_jobs f WHERE f.tenant=$1 AND f.state='failed' ORDER BY f.next_at DESC LIMIT 1) AS code FROM cognition_v2_slow_jobs j WHERE j.tenant=$1`) : nada,
    mine ? one<{ ok: string; ko: string; last: string }>(`SELECT count(*) FILTER (WHERE result IS NOT NULL AND created_at>$2)::text AS ok, count(*) FILTER (WHERE result IS NULL AND created_at>$2)::text AS ko, max(created_at) FILTER (WHERE result IS NOT NULL) AS last
      FROM cognition_v2_egress_receipts WHERE tenant=$1`, [tenant, day]).catch(() => nada) : nada,
    mine && runtime?.longitudinal ? one<{ n: string }>("SELECT count(*)::text AS n FROM cognition_v2_longitudinal_segments WHERE tenant=$1") : nada,
    one<{ n: string; sin: string }>("SELECT count(*)::text AS n, count(*) FILTER (WHERE jsonb_typeof(data->'embedding') IS DISTINCT FROM 'array')::text AS sin FROM records WHERE kind='rag-chunks' AND owner LIKE $1", [`${tenant}:%`]),
    mine ? one<{ n: string; dudas: string }>(`SELECT count(DISTINCT id)::text AS n, (SELECT count(*)::text FROM records WHERE kind='memory-doubts' AND data->>'state'='open' AND data->>'tenantId'=$1) AS dudas FROM cognition_v2_objects WHERE tenant=$1 AND id LIKE 'slow:%'`) : nada,
    one<{ last: string }>("SELECT max(data->>'emittedAt') AS last FROM records WHERE kind='system-events' AND data->>'type' LIKE 'transversal.%' AND data->>'tenantId'=$1"),
  ]);
  const lanes = new Set(beats.map((b) => b.consumer.split(":")[1])), down = COGNITION_WORKER_LANES.filter((lane) => !lanes.has(lane));
  const n = (value: unknown) => Number(value ?? 0);
  const pieza = (id: string, nombre: string, interruptor: string, encendida: boolean, trabaja: () => [Pieza["color"], string]): Pieza => {
    const falta = missing.get(id), [color, motivo] = falta ? ["rojo" as const, `Encendida, pero ${falta}.`] : encendida ? trabaja() : ["ambar" as const, "Apagada."];
    return { id, nombre, color, motivo, interruptor };
  };
  return [
    pieza("chat", "El cerebro nuevo en los chats", "COGNITION_V2_PERSONA_TENANTS", mine, () => ["verde", runtime?.fullTenants?.has(tenant) || !runtime?.fullTenants ? "En LAIA y en todos los profesionales." : "En los profesionales y en LAIA cuando reparte la conversación."]),
    pieza("proceso", "El trabajo de fondo", "COGNITION_V2_EMBEDDED_WORKER", mine && on(env.COGNITION_V2_EMBEDDED_WORKER), () => down.length ? ["rojo", `No responde: ${down.join(", ")}.`] : ["verde", "Los cuatro procesos responden."]),
    pieza("slow", "Slow: las notas", "SLOW_LLM_PROVIDER, SLOW_LLM_MODEL", mine, () => !n(slow.done) ? [n(slow.failed) ? "rojo" : "ambar", n(slow.failed) ? `Ninguna nota ha salido bien. Último fallo: ${slow.code ?? "sin código"}.` : "Preparada. Todavía no ha escrito ninguna nota."]
      : [n(slow.failed) > n(slow.done) ? "rojo" : "verde", `${n(notas.n)} notas, la última ${ago(slow.last, now)}. ${n(slow.waiting)} en cola y ${n(slow.failed)} fallidas.`]),
    pieza("dudas", "La memoria que madura", "Con Slow", mine, () => ["verde", n(notas.dudas) ? `${n(notas.dudas)} dudas esperan a que alguien diga qué vale.` : "Sin dudas pendientes."]),
    pieza("frases", "Las palabras exactas de cada persona", "COGNITION_V2_LONGITUDINAL_ENABLED", Boolean(runtime?.longitudinal), () => n(frases.n) ? ["verde", `${n(frases.n)} fragmentos guardados.`] : ["ambar", "Preparada. Todavía no hay conversaciones."]),
    pieza("equipo", "Pasarse la conversación entre agentes", "TRANSVERSAL_V3, TRANSVERSAL_V3_TENANTS", Boolean(runtime?.transversal?.enabledFor(tenant)), () => ["verde", recados.last ? `Último recado o cambio ${ago(recados.last, now)}.` : "Encendida. Sin recados todavía."]),
    pieza("jev", "JEV: el que clasifica", "JEV_TENANTS, JEV_CALLS_PER_DAY", list(env.JEV_TENANTS).includes(tenant), () => jev.last ? [n(jev.ko) > n(jev.ok) ? "rojo" : "verde", `Última respuesta ${ago(jev.last, now)}. Hoy: ${n(jev.ok)} bien y ${n(jev.ko)} mal.`] : ["ambar", "Preparado. Todavía no ha clasificado nada."]),
    pieza("documentos", "Buscar en documentos por significado", "EMBEDDINGS_LLM_MODEL", embeddingsConfigured(), () => !db.pgvectorReady ? ["ambar", "La base de datos no tiene el buscador por significado: se busca por palabras."] : !n(documentos.n) ? ["ambar", "Preparada. Todavía no hay documentos."]
      : n(documentos.sin) ? ["ambar", `${n(documentos.sin)} de ${n(documentos.n)} trozos solo se encuentran por palabras.`] : ["verde", `${n(documentos.n)} trozos preparados.`]),
    pieza("propone", "Slow propone acciones", "COGNITION_V2_SLOW_EXECUTORS", executor, () => ["verde", "Propone. Nada se hace sin aprobarlo."]),
    pieza("observador", "Preguntar al Observador", "OBSERVER_LLM_ENABLED", on(env.OBSERVER_LLM_ENABLED), () => ["verde", "Encendido."]),
    pieza("informes", "Informe diario", "OBSERVATION_DAILY_REPORTS", list(env.OBSERVATION_DAILY_REPORTS).length > 0, () => ["verde", `Encendido: ${list(env.OBSERVATION_DAILY_REPORTS).join(" y ")}.`]),
  ];
}
