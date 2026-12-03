import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateMonetaryFacts } from "../packages/domain/src/business-facts.ts";
test("G37 monetary calculation preserves precision and modality",()=>{
 const at="2026-12-01T00:00:00Z";
 const fact={subject:{semantic:{family:"entity",key:"invoice"},tenantId:"demo",instanceId:"a",revision:"1"},effectiveAt:at,recordedAt:at,source:"fixture",value:null,modality:"observed",evidenceId:"receipt",money:{currency:"EUR",minorUnits:"9007199254740993"}};
 const other={...fact,subject:{...fact.subject,instanceId:"b"},money:{currency:"EUR",minorUnits:"7"}};
 assert.equal(calculateMonetaryFacts("demo",[fact,other],at,"observed","EUR").minorUnits,"9007199254741000");
 assert.throws(()=>calculateMonetaryFacts("demo",[fact,fact],at,"observed","EUR"),/DUPLICATE_SUBJECT/);
 assert.throws(()=>calculateMonetaryFacts("demo",[fact],at,"observed","USD"),/MONEY_CURRENCY/);
 assert.equal(calculateMonetaryFacts("demo",[fact],at,"forecast","EUR").count,0);
});
