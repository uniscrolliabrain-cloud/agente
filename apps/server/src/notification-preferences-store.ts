// Lee las preferencias canónicas por actor y conserva la lectura de registros antiguos.
import { TenantScopedStore } from "./db-tenant.ts";
import type { Store } from "./db.ts";
import { withTenantRls } from "./db-rls.ts";
import { DEFAULT_TENANT_ID } from "./kernel/tenancy/default-resolver.ts";

export const NOTIFICATION_PREFS = "notification-prefs";
type Preferences = { disabled: string[] };

export async function readNotificationPrefs(db: Store | TenantScopedStore, owner: string, tenantId: string): Promise<Preferences> {
  if (db instanceof TenantScopedStore)
    return await db.get<Preferences>(owner, NOTIFICATION_PREFS, tenantId) ??
      (tenantId === DEFAULT_TENANT_ID ? null : await db.get<Preferences>(owner, NOTIFICATION_PREFS, DEFAULT_TENANT_ID)) ??
      { disabled: [] };
  return withTenantRls(db, tenantId, async () =>
    await db.get<Preferences>(`${tenantId}:${owner}`, NOTIFICATION_PREFS, tenantId) ??
    (!db.recordsRls ? await db.get<Preferences>(owner, NOTIFICATION_PREFS, tenantId) : null) ??
    (tenantId === DEFAULT_TENANT_ID ? null : await db.get<Preferences>(`${tenantId}:${owner}`, NOTIFICATION_PREFS, DEFAULT_TENANT_ID)) ??
    { disabled: [] },
  );
}
