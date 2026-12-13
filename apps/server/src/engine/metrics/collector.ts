// METRICS_COLLECTOR_V1 - métricas por tenant.

import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";

export interface Metric {
  tenantId: string;
  name: string;
  value: number;
  tags: Record<string, string>;
  at: string;
}

export class MetricsCollector {
  constructor(private readonly db: Store | TenantScopedStore) {}

  async record(tenantId: string, name: string, value: number, tags: Record<string, string> = {}): Promise<void> {
    if (!Number.isFinite(value)) throw Error("METRIC_VALUE_INVALID");
    const id = randomUUID();
    await this.db.put(tenantId, "metrics", {
      id,
      tenantId,
      name,
      value,
      tags,
      at: new Date().toISOString(),
    });
  }

  async summary(tenantId: string, hours = 24): Promise<Record<string, { count: number; sum: number; avg: number; max: number }>> {
    if (!Number.isFinite(hours) || hours <= 0) throw Error("METRIC_WINDOW_INVALID");
    const since = new Date(Date.now() - hours * 3600000).toISOString();
    const rows = await this.db.list<Metric>(tenantId, "metrics", { limit: 10000 });
    if (rows.length >= 10000) throw Error("METRIC_SUMMARY_COVERAGE_UNKNOWN");
    const byName = new Map<string, { count: number; sum: number; max: number }>();
    for (const row of rows) {
      if (row.tenantId !== tenantId) throw Error("METRIC_TENANT_MISMATCH");
      if (row.at < since) continue;
      if (!Number.isFinite(row.value)) throw Error("METRIC_VALUE_INVALID");
      const existing = byName.get(row.name) ?? { count: 0, sum: 0, max: -Infinity };
      existing.count += 1;
      existing.sum += row.value;
      if (!Number.isFinite(existing.sum)) throw Error("METRIC_SUM_OVERFLOW");
      if (row.value > existing.max) existing.max = row.value;
      byName.set(row.name, existing);
    }
    const out: Record<string, { count: number; sum: number; avg: number; max: number }> = Object.create(null);
    for (const [name, s] of byName) {
      out[name] = {
        count: s.count,
        sum: s.sum,
        avg: s.count > 0 ? s.sum / s.count : 0,
        max: s.max,
      };
    }
    return out;
  }
}