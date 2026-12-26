// C04_PREPARED_RAG_V2: reuse the existing registry/retriever off the Fast path.
import type { RagService, RagSourceRecord } from "../../rag.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { cognitiveRecordSchema } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import { DurableEventSink, digest } from "./storage.ts";
export type PreparedRagPort = Pick<RagService, "source" | "searchReport">;
const sourceVersion = (source: RagSourceRecord) => digest([source.id, source.revision ?? null, source.contentDigest ?? null, source.indexedAt ?? null, source.updatedAt, source.status]);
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
  async valid(identity: CognitiveIdentity, referenceId: string): Promise<boolean> {
    await this.context.assertAuthorized(identity);
    const [ref] = await this.context.projections.db.rawQuery<{ source_id: string; source_version: string }>(
      `SELECT source_id,source_version FROM cognition_v2_rag_refs WHERE tenant=$1 AND id=$2 AND actor=$3`, [identity.tenantId, referenceId, identity.actorId]);
    if (!ref || await this.context.projections.revoked(identity.tenantId,referenceId)) return false;
    const source = await this.rag.source(identity.owner, ref.source_id);
    await this.context.assertAuthorized(identity);
    if(!source || source.status!=="indexed" || sourceVersion(source)!==ref.source_version)return false;
    const [current]=await this.context.projections.db.rawQuery<{source_id:string;source_version:string}>(`SELECT source_id,source_version FROM cognition_v2_rag_refs WHERE tenant=$1 AND id=$2 AND actor=$3`,[identity.tenantId,referenceId,identity.actorId]);
    return Boolean(current&&current.source_id===ref.source_id&&current.source_version===ref.source_version&&!await this.context.projections.revoked(identity.tenantId,referenceId));
  }
  async prepare(identity: CognitiveIdentity, query: string, professional?: {
    pins: readonly ProfessionalRagPin[];
    assertAuthorized: () => Promise<void>;
  }) {
    const pins = professional?.pins.map(pin => ({...pin}));
    if (pins && (pins.length > 100 || new Set(pins.map(p => p.sourceId)).size !== pins.length ||
        pins.some(p => !p.sourceId || !/^[a-f0-9]{64}$/.test(p.sourceVersion)))) throw Error("RAG_PROFESSIONAL_PINS");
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
    const references=new Map<string,string>();
    let excludedStale = stalePins;
    for (const hit of result.hits.slice(0, 5)) {
      if (eligiblePins && !eligiblePins.includes(hit.sourceId)) continue;
      const source = await this.rag.source(identity.owner, hit.sourceId);
      if (!source || source.status !== "indexed" || !hit.verified || source.id !== hit.sourceId) continue;
      if (pins && !matchesProfessionalRagPin(source, pins)) { excludedStale++; continue; }
      if (!source.indexedAt || hit.createdAt !== source.indexedAt || (hit.revision ?? null) !== (source.revision ?? null)) {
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
        await this.context.assertAuthorized(identity);
        if (!await this.valid(identity, referenceId)) throw Error("RAG_REVISION_CHANGED");
        await this.sink.write({ id: digest([id, "prepared"]), tenantId: identity.tenantId, owner: identity.actorId,
          schemaVersion: "1.0", type: "cognition.v2.record.proposed", emittedAt: record.createdAt,
          source: { kind: "system", id: "prepared-rag-v2" }, payload: { record } });
        await professional?.assertAuthorized();
        if(!await this.valid(identity,referenceId))throw Error("RAG_REVISION_CHANGED");
      });
      ids.push(id);references.set(id,referenceId);
    }
    await professional?.assertAuthorized();
    await this.context.assertAuthorized(identity);
    const verified:string[]=[];
    for(const id of ids){
      if(await this.valid(identity,references.get(id)!))verified.push(id);
      else excludedStale++;
    }
    await professional?.assertAuthorized();
    await this.context.assertAuthorized(identity);
    return { ids:verified, degraded: result.degraded || excludedStale > 0, status: verified.length ? "ok" as const : "no_match" as const, prepared: verified.length, excludedStale };
  }
}
