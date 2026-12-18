import {createHash,timingSafeEqual} from "node:crypto";
/** Pure integrity check. The expected digest must come from an authorized,
 * durable import record. A freshly computed digest is not a trusted revision.
 * This function grants no permission and performs no storage access. */
export function verifyDocumentBytes(bytes:Uint8Array,expected:{size:number;sha256:string}):boolean{
 if(!Number.isSafeInteger(expected.size)||expected.size<1||expected.size>10*1024*1024||
    bytes.byteLength!==expected.size||!/^[a-f0-9]{64}$/.test(expected.sha256))return false;
 const actual=createHash("sha256").update(bytes).digest();
 return timingSafeEqual(actual,Buffer.from(expected.sha256,"hex"));
}
