// PREPARED_KNOWLEDGE_V1 - "la conversación consume conocimiento preparado" (docs/manual/09-COGNICION).
// Corre en el worker de cognición, nunca en Fast. Los documentos vigentes pasan al diario como
// memorias atribuidas y revocables: el proyector, el grafo, Atención, Fast y Slow los tratan como a
// las demás. La ficha de cada profesional queda resuelta en una fila. No concede permisos.
import type { Store } from "../../../db.ts";
import { TenantScopedStore } from "../../../db-tenant.ts";
import { backgroundFailure } from "../../../log.ts";
import { runInTenantScope } from "../../../tenant-scope.ts";
import { AGENDA_KIND, DOSSIER_KIND, PROFESSIONALS, STORY_KIND, buildDossier, identitiesOf, professionalOf, today, type Business, type Dossier } from "../../agents/personas/professional-brief.ts";
import { DAYS_KIND } from "../../agents/personas/professional-days.ts";
import { SPRINTS_KIND, sprintRuntimeEnabled } from "../../agents/personas/professional-sprints.ts";
import { MEMORIES_KIND } from "../../agents/personas/professional-memories.ts";
import { prepareCompanyBrief, readCompanyBrief, type CompanyBrief } from "../../agents/personas/company-brief.ts";
import type { PersonaRegistry } from "../../agents/personas/registry.ts";
import type { Project } from "../../../../../../packages/domain/src/agent.ts";
import { prepareWaitingCards } from "../../views/waiting-cards.ts";
import { LeadsService } from "../../leads.ts";
import type { RagService } from "../../rag.ts";
import { preparedRagSourceVersion } from "./rag.ts";
import type { CognitionV2Runtime } from "./runtime.ts";
import { digest } from "./storage.ts";

const PROGRESS_KIND = "prepared-knowledge";
const BATCH = 10;
const PROJECT_STATE: Record<string, string> = { active: "en marcha", paused: "en pausa", completed: "terminado" };
const IDLE_MS = 5_000;
/** La hora también cambia lo que toca: se vuelve a mirar cada cuarto de hora aunque no cambie nada. */
const WAITING_MS = 15 * 60_000;
const WORK_KINDS = [STORY_KIND, DAYS_KIND, SPRINTS_KIND, MEMORIES_KIND, AGENDA_KIND, "sops", "tasks", "projects"];
interface Progress { id: string; version: string; policyRevision: string; next: number | null }

export class KnowledgePreparation {
  private readonly restUntil = new Map<string, number>();
  /** Only avoids repeated reads; the durable progress lives in the store. */
  private readonly settled = new Map<string, string>();
  private readonly waiting = new Map<string, string>();
  constructor(private readonly runtime: CognitionV2Runtime, private readonly records: Store | TenantScopedStore, private readonly registry: Pick<PersonaRegistry, "get">,
    private readonly rag: Pick<RagService, "sources" | "source"> & Partial<Pick<RagService, "repair">>, private readonly files?: { indexPending(owner: string, tenantId: string): Promise<boolean>; stamp?(owner: string): Promise<string> },
    private readonly clock = () => Date.now()) {}

  /** One primary-key read. Absent until the worker has prepared it. */
  async dossier(scope: { tenantId: string; owner: string }, personaId: string): Promise<Dossier | null> {
    const person = professionalOf(personaId);
    if (!person) return null;
    const [dossier, company] = await Promise.all([this.records.get<Dossier>(scope.owner, DOSSIER_KIND, person), this.company(scope)]);
    return dossier && company ? { ...dossier, company } : dossier;
  }

  /** MI_EMPRESA_VIVA_V1 - el cuaderno es del propietario: el permiso se comprueba en cada lectura. */
  async company(scope: { tenantId: string; owner: string }): Promise<CompanyBrief | null> {
    const membership = await this.runtime.memberships.findMembership(scope.owner, scope.tenantId);
    return membership?.role === "owner" ? readCompanyBrief(this.runtime.db, scope.tenantId) : null;
  }

  /** A bounded step for every member of the company. True while there is more to do. */
  async tick(tenantId: string): Promise<boolean> {
    if ((this.restUntil.get(tenantId) ?? 0) > this.clock()) return false;
    const members = await this.runtime.db.rawQuery<{ id: string }>(
      "SELECT DISTINCT owner AS id FROM records WHERE kind='user-tenants' AND data->>'tenantId'=$1 ORDER BY 1", [tenantId]);
    // Un cuaderno que no se puede leer no detiene lo demás; se reintenta en la siguiente vuelta.
    await prepareCompanyBrief(this.runtime.db, tenantId, new Date(this.clock())).catch((error: unknown) => backgroundFailure("company brief", error));
    let more = false;
    for (const { id } of members)
      more = await runInTenantScope({ tenantId, actorId: id }, () => this.member(tenantId, id)) || more;
    if (!more) this.restUntil.set(tenantId, this.clock() + IDLE_MS);
    return more;
  }

