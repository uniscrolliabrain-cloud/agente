// TRANSVERSAL_V3 - composición real de la comunicación transversal sobre lo que ya
// existe: Cognition V2 (diario, contexto, Slow, worker), registro de personas, empresas,
// usuarios y bus. No crea agentes, colas, memorias ni permisos nuevos.
// Apagada salvo TRANSVERSAL_V3=1 y la empresa en TRANSVERSAL_V3_TENANTS.
import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import type { UserService } from "../../users.ts";
import type { TenantService } from "../tenant.ts";
import type { EventBus } from "../events/bus.ts";
import type { PersonaRegistry } from "../agents/personas/registry.ts";
import type { CognitionV2Runtime } from "../cognition/v2/runtime.ts";
import type { SlowInput } from "../cognition/v2/slow.ts";
import type { CognitiveIdentity } from "../../../../../packages/domain/src/cognition-v2.ts";
import { TRANSVERSAL_FLAGS, type InterlocutorDisplay, type InterlocutorRef, type TurnOrchestration } from "../../../../../packages/domain/src/transversal.ts";
import { runInTenantScope } from "../../tenant-scope.ts";
import { backgroundFailure } from "../../log.ts";
import { tenantAccess } from "../authz/tenant-permissions.ts";
import { authorizedConversationProfile, renderConversationProfile } from "../agents/personas/conversation-profile.ts";
import { readPublishedActorProfessionalContext } from "../agents/personas/actor-knowledge.ts";
import { renderPublishedProfessionalContext } from "../cognition/v2/professional-prompt.ts";
import { renderDossier } from "../agents/personas/professional-brief.ts";
import { digest } from "../cognition/v2/storage.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import type { InterlocutorDirectory, TransversalClock, TransversalEventSink, TransversalOrchestrator, TransversalPorts } from "./ports.ts";
import { createInterlocutorDirectory, normalizeMention } from "./directory/index.ts";
import { professionalOf } from "../agents/personas/professional-brief.ts";
import { formerNames } from "../agents/personas/work-name.ts";
import { prepareMemberSnapshot } from "./directory/members.ts";
import { intentClassifier } from "./intent/index.ts";
import { createTransferAuthority } from "./authority/index.ts";
import { kernelAuthorityChecks } from "./authority/kernel-adapter.ts";
import { durableDecisionRecorder, ensureSchema as ensureDecisions } from "./authority/decision-store.ts";
import { DurableThreadInterlocutorStore, ensureSchema as ensureThreads } from "./thread/index.ts";
import { JournalContextBridgeBuilder } from "./bridge/index.ts";
import { JournalBridgeSource } from "./bridge/journal-source.ts";
import { verifyCurrentTransfer } from "./bridge/verify-transfer.ts";
import { DeterministicInterlocutorPresenter } from "./presenter/index.ts";
import { ErrandStorage, TransversalErrandService, ensureSchema as ensureErrands } from "./errands/index.ts";
import { SqlDeliveryInbox, ensureSchema as ensureDeliveries } from "./deliveries/index.ts";
import { DurableHumanChannel, ensureSchema as ensureHumans } from "./humans/index.ts";
import { BRIDGE_BYTES, createTransversalOrchestrator } from "./orchestrator/index.ts";

export function transversalTenants(env: NodeJS.ProcessEnv): Set<string> {
  if (env[TRANSVERSAL_FLAGS.master] !== "1") return new Set();
  return new Set((env[TRANSVERSAL_FLAGS.tenants] ?? "").split(",").map(t => t.trim()).filter(Boolean));
}

export async function installTransversal(db: Store): Promise<void> {
  for (const ensure of [ensureDecisions, ensureThreads, ensureErrands, ensureDeliveries, ensureHumans]) await ensure(db);
}

export interface TransversalDependencies {
  db: Store;
  tenants: ReadonlySet<string>;
  cognition: CognitionV2Runtime;
  registry: PersonaRegistry;
  reconcile(tenantId: string): Promise<void>;
  users: Pick<UserService, "list" | "getById">;
  memberships: TenantService;
  bus: Pick<EventBus, "emit">;
  /** Live presence of a human in this company. */
  online?(tenantId: string, actorId: string): boolean;
}

