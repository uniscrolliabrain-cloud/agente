// FEEDBACK_COLLECTOR_V1 - recoge feedback del usuario sobre outcomes.

import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";

export interface FeedbackEntry {
  id: string;
  tenantId: string;
  owner: string;
  goalId?: string;
  taskId?: string;
  /** PULGARES_QUE_ENSENAN_V1 - el mensaje de la persona al que contestaba la respuesta. */ messageId?: string;
  /** La nota que salió de su comentario. */ noteId?: string;
  rating: "useful" | "not_useful" | "neutral";
  comment?: string;
  createdAt: string;
}

export class FeedbackCollector {
  constructor(private readonly db: Store | TenantScopedStore) {}

  // FEEDBACK_COLLECTOR_RECORD_V1
  async record(entry: Omit<FeedbackEntry, "id" | "createdAt"> & { id?: string }): Promise<FeedbackEntry> {
    if (!entry.tenantId?.trim() || !entry.owner?.trim()) throw Error("FEEDBACK_SCOPE_REQUIRED");
    if (!["useful", "not_useful", "neutral"].includes(entry.rating)) throw Error("FEEDBACK_INVALID_RATING");
    const value: FeedbackEntry = {
      ...entry,
      id: entry.id ?? `fb-${randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    await this.db.put(entry.tenantId, "feedback", value);
    return value;
  }

  async listForTenant(tenantId: string): Promise<FeedbackEntry[]> {
    return (await this.db.list<FeedbackEntry>(tenantId, "feedback")).filter(row => row.tenantId === tenantId);
  }

  /** FEEDBACK_AGG_V1 - agrega feedback por goalId/taskId. */
  async aggregate(tenantId: string): Promise<{
    total: number;
    useful: number;
    notUseful: number;
    neutral: number;
  }> {
    const all = await this.listForTenant(tenantId);
    return {
      total: all.length,
      useful: all.filter((f) => f.rating === "useful").length,
      notUseful: all.filter((f) => f.rating === "not_useful").length,
      neutral: all.filter((f) => f.rating === "neutral").length,
    };
  }
}