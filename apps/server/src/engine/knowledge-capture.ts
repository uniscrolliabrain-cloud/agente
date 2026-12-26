// CAPTURA_CONOCIMIENTO_V1 - leer las grabaciones de la empresa: quién lo enciende y en qué se convierten.
//
// Solo el propietario lo enciende o lo apaga, desde la cámara. Encenderlo escribe con su firma las tres
// piezas que la puerta de autoridad exige: el puesto que puede hacerlo, la regla que lo permite y el
// disparador. Apagarlo desactiva las tres. Nada más de la empresa cambia.
import type { AgentRole } from "../../../../packages/domain/src/agent.ts";
import { authorityRuleSchema, triggerSchema, type AuthorityRule, type Trigger } from "../../../../packages/domain/src/kernel-contracts.ts";
import { capabilityContractSchema, type CapabilityContract } from "../../../../packages/domain/src/capability.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import type { Store } from "../db.ts";
import { defaultAuthorityRules } from "./authority/defaults.ts";
import { KERNEL_OWNER } from "./authority/gate.ts";
import { digest as contractDigest } from "./cognition/v2/storage.ts";
import type { KnowledgeRecordingResult } from "./knowledge-recording.ts";
import { KNOWLEDGE_RECORDING_CAPABILITY, KNOWLEDGE_RECORDING_EVENT, KNOWLEDGE_RECORDING_TRIGGER } from "./knowledge-recording-runtime.ts";

export const CAPTURE_ROLE = "captura-conocimiento";
const CAPTURE_RULE = "captura-conocimiento";

const pinned = (contract: CapabilityContract) => contractDigest(capabilityContractSchema.parse(contract));
/** El disparador encendido por `owner`. Si la capacidad ha cambiado desde entonces, vuelve a pedir su permiso. */
export async function captureTrigger(db: Store | TenantScopedStore, contract: CapabilityContract, tenantId: string, owner: string): Promise<Trigger | null> {
  const parsed = triggerSchema.safeParse(await db.get(KERNEL_OWNER, "triggers", KNOWLEDGE_RECORDING_TRIGGER));
  if (!parsed.success) return null;
  const t = parsed.data;
  return t.active && t.tenantId === tenantId && t.principal === owner && t.executorRoleId && t.source.kind === "event" && t.source.type === KNOWLEDGE_RECORDING_EVENT &&
    t.target.kind === "capability" && t.target.capabilityId === KNOWLEDGE_RECORDING_CAPABILITY && t.target.contractDigest === pinned(contract) ? t : null;
}

/** Quien llama ya ha comprobado que `owner` es el propietario de la empresa. */
export async function setCapture(db: TenantScopedStore, contract: CapabilityContract, tenantId: string, owner: string, active: boolean): Promise<void> {
  const role: AgentRole = {
    id: CAPTURE_ROLE, name: "Juan", tone: "thoughtful", avatar: "sand",
    objetivo: "Leer las grabaciones que el propietario envía a Conocimiento.",
    sops: [], active, memories: [], allowedTools: [KNOWLEDGE_RECORDING_CAPABILITY],
    permissions: [{ resource: "action", actions: ["execute"] }],
  };
  const rule: AuthorityRule = authorityRuleSchema.parse({ schemaVersion: 1, id: CAPTURE_RULE, tenantId, effect: active ? "allow" : "deny",
    subject: { proposers: ["system"], actorIds: [owner], triggerIds: [KNOWLEDGE_RECORDING_TRIGGER] },
    target: { capabilityIds: [KNOWLEDGE_RECORDING_CAPABILITY] } });
  const trigger: Trigger = triggerSchema.parse({ schemaVersion: 1, id: KNOWLEDGE_RECORDING_TRIGGER, tenantId, active,
    source: { kind: "event", type: KNOWLEDGE_RECORDING_EVENT },
    target: { kind: "capability", capabilityId: KNOWLEDGE_RECORDING_CAPABILITY, contractDigest: pinned(contract) },
    principal: owner, executorRoleId: CAPTURE_ROLE });
  await db.transaction(async () => {
    // La primera regla propia sustituye a las de fábrica: se guardan juntas para que nada más cambie.
    const stored = await db.list<{ id: string }>(KERNEL_OWNER, "authority-rules", { limit: 500 });
    if (!stored.length) for (const base of defaultAuthorityRules(tenantId)) await db.put(KERNEL_OWNER, "authority-rules", base);
    await db.put(KERNEL_OWNER, "authority-rules", rule);
    await db.put(tenantId, "agent-roles", role);
    await db.put(KERNEL_OWNER, "triggers", trigger);
  });
}

const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
/** El texto que lee el equipo: cada frase con su minuto, y lo dudoso dicho como dudoso. Vacío si no hay nada que leer. */
export function recordingText(title: string, { extraction }: KnowledgeRecordingResult): string {
  const lines = (items: KnowledgeRecordingResult["extraction"]["transcript"]) =>
    items.map((item) => `[${clock(item.startMs)}] ${item.text.replace(/\s+/g, " ")}${item.uncertain ? " (no se entiende bien)" : ""}`);
  const said = lines(extraction.transcript), seen = lines(extraction.observations);
  if (!said.length && !seen.length) return "";
  return [`Grabación «${title}».`, said.length ? `Lo que se dice:\n${said.join("\n")}` : "No se oye a nadie hablar.",
    ...(seen.length ? [`Lo que se ve:\n${seen.join("\n")}`] : [])].join("\n\n");
}
