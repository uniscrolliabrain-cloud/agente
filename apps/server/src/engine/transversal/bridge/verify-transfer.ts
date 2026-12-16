import type { ThreadInterlocutorStore } from "../ports.ts";
import { canonicalJson } from "../../cognition/v2/storage.ts";
import type { VerifyTransfer } from "./journal-source.ts";
import { transferReceiptSchema } from "../../../../../../packages/domain/src/transversal.ts";

const same = (a: unknown,b: unknown) => canonicalJson(a)===canonicalJson(b);
/** Uses only the frozen AG04 port, not its storage internals. */
export function verifyCurrentTransfer(store: Pick<ThreadInterlocutorStore,"read"|"history">): VerifyTransfer {
  return async(identity,input)=>{
    const receipt=transferReceiptSchema.parse(input.receipt);
    if(receipt.state==="stale" || receipt.tenantId!==identity.tenantId ||
       receipt.threadId!==input.threadId || receipt.revisionAfter!==receipt.revisionBefore+1) return false;
    const matches=await store.history(identity,input.threadId,1);
    const durable=matches[0];
    if(!durable || durable.state!=="applied" ||
       !same(transferReceiptSchema.parse(durable),{...receipt,state:"applied"})) return false;
    const state=await store.read(identity,input.threadId);
    return state.tenantId===identity.tenantId && state.actorId===identity.actorId &&
      state.threadId===input.threadId && state.lastReceiptId===receipt.receiptId &&
      state.revision===receipt.revisionAfter && same(state.current,receipt.to);
  };
}
