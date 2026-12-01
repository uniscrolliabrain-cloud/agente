// CODE context selection reuses V1 card rendering without claiming or consuming
// enterprise cards. Only caller-authorized, session-local records are accepted.
import { z } from "zod";
import { cognitionCardSchema } from "../../../../../packages/domain/src/cognition-card.ts";
import { selectCognitionCards, renderCognitionCards } from "../../engine/context/cognition-cards.ts";

const inputSchema = z.strictObject({
  tenantId: z.string().min(1).max(100),
  owner: z.string().min(1).max(200),
  sessionId: z.string().min(1).max(200),
  now: z.iso.datetime({ offset: true }),
  cards: z.array(cognitionCardSchema).max(200),
});

export function prepareCodeContext(raw: unknown) {
  const input = inputSchema.parse(raw);
  const now = Date.parse(input.now);
  const eligible = input.cards.filter(card =>
    card.tenantId === input.tenantId && card.owner === input.owner &&
    card.threadId === input.sessionId && card.scope === "thread" &&
    card.status === "proposed" && Date.parse(card.provenance.createdAt) <= now &&
    (!card.provenance.expiresAt || Date.parse(card.provenance.expiresAt) > now)
  );
  const latest = new Map<string, typeof eligible[number]>();
  for (const card of eligible) {
    const previous = latest.get(card.id);
    if (!previous || previous.version < card.version) latest.set(card.id, card);
    else if (previous.version === card.version && JSON.stringify(previous) !== JSON.stringify(card)) {
      throw Error("CODE_CONTEXT_REVISION_CONFLICT");
    }
  }
  const ranked = [...latest.values()].sort((a,b) =>
    b.confidence - a.confidence ||
    Date.parse(b.provenance.createdAt) - Date.parse(a.provenance.createdAt) ||
    a.id.localeCompare(b.id)
  );
  const selected = selectCognitionCards(ranked, { limit: 3, tokenBudget: 700 });
  return {
    sessionId: input.sessionId,
    cardRefs: selected.map(card => ({ id: card.id, version: card.version })),
    block: renderCognitionCards(selected, { limit: 3, tokenBudget: 700 }),
  };
}
