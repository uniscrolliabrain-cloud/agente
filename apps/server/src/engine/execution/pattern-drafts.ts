import { digest as canonicalDigest } from "../cognition/v2/storage.ts";
import { PatternPersistence, type PatternStore } from "./pattern-persistence.ts";
import type { PatternCompiler } from "./pattern-compiler.ts";

import type { ProceduralLearning } from "../../../../../packages/domain/src/learning.ts";

type Draft = Awaited<ReturnType<PatternCompiler["compile"]>>;
type DraftRecord = {id:string;tenantId:string;actorId:string;draft:Draft};
export class PatternDraftStore {
  constructor(private readonly db:PatternStore,private readonly compiler:PatternCompiler,
    private readonly authorize:(tenantId:string,actorId:string)=>Promise<void>) {}
  /** Explicit human-authored spec; a learned signature never becomes a procedure by itself. */
  async prepareFromCandidate(tenantId:string,actorId:string,candidateId:string,input:unknown) {
    if (!tenantId?.trim() || !actorId?.trim() || !candidateId?.trim()) throw Error("PATTERN_CANDIDATE_SCOPE_REQUIRED");
    const records = new PatternPersistence(this.db,tenantId);
    records.assertScope(actorId);
    await this.authorize(tenantId,actorId);
    return records.transaction(async tx => {
      const candidate = await tx.getTenant<ProceduralLearning>("procedural-learning",candidateId);
      if (!candidate || candidate.tenantId !== tenantId || candidate.id !== candidateId ||
          candidate.status !== "proposed" || candidate.proposedSop.owner !== actorId ||
          candidate.proposedSop.authority !== "none" || candidate.proposedSop.status !== "design-only")
        throw Error("PATTERN_CANDIDATE_DENIED");
      const prepared = await this.prepare(tenantId,actorId,input);
      const candidateDigest = canonicalDigest(candidate);
      const link = {id:canonicalDigest([tenantId,actorId,candidateId,prepared.id]),tenantId,actorId,
        candidateId,candidateDigest,draftDigest:prepared.id,authority:"none" as const};
      const saved = await tx.insertTenant("pattern-candidate-links",link) ??
        await tx.getTenant<typeof link>("pattern-candidate-links",link.id);
      if (!saved || canonicalDigest(saved) !== canonicalDigest(link)) throw Error("PATTERN_CANDIDATE_LINK_CONFLICT");
      const current = await tx.getTenant<ProceduralLearning>("procedural-learning",candidateId);
      if (!current || canonicalDigest(current) !== candidateDigest) throw Error("PATTERN_CANDIDATE_CHANGED");
      await this.authorize(tenantId,actorId);
      return {...prepared,link};
    });
  }
  async prepare(tenantId:string,actorId:string,input:unknown) {
    if (!tenantId?.trim() || !actorId?.trim()) throw Error("PATTERN_DRAFT_SCOPE_REQUIRED");
    const records = new PatternPersistence(this.db,tenantId);
    records.assertScope(actorId);
    await this.authorize(tenantId,actorId);
    const draft = await this.compiler.compile(tenantId,input);
    return records.transaction(async tx=>{
      await this.authorize(tenantId,actorId);
      const current = await this.compiler.compile(tenantId,input);
      if (current.digest !== draft.digest) throw Error("PATTERN_DRAFT_CHANGED");
      const id = draft.digest;
      const record:DraftRecord = {id,tenantId,actorId,draft};
      const inserted = await tx.insertTenant("pattern-drafts",record);
      const saved = inserted ?? await tx.getTenant<DraftRecord>("pattern-drafts",id);
      if (!saved || saved.tenantId !== tenantId || saved.actorId !== actorId ||
          saved.draft.digest !== id || saved.draft.sop.active !== false ||
          canonicalDigest(saved.draft) !== canonicalDigest(draft)) throw Error("PATTERN_DRAFT_CONFLICT");
      if((await this.compiler.compile(tenantId,input)).digest!==id) throw Error("PATTERN_DRAFT_CHANGED");
      await this.authorize(tenantId,actorId);
      return {id,draft,authority:"none" as const};
    });
  }
}