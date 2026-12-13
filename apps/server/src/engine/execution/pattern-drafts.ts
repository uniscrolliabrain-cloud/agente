import { digest as canonicalDigest } from "../cognition/v2/storage.ts";
import type { Store } from "../../db.ts";
import type { PatternCompiler } from "./pattern-compiler.ts";

type Draft = Awaited<ReturnType<PatternCompiler["compile"]>>;
type DraftRecord = {id:string;tenantId:string;actorId:string;draft:Draft};
export class PatternDraftStore {
  constructor(private readonly db:Store,private readonly compiler:PatternCompiler,
    private readonly authorize:(tenantId:string,actorId:string)=>Promise<void>) {}
  async prepare(tenantId:string,actorId:string,input:unknown) {
    if (!tenantId?.trim() || !actorId?.trim()) throw Error("PATTERN_DRAFT_SCOPE_REQUIRED");
    await this.authorize(tenantId,actorId);
    const draft = await this.compiler.compile(tenantId,input);
    return this.db.transaction(async tx=>{
      await this.authorize(tenantId,actorId);
      const current = await this.compiler.compile(tenantId,input);
      if (current.digest !== draft.digest) throw Error("PATTERN_DRAFT_CHANGED");
      const id = draft.digest;
      const record:DraftRecord = {id,tenantId,actorId,draft};
      const inserted = await tx.insertIfAbsent(tenantId,"pattern-drafts",record);
      const saved = inserted ?? await tx.get<DraftRecord>(tenantId,"pattern-drafts",id);
      if (!saved || saved.tenantId !== tenantId || saved.actorId !== actorId ||
          saved.draft.digest !== id || saved.draft.sop.active !== false ||
          canonicalDigest(saved.draft) !== canonicalDigest(draft)) throw Error("PATTERN_DRAFT_CONFLICT");
      if((await this.compiler.compile(tenantId,input)).digest!==id) throw Error("PATTERN_DRAFT_CHANGED");
      await this.authorize(tenantId,actorId);
      return {id,draft,authority:"none" as const};
    });
  }
}