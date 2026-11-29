import { z } from "zod";
import { actorIdSchema, actorManifestSchema, sourceRefSchema } from "./manifest.ts";
import { canonical, sha256, compileActorCandidate, verifyActorSource, type ReadActorSource, type ReadComponent } from "./compiler.ts";

const nodeSchema = z.object({
 identityId: actorIdSchema,
 displayName: z.string().min(1).max(200),
 primaryParent: actorIdSchema.nullable(),
 focus: z.string().min(1).max(200),
 taxonomyCandidates: z.array(z.number().int().min(1).max(18)).max(18),
 workspaceOrdinalCandidates: z.array(z.string().regex(/^(0[1-9]|[12][0-9]|3[0-4])$/)).max(34),
 status: z.enum(["proposed","quarantined-conflict"]),
 authority: z.literal("none"),
 activation: z.literal(false)
}).strict();
const peerSchema = z.object({from:actorIdSchema,to:actorIdSchema,purpose:actorIdSchema,authority:z.literal("none")}).strict();
export const fractalOrganizationSchema = z.object({
 sourceRevision:z.string().regex(/^[a-f0-9]{40}$/),
 status:z.literal("editorial-proposal"),
 nodes:z.array(nodeSchema).min(1).max(1000),
 peerRelations:z.array(peerSchema).max(10000)
}).strict();

export function compileFractalOrganization(raw:unknown, expectedDigest:string) {
 const input=fractalOrganizationSchema.parse(raw);
 const digest=sha256(canonical(input));
 if(digest!==expectedDigest) throw new Error("FRACTAL_DIGEST");
 const map=new Map(input.nodes.map(n=>[n.identityId,n]));
 if(map.size!==input.nodes.length) throw new Error("FRACTAL_DUPLICATE_ID");
 const active=input.nodes.filter(n=>n.status==="proposed");
 const roots=active.filter(n=>n.primaryParent===null);
 if(roots.length!==1) throw new Error("FRACTAL_ROOT");
 for(const n of input.nodes){
  if(new Set(n.taxonomyCandidates).size!==n.taxonomyCandidates.length || new Set(n.workspaceOrdinalCandidates).size!==n.workspaceOrdinalCandidates.length) throw new Error("FRACTAL_DUPLICATE_REFERENCE");
  if(n.status==="quarantined-conflict" && n.primaryParent!==null) throw new Error("FRACTAL_QUARANTINE");
  if(n.status!=="proposed") continue;
  const seen=new Set<string>();
  let current:typeof n|undefined=n;
  while(current){
   if(seen.has(current.identityId)) throw new Error("FRACTAL_CYCLE");
   seen.add(current.identityId);
   if(current.primaryParent===null) break;
   current=map.get(current.primaryParent);
   if(!current || current.status!=="proposed") throw new Error("FRACTAL_PARENT");
  }
 }
 const relations=new Set<string>();
 for(const e of input.peerRelations){
  if(e.from===e.to || map.get(e.from)?.status!=="proposed" || map.get(e.to)?.status!=="proposed") throw new Error("FRACTAL_PEER");
  const key=canonical([e.from,e.to,e.purpose]);
  if(relations.has(key)) throw new Error("FRACTAL_DUPLICATE_PEER");
  relations.add(key);
 }
 return {kind:"fractal-organization-plan",digest,authority:"none",installable:false,root:roots[0].identityId,
 nodes:active.map(n=>({identityId:n.identityId,parent:n.primaryParent,children:active.filter(c=>c.primaryParent===n.identityId).map(c=>c.identityId).sort()})).sort((a,b)=>a.identityId<b.identityId?-1:a.identityId>b.identityId?1:0),
 quarantined:input.nodes.filter(n=>n.status==="quarantined-conflict").map(n=>n.identityId).sort(),
 checksPending:["identity-review","manifest-integrity","semantic-reference-resolution","tenant-authorization","policy-review"]} as const;
}

const reconciliationRowSchema = z.object({
  identityId: actorIdSchema,
  name: z.string().min(1).max(200),
  source: sourceRefSchema.shape.path,
  sourceCommit: sourceRefSchema.shape.commit,
  sourceBlob: z.string().regex(/^[a-f0-9]{40}$/),
  nativeId: actorIdSchema.optional(),
  status: z.enum(["candidate", "historical-candidate", "continuity-candidate", "existing-draft", "conflicted"]),
  parentCandidate: actorIdSchema.nullable(),
  authority: z.literal("none"),
  activation: z.literal(false),
}).strict();
export const fractalIdentityReconciliationSchema = z.object({
  status: z.literal("candidate-not-registered"),
  rows: z.array(reconciliationRowSchema).min(1).max(1000),
  unresolved: z.array(z.object({
    names: z.array(z.string().min(1).max(200)).min(1).max(100),
    decision: z.string().min(1).max(500),
  }).strict()).max(1000),
}).strict();

