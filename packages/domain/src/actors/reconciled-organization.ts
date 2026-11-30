import { compileFractalOrganization, fractalOrganizationSchema } from "./fractal.ts";
import { compileIdentityReconciliation } from "./identity-reconciliation.ts";
import { canonical, sha256 } from "./compiler.ts";

/** Join the two editorial sources without deriving permissions or membership. */
export function compileReconciledOrganization(catalog: unknown, catalogDigest: string, organization: unknown, organizationDigest: string) {
  const identities = compileIdentityReconciliation(catalog, catalogDigest);
  const plan = compileFractalOrganization(organization, organizationDigest);
  const source = fractalOrganizationSchema.parse(organization);
  const eligible = new Set(identities.candidates.map(row => row.identityId));
  const quarantined = new Set(identities.quarantined.map(row => row.identityId));
  if (plan.nodes.length !== eligible.size || plan.nodes.some(node => !eligible.has(node.identityId)) ||
      plan.quarantined.length !== quarantined.size || plan.quarantined.some(id => !quarantined.has(id)))
    throw Error("AGNTES_ORGANIZATION_IDENTITY_MISMATCH");
  const descriptions = source.nodes.filter(node => eligible.has(node.identityId)).sort((a,b) => a.identityId < b.identityId ? -1 : a.identityId > b.identityId ? 1 : 0);
  const peers = [...source.peerRelations].sort((a,b) => canonical(a) < canonical(b) ? -1 : canonical(a) > canonical(b) ? 1 : 0);
  return { ...plan, catalogDigest, compositionDigest: sha256(canonical([catalogDigest, organizationDigest])),
    descriptions, peers, authority: "none", installable: false } as const;
}
