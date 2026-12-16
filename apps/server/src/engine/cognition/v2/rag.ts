// C04_PREPARED_RAG_V2: reuse the existing registry/retriever off the Fast path.
import { currentTenantScope } from "../../../tenant-scope.ts";
import type { RagService, RagSourceRecord } from "../../rag.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { cognitiveRecordSchema } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import { DurableEventSink, digest } from "./storage.ts";
export type PreparedRagPort = Pick<RagService, "source" | "searchReport">;
const sourceVersion = (source: RagSourceRecord) => digest([source.id, source.revision ?? null, source.contentDigest ?? null, source.indexedAt ?? null, source.updatedAt, source.status, ...(source.generation ? [source.generation] : [])]);
export interface ProfessionalRagPin {
  sourceId: string;
  sourceVersion: string;
}
export { sourceVersion as preparedRagSourceVersion };
export function matchesProfessionalRagPin(source: RagSourceRecord, pins: readonly ProfessionalRagPin[]) {
  return source.status === "indexed" && pins.some(pin => pin.sourceId === source.id && pin.sourceVersion === sourceVersion(source));
}
/** Read-only citation for an explicitly shared, saved notebook block.
 * The caller supplies references, never document text or authority.
 * This adapter uses the canonical notebook store, not a second index.
 */
export interface NotebookRagReference {
  exerciseId: string;
  revision: number;
  blockId: string;
}
/** Trusted composition supplies the same owner-only policy as notebook GET.
 * The check is deliberately a separate port, not inferred from a page ID.
 */
