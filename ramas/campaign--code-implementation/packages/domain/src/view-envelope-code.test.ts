import {test} from "node:test";
import assert from "node:assert/strict";
import {viewCoverageSchema,viewRevisionSchema,viewEnvelopeSchema} from "./view-envelope.ts";
test("W01.01 legacy envelope fields remain optional",()=>{
 assert.equal(viewEnvelopeSchema.shape.coverage.safeParse(undefined).success,true);
 assert.equal(viewEnvelopeSchema.shape.sourceRevision.safeParse(undefined).success,true);
});
test("W01.01 explicit coverage and closed states",()=>{
 assert.equal(viewCoverageSchema.safeParse({state:"unknown"}).success,true);
 assert.equal(viewCoverageSchema.safeParse({state:"partial",reason:"page limit"}).success,true);
 assert.equal(viewCoverageSchema.safeParse({state:"success"}).success,false);
});
test("W01.01 source revision requires immutable repository and full SHA",()=>{
 assert.equal(viewRevisionSchema.safeParse({repositoryId:"123",commitSha:"a".repeat(40)}).success,true);
 assert.equal(viewRevisionSchema.safeParse({repositoryId:"",commitSha:"main"}).success,false);
});