  private async member(tenantId: string, actorId: string): Promise<boolean> {
    let identity;
    try { identity = await this.runtime.identity(tenantId, actorId, actorId, "chat"); }
    catch (error) { if (error instanceof Error && error.message === "DENIED") return false; throw error; }
    await this.dossiers(tenantId, actorId);
    // Es un adorno de la espera: si falla no detiene la preparación.
    await this.waitingCards(tenantId, actorId).catch((error: unknown) => backgroundFailure("waiting cards", error));
    // USER_PRESENCE_V1 - las fichas son solo calculo; indexar documentos usa un modelo.
    if (this.runtime.userPresence && !(await this.runtime.userPresence.active(tenantId))) return false;
    const key = digest([tenantId, actorId]), state = async () => digest([identity.policyRevision, Math.floor(this.clock() / 3_600_000), await this.files?.stamp?.(actorId), await this.stamp(actorId, ["files", "rag-sources"])]);
    const before = await state();
    if (this.settled.get(key) === before) return false;
    if (await this.files?.indexPending(actorId, tenantId)) return true;
    // A fragment left without its vector, or with one from another model, is completed here; every hour it is tried again.
    if (await this.rag.repair?.(actorId)) return true;
    const rag = this.runtime.preparedRag;
    if (!rag) return false;
    for (const source of await this.rag.sources(actorId)) {
      if (source.status !== "indexed" || source.id.startsWith("professional:")) continue;
      const version = preparedRagSourceVersion(source);
      const saved = await this.records.get<Progress>(actorId, PROGRESS_KIND, source.id);
      const same = saved?.version === version && saved.policyRevision === identity.policyRevision;
      if (same && saved.next === null) continue;
      try {
        // Records are idempotent: a crash before saving progress repeats a batch, never duplicates it.
        const next = await rag.prepareSource(identity, source, same ? saved.next! : 0, BATCH);
        await this.records.put(actorId, PROGRESS_KIND, { id: source.id, version, policyRevision: identity.policyRevision, next } satisfies Progress);
      } catch (error) {
        const current = await this.rag.source(actorId, source.id);
        if (current && preparedRagSourceVersion(current) === version) {
          // One unreadable document must not stop the others; its next version starts over.
          backgroundFailure("knowledge preparation", error);
          await this.records.put(actorId, PROGRESS_KIND, { id: source.id, version, policyRevision: identity.policyRevision, next: null } satisfies Progress);
        }
      }
      return true;
    }
    await rag.revokeSuperseded(identity);
    if (await state() === before) { this.settled.set(key, before); return false; }
    return true;
  }

  private async stamp(owner: string, kinds: string[]): Promise<unknown> {
    const key = this.records instanceof TenantScopedStore ? await this.records.storageOwnerKey(owner) : owner;
    return this.runtime.db.rawQuery("SELECT kind,count(*)::int AS n,max(updated_at)::text AS at FROM records WHERE owner=$1 AND kind=ANY($2::text[]) GROUP BY kind ORDER BY kind", [key, kinds]);
  }

  private leadStamp(tenantId: string): Promise<unknown> {
    return this.runtime.db.rawQuery("SELECT count(*)::int AS n,max(updated_at)::text AS at FROM records WHERE kind='leads' AND starts_with(owner,$1)", [`${tenantId}:`]);
  }
  private async business(tenantId: string, owner: string): Promise<Business> {
    const projects = (await this.records.list<Project>(owner, "projects", { limit: 200 })).filter((p) => p.status !== "archived");
    const leads = this.records instanceof TenantScopedStore ? await new LeadsService(this.records).list(tenantId) : [];
    return { projectCount: projects.length, projects: projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 20).map((p) => ({ nombre: p.name.slice(0, 80), estado: PROJECT_STATE[p.status] ?? p.status })),
      leadCount: leads.length, leads: leads.slice(0, 5).map((l) => ({ nombre: l.name.slice(0, 80), zona: l.address.slice(0, 80) })) };
  }

  /** VISTAS_CHAT_V4 - lo que se podrá enseñar mientras alguien piensa. Solo código. */
  private async waitingCards(tenantId: string, owner: string): Promise<void> {
    const now = this.clock(), key = digest([tenantId, owner]);
    const mark = digest([Math.floor(now / WAITING_MS), await this.stamp(owner, [AGENDA_KIND, SPRINTS_KIND, "tasks"]), await this.leadStamp(tenantId)]);
    if (this.waiting.get(key) === mark) return;
    await prepareWaitingCards(this.records, { tenantId, owner }, new Date(now));
    this.waiting.set(key, mark);
  }

  private async dossiers(tenantId: string, owner: string): Promise<void> {
    const now = new Date(this.clock());
    const signature = digest([today(now), [...sprintRuntimeEnabled()].sort(), await this.stamp(owner, WORK_KINDS), await this.leadStamp(tenantId),
      PROFESSIONALS.map((p) => identitiesOf(p).map((id) => this.registry.get(tenantId, id)?.activation?.sopIds ?? null))]);
    const last = await this.records.get<Dossier>(owner, DOSSIER_KIND, PROFESSIONALS.at(-1)!);
    if (last?.signature === signature) return;
    const business = await this.business(tenantId, owner);
    for (const person of PROFESSIONALS)
      await this.records.put(owner, DOSSIER_KIND, await buildDossier(this.records, this.registry, { tenantId, owner }, person, signature, now, business));
  }
}
