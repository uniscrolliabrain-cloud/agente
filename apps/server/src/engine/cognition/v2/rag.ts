// C04_PREPARED_RAG_V2: reuse the existing registry/retriever off the Fast path.
import type { RagService, RagSourceRecord } from "../../rag.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { cognitiveRecordSchema } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import { DurableEventSink, digest } from "./storage.ts";
import { allowsProfessionalRagReference, professionalRagScopeSchema, scopedProfessionalRagReferenceId, type ProfessionalRagScope } from "./professional-rag-scope.ts";
export type PreparedRagPort = Pick<RagService, "source" | "searchReport"> & Partial<Pick<RagService, "searchProfessionalReport" | "chunk">>;
const sourceVersion = (source: RagSourceRecord) => digest([source.id, source.revision ?? null, source.contentDigest ?? null, source.indexedAt ?? null, source.updatedAt, source.status, ...(source.generation ? [source.generation] : [])]);
export interface ProfessionalRagPin {
  sourceId: string;
  sourceVersion: string;
}
export { sourceVersion as preparedRagSourceVersion };
export function matchesProfessionalRagPin(source: RagSourceRecord, pins: readonly ProfessionalRagPin[]) {
  return source.status === "indexed" && pins.some(pin => pin.sourceId === source.id && pin.sourceVersion === sourceVersion(source));
}
export class PreparedRagContext {
  constructor(readonly context: ContextServingFacade, readonly sink: DurableEventSink, readonly rag: PreparedRagPort) {}
  async valid(identity: CognitiveIdentity, referenceId: string, professional?: { scope: ProfessionalRagScope; assertAuthorized: () => Promise<void>; pins?: readonly ProfessionalRagPin[] }): Promise<boolean> {
    const [ref] = await this.context.projections.db.rawQuery<{ source_id: string; source_version: string; professional_scope: unknown }>(
      `SELECT source_id,source_version,professional_scope FROM cognition_v2_rag_refs WHERE tenant=$1 AND id=$2 AND actor=$3`, [identity.tenantId, referenceId, identity.actorId]);
    if (!ref || !allowsProfessionalRagReference(ref.professional_scope, professional?.scope)) return false;
    if (ref.source_id.startsWith("professional:") && ref.professional_scope === null) return false;
    if (ref.professional_scope !== null && (!professional || professional.scope.tenantId !== identity.tenantId || professional.scope.actorId !== identity.actorId)) return false;
    if (ref.professional_scope !== null && !professional?.pins?.some(pin => pin.sourceId === ref.source_id && pin.sourceVersion === ref.source_version)) return false;
    await professional?.assertAuthorized();
    await this.context.assertAuthorized(identity);
    if(await this.context.projections.revoked(identity.tenantId,referenceId))return false;
    const source = await this.rag.source(identity.owner, ref.source_id);
    const valid=Boolean(source && source.id === ref.source_id && source.status === "indexed" && sourceVersion(source) === ref.source_version &&
      referenceId === (ref.professional_scope === null ? digest([identity.tenantId, identity.actorId, ref.source_id, ref.source_version]) : scopedProfessionalRagReferenceId(ref.professional_scope, ref.source_id, ref.source_version)));
    await this.context.assertAuthorized(identity);
    await professional?.assertAuthorized();
    return valid&&!await this.context.projections.revoked(identity.tenantId,referenceId);
  }
  /** Off-Fast bridge from the existing authorized publication resolver.
   * The host supplies verified document bindings and revalidates the
   * publication on every read. A declared reference is never itself a grant. */
  async prepareProfessional(identity: CognitiveIdentity, query: string,
    readAuthorizedKnowledge: () => Promise<{
      identityId: string; publicationId: string; publicationDigest: string; activationRevision: number;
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
      return {identityId:current.identityId,publicationId:current.publicationId,publicationDigest:current.publicationDigest,
        activationRevision:current.activationRevision,activationReceiptId:current.activationReceiptId,
        pins:current.pins.map(pin=>({...pin})).sort((a,b)=>a.sourceId.localeCompare(b.sourceId))};
    };
    const publication = await read();
    const expected = digest(publication);
    const {pins, ...subject} = publication;
    const scope = professionalRagScopeSchema.parse({...subject, tenantId:identity.tenantId, actorId:identity.actorId});
    return this.prepare(identity,query,{scope,pins,assertAuthorized:async()=>{
      await this.context.assertAuthorized(identity);
      if(digest(await read())!==expected)throw Error("RAG_PROFESSIONAL_PUBLICATION_CHANGED");
      await this.context.assertAuthorized(identity);
    }});
  }
  /** One fragment of one current source version becomes one attributed, revocable record. */
  private async publish(identity: CognitiveIdentity, source: RagSourceRecord, hit: { id: string; text: string }, scope: ProfessionalRagScope | null,
    professional?: { pins: readonly ProfessionalRagPin[]; scope: ProfessionalRagScope; assertAuthorized: () => Promise<void> }): Promise<string> {
    const version = sourceVersion(source), referenceId = scope ? scopedProfessionalRagReferenceId(scope, source.id, version) : digest([identity.tenantId, identity.actorId, source.id, version]);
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
      await this.context.projections.db.rawQuery(`INSERT INTO cognition_v2_rag_refs(tenant,id,actor,source_id,source_version,professional_scope) VALUES($1,$2,$3,$4,$5,$6::jsonb) ON CONFLICT DO NOTHING`, [identity.tenantId, referenceId, identity.actorId, source.id, version, scope ? JSON.stringify(scope) : null]);
      if (!await this.valid(identity, referenceId, professional)) throw Error("RAG_REVISION_CHANGED");
      const legacy = await this.context.projections.db.rawQuery<{ id: string }>(
        `SELECT DISTINCT id FROM cognition_v2_objects WHERE tenant=$1
         AND data->'visibility'->>'ownerActorId'=$2 AND data->>'sourceEventId'=$3
         AND id LIKE 'rag:%' AND id NOT LIKE 'rag:v2.1:%'`,
        [identity.tenantId, identity.actorId, referenceId]);
      for (const row of legacy) await this.context.projections.revoke(identity.tenantId, row.id);
      await professional?.assertAuthorized();
      if(!await this.valid(identity,referenceId,professional)||await this.context.projections.revoked(identity.tenantId,id))throw Error("RAG_REVISION_CHANGED");
      await this.sink.write({ id: digest([id, "prepared"]), tenantId: identity.tenantId, owner: identity.actorId,
        schemaVersion: "1.0", type: "cognition.v2.record.proposed", emittedAt: record.createdAt,
        source: { kind: "system", id: "prepared-rag-v2" }, payload: { record } });
      await professional?.assertAuthorized();
      if(!await this.valid(identity,referenceId,professional)||await this.context.projections.revoked(identity.tenantId,id))throw Error("RAG_REVISION_CHANGED");
    });
    return id;
  }
  /** PREPARED_KNOWLEDGE_V1 - whole document, off Fast, in bounded and repeatable batches.
   * Returns the next fragment to prepare, or null when this version is complete. */
  async prepareSource(identity: CognitiveIdentity, source: RagSourceRecord, from: number, limit: number): Promise<number | null> {
    if (!this.rag.chunk) throw Error("RAG_SOURCE_READER_UNAVAILABLE");
    if (source.id.startsWith("professional:") || source.status !== "indexed") throw Error("RAG_SOURCE_NOT_PREPARABLE");
    await this.context.assertAuthorized(identity);
    const end = Math.min(source.chunks, from + limit);
    for (let index = from; index < end; index++) {
      const hit = await this.rag.chunk(identity.owner, source, index);
      if (!hit) throw Error("RAG_REVISION_CHANGED");
      await this.publish(identity, source, hit, null);
    }
    return end < source.chunks ? end : null;
  }
  /** Versions that no longer exist stop competing for attention; reads already denied them. */
  async revokeSuperseded(identity: CognitiveIdentity): Promise<number> {
    await this.context.assertAuthorized(identity);
    const rows = await this.context.projections.db.rawQuery<{ id: string; source_id: string; source_version: string }>(
      `SELECT id,source_id,source_version FROM cognition_v2_rag_refs f WHERE tenant=$1 AND actor=$2 AND professional_scope IS NULL
       AND NOT EXISTS(SELECT 1 FROM cognition_v2_revocations r WHERE r.tenant=f.tenant AND r.source=f.id)`, [identity.tenantId, identity.actorId]);
    let revoked = 0;
    for (const ref of rows) {
      const source = await this.rag.source(identity.owner, ref.source_id);
      if (source && sourceVersion(source) === ref.source_version) continue;
      await this.sink.write({ id: digest([ref.id, "source-revoked"]), tenantId: identity.tenantId, owner: identity.actorId, schemaVersion: "1.0",
        type: "cognition.v2.source.revoked", emittedAt: new Date(0).toISOString(), source: { kind: "system", id: "prepared-rag-v2" }, payload: { sourceId: ref.id } });
      revoked++;
    }
    return revoked;
  }
  async prepare(identity: CognitiveIdentity, query: string, professional?: {
    scope: ProfessionalRagScope;
    pins: readonly ProfessionalRagPin[];
    assertAuthorized: () => Promise<void>;
  }) {
    if (typeof query !== "string" || !query.trim() || query.length > 4000) throw Error("RAG_QUERY_INVALID");
    const scope = professional ? professionalRagScopeSchema.parse(professional.scope) : null;
    if (scope && (scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId)) throw Error("RAG_PROFESSIONAL_SCOPE");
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
    const reserved=eligiblePins?.filter(id=>id.startsWith("professional:")) ?? [];
    const ordinary=eligiblePins?.filter(id=>!id.startsWith("professional:")) ?? [];
    // Reserved sources must never be downgraded to ordinary retrieval.
    if(reserved.length && !this.rag.searchProfessionalReport) throw Error("RAG_PROFESSIONAL_RETRIEVER_UNAVAILABLE");
    const result=eligiblePins
      ? reserved.length
        ? await (async()=>{
            const a=await this.rag.searchProfessionalReport!(identity.owner,query,5,reserved);
            const c=ordinary.length?await this.rag.searchReport(identity.owner,query,5,{sourceIds:ordinary}):null;
            return {hits:[...a.hits,...(c?.hits??[])].sort((a,b)=>b.score-a.score).slice(0,5),degraded:a.degraded||Boolean(c?.degraded)};
          })()
        : await this.rag.searchReport(identity.owner,query,5,{sourceIds:eligiblePins})
      : await this.rag.searchReport(identity.owner,query,5);
    const ids: string[] = [];
    let excludedStale = stalePins;
    const seenHits = new Set<string>();
    for (const hit of result.hits.slice(0, 5)) {
      const hitKey = digest([hit.sourceId, hit.id]);
      if (seenHits.has(hitKey)) continue;
      seenHits.add(hitKey);
      if ((!scope && hit.sourceId.startsWith("professional:")) || (eligiblePins && !eligiblePins.includes(hit.sourceId))) { excludedStale++; continue; }
      const source = await this.rag.source(identity.owner, hit.sourceId);
      if (!source || source.status !== "indexed" || !hit.verified || source.id !== hit.sourceId) { excludedStale++; continue; }
      if (pins && !matchesProfessionalRagPin(source, pins)) { excludedStale++; continue; }
      if (!source.indexedAt || hit.createdAt !== source.indexedAt || hit.generation !== source.generation || (hit.revision ?? null) !== (source.revision ?? null)) {
        excludedStale++; continue;
      }
      ids.push(await this.publish(identity, source, hit, scope, professional));
    }
    await professional?.assertAuthorized();
    await this.context.assertAuthorized(identity);
    return { ids, degraded: result.degraded || excludedStale > 0, status: ids.length ? "ok" as const : "no_match" as const, prepared: ids.length, excludedStale };
  }
}
