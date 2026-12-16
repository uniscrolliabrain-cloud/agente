import type { CognitiveIdentity } from "../../../../../packages/domain/src/cognition-v2.ts";
import type { VoiceSessionV2 } from "./contracts.ts";
import type { VoiceTurnCoordinator } from "./coordinator.ts";
import type { MediaTransportPort } from "./media-transport.ts";

/**
 * C05 adapter for an explicitly injected, verified-in-C06 media transport.
 * The durable coordinator remains authoritative for consent, tenant, role,
 * expiry, and epoch. This class never creates a voice session or calls an LLM.
 *
 * Deliberately NOT installed on HTTP routes yet: mock transport cannot provide
 * real audio/video and production must not report media ready.
 */
function assertBinding(identity: CognitiveIdentity, sessionId: string, session: VoiceSessionV2): void {
  if (session.sessionId !== sessionId || session.tenantId !== identity.tenantId || session.actorId !== identity.actorId ||
      (identity.policyRevision !== undefined && session.policyRevision !== identity.policyRevision))
    throw Error("VOICE_SESSION_DENIED");
}
function sameBinding(a: VoiceSessionV2, b: VoiceSessionV2): boolean {
  return a.sessionId === b.sessionId && a.tenantId === b.tenantId && a.actorId === b.actorId &&
    a.agentId === b.agentId && a.roleId === b.roleId && a.threadId === b.threadId &&
    a.consentReceiptId === b.consentReceiptId && a.contextSnapshotId === b.contextSnapshotId &&
    a.policyRevision === b.policyRevision && a.expiresAt === b.expiresAt;
}
export class VoiceMediaLifecycle {
  constructor(
    private readonly coordinator: Pick<VoiceTurnCoordinator, "inspect" | "interrupt" | "close">,
    private readonly transport: MediaTransportPort,
  ) {}

  async open(identity: CognitiveIdentity, sessionId: string, signal: AbortSignal): Promise<VoiceSessionV2> {
    signal.throwIfAborted();
    const session = await this.coordinator.inspect(identity, sessionId);
    if (!session) throw Error("VOICE_SESSION_NOT_FOUND");
    assertBinding(identity, sessionId, session);
    signal.throwIfAborted();
    // A transport may partially open before rejecting; cleanup covers that case too.
    try {
      await this.transport.open(session, signal);
      signal.throwIfAborted();
      const current = await this.coordinator.inspect(identity, sessionId);
      signal.throwIfAborted();
      if (!current || !sameBinding(session, current) || current.epoch !== session.epoch || current.revision !== session.revision || current.state === "closed" || current.state === "failed") {
        throw Error("VOICE_STALE_EPOCH");
      }
      return current;
    } catch (error) {
      // Cleanup must run even if the request signal was aborted.
      await this.transport.close(sessionId, new AbortController().signal).catch(() => {});
      throw error;
    }
  }

  async interrupt(identity: CognitiveIdentity, sessionId: string, signal: AbortSignal): Promise<VoiceSessionV2> {
    signal.throwIfAborted();
    // Commit epoch fencing before notifying the transport. A transport failure
    // cannot re-authorize a stale media stream.
    const session = await this.coordinator.interrupt(identity, sessionId);
    assertBinding(identity, sessionId, session);
    try {
      await this.transport.interrupt(sessionId, session.epoch, new AbortController().signal);
    } catch (error) {
      // The durable epoch already advanced; fail closed if the old transport cannot fence it.
      await this.transport.close(sessionId, new AbortController().signal).catch(() => {});
      throw error;
    }
    return session;
  }

  async close(identity: CognitiveIdentity, sessionId: string, signal: AbortSignal): Promise<VoiceSessionV2> {
    signal.throwIfAborted();
    // Durable closure is authoritative and precedes best-effort media teardown.
    const session = await this.coordinator.close(identity, sessionId);
    assertBinding(identity, sessionId, session);
    await this.transport.close(sessionId, new AbortController().signal);
    return session;
  }
}
