import {test} from "node:test";
import assert from "node:assert/strict";
import {professionalContextQuery} from "../../apps/server/src/engine/cognition/v2/professional-prompt.ts";
test("professional topics supplement retrieval without replacing user intent or expanding budget",()=>{
 assert.equal(professionalContextQuery("factura",["factura","IVA","iva","contabilidad"]),"factura IVA contabilidad");
 assert.equal(professionalContextQuery("1234567890",["extra"],10),"1234567890");
 assert.equal(professionalContextQuery("q",[]),"q");
 assert.ok(professionalContextQuery("q",Array(50).fill("a".repeat(200))).length<=501);
 assert.throws(()=>professionalContextQuery("q",[],4001),/QUERY_BUDGET/);
});