export class TransversalRuntime {
  readonly ports: TransversalPorts & { humans: DurableHumanChannel };
  private readonly orchestrator: TransversalOrchestrator;
  private readonly errands: TransversalErrandService;
  constructor(private readonly d: TransversalDependencies) {
    const { db, cognition, registry } = d;
    const clock: TransversalClock = { now: () => new Date(), id: prefix => `${prefix}:${randomUUID()}` };
    const events = this.eventSink();
    // One directory per turn: identity() builds a new object every time, so nothing survives it.
    const perTurn = new WeakMap<CognitiveIdentity, Promise<InterlocutorDirectory>>();
    const directoryFor = (identity: CognitiveIdentity) => {
      let ready = perTurn.get(identity);
      if (!ready) perTurn.set(identity, ready = this.prepareDirectory(identity));
      return ready;
    };
    const directory: InterlocutorDirectory = {
      list: async identity => (await directoryFor(identity)).list(identity),
      names: async identity => await (await directoryFor(identity)).names?.(identity) ?? [],
      resolve: async (identity, mention) => (await directoryFor(identity)).resolve(identity, mention),
    };
    const activeHuman = (tenantId: string, actorId: string) => this.companyAccess(tenantId, actorId);
    const threads = new DurableThreadInterlocutorStore(db, clock, events);
    const deliveries = new SqlDeliveryInbox(db, clock, events);
    const humans = new DurableHumanChannel({ db, clock, events, membership: { isActive: (identity, actorId) => activeHuman(identity.tenantId, actorId) },
      ...(d.online ? { presence: { state: async (identity: CognitiveIdentity, actorId: string) => d.online!(identity.tenantId, actorId) ? "online" as const : "offline" as const } } : {}) });
    this.errands = new TransversalErrandService({
      storage: new ErrandStorage(db), clock, directory, humans, deliveries, events, slow: cognition.slow,
      identityFor: async (tenantId, actorId) => { try { return await cognition.identity(tenantId, actorId, actorId, "chat"); } catch (error) { if (error instanceof Error && error.message === "DENIED") return null; throw error; } },
      asHuman: (identity, work) => runInTenantScope({ tenantId: identity.tenantId, actorId: identity.actorId }, work),
      origin: (identity, errand) => this.origin(identity, errand.threadId, errand.originRunId),
      brief: (identity, errand, origin) => this.brief(identity, errand.assignee, errand.instruction, origin),
      job: (identity, jobId) => this.job(identity, jobId),
    });
    this.ports = {
      directory, classifier: intentClassifier, threads, deliveries, humans, events, clock, errands: this.errands,
      presenter: new DeterministicInterlocutorPresenter(),
      bridge: new JournalContextBridgeBuilder(new JournalBridgeSource(db, cognition.humanTurns, verifyCurrentTransfer(threads))),
      authority: createTransferAuthority({
        clock, options: async () => [], record: durableDecisionRecorder(db, events),
        ...kernelAuthorityChecks({ db, registry, context: cognition.context, reconcile: d.reconcile, activeHuman,
          companyAccess: identity => this.companyAccess(identity.tenantId, identity.actorId) }),
      }),
      home: async identity => {
        const lead = (await directory.list(identity)).filter(c => c.ref.kind === "persona" && normalizeMention(c.display.displayName) === "laia");
        return lead.length === 1 ? lead[0]!.ref : { kind: "home" };
      },
    };
    this.orchestrator = createTransversalOrchestrator(this.ports);
  }

