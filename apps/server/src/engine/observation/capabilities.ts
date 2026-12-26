// OBSERVATION_CAPABILITIES_V1 - que capacidades hay de verdad en este proceso: el registro C8
// (contratos con riesgo, efectos y aprobacion), los ejecutores de herramientas y, cuando la
// composicion la entrega, la evidencia de instalacion de los repos hijos (paquete, version,
// digest del contrato y pin). Se registra una vez al componer la app; la observacion solo lee.
import type { CapabilityContract } from "../../../../../packages/domain/src/capability.ts";

export interface InstalledEvidenceLike { packageName: string; nativeId: string; version: string; contractDigest: string; state: string;
  pin?: { version?: string; origin?: string; manifestDigest?: string; artifactDigest?: string } | null }
export interface CapabilitySource {
  list(): Promise<CapabilityContract[]>;
  executors?(): string[];
  installed?(): readonly InstalledEvidenceLike[];
}
/** Las que no pasan por el ejecutor general: pasos propios de los SOPs y acciones que salen, ya aprobadas, por su servicio. */
export const POR_OTRA_VIA: ReadonlySet<string> = new Set(["import_pdf", "inspect_pdf", "fill_pdf", "code_await", "calculate", "capability", "sprint_context", "sprint_model", "sprint_check", "sprint_save",
  "run_sop", "investigar-leads", "send_email", "send_whatsapp", "create_calendar_event"]);
let source: CapabilitySource | null = null;
export function setCapabilitySource(s: CapabilitySource | null): void { source = s; }

export async function capabilityCensus() {
  if (!source) return null;
  const all = await source.list();
  const executors = new Set(source.executors?.() ?? []);
  const installed = source.installed?.() ?? [];
  const count = (f: (c: CapabilityContract) => string) => all.reduce<Record<string, number>>((a, c) => ({ ...a, [f(c)]: (a[f(c)] ?? 0) + 1 }), {});
  return {
    total: all.length, byKind: count((c) => c.kind), byRisk: count((c) => String(c.risk)),
    requiresApproval: all.filter((c) => c.requiresApproval).length,
    withEffects: all.filter((c) => c.sideEffects.length).length,
    executors: executors.size,
    withoutExecutor: all.filter((c) => executors.size && !executors.has(c.id) && !POR_OTRA_VIA.has(c.id)).map((c) => c.id).slice(0, 50),
    installationEvidenceAvailable: typeof source.installed === "function",
    installed: installed.map((e) => ({ packageName: e.packageName, nativeId: e.nativeId, version: e.version, contractDigest: e.contractDigest,
      state: e.state, manifestDigest: e.pin?.manifestDigest ?? null, artifactDigest: e.pin?.artifactDigest ?? null, origin: e.pin?.origin ?? null })),
    packages: [...new Set(installed.map((e) => `${e.packageName}@${e.version}`))],
    list: all.map((c) => ({ id: c.id, kind: c.kind, risk: String(c.risk), requiresApproval: c.requiresApproval,
      effects: c.sideEffects.length, family: c.family ?? null, executor: executors.size ? executors.has(c.id) || POR_OTRA_VIA.has(c.id) : null })).slice(0, 400),
  };
}
export type CapabilityCensus = NonNullable<Awaited<ReturnType<typeof capabilityCensus>>>;
