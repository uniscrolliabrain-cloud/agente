import { z } from "zod";
import { agentPersonaSchema, agentArchetypeSchema } from "../agent-persona.ts";

export const actorIdSchema = z.string().max(80).regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
const revision = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const label = z.string().min(1).max(200);
const relativePath = z.string().max(240).regex(/^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*(?:\/[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*)*$/);
export const sourceRefSchema = z.object({
  path: relativePath,
  commit: z.string().regex(/^[a-f0-9]{40}$/),
  blob: z.string().regex(/^[a-f0-9]{40}$/).optional(),
}).strict();
export const componentRefSchema = z.object({
  path: relativePath,
  sha256: digest,
}).strict();
export const actorManifestSchema = z.object({
  schemaVersion: z.literal("1.0"),
  identityId: actorIdSchema,
  revision,
  family: z.enum(["agntia", "generic", "historical"]),
  status: z.enum(["draft", "reviewed", "historical", "conflicted"]),
  displayName: label,
  aliases: z.array(label).max(40),
  archetype: agentArchetypeSchema.optional(),
  provenance: z.array(sourceRefSchema).min(1).max(100),
  components: z.object({
    identity: componentRefSchema,
    professional: componentRefSchema.optional(),
    cognition: componentRefSchema.optional(),
    relationships: componentRefSchema.optional(),
    representation: componentRefSchema.optional(),
    narrative: componentRefSchema.optional(),
  }).strict(),
}).strict();
export const identityComponentSchema = z.object({
  personality: agentPersonaSchema.shape.personality,
  language: agentPersonaSchema.shape.language,
  age: agentPersonaSchema.shape.age,
  gender: agentPersonaSchema.shape.gender,
  values: agentPersonaSchema.shape.values,
}).strict();
export const professionalComponentSchema = z.object({
  role: label,
  responsibilities: z.array(label).max(100),
  domainRefs: z.array(actorIdSchema).max(100),
  capabilityRefs: z.array(actorIdSchema).max(100),
  sopRefs: z.array(actorIdSchema).max(100),
  skillRefs: z.array(actorIdSchema).max(100),
}).strict();
export const cognitionComponentSchema = z.object({
  topics: z.array(label).max(50),
  knowledgeRefs: z.array(actorIdSchema).max(100),
  requestedContextBudget: z.number().int().min(0).max(32000).optional(),
  memoryBoundary: z.literal("tenant-authorized-only"),
  authority: z.literal("none"),
}).strict();
export const relationshipSchema = z.object({
  targetIdentityId: actorIdSchema,
  kind: z.enum(["supervisor","peer","mentor","collaborator","family"]),
  context: z.enum(["professional","narrative"]),
}).strict();
export const relationshipsComponentSchema = z.object({
  relationships: z.array(relationshipSchema).max(200),
}).strict();
export const representationComponentSchema = z.object({
  portrait: componentRefSchema.optional(),
  avatarRef: actorIdSchema.optional(),
  voiceRef: actorIdSchema.optional(),
  motionRef: actorIdSchema.optional(),
  appearance: z.array(label).max(50),
}).strict();
export const narrativeComponentSchema = z.object({
  classification: z.literal("fictional"),
  documents: z.array(componentRefSchema).max(100),
}).strict();
export const actorImportRequestSchema = z.object({
  tenantId: z.string().min(1).max(200),
  personaId: actorIdSchema,
  identityId: actorIdSchema,
  revision,
  digest,
  assignments: z.array(actorIdSchema).max(100),
}).strict();
export type ActorManifest = z.infer<typeof actorManifestSchema>;
export type ActorImportRequest = z.infer<typeof actorImportRequestSchema>;
export type ActorIdentity = z.infer<typeof identityComponentSchema>;
export type ActorProfessional = z.infer<typeof professionalComponentSchema>;
