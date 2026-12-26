import type {TenantScopedStore} from "../../db-tenant.ts";
import {compileCompositeSetup} from "./code-composite-setup.ts";
import {z} from "zod";
const kind="code_onboarding_plans";
const digest=z.string().regex(/^[a-f0-9]{64}$/);
export class CodeOnboardingPlanStore{
 constructor(private readonly db:Pick<TenantScopedStore,"get"|"insertIfAbsent">,private readonly tenantId:string,private readonly owner:string){}
 async save(inventory:unknown){
  const plan=compileCompositeSetup(inventory);
  if(plan.tenantId!==this.tenantId)throw Error("CODE_PLAN_SCOPE_DENIED");
  const record={id:plan.planDigest,owner:this.owner,inventory:structuredClone(inventory)};
  if(!await this.db.insertIfAbsent(this.owner,kind,record))return this.get(plan.planDigest);
  return plan;
 }
 async get(id:string){
  const raw=await this.db.get(this.owner,kind,digest.parse(id));
  if(!raw)throw Error("CODE_PLAN_NOT_FOUND");
  const record=z.strictObject({id:digest,owner:z.string(),inventory:z.unknown()}).parse(raw);
  const plan=compileCompositeSetup(record.inventory);
  if(record.id!==id||record.owner!==this.owner||plan.tenantId!==this.tenantId||plan.planDigest!==id)throw Error("CODE_PLAN_BINDING_MISMATCH");
  return plan;
 }
}
