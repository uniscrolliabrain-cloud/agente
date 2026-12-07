import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { bindCanonicalOwner, CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { prepareCanonicalWhatsAppPilot, WHATSAPP_REVIEW_SOP_ID } from "../apps/server/src/engine/whatsapp-pilot-provision.ts";
import { testConfig } from "./helpers/config.ts";

test("WhatsApp pilot requires canonical owner, plans without writes, installs review-only SOP", async () => {
  const db = await createStore();
  try {
    const user = await new UserService(db).create({ email: CANONICAL_OWNER_EMAIL, name: "Owner", password: "test-owner-password", role: "user" });
    const tenants = new TenantService(db, testConfig());
    await assert.rejects(prepareCanonicalWhatsAppPilot(db, "123456789", true));
    await bindCanonicalOwner(db, tenants, user);
    const scope = CANONICAL_TENANT_ID + ":" + user.id;
    assert.equal((await prepareCanonicalWhatsAppPilot(db, "123456789")).sopPresent, false);
    assert.equal(await db.get(scope, "sops", WHATSAPP_REVIEW_SOP_ID), null);
    const applied = await prepareCanonicalWhatsAppPilot(db, "123456789", true);
    assert.equal(applied.created, true);
    assert.equal(applied.binding.owner, user.id);
    assert.equal(applied.binding.tenantId, CANONICAL_TENANT_ID);
    assert.equal(applied.outboundActivated, false);
    const stored = await db.get<{ id: string; allowedTools: string[]; steps: { tool: string }[] }>(scope, "sops", WHATSAPP_REVIEW_SOP_ID);
    assert.deepEqual(stored?.allowedTools, ["ask_user"]);
    assert.deepEqual(stored?.steps.map(s=>s.tool), ["ask_user"]);
    assert.equal((await prepareCanonicalWhatsAppPilot(db, "123456789", true)).created, false);
    assert.equal(await db.get("acme:" + user.id, "sops", WHATSAPP_REVIEW_SOP_ID), null);
    await db.put(scope, "sops", { ...stored!, active: false });
    await assert.rejects(prepareCanonicalWhatsAppPilot(db, "123456789", true));
  } finally { await db.close(); }
});
