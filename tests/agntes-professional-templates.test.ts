import assert from "node:assert/strict";
import { test } from "node:test";
import { compileProfessionalTemplate } from "../apps/server/src/engine/capabilities/professional-templates.ts";
test("G24 compiles inactive native package without creating roles",()=>{
 const raw={tenantId:"company-a",package:{id:"finance",name:"Finance",skillIds:["review"],roleIds:["finanzas"],active:true},workspaces:[{roleId:"finanzas",defaultView:"control-center",label:"Finance"}]};
 const plan=compileProfessionalTemplate(raw,["review"],["finanzas"]);
 assert.equal(plan.package.active,false);
 assert.equal(plan.authority,"none");
 assert.throws(()=>compileProfessionalTemplate(raw,[],["finanzas"]),/TEMPLATE_REFERENCE/);
 assert.throws(()=>compileProfessionalTemplate({...raw,workspaces:[...raw.workspaces,...raw.workspaces]},["review"],["finanzas"]),/TEMPLATE_WORKSPACE/);
});
