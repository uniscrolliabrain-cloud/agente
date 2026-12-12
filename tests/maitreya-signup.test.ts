import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { maitreyaSignupRoutes } from "../apps/server/src/maitreya-signup.ts";
import { personas, profile } from "../apps/server/src/maitreya-seed.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import type { Config } from "../apps/server/src/config.ts";
import { createApp } from "../apps/server/src/app.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";
test("Maitreya seed stays tenant scoped and contains five cloned professionals",()=>{
 assert.equal(profile.tenantId,"maitreya");
 assert.deepEqual(personas.map(x=>x.persona.id),["laia","marcos","pedro","antonio","juan"]);
 assert.ok(personas.every(x=>!x.persona.capabilities.crossTenant && x.sopIds.length===0));
});
test("confirmation link GET cannot create or modify any data",async()=>{
 const db=new Proxy({}, {get(){throw new Error("unexpected db access")}}) as Store;
 const app=maitreyaSignupRoutes(db,{authProvider:"session"} as Config);
 const res=await app.request("/maitreya/confirm?token="+"A".repeat(43));
 assert.equal(res.status,200);
 assert.equal(res.headers.get("cache-control"),"no-store");
 assert.match(await res.text(),/method="post"/);
});
test("private signup rejects unsupported auth provider before accessing DB",async()=>{
 const db=new Proxy({}, {get(){throw new Error("unexpected db access")}}) as Store;
 const app=maitreyaSignupRoutes(db,{authProvider:"supabase"} as Config);
 app.onError((error,c)=>c.json({message:error.message},503));
 const res=await app.request("/maitreya/signup",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
 assert.equal(res.status,503);
 assert.match(await res.text(),/Alta no disponible/);
});

test("public signup verifies a code once, installs five governed professionals and uses normal login", async () => {
  const originalFetch = globalThis.fetch;
  const originalOwner = process.env.MAITREYA_OWNER_EMAIL;
  const originalRecovery = process.env.MAITREYA_RECOVERY_EMAIL;
  const ownerEmail = "founder@example.test";
  const recovery = "recovery@example.test";
  const password = "test-founder-password";
  process.env.MAITREYA_OWNER_EMAIL = ownerEmail;
  process.env.MAITREYA_RECOVERY_EMAIL = recovery;
  let code = "";
  let deliveries = 0;
  globalThis.fetch = async (input, init) => {
    if (String(input) !== "https://api.resend.com/emails") return originalFetch(input, init);
    const message = JSON.parse(String(init?.body)) as { to: string[]; text: string };
    assert.deepEqual(message.to, [recovery]);
    code = message.text.match(/\b\d{6}\b/)?.[0] ?? "";
    deliveries++;
    return Response.json({ id: "fixture-mail" });
  };
  const db = await createStore();
  const dataDir = await mkdtemp(join(tmpdir(), "maitreya-signup-"));
  try {
    const { app } = await createApp(db, testConfig({ dataDir, resendApiKey: "test-key", emailFrom: "hello@example.test" }));
    await db.put("system", "tenant-membership", { id: "another-company", tenantId: "another-company", adminUserId: "other-owner" });
    const post = (path: string, value: unknown) => app.request(path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(value),
    });
    const signupPath = "/api/auth/maitreya/signup";
    const data = { email: ownerEmail, password, confirmation: password, recovery };
    assert.equal((await app.request(signupPath)).status, 200);
    assert.equal((await post(signupPath, { ...data, recovery: "other@example.test" })).status, 422);
    assert.equal(deliveries, 0);
    const sent = await post(signupPath, data);
    assert.equal(sent.status, 200, await sent.clone().text());
    const { challenge } = await sent.json() as { challenge: string };
    assert.match(code, /^\d{6}$/);
    assert.equal(await new UserService(db).getByEmail(ownerEmail), null);
    const confirmPath = "/api/auth/maitreya/confirm";
    const pending = await db.get<{ id: string; expiresAt: number }>("system", "maitreya-signup", "pending");
    assert.ok(pending);
    await db.put("system", "maitreya-signup", { ...pending, expiresAt: Date.now() - 1 });
    assert.equal((await post(confirmPath, { challenge, code })).status, 422);
    await db.put("system", "maitreya-signup", pending);
    const confirmed = await post(confirmPath, { challenge, code });
    assert.equal(confirmed.status, 200, await confirmed.clone().text());
    assert.equal((await post(confirmPath, { challenge, code })).status, 422);
    const user = await new UserService(db).getByEmail(ownerEmail);
    assert.ok(user);
    assert.equal(user.role, "user");
    const membership = await db.get<{ role: string }>(user.id, "user-tenants", "maitreya");
    assert.equal(membership?.role, "owner");
    const team = (await db.list<{ tenantId: string; personaId: string; activation: { enabled: boolean; owners: string[] } }>("system", "persona-instances"))
      .filter(row => row.tenantId === "maitreya");
    assert.deepEqual(team.map(row => row.personaId).sort(), ["antonio", "juan", "laia", "marcos", "pedro"].map(id => "maitreya-" + id));
    assert.ok(team.every(row => row.activation.enabled && row.activation.owners.length === 1 && row.activation.owners[0] === user.id));
    assert.equal((await db.list("maitreya", "actor-activation-receipts")).length, 5);
    assert.equal((await db.get<{ adminUserId: string }>("system", "tenant-membership", "another-company"))?.adminUserId, "other-owner");
    const login = await post("/api/auth/login", { email: ownerEmail, password });
    assert.equal(login.status, 200);
    const { token } = await login.json() as { token: string };
    const roster = await app.request("/api/agent-personas", { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(roster.status, 200, await roster.clone().text());
    const visible = await roster.json() as { tenantId: string; personas: { personaId: string; chatSelectable: boolean }[] };
    assert.equal(visible.tenantId, "maitreya");
    assert.deepEqual(visible.personas.filter(row => row.chatSelectable).map(row => row.personaId).sort(),
      team.map(row => row.personaId).sort());
  } finally {
    globalThis.fetch = originalFetch;
    if (originalOwner === undefined) delete process.env.MAITREYA_OWNER_EMAIL; else process.env.MAITREYA_OWNER_EMAIL = originalOwner;
    if (originalRecovery === undefined) delete process.env.MAITREYA_RECOVERY_EMAIL; else process.env.MAITREYA_RECOVERY_EMAIL = originalRecovery;
    await db.close();
    await rm(dataDir, { recursive: true, force: true });
  }
});
