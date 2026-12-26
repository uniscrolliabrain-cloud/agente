import { planAvatar } from "../../../packages/avatar-engine/src/plan-avatar.ts";
import { capabilityPackageManifestSchema, type CapabilityPackage } from "../../../packages/domain/src/capability-package.ts";
import { digest } from "./engine/cognition/v2/storage.ts";
import { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";
import type { CapabilityPackagePin } from "./engine/capabilities/package-loader.ts";
const manifest = capabilityPackageManifestSchema.parse({packageName:"@agntia/avatar-engine",version:"0.1.0",contractVersion:1,origin:"uniscrolliabrain-cloud/agntiapro-avatar-engine",capabilities:[{id:"avatar.plan",name:"Planificar avatar",kind:"tool",description:"Valida cantidades de captura y devuelve un plan; no genera un modelo 3D.",inputs:{actorKind:"human|agent",tier:"universal|personal|cinematic",photos:"integer",videos:"integer"},outputs:{status:"string",missing:"array",generationAvailable:"boolean"},sideEffects:[{kind:"read",target:"avatar.capture.requirements",reversible:true}],permissions:["avatar.plan"],risk:"low"}]});
export const avatarPackage: CapabilityPackage = {manifest, executors:{"avatar.plan":async (input,ctx)=>{ctx.signal.throwIfAborted();return {output:planAvatar(input),outcome:"confirmed"};}}};
export const avatarPin: CapabilityPackagePin = {packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest)};
export const avatarInstaller = {native:true as const,install(target:Parameters<typeof installCapabilityPackages>[0],pin:CapabilityPackagePin){return installCapabilityPackages(target,[pin],[avatarPackage]);}};
