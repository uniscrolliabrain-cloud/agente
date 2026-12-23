import { EventType, type BaseEvent } from "@ag-ui/core";

/** Provider events are untrusted. Only minimal assistant text may cross to clients. */
export function publicTextEvent(event: BaseEvent): BaseEvent | null {
  if (event.type !== EventType.TEXT_MESSAGE_START && event.type !== EventType.TEXT_MESSAGE_CONTENT && event.type !== EventType.TEXT_MESSAGE_END) return null;
  if (!("messageId" in event) || typeof event.messageId !== "string" || !event.messageId || event.messageId.length > 1024) throw Error("INVALID_PUBLIC_TEXT_EVENT");
  // Rebuild rather than forward: rawEvent, metadata and arbitrary fields can contain private reasoning.
  if (event.type === EventType.TEXT_MESSAGE_START) {
    if (!("role" in event) || event.role !== "assistant") throw Error("INVALID_PUBLIC_TEXT_EVENT");
    return { type: EventType.TEXT_MESSAGE_START, messageId: event.messageId, role: "assistant" };
  }
  if (event.type === EventType.TEXT_MESSAGE_END) return { type: EventType.TEXT_MESSAGE_END, messageId: event.messageId };
  if (!("delta" in event) || typeof event.delta !== "string" || !event.delta || event.delta.length > 16000) throw Error("INVALID_PUBLIC_TEXT_EVENT");
  return { type: EventType.TEXT_MESSAGE_CONTENT, messageId: event.messageId, delta: event.delta };
}

const toolId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_.:-]{1,200}$/.test(value);
/** That a tool is being used, and whether it worked. What was asked and what it answered never cross. */
export function publicToolEvent(event: BaseEvent): BaseEvent | null {
  if (event.type !== EventType.TOOL_CALL_START && event.type !== EventType.TOOL_CALL_END && event.type !== EventType.TOOL_CALL_RESULT) return null;
  const { toolCallId, toolCallName, messageId, content } = event as BaseEvent & Record<string, unknown>;
  if (!toolId(toolCallId)) throw Error("INVALID_PUBLIC_TOOL_EVENT");
  if (event.type === EventType.TOOL_CALL_END) return { type: event.type, toolCallId } as BaseEvent;
  if (event.type === EventType.TOOL_CALL_START) {
    if (!toolId(toolCallName)) throw Error("INVALID_PUBLIC_TOOL_EVENT");
    return { type: event.type, toolCallId, toolCallName } as BaseEvent;
  }
  if (!toolId(messageId) || (content !== TOOL_OK && content !== TOOL_FAILED)) throw Error("INVALID_PUBLIC_TOOL_EVENT");
  return { type: event.type, messageId, toolCallId, role: "tool", content } as BaseEvent;
}
export const TOOL_OK = '{"ok":true}', TOOL_FAILED = '{"ok":false}';
export const publicProviderEvent = (event: BaseEvent): BaseEvent | null => publicTextEvent(event) ?? publicToolEvent(event);

/** Expand AG-UI compact text chunks while rebuilding the same public contract. */
export class PublicTextStream {
  private chunkId?: string;
  push(event: BaseEvent): BaseEvent[] {
    if (event.type === EventType.TEXT_MESSAGE_CHUNK) {
      if ("role" in event && event.role !== undefined && event.role !== "assistant") throw Error("INVALID_PUBLIC_TEXT_EVENT");
      const id = "messageId" in event && event.messageId !== undefined ? event.messageId : this.chunkId;
      const start = publicTextEvent({ type: EventType.TEXT_MESSAGE_START, messageId: id, role: "assistant" } as BaseEvent)!;
      const content = "delta" in event && event.delta !== undefined && event.delta !== ""
        ? publicTextEvent({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: id, delta: event.delta } as BaseEvent) : null;
      const out: BaseEvent[] = [];
      if (id !== this.chunkId) {
        out.push(...this.finish(), start);
        this.chunkId = id as string;
      }
      if (content) out.push(content);
      return out;
    }
    const tool = publicToolEvent(event);
    // The words said before using a tool are their own message.
    if (tool) return [...this.finish(), tool];
    const safe = publicTextEvent(event);
    if (!safe) return [];
    if (safe.type === EventType.TEXT_MESSAGE_START) return [...this.finish(), safe];
    if (safe.type === EventType.TEXT_MESSAGE_END && this.chunkId) {
      if (!("messageId" in safe) || safe.messageId !== this.chunkId) throw Error("INVALID_PUBLIC_TEXT_EVENT");
      this.chunkId = undefined;
    }
    return [safe];
  }
  finish(): BaseEvent[] {
    if (!this.chunkId) return [];
    const end = { type: EventType.TEXT_MESSAGE_END, messageId: this.chunkId };
    this.chunkId = undefined;
    return [end];
  }
}
