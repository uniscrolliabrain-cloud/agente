import test from "node:test";
import assert from "node:assert/strict";
import {summarizeClaims} from "../src/product/decisions/effect-summary.ts";
test("adapter confirmation remains distinct from business outcome and acceptance",()=>{
 const s=summarizeClaims({adapter_confirmed:2,accepted_unconfirmed:3,uncertain:1},6);
 assert.equal(s.rows.find(r=>r.state==="adapter_confirmed")?.count,2);
 assert.equal(s.rows.find(r=>r.state==="accepted_unconfirmed")?.count,3);
 assert.equal(s.atLimit,false);
});
test("bounded census rejects inconsistent or malformed counts and preserves unknown states",()=>{
 assert.throws(()=>summarizeClaims({pending:2},1));
 assert.throws(()=>summarizeClaims({pending:-1},0));
 assert.throws(()=>summarizeClaims({pending:1.5},2));
 assert.equal(summarizeClaims({future_state:1},1).other,1);
 assert.equal(summarizeClaims({pending:2000},2000).atLimit,true);
});
