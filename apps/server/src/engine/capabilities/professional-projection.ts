import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { AgentRole } from "../../../../../packages/domain/src/agent.ts";
import type { CognitiveIdentity } from "../../../../../packages/domain/src/cognition-v2.ts";
import type { AuthorityGate } from "../authority/gate.ts";
import type { compileProfessionalAssignments } from "./professional-assignments.ts";
import type { reconcileCapabilityInventory } from "./professional-inventory.ts";
import { digest } from "../cognition/v2/storage.ts";

type Inventory = Awaited<ReturnType<typeof reconcileCapabilityInventory>>;
type Assignments = ReturnType<typeof compileProfessionalAssignments>;
type Role = Pick<AgentRole,"id"|"active"|"allowedTools"|"sops">;
/** Structural subset of AG11 InstalledCapabilityEvidence. Pins remain host-side. */
export interface ProfessionalInstallationEvidence {
  packageName:string; nativeId:string; version:string; contractDigest:string; state:"installed";
}
export interface ProfessionalProjectionSubject {
  readonly personaId: string;
  readonly publicationId: string;
  readonly activationRevision: number;
  readonly activationReceiptId: string;
}
export interface ProfessionalProjectionPorts {
  // Host resolves the actor/position/role binding from the current session,
  // never from navigation, prompt text or an LLM-selected identity.
  read(identity:CognitiveIdentity, subject?: ProfessionalProjectionSubject):Promise<{
    tenantId:string; actorId:string; policyRevision:string; positionId:string;
    role:Role; inventory:Inventory; assignments:Assignments;
    installations:readonly ProfessionalInstallationEvidence[];
  }|null>;
  assertAuthorized(identity:CognitiveIdentity, subject?: ProfessionalProjectionSubject):Promise<void>;
  authority:Pick<AuthorityGate,"slowCatalog">;
  /** Optional trusted, tenant-scoped contract reader. No connection or provider probing. */
  readContract?(identity:CognitiveIdentity, nativeId:string):Promise<unknown>;
  // Explicit field-level disclosure decision, independent of proposal eligibility.
  canDisclose(identity:CognitiveIdentity, row:Inventory["rows"][number], subject?: ProfessionalProjectionSubject):Promise<boolean>;
}

export interface ProfessionalProjectionSource extends Pick<ProfessionalProjectionPorts, "assertAuthorized" | "canDisclose" | "readContract"> {
  read(identity: CognitiveIdentity, subject?: ProfessionalProjectionSubject): Promise<Omit<NonNullable<Awaited<ReturnType<ProfessionalProjectionPorts["read"]>>>, "installations"> | null>;
}

/** Bounded descriptive intersection. Catalog presence is only a proposal
 * candidate; absence may mean truncation, not a PDP denial. No dispatch. */
