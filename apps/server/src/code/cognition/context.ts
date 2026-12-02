// CODE context selection reuses V1 card rendering without claiming or consuming
// enterprise cards. Only caller-authorized, session-local records are accepted.
import { z } from "zod";
import { cognitionCardSchema } from "../../../../../packages/domain/src/cognition-card.ts";
import { rankCognitionCards } from "../../kernel/cognition/card-store.ts";
import { selectCognitionCards, renderCognitionCards } from "../../engine/context/cognition-cards.ts";

const inputSchema = z.strictObject({
  tenantId: z.string().min(1).max(100),
  owner: z.string().min(1).max(200),
  sessionId: z.string().min(1).max(200),
  now: z.iso.datetime({ offset: true }),
  query: z.string().max(500).optional(),
  cards: z.array(cognitionCardSchema).max(200),
});

export function prepareCodeContext(raw: unknown) {
  const input = inputSchema.parse(raw);
  const now = Date.parse(input.now);
  const scoped = input.cards.filter(card =>
    card.tenantId === input.tenantId && card.owner === input.owner &&
    card.threadId === input.sessionId && card.scope === "thread" &&
    Date.parse(card.provenance.createdAt) <= now
  );
  // The newest revision wins even when it is retired: a superseded card must not
  // resurrect an older body. Cards that cannot be rendered (consumed, retired or
  // expired) are not ambiguous, so they never raise a revision conflict.
  const newest = new Map<string, number>();
  for (const card of scoped) newest.set(card.id, Math.max(card.version, newest.get(card.id) ?? 0));
  const eligible = scoped.filter(card =>
    card.version === newest.get(card.id) && card.status === "proposed" &&
    (!card.provenance.expiresAt || Date.parse(card.provenance.expiresAt) > now)
  );
  const latest = new Map<string, typeof scoped[number]>();
  for (const card of eligible) {
    const previous = latest.get(card.id);
    if (!previous) {
      latest.set(card.id, card);
    } else if (JSON.stringify(previous) !== JSON.stringify(card)) {
      throw Error("CODE_CONTEXT_REVISION_CONFLICT");
    }
  }
  const ranked = rankCognitionCards([...latest.values()].sort((a,b) => a.id.localeCompare(b.id)), { query: input.query, now: input.now });
  const selected = selectCognitionCards(ranked, { limit: 3, tokenBudget: 700 });
  return {
    sessionId: input.sessionId,
    cardRefs: selected.map(card => ({ id: card.id, version: card.version })),
    block: renderCognitionCards(selected, { limit: 3, tokenBudget: 700 }),
  };
}
