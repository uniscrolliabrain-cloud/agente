import { z } from "zod";

// Pilot scope. Not a new authority: the kernel must admit every effect.
export const codeRepository = "uniscrolliabrain-cloud/agente" as const;
const sha = z.string().regex(/^[0-9a-f]{40}$/);
const digest = z.string().regex(/^[0-9a-f]{64}$/);
const id = z.string().min(1).max(160);
const sessionId = z.uuid();
const scope = z.object({ tenantId: id, owner: id, actorId: id }).strict();
const relativePath = z.string().min(1).max(512).refine((path) =>
  !path.startsWith("/") && !path.includes("\\") && !/[\u0000-\u001f\u007f:]/.test(path) &&
  path.split("/").every((part) => part !== "" && part !== "." && part !== ".." &&
    part.toLowerCase() !== ".git" && part.toLowerCase() !== ".env" &&
    !part.toLowerCase().startsWith(".env.")), "Unsafe repository path");

export const codingSessionSchema = scope.extend({
  id: sessionId,
  repository: z.literal(codeRepository),
  baseRef: z.literal("main"),
  baseSha: sha,
  branch: z.string(),
  status: z.enum(["preparing", "ready", "busy", "expired", "closed", "failed"]),
  expiresAt: z.iso.datetime(),
}).strict().refine((session) => session.branch === codingBranch(session.id), "Branch must belong to session");

export function codingBranch(session: string): string {
  return "agntia-code/" + sessionId.parse(session);
}
export type CodingSession = z.infer<typeof codingSessionSchema>;

const op = { sessionId, operationId: z.uuid() };
export const codingOperationSchema = z.discriminatedUnion("kind", [
  z.object({ ...op, kind: z.literal("status") }).strict(),
  z.object({ ...op, kind: z.literal("read"), path: relativePath }).strict(),
  z.object({ ...op, kind: z.literal("replace"), path: relativePath, expectedSha256: digest, text: z.string().max(256 * 1024) }).strict(),
  z.object({ ...op, kind: z.literal("diff") }).strict(),
  z.object({ ...op, kind: z.literal("test"), profile: z.enum(["typecheck", "unit", "build-server"]) }).strict(),
  z.object({ ...op, kind: z.literal("commit"), message: z.string().trim().min(1).max(500), expectedHead: sha, expectedDiffSha256: digest }).strict(),
  z.object({ ...op, kind: z.literal("push"), expectedHead: sha, expectedRemoteHead: sha.nullable() }).strict(),
]);
export type CodingOperation = z.infer<typeof codingOperationSchema>;
export type CodingPrincipal = z.infer<typeof scope>;

export function bindCodingOperation(storedSession: unknown, authenticatedPrincipal: unknown, proposal: unknown, now: Date) {
  const session = codingSessionSchema.parse(storedSession);
  const principal = scope.parse(authenticatedPrincipal);
  const operation = codingOperationSchema.parse(proposal);
  if (session.id !== operation.sessionId || session.tenantId !== principal.tenantId ||
    session.owner !== principal.owner || session.actorId !== principal.actorId) {
    throw new Error("CODE_SESSION_SCOPE_MISMATCH");
  }
  if (!Number.isFinite(now.getTime()) || session.status !== "ready" || Date.parse(session.expiresAt) <= now.getTime()) {
    throw new Error("CODE_SESSION_UNAVAILABLE");
  }
  return { session, operation };
}

// Provider port only. No implementation, credential, endpoint, or implicit permission.
// Must be called exclusively by a kernel-authorized capability executor with a durable claim.
// Provider must prove checkout scope, enforce realpath/no symlinks and CAS on replace/commit,
// bound output/time/resources, and verify remote head before push (never force-push).
export interface CodingSandboxPort {
  prepare(session: CodingSession, operationId: string): Promise<{ providerSessionId: string; head: string }>;
  execute(bound: ReturnType<typeof bindCodingOperation>, providerSessionId: string): Promise<unknown>;
  close(session: CodingSession, providerSessionId: string, operationId: string): Promise<void>;
}
