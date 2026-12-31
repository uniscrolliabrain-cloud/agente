import {effectLabel,type EffectReceipt} from "./model";
import { txt, local } from "../../i18n";
import type {Ref} from "../base/contracts";
export function ReceiptCard({receipt,onEvidence}:{receipt:EffectReceipt;onEvidence?:(ref:Ref)=>void}){
 return <article className="v2-suggestion-card"><div><strong>{receipt.title}</strong><p>{effectLabel(receipt)}</p>
 {receipt.at&&Number.isFinite(Date.parse(receipt.at))&&<small>{new Date(receipt.at).toLocaleString(local())}</small>}
 {receipt.evidence&&onEvidence&&<button type="button" className="v2-pill" onClick={()=>{if(receipt.evidence)onEvidence(receipt.evidence);}}>{txt("Ver comprobante")}</button>}
 </div></article>;
}
