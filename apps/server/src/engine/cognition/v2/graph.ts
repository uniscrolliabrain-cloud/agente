import { z } from "zod";
import { cognitiveEdgeSchema,cognitiveRecordSchema } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { CognitiveIdentity,CognitiveRecord } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import { discoverRepresentations } from "../../../../../../packages/domain/src/representation-ontology.ts";
import { semanticIdentitySchema } from "../../../../../../packages/domain/src/semantic-lexicon.ts";
import { digest } from "./storage.ts";
import { RuntimeOutcomeProjector } from "./runtime-outcome.ts";
import { readActiveRepresentation } from "./representation-publication.ts";
/** Bounded read projection. Relations never trigger business execution. */
export class CognitiveGraphQuery {
  constructor(readonly context: ContextServingFacade) {}
  private async generation(tenant:string){
    const [row]=await this.context.projections.db.rawQuery<{version:string}>(`SELECT
      (SELECT count(*) FROM cognition_v2_objects WHERE tenant=$1)::text || ':' ||
      (SELECT count(*) FROM cognition_v2_edges WHERE tenant=$1)::text || ':' ||
      (SELECT count(*) FROM cognition_v2_revocations WHERE tenant=$1)::text AS version`,[tenant]);
    return row?.version;
  }
  private async verifyEdge(identity:CognitiveIdentity,id:string,from:CognitiveRecord){
    const db=this.context.projections.db;
    const [row]=await db.rawQuery<{data:unknown;source_event_id:string|null;source_sequence:string|null;edge_digest:string|null}>(
      "SELECT data,source_event_id,source_sequence,edge_digest FROM cognition_v2_edges WHERE tenant=$1 AND id=$2",[identity.tenantId,id]);
    if(!row||!row.source_event_id||!row.source_sequence||!row.edge_digest)return null;
    const edge=cognitiveEdgeSchema.parse(row.data);
    if(edge.from.tenantId!==identity.tenantId||edge.to.tenantId!==identity.tenantId)throw Error("GRAPH_EDGE_SCOPE_INVALID");
    if(edge.id!==id||edge.tenantId!==identity.tenantId||edge.relation!=="derived_from"||
      edge.from.id!==from.id||edge.from.revision!==from.revision||edge.from.kind!==from.kind||
      id!==digest([from.id,from.revision,edge.to])||!([...from.evidence,...(from.inferenceDependencies??[])]).some(e=>digest(e)===digest(edge.to))||
      row.edge_digest!==digest({edge,eventId:row.source_event_id,sequence:row.source_sequence}))throw Error("GRAPH_EDGE_PROVENANCE_INVALID");
    if(await this.context.projections.revoked(identity.tenantId,row.source_event_id))return null;
    const [proof]=await db.rawQuery<{event:{id:string;tenantId:string;type:string;payload:{record:unknown}};sequence:string}>(
      "SELECT event,sequence::text AS sequence FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2",[identity.tenantId,row.source_event_id]);
    if(!proof)return null;
    if(proof.sequence!==row.source_sequence||proof.event.id!==row.source_event_id||proof.event.tenantId!==identity.tenantId||
      proof.event.type!=="cognition.v2.record.proposed"||digest(cognitiveRecordSchema.parse(proof.event.payload.record))!==digest(from))
      throw Error("GRAPH_EDGE_PROVENANCE_INVALID");
    if(await this.context.projections.revoked(identity.tenantId,id)||await this.context.projections.revoked(identity.tenantId,row.source_event_id))return null;
    return {edge,proofDigest:row.edge_digest};
  }
  async neighbors(identity: CognitiveIdentity, id: string, depth = 1) {
    if (!Number.isInteger(depth) || depth < 0 || depth > 3) throw Error("GRAPH_DEPTH_INVALID");
    await this.context.assertAuthorized(identity);
    const generation=await this.generation(identity.tenantId);
    const root = await this.context.resolve(identity, id);
    if (!root) return null;
    const visited = new Set<string>([id]), nodes = [root], edges: unknown[] = [];
    let frontier = [id];
    const edgeIds = new Set<string>();
    let truncated = false;
    const proofs=new Map<string,string>();
    let scanned=0;
    for (let step = 0; step < Math.min(3, Math.max(0, depth)) && frontier.length; step++) {
      const next: string[] = [];
      for (const nodeId of frontier) {
        if(scanned>=250){truncated=true;break;}
        const rows = await this.context.projections.db.rawQuery<{ data: { id: string; from: { id: string; revision: number; kind: string }; to: { id: string; revision: number; kind: string }; relation: string } }>(
          `SELECT data FROM cognition_v2_edges WHERE tenant=$1 AND (data->'from'->>'id'=$2 OR data->'to'->>'id'=$2) ORDER BY id LIMIT 51`, [identity.tenantId, nodeId]);
        if (rows.length > 50) truncated = true;
        for (const row of rows.slice(0, 50)) {
          if(++scanned>250){truncated=true;break;}
          const parsed = cognitiveEdgeSchema.safeParse(row.data);
          if (!parsed.success) throw Error("GRAPH_EDGE_INVALID");
          const data = parsed.data;
          if (data.tenantId !== identity.tenantId || data.from.tenantId !== identity.tenantId || data.to.tenantId !== identity.tenantId || (data.from.id !== nodeId && data.to.id !== nodeId)) throw Error("GRAPH_EDGE_SCOPE_INVALID");
          if (await this.context.projections.revoked(identity.tenantId, data.id)) continue;
          if (edgeIds.has(data.id)) continue;
          // Only the derived_from writer has a canonical proof today.
          // Preserve other historical relations but do not claim they are verified.
          if(data.relation!=="derived_from"){truncated=true;continue;}
          const from = await this.context.resolve(identity, data.from.id, data.from.revision);
          const to = await this.context.resolve(identity, data.to.id, data.to.revision);
          if (!from || !to || from.kind !== data.from.kind || to.kind !== data.to.kind) continue;
          const proof=await this.verifyEdge(identity,data.id,from);
          if(!proof){truncated=true;continue;}
          if(digest(proof.edge)!==digest(data))throw Error("GRAPH_CHANGED_RETRY");
          const other = data.from.id === nodeId ? to : from;
          if (!visited.has(other.id)) {
            if (nodes.length >= 50) { truncated = true; continue; }
            visited.add(other.id); nodes.push(other); next.push(other.id);
          }
          edgeIds.add(data.id);proofs.set(data.id,proof.proofDigest);
          edges.push(data);
        }
      }
      frontier = next;
    }
    await this.context.assertAuthorized(identity);
    for (const node of nodes) {
      const current=await this.context.resolve(identity,node.id,node.revision);
      if(!current||digest(current)!==digest(node))throw Error("GRAPH_CHANGED_RETRY");
    }
    for (const edge of edges) {
      const data = cognitiveEdgeSchema.parse(edge);
      const from=await this.context.resolve(identity,data.from.id,data.from.revision);
      const to=await this.context.resolve(identity,data.to.id,data.to.revision);
      if(await this.context.projections.revoked(identity.tenantId,data.id)||!from||!to)throw Error("GRAPH_CHANGED_RETRY");
      const currentProof=await this.verifyEdge(identity,data.id,from);
      if(!currentProof||digest(currentProof.edge)!==digest(data)||currentProof.proofDigest!==proofs.get(data.id))throw Error("GRAPH_CHANGED_RETRY");
    }
    await this.context.assertAuthorized(identity);
    if(generation!==await this.generation(identity.tenantId))throw Error("GRAPH_CHANGED_RETRY");
    await this.context.assertAuthorized(identity);
    if(nodes.some(node=>node.expiresAt&&Date.parse(node.expiresAt)<=Date.now()))throw Error("GRAPH_CHANGED_RETRY");
    return { nodes, edges, truncated: truncated || nodes.length >= 50, authority:"none" as const };
  }
  /** Small informational pulse from an authorized selected record. Reuses the
   * proven graph, never treats organization relations as execution authority. */
  async evidencePulse(identity:CognitiveIdentity,id:string,revision:number,limit=3){
    if(!Number.isSafeInteger(limit)||limit<1||limit>5)throw Error("GRAPH_PULSE_LIMIT");
    const graph=await this.neighbors(identity,id,1);
    if(!graph||graph.nodes[0]?.revision!==revision)return [];
    const refs=[];
    for(const node of graph.nodes.slice(1)){
      if(node.kind!=="card"&&node.kind!=="memory")continue;
      if(node.runtimeOutcome)continue;
      const current=await this.context.resolve(identity,node.id,node.revision);
      if(!current||digest(current)!==digest(node))throw Error("GRAPH_CHANGED_RETRY");
      refs.push({tenantId:identity.tenantId,kind:node.kind,id:node.id,revision:node.revision});
      if(refs.length>=limit)break;
    }
    // Recheck the root and exact selected edges after all candidate reads.
    const currentGraph=await this.neighbors(identity,id,1);
    if(!currentGraph || digest(currentGraph)!==digest(graph))throw Error("GRAPH_CHANGED_RETRY");
    await this.context.assertAuthorized(identity);
    return refs;
  }
  /** Read-only semantic layer; never materializes cognitive facts or grants actions. */
  async representations(identity: CognitiveIdentity, target: unknown) {
    await this.context.assertAuthorized(identity);
    const semantic = semanticIdentitySchema.parse(target);
    const load = () => readActiveRepresentation(this.context.projections.db,identity.tenantId);
    const active = await load();
    if (!active) { await this.context.assertAuthorized(identity); return null; }
    const found = discoverRepresentations(active.ontology, semantic);
    const current = await load();
    if (!current || digest(current)!==digest(active)) throw Error("REPRESENTATION_CHANGED_RETRY");
    await this.context.assertAuthorized(identity);
    return {layer:"representation" as const, tenantId:identity.tenantId,
      publicationEventId:active.eventId, manifestDigest:active.digest, lexiconRevision:active.ontology.lexicon.revision,
      revision:found.revision, surfaces:found.surfaces.slice(0,50),
      truncated:found.surfaces.length>50, authority:"none" as const};
  }
  /** Descriptive organization layer, separate from cognitive evidence and grants. */
  async professionalRelations(identity: CognitiveIdentity, target: unknown) {
    const actor=semanticIdentitySchema.parse(target);
    if(actor.family!=="actor") throw Error("ORGANIZATION_ACTOR_REQUIRED");
    await this.context.assertAuthorized(identity);
    const actorKey=semanticIdentitySchema.refine(v=>v.family==="actor");
    const schema=z.strictObject({id:z.literal("active"),tenantId:z.string(),revision:z.number().int().positive(),
      digest:z.string().regex(/^[a-f0-9]{64}$/),eventId:z.string().min(1),approvalId:z.string().min(1),
      organization:z.strictObject({sourceRevision:z.string().regex(/^[a-f0-9]{40}$/),
        nodes:z.array(actorKey).max(1000),relations:z.array(z.strictObject({from:actorKey,to:actorKey,
          kind:z.enum(["professional-parent","professional-peer"]),purpose:z.string().min(1).max(200),authority:z.literal("none")})).max(10000)})});
    const db=this.context.projections.db;
    const load=async()=>{
      const raw=await db.get(identity.tenantId,"actor-organizations","active");
      if(!raw)return null;
      const record=schema.parse(raw);
      if(record.tenantId!==identity.tenantId || digest(record.organization)!==record.digest)throw Error("ORGANIZATION_SCOPE_OR_DIGEST");
      const events=await db.rawQuery<{event:{id:string;tenantId:string;type:string;payload:{manifestDigest:string;revision:number;approvalId:string}}}>(
        "SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2 LIMIT 2",[identity.tenantId,record.eventId]);
      const event=events[0]?.event;
      if(events.length!==1 || event?.id!==record.eventId || event.tenantId!==identity.tenantId ||
        event.type!=="actor.organization.published" || event.payload?.manifestDigest!==record.digest ||
        event.payload.revision!==record.revision || event.payload.approvalId!==record.approvalId ||
        await this.context.projections.revoked(identity.tenantId,record.eventId))throw Error("ORGANIZATION_PUBLICATION_UNVERIFIED");
      const keys=new Set(record.organization.nodes.map(n=>n.key));
      const exactNodes=new Map(record.organization.nodes.map(n=>[n.key,digest(n)]));
      if(keys.size!==record.organization.nodes.length || record.organization.relations.some(e=>!keys.has(e.from.key)||!keys.has(e.to.key)||e.from.key===e.to.key||exactNodes.get(e.from.key)!==digest(e.from)||exactNodes.get(e.to.key)!==digest(e.to)))throw Error("ORGANIZATION_RELATION_INVALID");
      return record;
    };
    const active=await load();
    if(!active){await this.context.assertAuthorized(identity);return null;}
    if(!active.organization.nodes.some(node=>digest(node)===digest(actor)))return null;
    const relations=active.organization.relations.filter(e=>digest(e.from)===digest(actor)||digest(e.to)===digest(actor));
    const current=await load();
    if(!current || digest(current)!==digest(active))throw Error("ORGANIZATION_CHANGED_RETRY");
    await this.context.assertAuthorized(identity);
    return {layer:"professional-organization" as const,tenantId:identity.tenantId,revision:active.revision,
      manifestDigest:active.digest,publicationEventId:active.eventId,relations:relations.slice(0,50),
      truncated:relations.length>50,authority:"none" as const};
  }
  async evidence(identity: CognitiveIdentity, id: string) {
    await this.context.assertAuthorized(identity);
    const generation=await this.generation(identity.tenantId);
    const record = await this.context.resolve(identity, id);
    if (!record) return null;
    const refs = [];
    for (const ref of record.evidence) {
      if (ref.tenantId !== identity.tenantId || await this.context.projections.revoked(identity.tenantId, ref.id)) continue;
      if (ref.kind === "memory" || ref.kind === "card") {
        if (await this.context.resolve(identity, ref.id, ref.revision)) refs.push({ ...ref, available: true });
      } else if (ref.kind === "thought") {
        const [thought] = await this.context.projections.db.rawQuery<{ data: { owner: string; tenantId: string } }>(
          `SELECT data FROM records WHERE owner=$1 AND kind='cognitive-thoughts' AND id=$2`, [identity.tenantId, ref.id]);
        if (thought?.data.tenantId === identity.tenantId && thought.data.owner === identity.owner) refs.push({ ...ref, available: true });
      } else if (ref.kind === "event") {
        const found = await this.context.projections.db.rawQuery(`SELECT event_id FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2 AND event->>'owner'=$3`, [identity.tenantId, ref.id, identity.actorId]);
        if (ref.revision===1 && found.length===1) refs.push({ ...ref, available: true });
      } else if (ref.kind === "receipt" && record.runtimeOutcome && await new RuntimeOutcomeProjector(this.context.projections.db).validates(record)) {
        refs.push({ ...ref, available: true });
      }
    }
    await this.context.assertAuthorized(identity);
    const currentRecord=await this.context.resolve(identity, record.id, record.revision);
    if (!currentRecord || digest(currentRecord)!==digest(record)) throw Error("GRAPH_CHANGED_RETRY");
    for (const ref of refs) {
      if (await this.context.projections.revoked(identity.tenantId, ref.id)) throw Error("GRAPH_CHANGED_RETRY");
      if ((ref.kind === "memory" || ref.kind === "card") && !await this.context.resolve(identity, ref.id, ref.revision)) throw Error("GRAPH_CHANGED_RETRY");
      if(ref.kind==="event"){
        const found=await this.context.projections.db.rawQuery(`SELECT event_id FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2 AND event->>'owner'=$3`,[identity.tenantId,ref.id,identity.actorId]);
        if(found.length!==1)throw Error("GRAPH_CHANGED_RETRY");
      }
      if(ref.kind==="thought"){
        const [thought]=await this.context.projections.db.rawQuery<{data:{owner:string;tenantId:string}}>(`SELECT data FROM records WHERE owner=$1 AND kind='cognitive-thoughts' AND id=$2`,[identity.tenantId,ref.id]);
        if(!thought||thought.data.owner!==identity.owner||thought.data.tenantId!==identity.tenantId)throw Error("GRAPH_CHANGED_RETRY");
      }
      if(ref.kind==="receipt"&&!await new RuntimeOutcomeProjector(this.context.projections.db).validates(record))throw Error("GRAPH_CHANGED_RETRY");
    }
    await this.context.assertAuthorized(identity);
    if(generation!==await this.generation(identity.tenantId))throw Error("GRAPH_CHANGED_RETRY");
    await this.context.assertAuthorized(identity);
    return { refs, complete: refs.length === record.evidence.length };
  }
}