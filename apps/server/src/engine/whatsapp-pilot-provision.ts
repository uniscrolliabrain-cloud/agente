import { sopSchema } from "../../../../packages/domain/src/sop.ts";
import type { Store } from "../db.ts";
import { CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID } from "../canonical-owner.ts";
import { AppError } from "../errors.ts";
import { UserService } from "../users.ts";

export const WHATSAPP_REVIEW_SOP_ID = "whatsapp-inbound-review-v1";

export function whatsappReviewSop() {
  return sopSchema.parse({
    id: WHATSAPP_REVIEW_SOP_ID,
    name: "Revisar mensaje WhatsApp recibido",
    description: "Recepción y revisión humana, sin envío ni generación automática.",
    category: "Comunicaciones",
    trigger: { type: "api", value: "whatsapp-inbound" },
    allowedTools: ["ask_user"],
    steps: [{ id: "review", title: "Revisar mensaje entrante", tool: "ask_user",
      prompt: "Revisa el mensaje recibido en la bandeja WhatsApp. Confirma cuando esté revisado. Este paso no envía ninguna respuesta." }],
    active: true,
  });
}

function policy(raw: unknown) {
  const parsed = sopSchema.safeParse(raw);
  if (!parsed.success) return null;
  const { createdAt, updatedAt, ...rest } = parsed.data;
  return JSON.stringify(rest);
}

/** Operator-only, dry run by default. Never activates outbound or writes memberships. */
export async function prepareCanonicalWhatsAppPilot(db: Store, phoneNumberId: string, apply = false) {
  if (!/^[0-9]{6,30}$/.test(phoneNumberId)) throw new AppError("Phone Number ID no válido", 422);
  return db.transaction(async tx => {
    const user = await new UserService(tx).getByEmail(CANONICAL_OWNER_EMAIL);
    if (!user?.active) throw new AppError("Owner canónico ausente o inactivo", 409);
    const owner = user.id;
    const tenantId = CANONICAL_TENANT_ID;
    const registry = await tx.get<{ adminUserId?: string; adminEmail?: string }>("system", "tenant-membership", tenantId);
    const primary = await tx.get<{ tenantId?: string }>(owner, "tenant-membership", "default");
    const member = await tx.get<{ tenantId?: string; userId?: string; role?: string }>(owner, "user-tenants", tenantId);
    const state = await tx.get<{ suspended?: boolean }>("system", "tenant-state", tenantId);
    if (!registry || registry.adminUserId !== owner || registry.adminEmail !== CANONICAL_OWNER_EMAIL ||
        primary?.tenantId !== tenantId || !member || member.tenantId !== tenantId ||
        member.userId !== owner || member.role !== "owner" || state?.suspended) {
      throw new AppError("Primero verifica el login y la membership del owner canónico", 409);
    }
    if (user.role !== "admin" && user.setup.sopIds.length && !user.setup.sopIds.includes(WHATSAPP_REVIEW_SOP_ID)) {
      throw new AppError("La SOP no está autorizada en el setup del owner", 409);
    }
    const scope = tenantId + ":" + owner;
    const expected = whatsappReviewSop();
    const check = (raw: unknown) => {
      if (policy(raw) !== policy(expected)) throw new AppError("SOP existente incompatible; no se sobrescribe", 409);
    };
    const prior = await tx.get(scope, "sops", expected.id);
    if (prior) check(prior);
    let created = false;
    if (!prior && apply) {
      const inserted = await tx.insertIfAbsent(scope, "sops", expected);
      created = Boolean(inserted);
      if (!inserted) check(await tx.get(scope, "sops", expected.id));
    }
    return {
      applied: apply, created, sopPresent: Boolean(prior) || apply,
      binding: { provider: "meta" as const, accountId: phoneNumberId, tenantId, owner, sopId: expected.id },
      outboundActivated: false as const,
    };
  });
}