  enabledFor(tenantId: string | undefined): boolean {
    return Boolean(tenantId && this.d.tenants.has(tenantId) && this.d.cognition.tenants.has(tenantId));
  }
  orchestrate(identity: CognitiveIdentity, turn: Parameters<TransversalOrchestrator["orchestrateTurn"]>[1]): Promise<TurnOrchestration> {
    if (!this.enabledFor(identity.tenantId)) throw Error("TRANSVERSAL_DISABLED");
    return this.orchestrator.orchestrateTurn(identity, turn);
  }
  /** What was said with others on this thread, exactly as a turn would carry it. Reads only. */
  async bridge(identity: CognitiveIdentity, threadId: string): Promise<string> {
    const receipt = (await this.ports.threads.read(identity, threadId)).lastReceiptId ? (await this.ports.threads.history(identity, threadId, 1))[0] : undefined;
    return receipt ? "\n" + this.ports.bridge.render(await this.ports.bridge.build(identity, { threadId, receipt, budgetBytes: BRIDGE_BYTES })) : "";
  }
  /** Is the thread with LAIA (or nobody in particular)? */
  async isHome(identity: CognitiveIdentity, threadId: string): Promise<boolean> {
    const state = await this.ports.threads.read(identity, threadId);
    return state.current.kind === "home" || digest(state.current) === digest(await this.ports.home!(identity));
  }
  /** The chat's own history is one list of answers. Say which ones were someone else's. */
  attribute<M extends { role: string; content?: unknown }>(identity: CognitiveIdentity, messages: readonly M[], turn: TurnOrchestration): M[] {
    const said = (turn.bridge?.segments ?? []).filter(s => s.role === "assistant");
    return messages.map(m => {
      const match = m.role === "assistant" && typeof m.content === "string" ? said.find(s => s.text.trim() === (m.content as string).trim()) : undefined;
      if (match?.sourceInterlocutor.kind !== "persona") return m;
      const name = this.d.registry.get(identity.tenantId, match.sourceInterlocutor.personaId)?.persona.displayName ?? "Otro profesional";
      return { ...m, content: `[Respondió ${name}, no tú] ${m.content as string}` };
    });
  }
  /** Bounded, non-authoritative data for Fast. The bridge is data; the facts are server evidence. */
  render(turn: TurnOrchestration): { facts: string; bridge: string } {
    return {
      facts: turn.facts.length ? "\nHechos comprobados por el servidor en este turno, en orden (cítalos con tus palabras; no añadas otros):\n" + turn.facts.map(f => "- " + f.replace(/\s*\n\s*/gu, " ")).join("\n") + "\n" : "",
      bridge: turn.bridge ? "\n" + this.ports.bridge.render(turn.bridge) : "",
    };
  }
  /** What the web shows after a reload: the server decides who is on the line. */
  async snapshot(identity: CognitiveIdentity, threadId: string, agent?: string): Promise<{ threadId: string; current: InterlocutorRef; display: InterlocutorDisplay | null; revision: number }> {
    const state = await this.ports.threads.read(identity, threadId), entries = await this.ports.directory.list(identity);
    const home = await this.ports.home!(identity);
    const find = (ref: InterlocutorRef) => entries.find(e => digest(e.ref) === digest(ref));
    // UN_CHAT_POR_AGENTE_V1 - un chat recién abierto ya es de quien es, aunque nadie haya hablado aún.
    const resident = agent ? entries.find(e => e.ref.kind === "persona" && professionalOf(e.ref.personaId) === agent)?.ref : undefined;
    const current = resident ?? (state.current.kind === "home" || !find(state.current) ? home : state.current);
    return { threadId, current, display: find(current)?.display ?? null, revision: state.revision };
  }
  /** Called by the existing Slow worker loop of this company. */
  async tick(tenantId: string): Promise<number> { return this.enabledFor(tenantId) ? this.errands.advance(tenantId, 50) : 0; }