export async function prepareProfessionalProjection(identity:CognitiveIdentity,ports:ProfessionalProjectionPorts, subject?: ProfessionalProjectionSubject){
  const scope=structuredClone(identity);
  const publication = subject ? Object.freeze({ ...subject }) : undefined;
  const read=async()=>{
    await ports.assertAuthorized(scope, publication);
    const raw=await ports.read(scope, publication);
    if(!raw) { await ports.assertAuthorized(scope, publication); return null; }
    const s=structuredClone(raw);
    if(s.tenantId!==scope.tenantId||s.actorId!==scope.actorId||s.policyRevision!==scope.policyRevision||
       s.inventory.tenantId!==scope.tenantId||s.assignments.tenantId!==scope.tenantId||
       !s.role.active||!s.role.id) throw Error("PROFESSIONAL_PROJECTION_SCOPE");
    const {digest:inventoryDigest,...inventory}=s.inventory;
    const {digest:assignmentDigest,...assignments}=s.assignments;
    if(digest(inventory)!==inventoryDigest||digest(assignments)!==assignmentDigest||
       assignments.inventoryDigest!==inventoryDigest)throw Error("PROFESSIONAL_PROJECTION_CHANGED");
    const positions=assignments.assignments.filter(a=>a.positionId===s.positionId);
    if(positions.length!==1)throw Error("PROFESSIONAL_PROJECTION_POSITION");
    const catalog=await ports.authority.slowCatalog(scope.tenantId,scope.actorId,s.role.id);
    const installed=new Map<string,ProfessionalInstallationEvidence>();
    for(const entry of s.installations){
      if(!entry.packageName||!entry.nativeId||!entry.version||entry.state!=="installed"||
        !/^[a-f0-9]{64}$/.test(entry.contractDigest)||installed.has(entry.nativeId))
        throw Error("PROFESSIONAL_INSTALLATION_EVIDENCE_INVALID");
      installed.set(entry.nativeId,entry);
    }
    const rowsById=new Map(inventory.rows.map(r=>[r.id,r]));
    const roleTools=new Set(s.role.allowedTools??[]);
    const rows=[];
    const displayed = new Set<string>();
    for(const a of positions[0].capabilities){
      const r=rowsById.get(a.declarationId);
      if(!r||r.nativeId!==a.nativeId||r.contractDigest!==a.contractDigest||r.status!==a.status)
        throw Error("PROFESSIONAL_PROJECTION_BINDING");
      if(await ports.canDisclose(scope,structuredClone(r),publication) !== true)continue;
      const installation=r.nativeId===null?undefined:installed.get(r.nativeId);
      const installationConfirmed=Boolean(installation&&installation.contractDigest===r.contractDigest&&installation.version===r.contractVersion);
      const candidate=installationConfirmed&&r.status==="registered-in-bundle"&&r.nativeId!==null&&
        roleTools.has(r.nativeId)&&catalog.some(c=>c.kind==="capability"&&c.id===r.nativeId&&c.contractDigest===r.contractDigest);
      const identityKey = r.nativeId && JSON.stringify([r.semantic, r.nativeId, r.contractDigest]);
      if (identityKey && displayed.has(identityKey)) continue;
      if (identityKey) displayed.add(identityKey);
      // Only expose bounded declarative requirements of the exact disclosed, installed,
      // published proposal candidate. Missing metadata is unknown, not a denial or grant.
      let requirements: { requiredInputs: string[]; preconditions: string[]; requiresApproval: boolean; connectionState: "not-confirmed"; omitted: boolean } | undefined;
      if(candidate && r.nativeId && ports.readContract){
        const rawContract=await ports.readContract(scope,r.nativeId);
        if(rawContract!==undefined && rawContract!==null){
          const contract=capabilityContractSchema.parse(rawContract);
          if(contract.id!==r.nativeId||contract.version!==r.contractVersion||digest(contract)!==r.contractDigest)
            throw Error("PROFESSIONAL_REQUIREMENTS_CHANGED");
          const schema=contract.inputs.schema;
          const required=schema && typeof schema==="object" && "required" in schema && Array.isArray(schema.required)
            ? schema.required.filter((v):v is string=>typeof v==="string") : [];
          const inputNames=required.filter(v=>v.length<=200).slice(0,20);
          const preconditions=contract.preconditions.slice(0,10);
          requirements={requiredInputs:inputNames,preconditions,requiresApproval:contract.requiresApproval,
            connectionState:"not-confirmed",omitted:inputNames.length!==required.length||preconditions.length!==contract.preconditions.length};
        }
      }
      rows.push({declarationId:r.id,semantic:r.semantic,nativeId:r.nativeId,
        state:candidate?"proposal-candidate":r.status==="unresolved"?"unresolved":"not-confirmed",
        installationState:installationConfirmed?"installed":"not-confirmed",
        contractDigest:r.contractDigest,...(requirements?{requirements}:{})});
    }
    const bounded=rows.slice(0,20);
    while(bounded.length && Buffer.byteLength(JSON.stringify(bounded),"utf8")>6000) bounded.pop();
    const projection={rows:bounded,omitted:rows.length-bounded.length,authority:"none" as const};
    await ports.assertAuthorized(scope, publication);
    return {projection,revision:digest({s,catalog,projection})};
  };
  const initial=await read();
  if(!initial)return undefined;
  const assertCurrent=async()=>{
    if((await read())?.revision!==initial.revision)throw Error("PROFESSIONAL_PROJECTION_CHANGED");
  };
  await assertCurrent();
  return {projection:initial.projection,assertCurrent};
}
