import assert from "node:assert/strict";
import { test } from "node:test";
import { compileProfessionalSopBindings } from "../apps/server/src/engine/capabilities/professional-sops.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { sopSchema } from "../packages/domain/src/sop.ts";
test("G22 pins native SOP revision without activation",()=>{
  const body={tenantId:"company-a",organizationDigest:"org",inventoryDigest:"inventory",assignments:[{positionId:"finance",occupants:[],capabilities:[]}],authority:"none",installable:false} as const;
  const assignments={...body,assignments:[{positionId:"finance",occupants:[],capabilities:[]}],digest:digest(body)};
  const sop=sopSchema.parse({id:"review",name:"Review",steps:[{id:"one",title:"Ask",tool:"ask_user"}],allowedTools:["ask_user"],active:false,version:1,createdAt:"2026-12-01T00:00:00Z",updatedAt:"2026-12-01T00:00:00Z"});
  const binding={positionId:"finance",sopId:sop.id,version:1,contractDigest:digest(sop)};
  const compile=(s:unknown)=>compileProfessionalSopBindings(assignments,[binding],[{tenantId:"company-a",sop:s}]);
  assert.equal(compile(sop).bindings[0].activeAtRead,false);
  assert.throws(()=>compile({...sop,version:2}),/SOP_REVISION/);
  assert.throws(()=>compile({...sop,allowedTools:["read_workspace"]}),/SOP_TOOL/);
});