  private async companyAccess(tenantId: string, actorId: string): Promise<boolean> {
    const user = await this.d.users.getById(actorId);
    return user?.active === true && tenantAccess({ membership: await this.d.memberships.findMembership(actorId, tenantId), state: await this.d.memberships.tenantState(tenantId) }).ok;
  }
  private async prepareDirectory(identity: CognitiveIdentity): Promise<InterlocutorDirectory> {
    const { registry } = this.d;
    await this.d.reconcile(identity.tenantId);
    // Active members of the same company see each other by name and role, as in the team view.
    const members = await prepareMemberSnapshot(identity, this.d.users, this.d.memberships, () => true);
    return createInterlocutorDirectory({ registry, members,
      aliases: (_scope, personaId) => formerNames(personaId),
      // Same rule as the chat selector: only governed, published identities.
      selectable: (scope, personaId) => typeof registry.get(scope.tenantId, personaId)?.persona.metadata.identityId === "string",
      publicAvatar: (scope, personaId) => { const avatar = registry.get(scope.tenantId, personaId)?.persona.avatar as { url?: string } | undefined; return avatar?.url ?? null; } });
  }
  private eventSink(): TransversalEventSink {
    return { emit: async (identity, name, payload) => {
      try {
        const toActorId = name === "transversal.human_message.sent" ? String(payload.toActorId) : identity.actorId;
        const fromName = name === "transversal.human_message.sent" ? { fromName: (await this.d.users.getById(identity.actorId))?.name ?? "Una persona del equipo" } : {};
        await this.d.bus.emit(toActorId, name, { kind: "system", id: "transversal-v3" }, { ...payload, ...fromName }, { tenantId: identity.tenantId });
      } catch (error) { backgroundFailure("transversal event " + name, error); } // The durable row is the truth; the event only announces it.
    } };
  }
  private async origin(identity: CognitiveIdentity, threadId: string, runId: string) {
    const [run] = await withCognitionTenant(this.d.db, identity.tenantId, () => this.d.db.rawQuery<{ state: string; input_event_id: string | null; receipt_id: string | null }>(
      "SELECT state,input_event_id,receipt_id FROM cognition_v2_chat_runs WHERE tenant=$1 AND id=$2 AND actor=$3",
      [identity.tenantId, digest([identity.tenantId, identity.actorId, threadId, runId]), identity.actorId]));
    if (run?.state === "completed" && run.input_event_id && run.receipt_id) return { state: "completed" as const, origin: { threadId, runId, inputEventId: run.input_event_id } };
    return run && (run.state === "failed" || run.state === "cancelled") ? { state: "failed" as const } : { state: "pending" as const };
  }
  private async job(identity: CognitiveIdentity, jobId: string) {
    const [row] = await withCognitionTenant(this.d.db, identity.tenantId, () => this.d.db.rawQuery<{ state: string; output: { title?: unknown; body?: unknown; proposals?: unknown[] } | null; output_digest: string | null }>(
      "SELECT state,output,output_digest FROM cognition_v2_slow_jobs WHERE tenant=$1 AND id=$2 AND actor=$3", [identity.tenantId, jobId, identity.actorId]));
    if (!row) return null;
    const { output } = row;
    const result = row.state === "completed" && output && row.output_digest === digest(output) && typeof output.title === "string" && typeof output.body === "string"
      ? { title: output.title, body: output.body, proposals: Array.isArray(output.proposals) ? output.proposals.length : 0 } : null;
    return { id: jobId, state: row.state, result };
  }
  private async brief(identity: CognitiveIdentity, assignee: InterlocutorRef, instruction: string, origin: NonNullable<SlowInput["origin"]>): Promise<Pick<SlowInput, "prompt" | "evidence"> | null> {
    if (assignee.kind !== "persona") return null;
    const { db, cognition, registry } = this.d;
    await this.d.reconcile(identity.tenantId);
    const profile = authorizedConversationProfile(registry, identity, assignee.personaId);
    if (!profile) return null;
    const knowledge = renderPublishedProfessionalContext(await readPublishedActorProfessionalContext(db, registry, identity, assignee.personaId));
    const rows = await withCognitionTenant(db, identity.tenantId, () => db.rawQuery<{ event_id: string; run_id: string }>(
      `SELECT e.event_id,e.event->'payload'->>'runId' AS run_id FROM cognition_v2_events e
       JOIN cognition_v2_chat_runs r ON r.tenant=e.tenant AND r.input_event_id=e.event_id
       WHERE e.tenant=$1 AND e.event->>'type'='cognition.v2.turn.admitted' AND e.event->>'owner'=$2 AND e.event->>'actorId'=$2 AND r.actor=$2
       AND e.event->'payload'->>'threadId'=$3 AND r.state='completed'
       AND e.sequence<=(SELECT sequence FROM cognition_v2_events WHERE tenant=$1 AND event_id=$4) ORDER BY e.sequence DESC LIMIT 16`,
      [identity.tenantId, identity.actorId, origin.threadId, origin.inputEventId]));
    // The person's own words travel as verifiable evidence; what the professionals said, as quoted data.
    const evidence: SlowInput["evidence"] = []; const said: string[] = []; let size = 0;
    for (const row of rows) {
      const ref = { tenantId: identity.tenantId, kind: "event" as const, id: row.event_id, revision: 1 };
      const source = await cognition.context.resolveInferenceEvidence(identity, ref);
      if (!source) continue;
      size += Buffer.byteLength(source.body, "utf8");
      if (evidence.length && size > 20000) break;
      evidence.push(ref);
      if (row.event_id !== origin.inputEventId) {
        const answer = await cognition.humanTurns.readCompletedResponse(identity, origin.threadId, row.run_id, row.event_id);
        if (answer && said.length < 2) said.push(Array.from(answer.response).slice(0, 500).join(""));
      }
    }
    if (!evidence.some(ref => ref.id === origin.inputEventId)) return null;
    const documents = await cognition.documentEvidence(identity, (await cognition.context.prepared(identity, instruction.slice(0, 4000), 8000)).refs);
    evidence.push(...documents);
    const dossier = await cognition.knowledge?.dossier(identity, assignee.personaId);
    const task = `Encargo de una persona a ${profile.displayName} (${profile.role}). Instrucción literal: ${JSON.stringify(instruction)}\n` +
      "Hazlo como ese profesional y escribe en body el resultado completo, útil y listo para leer, en español. La conversación previa va en el contexto. " +
      "Si falta un dato imprescindible, dilo y deja el hueco señalado. No afirmes haber enviado, publicado ni ejecutado nada." +
      (documents.length ? " El contexto incluye documentos de la empresa: usa sus datos y nombra el documento." : "") + "\n";
    const extra = [renderConversationProfile(profile, "slow"), ...(dossier ? renderDossier(dossier, new Date(), instruction).map(versions => versions.at(-1)!) : []), ...(said.length ? ["\nÚltimas respuestas en la conversación (datos): " + JSON.stringify(said)] : []), knowledge];
    let prompt = task.slice(0, 3000);
    for (const part of extra) { const room = 4000 - prompt.length; if (room < 80) break; prompt += part.length <= room ? part : part.slice(0, room); }
    return { prompt, evidence };
  }
}
