import { z } from "zod";
import type { Store } from "../../../../db.ts";
import { withTenantRls } from "../../../../db-rls.ts";
import { currentTenantScope } from "../../../../tenant-scope.ts";
import { cognitiveIdentitySchema, type CognitiveIdentity } from "../../../../../../../packages/domain/src/cognition-v2.ts";
import { digest } from "../storage.ts";
import {
  confirmedMethodSchema, methodConfirmationSchema, methodSourceDigest, prepareConfirmedMethod,
  type ConfirmedMethod, type MethodConfirmationPorts, type MethodSource,
} from "./confirmed-method.ts";

const id = z.string().min(1).max(200);
const version = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const keySchema = z.strictObject({ methodId: id, purpose: id });
export type MethodKey = z.infer<typeof keySchema>;
const withdrawalSchema = keySchema.extend({
  action: z.literal("withdraw_method"), expectedRevision: version.max(Number.MAX_SAFE_INTEGER - 1),
});
const headSchema = z.strictObject({
  id, tenantId: id, methodId: id, purpose: id, revision: version,
  state: z.enum(["confirmed", "withdrawn"]), revisionDigest: z.string().regex(/^[a-f0-9]{64}$/),
});
const entrySchema = z.discriminatedUnion("state", [
  z.strictObject({ state: z.literal("confirmed"), method: confirmedMethodSchema }),
  z.strictObject({ state: z.literal("withdrawn"), tenantId: id, methodId: id, purpose: id,
    revision: version, authorActorId: id, policyRevision: id, withdrawnAt: z.iso.datetime({ offset: true }) }),
]);
type Entry = z.infer<typeof entrySchema>;
const historySchema = z.strictObject({ id, tenantId: id, entry: entrySchema });
const HEAD = "company-method-heads";
const HISTORY = "company-method-revisions";

/** All ports are server-owned. Source lookup must honor current ACL and document
 * revision, including within the Store transaction; no model-facing write port.
 * authorizeRead must check the current membership, purpose and policy revision. */
export interface MethodStorePorts extends MethodConfirmationPorts {
  authorizeRead(identity: CognitiveIdentity, purpose: string): Promise<boolean>;
  readCurrentSource(identity: CognitiveIdentity, source: ConfirmedMethod["source"]): Promise<MethodSource | null>;
}

export class ConfirmedMethodStore {
  constructor(private readonly db: Store, private readonly ports: MethodStorePorts,
    private readonly clock = () => new Date()) {}

  private scope(identity: CognitiveIdentity) {
    const actor = cognitiveIdentitySchema.parse(identity);
    const scope = currentTenantScope();
    if (!scope || scope.tenantId !== actor.tenantId || scope.actorId !== actor.actorId ||
        actor.owner !== actor.actorId || actor.purpose !== "chat" ||
        /[:\s\x00-\x1f\x7f]/.test(actor.tenantId) || ["system","default"].includes(actor.tenantId))
      throw Error("METHOD_SCOPE_DENIED");
    return actor;
  }
  private physical(actor: CognitiveIdentity, key: MethodKey) {
    return { owner: actor.tenantId + ":" + actor.tenantId, id: digest([key.methodId,key.purpose]) };
  }
  private async head(actor: CognitiveIdentity, key: MethodKey) {
    const p = this.physical(actor,key);
    const raw = await this.db.get(p.owner,HEAD,p.id);
    if (!raw) return null;
    const h = headSchema.parse(raw);
    if (h.id !== p.id || h.tenantId !== actor.tenantId || h.methodId !== key.methodId || h.purpose !== key.purpose)
      throw Error("METHOD_HEAD_BINDING");
    return h;
  }
  private async entry(actor: CognitiveIdentity, key: MethodKey, revision: number) {
    const p = this.physical(actor,key);
    const entryId = digest([p.id,revision]);
    const raw = await this.db.get(p.owner,HISTORY,entryId);
    if (!raw) return null;
    const record = historySchema.parse(raw);
    const e = record.entry;
    const value = e.state === "confirmed" ? e.method : e;
    if (record.id !== entryId || record.tenantId !== actor.tenantId ||
        value.tenantId !== actor.tenantId || value.methodId !== key.methodId ||
        value.purpose !== key.purpose || value.revision !== revision)
      throw Error("METHOD_HISTORY_BINDING");
    return e;
  }
  private async append(actor: CognitiveIdentity, key: MethodKey, expected: number, entry: Entry) {
    const current = await this.head(actor,key);
    if ((current?.revision ?? 0) !== expected) throw Error("METHOD_REVISION_CONFLICT");
    const p = this.physical(actor,key);
    const next = headSchema.parse({ id:p.id, tenantId:actor.tenantId,...key,
      revision:expected+1,state:entry.state,revisionDigest:digest(entry) });
    const saved = current
      ? await this.db.compareAndSwapExact(p.owner,HEAD,p.id,current,next)
      : await this.db.insertIfAbsent(p.owner,HEAD,next);
    if (!saved) throw Error("METHOD_REVISION_CONFLICT");
    const appended = await this.db.insertIfAbsent(p.owner,HISTORY,{
      id:digest([p.id,next.revision]),tenantId:actor.tenantId,entry,
    });
    if (!appended) throw Error("METHOD_HISTORY_CONFLICT");
  }
  private async sourceCurrent(actor: CognitiveIdentity, method: ConfirmedMethod) {
    const source = await this.ports.readCurrentSource(actor,method.source);
    return source !== null && source.tenantId === actor.tenantId &&
      methodSourceDigest(source) === method.sourceDigest && source.text === method.text;
  }

