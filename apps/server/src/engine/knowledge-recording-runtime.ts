import { z } from "zod";
import { backgroundFailure } from "../log.ts";
import type { CapabilityContract } from "../../../../packages/domain/src/capability.ts";
import { extractStoredKnowledgeRecording, knowledgeRecordingInputSchema } from "./knowledge-recording.ts";
import type { KnowledgeRecordingResult } from "./knowledge-recording.ts";

export const KNOWLEDGE_RECORDING_CAPABILITY = "extract_knowledge_recording";
export const KNOWLEDGE_RECORDING_TRIGGER = "knowledge-recording-saved";
export const KNOWLEDGE_RECORDING_EVENT = "knowledge.recording.saved";

// External disclosure is an external effect, even though no business action is
// executed. The Gate must authorize it and the runner must own a durable claim.
export const knowledgeRecordingCapability = {
  id: KNOWLEDGE_RECORDING_CAPABILITY, version: "1.0.0", name: "Extract knowledge recording",
  description: "Extract timestamped evidence from an authorized stored recording using Google Gemini.",
  kind: "tool",
  inputs: { schema: z.toJSONSchema(knowledgeRecordingInputSchema) },
  outputs: { source: "object", model: "string", extractionVersion: "integer", extraction: "object" },
  preconditions: [], permissions: [], risk: "medium", cost: {},
  sideEffects: [
    { kind: "read", target: "files", reversible: true },
    { kind: "external_write", target: "google-gemini-recording", reversible: false },
    { kind: "write", target: "rag-sources", reversible: true },
  ],
  idempotency: "at-most-once", retryable: false, compensatable: false,
  // An explicit system policy may allow this exact trigger without an extra
  // review. Human proposals still follow the default external-effect review.
  requiresApproval: false, tags: ["knowledge", "recording"],
} satisfies CapabilityContract;

type Identity = { owner: string; tenantId: string; actorId: string; roleId?: string; taskId?: string };
type Profile = { provider: string; model: string; apiKey: string; baseUrl?: string };
type FilesPort = Parameters<typeof extractStoredKnowledgeRecording>[0];
type Input = z.infer<typeof knowledgeRecordingInputSchema>;

export interface RecordingRuntimePorts {
  files: FilesPort;
  // Must establish the accepted operation and the precise original binding
  // using the trusted task/decision store, not an asserted flag from input.
  verifyOperation(identity: Identity, input: Input): Promise<boolean>;
  profile(tenantId: string): Promise<Profile | undefined>;
  /** Lo extraído vuelve como conocimiento: el texto, con su minuto, queda en las fuentes de la empresa. */
  publish(identity: Identity, input: Input, value: KnowledgeRecordingResult): Promise<void>;
  transport?: typeof fetch;
}

const reject = (code: string): never => {
  throw Object.assign(Error(code), { outcome: "rejected_before_dispatch" });
};

export function knowledgeRecordingExecutor(ports: RecordingRuntimePorts) {
  return {
    async run(ctx: Identity, capabilityId: string, inputs: Record<string, unknown>, key?: { key: string }, signal?: AbortSignal):
      Promise<{ outcome: "confirmed"; value: KnowledgeRecordingResult }> {
      if (capabilityId !== KNOWLEDGE_RECORDING_CAPABILITY || !key?.key || !signal || signal.aborted ||
          !ctx.owner || !ctx.tenantId || !ctx.actorId || !ctx.roleId || !ctx.taskId)
        reject("KNOWLEDGE_RECORDING_GOVERNED_CLAIM_REQUIRED");
      const parsed = knowledgeRecordingInputSchema.safeParse(inputs);
      if (!parsed.success) return reject("KNOWLEDGE_RECORDING_INPUT_INVALID");
      if (!await ports.verifyOperation(ctx, parsed.data)) reject("KNOWLEDGE_RECORDING_OPERATION_DENIED");
      const profile = await ports.profile(ctx.tenantId);
      if (!profile || profile.provider !== "google" ||
          (profile.baseUrl && profile.baseUrl.replace(/\/+$/, "") !== "https://generativelanguage.googleapis.com/v1beta"))
        return reject("KNOWLEDGE_RECORDING_GOOGLE_PROFILE_REQUIRED");
      const value = await extractStoredKnowledgeRecording(ports.files, ctx, parsed.data, profile, signal!, ports.transport);
      // Google ya ha contestado: un fallo al guardar el texto no puede hacer que se envíe otra vez.
      await ports.publish(ctx, parsed.data, value).catch((error: unknown) => backgroundFailure("knowledge recording publish", error));
      return { outcome: "confirmed", value };
    },
  };
}
