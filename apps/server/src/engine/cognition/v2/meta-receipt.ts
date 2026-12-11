import { Meta } from "../../../kernel/observers/meta.ts";
import type { ProgressEvent } from "../../../kernel/graph/progress.ts";
/** Only terminal Slow receipts reach this adapter after RuntimeOutcome verification.
 * No pending progress is inferred and no historical meta-hints store is duplicated. */
export function terminalMetaHint(state:"completed"|"failed"|"cancelled",at:string) {
  if(state==="cancelled")return null;
  const progress:ProgressEvent={kind:state==="completed"?"ready":"failed",step:0,totalSteps:0,
    message:state==="completed"?"Análisis guardado":"Análisis fallido",timestamp:at,metadata:{}};
  const hint=new Meta().evaluateWithProgress({progress:[progress],now:at})[0];
  return hint&&hint.rule!=="nothing_to_report"?hint:null;
}