export type FractalCandidateInput = { manifest: unknown; read: ReadComponent };

// Editorial catalog only. Exact IDs join the two source documents. Legacy
// native IDs and names are recorded as descriptions, never resolved to personas.
export async function compileFractalIdentityCatalog(input: {
  reconciliation: unknown;
  organization: unknown;
  candidates: readonly FractalCandidateInput[];
  tenantId: string;
  readSource: ReadActorSource;
}) {
  const reconciliation = fractalIdentityReconciliationSchema.parse(input.reconciliation);
  const organization = fractalOrganizationSchema.parse(input.organization);
  const tenantId = z.string().min(1).max(200).parse(input.tenantId);
  const organizationPlan = compileFractalOrganization(organization, sha256(canonical(organization)));
  const rows = new Map(reconciliation.rows.map(row => [row.identityId, row]));
  if (rows.size !== reconciliation.rows.length) throw Error("FRACTAL_DUPLICATE_ID");
  if (rows.size !== organization.nodes.length) throw Error("FRACTAL_CATALOG_COVERAGE");
  const manifests = new Map<string, FractalCandidateInput>();
  for (const candidate of input.candidates) {
    const manifest = actorManifestSchema.parse(candidate.manifest);
    if (manifests.has(manifest.identityId)) throw Error("FRACTAL_DUPLICATE_MANIFEST");
    const row = rows.get(manifest.identityId);
    if (!row || row.status !== "candidate" || manifest.family !== "generic" || manifest.status !== "draft")
      throw Error("FRACTAL_CANDIDATE_NOT_ELIGIBLE");
    manifests.set(manifest.identityId, { manifest, read: candidate.read });
  }
  const resolved = [];
  for (const node of [...organization.nodes].sort((a,b) => a.identityId < b.identityId ? -1 : a.identityId > b.identityId ? 1 : 0)) {
    const row = rows.get(node.identityId);
    if (!row) throw Error("FRACTAL_CATALOG_COVERAGE");
    if ((row.status === "conflicted") !== (node.status === "quarantined-conflict")) throw Error("FRACTAL_QUARANTINE_MISMATCH");
    await verifyActorSource({ path: row.source, commit: row.sourceCommit, blob: row.sourceBlob }, input.readSource);
    const candidate = manifests.get(row.identityId);
    if ((row.status === "candidate") !== Boolean(candidate)) throw Error("FRACTAL_CANDIDATE_COVERAGE");
    let candidatePlan;
    if (candidate) {
      const manifest = actorManifestSchema.parse(candidate.manifest);
      // The two historical commits may differ, but the exact source blob
      // must agree. The compiler separately verifies the manifest's own pin.
      if (!manifest.provenance.some(p => p.path === row.source && p.blob === row.sourceBlob))
        throw Error("FRACTAL_MANIFEST_SOURCE_MISMATCH");
      candidatePlan = await compileActorCandidate(manifest, {
        tenantId, personaId: row.identityId, identityId: row.identityId,
        revision: manifest.revision, digest: sha256(canonical(manifest)), assignments: [],
      }, candidate.read, input.readSource);
    }
    resolved.push({
      identityId: row.identityId, name: row.name, source: row.source,
      sourceCommit: row.sourceCommit, sourceBlob: row.sourceBlob,
      legacyNativeId: row.nativeId ?? null, legacyParentCandidate: row.parentCandidate,
      parentIdentityId: node.primaryParent, maturity: row.status,
      resolution: row.status === "conflicted" ? "quarantined" : candidatePlan ? "draft-compiled" : "editorial-only",
      installedPersonaId: null, authority: "none", activation: false,
      ...(candidatePlan ? { candidatePlan } : {}),
    });
  }
  const reconciliationDigest = sha256(canonical(reconciliation));
  const digest = sha256(canonical({ tenantId, reconciliationDigest, organizationDigest: organizationPlan.digest, rows: resolved }));
  return {
    kind: "fractal-identity-catalog", tenantId, digest, reconciliationDigest,
    organizationDigest: organizationPlan.digest, authority: "none", installable: false,
    rows: resolved, quarantined: organizationPlan.quarantined,
    relationships: organization.peerRelations.map(edge => ({ ...edge, authority: "none", verified: false })),
    unresolved: reconciliation.unresolved,
  } as const;
}
