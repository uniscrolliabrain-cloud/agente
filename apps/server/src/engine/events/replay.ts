// Bounded historical replay. This is not a durable consumer cursor.
import { SYSTEM_EVENT_TYPES, type SystemEvent, type SystemEventType, type EventQuery } from "./types.ts";

export interface ReplayOptions {
  from?: string;
  to?: string;
  types?: string[];
  limit?: number;
}
export interface ReplayResult {
  events: SystemEvent[];
  truncated: boolean;
}

// StoreQuery.recent has a hard limit of 200. Reserve one slot for
// lookahead; never claim completeness merely because the store capped results.
export async function replayEvents(
  query: EventQuery,
  owner: string,
  options: ReplayOptions = {},
): Promise<ReplayResult> {
  const requested = options.limit ?? 1000;
  if (!Number.isSafeInteger(requested) || requested < 1)
    throw Error("EVENT_REPLAY_LIMIT_INVALID");
  const limit = Math.min(requested, 199);
  const known = new Set<string>(SYSTEM_EVENT_TYPES);
  if (options.types?.some(type => !known.has(type)))
    throw Error("EVENT_REPLAY_TYPE_INVALID");
  if (options.types?.length === 0) return { events: [], truncated: false };
  const events = await query.recent(owner, {
    ...(options.from ? { since: options.from } : {}),
    ...(options.to ? { until: options.to } : {}),
    ...(options.types ? { type: options.types as SystemEventType[] } : {}),
    limit: limit + 1,
  });
  return { events: events.slice(0, limit), truncated: events.length > limit };
}
