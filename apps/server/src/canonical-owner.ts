import type { Store } from "./db.ts";
import type { TenantService, TenantMembership } from "./engine/tenant.ts";
import { AppError } from "./errors.ts";

// CANONICAL_TENANT_AGNTIA_V1 - la empresa real del fundador es `agntia`
// (clientes/agntia, instalada con bootstrap:agency). `agntia-demo` era la
// empresa de pruebas y ya no existe: mantenerla aqui recreaba un tenant vacio
// en cada login con GitHub y dejaba Agntia Code fuera de la empresa real.
export const CANONICAL_TENANT_ID = "agntia";
export const CANONICAL_TENANT_NAME = "Agntia Pro";
export const CANONICAL_OWNER_EMAIL = "uniscrolliabrain@gmail.com";

export function isCanonicalOwnerEmail(email: string): boolean {
  return email.trim().toLowerCase() === CANONICAL_OWNER_EMAIL;
}

/** Called only after OAuth has verified the GitHub email. Preserve the user ID
 * and historical ACME data; replace the active membership atomically. */
export async function bindCanonicalOwner(
  db: Store,
  tenants: TenantService,
  user: { id: string; email: string },
): Promise<void> {
  if (!user.id || !isCanonicalOwnerEmail(user.email)) {
    throw new AppError("Identidad del owner no autorizada", 403);
  }
  await db.transaction(async (tx) => {
    const registry = await tx.get<{ id: string; adminUserId?: string; adminEmail?: string; createdAt?: string; createdBy?: string }>(
      "system", "tenant-membership", CANONICAL_TENANT_ID,
    );
    if (registry && (registry.adminUserId && registry.adminUserId !== user.id ||
        registry.adminEmail && !isCanonicalOwnerEmail(registry.adminEmail))) {
      throw new AppError(`El tenant ${CANONICAL_TENANT_NAME} ya tiene otra identidad propietaria`, 409);
    }
    const now = new Date().toISOString();
    const membership = await tx.get<TenantMembership>(user.id, "user-tenants", CANONICAL_TENANT_ID);
    const existing = await tx.insertIfAbsent("system", "tenant-membership", {
      id: CANONICAL_TENANT_ID, tenantId: CANONICAL_TENANT_ID, displayName: CANONICAL_TENANT_NAME,
      adminEmail: CANONICAL_OWNER_EMAIL, adminUserId: user.id, createdAt: now,
      updatedAt: now, createdBy: "oauth-canonical-owner",
    });
    if (!existing) {
      const current = await tx.get<{ adminUserId?: string; adminEmail?: string }>("system", "tenant-membership", CANONICAL_TENANT_ID);
      if (!current || current.adminUserId && current.adminUserId !== user.id ||
          current.adminEmail && !isCanonicalOwnerEmail(current.adminEmail)) {
        throw new AppError(`Conflicto de propietario ${CANONICAL_TENANT_NAME}`, 409);
      }
      // Do not claim an existing tenant lacking an explicit ownership record.
      if (!current.adminUserId) throw new AppError("Verifica el propietario del tenant existente", 409);
    }
    await tx.put(user.id, "user-tenants", {
      id: CANONICAL_TENANT_ID, tenantId: CANONICAL_TENANT_ID, userId: user.id,
      role: "owner", createdAt: membership?.createdAt ?? now,
    });
    await tx.put(user.id, "tenant-membership", {
      id: "default", tenantId: CANONICAL_TENANT_ID, updatedAt: now,
    });
    await tx.remove(user.id, "user-tenants", "acme");
  });
  tenants.invalidate(user.id);
}
