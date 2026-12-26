import { readFile } from "node:fs/promises";
import { z } from "zod";
import type { Store } from "./db.ts";
import type { EventBus } from "./engine/events/bus.ts";
import { createScopedActorActivationService } from "./engine/agents/personas/activation.ts";
import { runInTenantScope } from "./tenant-scope.ts";
import { canonical, compileActor, sha256, verifyActorSource, type ReadActorSource, type ReadComponent } from "../../../packages/domain/src/actors/compiler.ts";
import { actorIdSchema, type ActorManifest } from "../../../packages/domain/src/actors/manifest.ts";
import { publishActorIdentity } from "../../../scripts/lib/viva-actor-publication.ts";

interface SignupPublication {
  tenantId: string;
  ownerId: string;
  operationKey: string;
  manifest: ActorManifest;
  read: ReadComponent;
  readSource: ReadActorSource;
  enabled: boolean;
  reason: string;
  via: string;
}

// SIGNUP_ACTOR_PUBLICATION_V1 - a verified owner accepts the reviewed starter roster.
export async function publishSignupActor(db: Store, input: SignupPublication, bus?: EventBus) {
  const { tenantId, ownerId, operationKey, manifest, read, readSource } = input;
  const personaId = manifest.identityId;
  const request = { tenantId, identityId: personaId, personaId, revision: manifest.revision, digest: sha256(canonical(manifest)), assignments: [] };
  const plan = await compileActor(manifest, request, read, readSource);
  const id = sha256(canonical([personaId, manifest.revision, request.digest, personaId]));
  const approvalId = `pmv-founder-publication:${tenantId}:${personaId}`;
  const digest = sha256(canonical({ purpose: "actor-publication", operationKey, plan }));
  if (!await db.insertIfAbsent(tenantId, "actor-import-plans", { id, tenantId, operationKey, plan })) {
    throw Error("SIGNUP_ACTOR_PLAN_EXISTS");
  }
  await db.put("system", "pmv-founder-approvals", {
    id: approvalId, tenantId, ownerId, digest, state: "approved",
    decidedAt: new Date().toISOString(), via: input.via,
  });
  await publishActorIdentity(db, { manifest, request, read, readSource, approvalId, operationKey }, async scope => {
    const approval = await db.get<{ tenantId: string; ownerId: string; digest: string; state: string }>(
      "system", "pmv-founder-approvals", scope.approvalId,
    );
    if (!approval || approval.tenantId !== scope.tenantId || approval.ownerId !== ownerId
      || approval.digest !== scope.digest || approval.state !== "approved") throw Error("PMV_PUBLICATION_NOT_APPROVED");
  });
  if (input.enabled) {
    await runInTenantScope({ tenantId, actorId: ownerId }, async () => {
      const service = createScopedActorActivationService(db, undefined, bus);
      const activation = { publicationId: id, approvalId: `actor-activation:pmv-${personaId}`, enabled: true, owners: [ownerId], sopIds: [] };
      const pending = await service.request(activation, input.reason);
      await service.decide({ owner: ownerId, approvalId: activation.approvalId, digest: pending.payload.digest, decision: "approve" });
      await service.activate(activation);
    });
  }
}

const source = {
  path: "clientes/_template/personas/equipo-inicial.json",
  commit: "a8ba6d284682222039a9fd41da1d067bc376f953",
  blob: "f7dacf9698184404c4cccc3c3effb9248c2361d7",
};
const label = z.string().min(1).max(200);
const starterRosterSchema = z.array(z.object({
  id: actorIdSchema,
  name: label,
  role: label,
  tone: label,
  responsibilities: z.array(label),
  topics: z.array(label),
}).strict()).length(5);

export async function publishStarterTeam(db: Store, tenantId: string, ownerId: string, bus?: EventBus) {
  const bytes = await readFile(new URL(`../../../${source.path}`, import.meta.url));
  const readSource: ReadActorSource = async (ref) => {
    if (ref.path !== source.path || ref.commit !== source.commit) throw Error("SIGNUP_ACTOR_SOURCE_MISSING");
    return { blob: source.blob, bytes };
  };
  await verifyActorSource(source, readSource);
  for (const actor of starterRosterSchema.parse(JSON.parse(bytes.toString("utf8")))) {
    const components = {
      identity: { language: "es", personality: { tone: actor.tone, formality: "tu" } },
      professional: { role: actor.role, responsibilities: actor.responsibilities, domainRefs: [], capabilityRefs: [], sopRefs: [], skillRefs: [] },
      cognition: { topics: actor.topics, knowledgeRefs: [], memoryBoundary: "tenant-authorized-only", authority: "none" },
    };
    const files = new Map(Object.entries(components).map(([name, value]) => [`${name}.json`, Buffer.from(canonical(value))]));
    const component = (path: string) => ({ path, sha256: sha256(files.get(path)!) });
    const manifest: ActorManifest = {
      schemaVersion: "1.0", identityId: actor.id, revision: 1, family: "generic", status: "reviewed",
      displayName: actor.name, aliases: [], provenance: [source],
      components: { identity: component("identity.json"), professional: component("professional.json"), cognition: component("cognition.json") },
    };
    const read: ReadComponent = async (path) => {
      const file = files.get(path);
      if (!file) throw Error("SIGNUP_ACTOR_COMPONENT_MISSING");
      return file;
    };
    await publishSignupActor(db, {
      tenantId, ownerId, operationKey: "op_signup_starter_team", manifest, read, readSource,
      enabled: actor.id === "laia", reason: "Activación inicial de LAIA al confirmar el alta",
      via: "signup-confirmed-starter-team",
    }, bus);
  }
}