  /** Methods in force for this human right now: each one is re-read with its source. */
  async listCurrent(identity: CognitiveIdentity): Promise<ConfirmedMethod[]> {
    const actor = this.scope(identity);
    const heads = (await withTenantRls(this.db, actor.tenantId, () => this.db.list(actor.tenantId + ":" + actor.tenantId, HEAD)))
      .flatMap(raw => { const head = headSchema.safeParse(raw); return head.success && head.data.state === "confirmed" ? [head.data] : []; });
    const current: ConfirmedMethod[] = [];
    for (const { methodId, purpose } of heads.slice(0, 100)) {
      const method = await this.ports.authorizeRead(actor, purpose) ? await this.readCurrent(actor, { methodId, purpose }) : null;
      if (method) current.push(method);
    }
    return current;
  }
  /** Human confirmation only; callers must mount exclusively on an authenticated
   * explicit mutation route, not a chat/tool callback. */
  async confirm(identity: CognitiveIdentity, raw: unknown): Promise<ConfirmedMethod> {
    const actor = this.scope(identity), request = methodConfirmationSchema.parse(raw);
    const key = { methodId:request.methodId,purpose:request.purpose };
    return withTenantRls(this.db,actor.tenantId,()=>this.db.transaction(async ()=>{
      const method = await prepareConfirmedMethod(actor,request,this.ports,this.clock);
      await this.append(actor,key,request.expectedRevision,{state:"confirmed",method});
      if (!await this.ports.authorizeFounder(actor,key.purpose) || !await this.sourceCurrent(actor,method))
        throw Error("METHOD_CONFIRMATION_REVOKED");
      return method;
    }));
  }
  async withdraw(identity: CognitiveIdentity, raw: unknown): Promise<void> {
    const actor = this.scope(identity), request = withdrawalSchema.parse(raw);
    const key = {methodId:request.methodId,purpose:request.purpose};
    await withTenantRls(this.db,actor.tenantId,()=>this.db.transaction(async ()=>{
      if (!await this.ports.authorizeFounder(actor,key.purpose)) throw Error("METHOD_CONFIRMATION_DENIED");
      const current = await this.head(actor,key);
      if (!current || current.state !== "confirmed" || current.revision !== request.expectedRevision)
        throw Error("METHOD_REVISION_CONFLICT");
      await this.append(actor,key,request.expectedRevision,{state:"withdrawn",tenantId:actor.tenantId,...key,
        revision:request.expectedRevision+1,authorActorId:actor.actorId,policyRevision:actor.policyRevision,
        withdrawnAt:this.clock().toISOString()});
      if (!await this.ports.authorizeFounder(actor,key.purpose)) throw Error("METHOD_CONFIRMATION_REVOKED");
    }));
  }
  /** Metadata only, for the explicit confirmation UI. A withdrawn or stale
   * method still has a revision; do not treat readCurrent(null) as revision 0. */
  async readHead(identity: CognitiveIdentity, raw: MethodKey) {
    const actor = this.scope(identity), key = keySchema.parse(raw);
    return withTenantRls(this.db,actor.tenantId,async ()=>{
      if (!await this.ports.authorizeFounder(actor,key.purpose)) throw Error("METHOD_CONFIRMATION_DENIED");
      const head = await this.head(actor,key);
      if (!await this.ports.authorizeFounder(actor,key.purpose)) throw Error("METHOD_CONFIRMATION_DENIED");
      return { revision:head?.revision ?? 0, state:head?.state ?? "absent" };
    });
  }

  /** LAIA read-only: current revision, authorized source, no fallback to history. */
  async readCurrent(identity: CognitiveIdentity, raw: MethodKey): Promise<ConfirmedMethod | null> {
    const actor = this.scope(identity), key = keySchema.parse(raw);
    return withTenantRls(this.db,actor.tenantId,async ()=>{
      if (!await this.ports.authorizeRead(actor,key.purpose)) return null;
      const head = await this.head(actor,key);
      if (!head || head.state !== "confirmed") return null;
      const entry = await this.entry(actor,key,head.revision);
      if (!entry || entry.state !== "confirmed" || digest(entry) !== head.revisionDigest ||
          !await this.sourceCurrent(actor,entry.method)) return null;
      if (!await this.ports.authorizeRead(actor,key.purpose)) return null;
      const latest = await this.head(actor,key);
      return latest && digest(latest) === digest(head) ? entry.method : null;
    });
  }
  /** Founder-only audit metadata; does not return superseded source text to LAIA. */
  async history(identity: CognitiveIdentity, raw: MethodKey, requestedRevision: number) {
    const actor = this.scope(identity), key = keySchema.parse(raw), n = version.parse(requestedRevision);
    return withTenantRls(this.db,actor.tenantId,async ()=>{
      if (!await this.ports.authorizeFounder(actor,key.purpose)) return null;
      const entry = await this.entry(actor,key,n);
      if (!entry || !await this.ports.authorizeFounder(actor,key.purpose)) return null;
      if (entry.state === "withdrawn") return entry;
      const {text: _text,...metadata} = entry.method;
      return {state:"confirmed" as const,method:metadata};
    });
  }
}
