import assert from "node:assert/strict";
import { test } from "node:test";
import { compileProfessionalAssignments } from "../apps/server/src/engine/capabilities/professional-assignments.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
test("G21 rejects foreign inventory and unknown positions",()=>{
  const org={tenantId:"company-a",digest:"org",positions:[]} as unknown as Parameters<typeof compileProfessionalAssignments>[0];
  const body={tenantId:"company-a",revision:1,publicationDigest:"pub",lexiconDigest:"lex",rows:[],registeredCount:0,coverage:{declarationCount:0,resolvedDeclarationCount:0,unresolvedDeclarationCount:0,distinctResolvedNativeCount:0,declarationDigest:digest([])},authority:"none",installable:false} as const;
  const inventory={...body,rows:[],digest:digest(body)};
  assert.equal(compileProfessionalAssignments(org,inventory,[]).authority,"none");
  assert.throws(()=>compileProfessionalAssignments(org,inventory,[{positionId:"finance",declarationIds:[]}]),/ASSIGNMENT_POSITION/);
  assert.throws(()=>compileProfessionalAssignments(org,{...inventory,tenantId:"company-b"},[]),/ASSIGNMENT_SCOPE/);
});
