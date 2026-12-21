import {test} from "node:test";
import assert from "node:assert/strict";
import {validateCompilation} from "../../ui-lab/src/legacy-web/workspaces/company-v2/company-read-model.ts";
const r={tenantId:"A",authority:"none",publication:{state:"published",version:1,digest:"a".repeat(64),capabilityCount:2},activation:"unknown",readiness:"unknown"};
test("publication is descriptive and scope exact",()=>{assert.equal(validateCompilation(r,"A").activation,"unknown");assert.throws(()=>validateCompilation(r,"B"));assert.throws(()=>validateCompilation({...r,readiness:"ready"},"A"));});
test("absence is not an empty compiled company",()=>{assert.equal(validateCompilation({...r,publication:{state:"unavailable"}},"A").publication.state,"unavailable");assert.throws(()=>validateCompilation({...r,publication:{...r.publication,digest:"bad"}},"A"));});
