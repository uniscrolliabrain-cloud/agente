// Cuánto ha gastado una persona en modelos y si ya ha llegado a su tope. Lo miran el chat y las tareas antes de llamar a un modelo.
import type { Store } from "../../db.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";
import { AppError } from "../../errors.ts";
import type { GuardrailService } from "./service.ts";

type Source = "chat" | "task";
interface UsageRow { date: string; source?: string; inputTokens?: number; outputTokens?: number; costEur?: number }
const PAGE = 500, HOUR = 3_600_000;

/** Lee del más nuevo al más viejo y para al pasar de 24 horas: ni relee el histórico ni se deja nada del día. */
export async function recentUsage(db: Pick<Store | TenantScopedStore, "listPaged">, owner: string, source: Source, now = Date.now()) {
  const dayAgo = new Date(now - 24 * HOUR).toISOString(), hourAgo = new Date(now - HOUR).toISOString();
  const used = { tokensToday: 0, costToday: 0, callsThisHour: 0 };
  let cursor: { cursorUpdatedAt: string; cursorId: string } | undefined;
  for (;;) {
    const page = await db.listPaged<UsageRow & { id: string }>(owner, "llm-usage", { limit: PAGE, ...cursor });
    for (const { data } of page) {
      if (data.date <= dayAgo) continue;
      used.tokensToday += (data.inputTokens ?? 0) + (data.outputTokens ?? 0);
      used.costToday += data.costEur ?? 0;
      if (data.source === source && data.date > hourAgo) used.callsThisHour++;
    }
    const last = page.at(-1);
    if (!last || page.length < PAGE || last.data.date <= dayAgo) return used;
    cursor = { cursorUpdatedAt: last.updatedAt, cursorId: last.data.id };
  }
}

/** El aviso para la persona si ha llegado a un tope; nulo si puede seguir. Si la cuenta falla, no se le corta el trabajo. */
export async function quotaReached(db: Store | TenantScopedStore, guardrails: GuardrailService, tenantId: string, owner: string, source: Source): Promise<string | null> {
  try {
    const used = await recentUsage(db, owner, source);
    await guardrails.checkTokens(tenantId, used.tokensToday);
    await guardrails.checkCost(tenantId, used.costToday);
    await guardrails.checkSpeedQuota(tenantId, source === "chat" ? "fast" : "slow", used.callsThisHour);
    return null;
  } catch (error) {
    return error instanceof AppError && error.status === 429 ? error.message : null;
  }
}
