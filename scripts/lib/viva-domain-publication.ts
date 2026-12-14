import { assertDomainPublicationScope, validateDomainPublication } from "../../apps/server/src/engine/capabilities/domain-publication.ts";
import type { Store } from "../../apps/server/src/db.ts";
import { compileTenantDomain } from "./viva-domain-plan.ts";

type Plan = ReturnType<typeof compileTenantDomain>;
type Published = {id:string;tenantId:string;version:number;digest:string;plan:Plan};
type PublicationPorts = {
  /** Trusted operator-side authorization, not a field from the manifest. */
  authorize(tenantId:string,digest:string):Promise<void>;
  registered():Promise<readonly unknown[]>;
};

export async function publishTenantDomain(db:Store,input:unknown,approvedDigest:string,ports:PublicationPorts) {
  const initial = compileTenantDomain(input,await ports.registered());
  assertDomainPublicationScope(db,initial.tenantId);
  if (initial.digest !== approvedDigest) throw Error("VIVA_DOMAIN_APPROVAL_MISMATCH");
  await ports.authorize(initial.tenantId,initial.digest);
  return db.transaction(async tx=>{
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",["viva-domain:"+initial.tenantId]);
    const plan = compileTenantDomain(input,await ports.registered());
    if (plan.digest !== approvedDigest || plan.tenantId !== initial.tenantId) throw Error("VIVA_DOMAIN_CHANGED");
    await ports.authorize(plan.tenantId,plan.digest);
    const tenant = plan.tenantId;
    const version = plan.ontology.version;
    const current = await tx.get<Published>(tenant,"domain-publications","active");
    const active = await tx.get<unknown>(tenant,"capability-bundles","active");
    if (current) {
      const historical = await tx.get<unknown>(tenant,"domain-revisions",String(current.version));
      validateDomainPublication(current,active,historical,tenant);
      if (current.version > version) throw Error("VIVA_DOMAIN_VERSION_CONFLICT");
      if (current.version === version) {
        if (current.digest !== plan.digest) throw Error("VIVA_DOMAIN_REVISION_CONFLICT");
        const latest = compileTenantDomain(input,await ports.registered());
        if (latest.digest !== plan.digest) throw Error("VIVA_DOMAIN_CHANGED");
        await ports.authorize(tenant,plan.digest);
        return {tenantId:tenant,version,digest:plan.digest,changed:false,authority:"none" as const};
      }
    } else if (active !== null) throw Error("VIVA_DOMAIN_EXISTING_BUNDLE_UNMANAGED");
    const revision:Published = {id:String(version),tenantId:tenant,version,digest:plan.digest,plan};
    // Validate the exact candidate using the same contract as runtime discovery,
    // before any durable publication is written.
    validateDomainPublication({...revision,id:"active"},plan.capabilityBundle,revision,tenant);
    if (!await tx.insertIfAbsent(tenant,"domain-revisions",revision)) throw Error("VIVA_DOMAIN_REVISION_EXISTS");
    await tx.put(tenant,"domain-publications",{...revision,id:"active"});
    await tx.put(tenant,"capability-bundles",plan.capabilityBundle);
    const latest = compileTenantDomain(input,await ports.registered());
    if (latest.digest !== plan.digest) throw Error("VIVA_DOMAIN_CHANGED");
    await ports.authorize(tenant,plan.digest);
    return {tenantId:tenant,version,digest:plan.digest,changed:true,authority:"none" as const};
  });
}