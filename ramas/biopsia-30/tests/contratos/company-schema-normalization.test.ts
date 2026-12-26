import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCompanySchema, planCompanySchemaReconciliation } from "../../apps/server/src/engine/business/company-schema-normalization.ts";
const stamp="2026-01-01T00:00:00Z";
const legacy={id:"default",tenantId:"alpha",updatedAt:stamp,entities:[{type:"lead",label:"Lead",fields:[],states:["new","closed"],initialState:"new"}],relations:[{type:"link",label:"Link",from:"lead",to:"lead"}]};
test("normalizes V1 states and endpoints without inventing timestamps",()=>{
 const normalized=normalizeCompanySchema(legacy,"alpha");
 assert.equal(normalized.entities[0].states[0].initialState,true);
 assert.equal(normalized.relations[0].fromType,"lead");
 assert.equal(normalized.createdAt,undefined);
 assert.throws(()=>normalizeCompanySchema(legacy,"beta"));
 assert.throws(()=>normalizeCompanySchema({...legacy,relations:[{type:"link",label:"Link",from:"lead",fromType:"other",to:"lead"}]},"alpha"));
});
test("dry run distinguishes identical copies, conflicts and unproven provenance",()=>{
 const a={owner:"alpha:alice",data:legacy};
 const b={owner:"alpha:bob",data:{...legacy,relations:[]}};
 const dangling={owner:"alpha:bob",data:{...legacy,entities:[]}};
 assert.equal(planCompanySchemaReconciliation("alpha",[a,dangling],["alice","bob"]).status,"unresolved");
 assert.equal(planCompanySchemaReconciliation("alpha",[a],["alice","bob"]).status,"review_required");
 assert.equal(planCompanySchemaReconciliation("alpha",[a,b],["alice","bob"]).status,"conflict");
 assert.equal(planCompanySchemaReconciliation("alpha",[{owner:"unknown",data:legacy}],["alice"]).status,"unresolved");
 assert.equal(planCompanySchemaReconciliation("alpha",[{owner:"alpha:alpha",data:legacy},a],["alice"]).status,"review_required");
});
