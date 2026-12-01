import {z} from "zod";
const digest=z.string().regex(/^[a-f0-9]{64}$/);
const admission=z.strictObject({
 tenantId:z.string().min(1),owner:z.string().min(1),repositoryId:z.string().min(1),
 revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:digest,sessionId:z.uuid(),
 image:z.string().regex(/^[a-z0-9][a-z0-9._:/-]*@sha256:[a-f0-9]{64}$/),
 limits:z.strictObject({memoryMiB:z.number().int().min(128).max(8192),cpus:z.number().min(.25).max(4),pids:z.number().int().min(16).max(512),workspaceMiB:z.number().int().min(64).max(4096)}),
 network:z.literal("none"),dependencyFetch:z.literal("separate_review_required"),productionSecrets:z.literal(false)
});
export type CodeSandboxAdmission=z.infer<typeof admission>;
// Structural validation only. The canonical runner and trusted provider must
// independently authorize, provision, inspect and reconcile the actual resource.
export function parseCodeSandboxAdmission(raw:unknown){return admission.parse(raw);}