export interface NotebookRagReader {
  authorizeOwner(identity: CognitiveIdentity): Promise<boolean>;
  readCurrent(identity: CognitiveIdentity, exerciseId: string): Promise<{
    id: string; tenantId: string; version: number; blocks: readonly {id: string; text: string}[];
  } | null>;
}
export interface NotebookRagCitation {
  kind: "company-notebook";
  documentId: string;
  revision: number;
  fragmentId: string;
  text: string;
  digest: string;
}
export interface IndexedRagReference {
  sourceId: string;
  sourceVersion: string;
  fragmentId?: string;
}
export interface IndexedRagCitation {
  kind: "indexed-document";
  documentId: string;
  revision: string | null;
  sourceVersion: string;
  fragmentId: string;
  text: string;
  digest: string;
}
export interface TurnRagPolicy {
  /** Trusted PDP, purpose and current source access; not supplied by client. */
  authorizeSource(identity: CognitiveIdentity, source: RagSourceRecord): Promise<boolean>;
}
export class PreparedRagContext {
  constructor(readonly context: ContextServingFacade, readonly sink: DurableEventSink, readonly rag: PreparedRagPort) {}
  /** The open page as citations, from one verified read: same rules and digests as a single
   * citation. Long pages are bounded; the composer declares what did not fit. */
  async notebookPage(identity: CognitiveIdentity, ref: { exerciseId: string; revision: number; blocks?: readonly string[] },
    reader: NotebookRagReader): Promise<NotebookRagCitation[]> {
    const scope = currentTenantScope();
    if (!scope || scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId || identity.owner !== identity.actorId ||
        !Number.isSafeInteger(ref.revision) || ref.revision < 1) return [];
    await this.context.assertAuthorized(identity);
    const page = await reader.readCurrent(identity, ref.exerciseId);
    if (!page || page.tenantId !== identity.tenantId || page.id !== ref.exerciseId || page.version !== ref.revision ||
        new Set(page.blocks.map(block => block.id)).size !== page.blocks.length) return [];
    const cited = page.blocks.filter(block => typeof block.text === "string" && block.text.trim() && (!ref.blocks || ref.blocks.includes(block.id))).slice(0, 20)
      .map(block => ({ kind: "company-notebook" as const, documentId: page.id, revision: page.version, fragmentId: block.id, text: block.text.slice(0, 4000) }));
    await this.context.assertAuthorized(identity);
    if (!await reader.authorizeOwner(identity)) return [];
    return cited.map(binding => ({ ...binding, digest: digest([identity.tenantId, identity.actorId, identity.purpose, identity.policyRevision, binding]) }));
  }
  /** Only the owner-authorized canonical reader may provide notebook content.
   * Keep it turn-local: no embeddings, durable memories or implicit publication.
   */
  async notebookCitation(identity: CognitiveIdentity, ref: NotebookRagReference,
    reader: NotebookRagReader): Promise<NotebookRagCitation | null> {
    const scope = currentTenantScope();
    if (!scope || scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId || identity.owner !== identity.actorId) return null;
    if (!/^(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/.test(ref.exerciseId) ||
        !Number.isSafeInteger(ref.revision) || ref.revision < 1 ||
        !/^[A-Za-z0-9_-]{1,100}$/.test(ref.blockId)) return null;
    await this.context.assertAuthorized(identity);
    if (!await reader.authorizeOwner(identity)) return null;
    const page = await reader.readCurrent(identity, ref.exerciseId);
    if (!page || page.tenantId !== identity.tenantId || page.id !== ref.exerciseId ||
        page.version !== ref.revision) return null;
    const matches = page.blocks.filter(block => block.id === ref.blockId);
    if (matches.length !== 1 || typeof matches[0]?.text !== "string" || !matches[0].text.trim()) return null;
    const text = matches[0].text.slice(0, 4000);
    const binding = {kind: "company-notebook" as const, documentId: page.id,
      revision: page.version, fragmentId: ref.blockId, text};
    await this.context.assertAuthorized(identity);
    if (!await reader.authorizeOwner(identity)) return null;
    const current = await reader.readCurrent(identity, ref.exerciseId);
    if (!current || current.tenantId !== identity.tenantId || current.id !== page.id ||
        current.version !== page.version || digest(current.blocks) !== digest(page.blocks)) return null;
    await this.context.assertAuthorized(identity);
    if (!await reader.authorizeOwner(identity)) return null;
    return {...binding, digest: digest([identity.tenantId, identity.actorId, identity.purpose, identity.policyRevision, binding])};
  }
  /** Turn-local retrieval. Only explicitly nominated sources compete in the
   * existing retriever; absent or stale references never broaden the search.
   * Open document first, then pinned sources in their supplied order.
   */
  async turnCitations(identity: CognitiveIdentity, query: string, selection: {
    opened?: IndexedRagReference; pinned: readonly IndexedRagReference[];
  }, policy: TurnRagPolicy): Promise<{ citations: IndexedRagCitation[]; omitted: number; status: "ok" | "no_match"; degraded: boolean }> {
    const scope = currentTenantScope();
    if (!scope || scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId ||
        identity.owner !== identity.actorId) throw Error("RAG_TURN_SCOPE_DENIED");
    if (selection.pinned.length > 10 || query.length > 4000) throw Error("RAG_TURN_LIMIT");
    const refs = [...(selection.opened ? [selection.opened] : []), ...selection.pinned].map(ref => ({...ref}));
    const citations: IndexedRagCitation[] = [];
    const seen = new Set<string>();
    let omitted = 0, degraded = false;
    await this.context.assertAuthorized(identity);
    for (const ref of refs) {
      if (citations.length >= 5) { omitted++; continue; }
      if (!ref.sourceId || ref.sourceId.length > 200 || !/^[a-f0-9]{64}$/.test(ref.sourceVersion) ||
          (ref.fragmentId !== undefined && (!ref.fragmentId || ref.fragmentId.length > 400))) { omitted++; continue; }
      const key = digest([ref.sourceId, ref.sourceVersion, ref.fragmentId ?? null]);
      if (seen.has(key)) continue;
      seen.add(key);
      const source = await this.rag.source(identity.owner, ref.sourceId);
      if (!source || source.id !== ref.sourceId || source.status !== "indexed" ||
          sourceVersion(source) !== ref.sourceVersion || !await policy.authorizeSource(identity, source)) { omitted++; continue; }
      const result = await this.rag.searchReport(identity.owner, query, 5, {sourceIds: [source.id]});
      degraded ||= result.degraded;
      const hit = result.hits.find(h => h.verified && h.sourceId === source.id &&
        (ref.fragmentId === undefined || h.id === ref.fragmentId) && h.createdAt === source.indexedAt &&
        h.generation === source.generation && (h.revision ?? null) === (source.revision ?? null));
      if (!hit || !hit.text.trim()) { omitted++; continue; }
      const latest = await this.rag.source(identity.owner, source.id);
      if (!latest || sourceVersion(latest) !== ref.sourceVersion ||
          !await policy.authorizeSource(identity, latest)) { omitted++; continue; }
      await this.context.assertAuthorized(identity);
      const binding = {kind: "indexed-document" as const, documentId: source.id,
        revision: source.revision ?? null, sourceVersion: ref.sourceVersion,
        fragmentId: hit.id, text: hit.text.slice(0, 4000)};
      citations.push({...binding, digest: digest([identity.tenantId, identity.actorId, identity.purpose, identity.policyRevision, binding])});
    }
    // A later source lookup may have outlived an earlier permission or version.
    const current: IndexedRagCitation[] = [];
    for (const citation of citations) {
      const source = await this.rag.source(identity.owner, citation.documentId);
      if (!source || sourceVersion(source) !== citation.sourceVersion ||
          !await policy.authorizeSource(identity, source)) { omitted++; continue; }
      current.push(citation);
    }
    await this.context.assertAuthorized(identity);
    return {citations: current, omitted, status: current.length ? "ok" : "no_match", degraded: degraded || omitted > 0};
  }
  async valid(identity: CognitiveIdentity, referenceId: string): Promise<boolean> {
    const [ref] = await this.context.projections.db.rawQuery<{ source_id: string; source_version: string }>(
      `SELECT source_id,source_version FROM cognition_v2_rag_refs WHERE tenant=$1 AND id=$2 AND actor=$3`, [identity.tenantId, referenceId, identity.actorId]);
    if (!ref) return false;
    await this.context.assertAuthorized(identity);
    if(await this.context.projections.revoked(identity.tenantId,referenceId))return false;
    const source = await this.rag.source(identity.owner, ref.source_id);
    const valid=Boolean(source && source.id === ref.source_id && source.status === "indexed" && sourceVersion(source) === ref.source_version &&
      referenceId === digest([identity.tenantId, identity.actorId, ref.source_id, ref.source_version]));
    await this.context.assertAuthorized(identity);
    return valid&&!await this.context.projections.revoked(identity.tenantId,referenceId);
  }
  /** Off-Fast bridge from the existing authorized publication resolver.
   * The host supplies verified document bindings and revalidates the
   * publication on every read. A declared reference is never itself a grant. */
  async prepareProfessional(identity: CognitiveIdentity, query: string,
    readAuthorizedKnowledge: () => Promise<{
      publicationId: string; publicationDigest: string; activationRevision: number;
      activationReceiptId: string; pins: readonly ProfessionalRagPin[];
    } | null>) {
    await this.context.assertAuthorized(identity);
    const read = async () => {
      const current = await readAuthorizedKnowledge();
      if (!current || !/^[a-f0-9]{64}$/.test(current.publicationId) ||
          !/^[a-f0-9]{64}$/.test(current.publicationDigest) ||
          !/^[a-f0-9]{64}$/.test(current.activationReceiptId) ||
          !Number.isSafeInteger(current.activationRevision) || current.activationRevision < 1)
        throw Error("RAG_PROFESSIONAL_PUBLICATION_UNAVAILABLE");
      return {publicationId:current.publicationId,publicationDigest:current.publicationDigest,
        activationRevision:current.activationRevision,activationReceiptId:current.activationReceiptId,
        pins:current.pins.map(pin=>({...pin})).sort((a,b)=>a.sourceId.localeCompare(b.sourceId))};
    };
    const publication = await read();
    const expected = digest(publication);
    return this.prepare(identity,query,{pins:publication.pins,assertAuthorized:async()=>{
      await this.context.assertAuthorized(identity);
      if(digest(await read())!==expected)throw Error("RAG_PROFESSIONAL_PUBLICATION_CHANGED");
      await this.context.assertAuthorized(identity);
    }});
  }
  async prepare(identity: CognitiveIdentity, query: string, professional?: {
    pins: readonly ProfessionalRagPin[];
    assertAuthorized: () => Promise<void>;
  }) {
    if (typeof query !== "string" || !query.trim() || query.length > 4000) throw Error("RAG_QUERY_INVALID");
    const pins = professional?.pins.map(pin => ({...pin}));
    if (pins && (pins.length > 100 || new Set(pins.map(p => p.sourceId)).size !== pins.length ||
        pins.some(p => !p.sourceId || p.sourceId.length > 200 || !/^[a-f0-9]{64}$/.test(p.sourceVersion)))) throw Error("RAG_PROFESSIONAL_PINS");
    await professional?.assertAuthorized();
    await this.context.assertAuthorized(identity);
    if (pins?.length === 0) return {ids: [], degraded: false, status: "no_match" as const, prepared: 0, excludedStale: 0};
    // Validate pinned versions before retrieval; authorized sources compete
    // within the existing retriever rather than being filtered after top-K.
    let eligiblePins: string[] | undefined;
    let stalePins=0;
    if(pins){
      eligiblePins=[];
      for(const pin of pins){
        const source=await this.rag.source(identity.owner,pin.sourceId);
        if(source&&matchesProfessionalRagPin(source,[pin]))eligiblePins.push(pin.sourceId);
        else stalePins++;
      }
      await professional?.assertAuthorized();
      if(!eligiblePins.length)return {ids:[],degraded:stalePins>0,status:"no_match" as const,prepared:0,excludedStale:stalePins};
    }
    const result = eligiblePins ? await this.rag.searchReport(identity.owner,query,5,{sourceIds:eligiblePins}) : await this.rag.searchReport(identity.owner, query, 5);
    const ids: string[] = [];
    let excludedStale = stalePins;
    const seenHits = new Set<string>();
    for (const hit of result.hits.slice(0, 5)) {
      const hitKey = digest([hit.sourceId, hit.id]);
      if (seenHits.has(hitKey)) continue;
      seenHits.add(hitKey);
      if (eligiblePins && !eligiblePins.includes(hit.sourceId)) { excludedStale++; continue; }
      const source = await this.rag.source(identity.owner, hit.sourceId);
      if (!source || source.status !== "indexed" || !hit.verified || source.id !== hit.sourceId) { excludedStale++; continue; }
      if (pins && !matchesProfessionalRagPin(source, pins)) { excludedStale++; continue; }
      if (!source.indexedAt || hit.createdAt !== source.indexedAt || hit.generation !== source.generation || (hit.revision ?? null) !== (source.revision ?? null)) {
        excludedStale++; continue;
      }
      const version = sourceVersion(source), referenceId = digest([identity.tenantId, identity.actorId, source.id, version]);
      const id = `rag:v2.1:${digest([referenceId, hit.id, hit.text, identity.policyRevision])}`;
      const record = cognitiveRecordSchema.parse({ schemaVersion: "2.0", id, tenantId: identity.tenantId, revision: 1,
        kind: "memory", memoryKind: "semantic", title: source.sourceName.slice(0, 160), body: hit.text.slice(0, 4000),
        epistemic: "reported_fact", evidence: [{ tenantId: identity.tenantId, kind: "document", id: referenceId, revision: 1 }],
        sourceEventId: referenceId, sourceRevision: 1, visibility: { tenantId: identity.tenantId, ownerActorId: identity.actorId,
          scope: "private", allowedActorIds: [], policyRevision: identity.policyRevision },
        signals: { relevance: 0, confidence: 0, novelty: .5, urgency: 0, contradiction: 0 },
        lifecycle: "active", createdAt: source.indexedAt ?? source.updatedAt });
      await this.context.projections.db.transaction(async () => {
        await this.context.assertAuthorized(identity);
        await professional?.assertAuthorized();
        await this.context.projections.db.rawQuery(`INSERT INTO cognition_v2_rag_refs(tenant,id,actor,source_id,source_version) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING`, [identity.tenantId, referenceId, identity.actorId, source.id, version]);
        if (!await this.valid(identity, referenceId)) throw Error("RAG_REVISION_CHANGED");
        const legacy = await this.context.projections.db.rawQuery<{ id: string }>(
          `SELECT DISTINCT id FROM cognition_v2_objects WHERE tenant=$1
           AND data->'visibility'->>'ownerActorId'=$2 AND data->>'sourceEventId'=$3
           AND id LIKE 'rag:%' AND id NOT LIKE 'rag:v2.1:%'`,
          [identity.tenantId, identity.actorId, referenceId]);
        for (const row of legacy) await this.context.projections.revoke(identity.tenantId, row.id);
        await professional?.assertAuthorized();
        if(!await this.valid(identity,referenceId)||await this.context.projections.revoked(identity.tenantId,id))throw Error("RAG_REVISION_CHANGED");
        await this.sink.write({ id: digest([id, "prepared"]), tenantId: identity.tenantId, owner: identity.actorId,
          schemaVersion: "1.0", type: "cognition.v2.record.proposed", emittedAt: record.createdAt,
          source: { kind: "system", id: "prepared-rag-v2" }, payload: { record } });
        await professional?.assertAuthorized();
        if(!await this.valid(identity,referenceId)||await this.context.projections.revoked(identity.tenantId,id))throw Error("RAG_REVISION_CHANGED");
      });
      ids.push(id);
    }
    await professional?.assertAuthorized();
    await this.context.assertAuthorized(identity);
    return { ids, degraded: result.degraded || excludedStale > 0, status: ids.length ? "ok" as const : "no_match" as const, prepared: ids.length, excludedStale };
  }
}
