import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { EventType } from "@ag-ui/core";
import { createApp } from "../apps/server/src/app.ts";
import { createStore } from "../apps/server/src/db.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";

test("public signup verifies both addresses, creates an isolated owner and activates only LAIA", async (t) => {
  const previous = process.env.SIGNUP_ENABLED;
  process.env.SIGNUP_ENABLED = "true";
  const originalFetch = globalThis.fetch;
  const codes = new Map<string, string>();
  t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input) !== "https://api.resend.com/emails") return originalFetch(input, init);
    const message = JSON.parse(String(init?.body)) as { to: string[]; text: string };
    const code = message.text.match(/\b\d{6}\b/)?.[0];
    assert.ok(code);
    codes.set(message.to[0], code);
    return Response.json({ id: "fixture-mail" });
  });
  const dir = await mkdtemp(join(tmpdir(), "account-signup-"));
  const db = await createStore();
  t.after(async () => {
    if (previous === undefined) delete process.env.SIGNUP_ENABLED;
    else process.env.SIGNUP_ENABLED = previous;
    await db.close();
    await rm(dir, { recursive: true, force: true });
  });
  const prompts: string[] = [];
  const { app, agent } = await createApp(db, testConfig({ dataDir: dir, resendApiKey: "fixture", emailFrom: "test@example.test" }), {
    cognitionProvider: { async stream(_input, prompt, _lane, _signal, emit) {
      prompts.push(prompt);
      emit({ type: EventType.TEXT_MESSAGE_START, messageId: "fixture", role: "assistant" });
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "fixture", delta: "Respuesta gobernada" });
      emit({ type: EventType.TEXT_MESSAGE_END, messageId: "fixture" });
      return "Respuesta gobernada";
    } },
  });
  t.after(() => agent.stop());
  await db.put("system", "tenant-membership", { id: "maitreya", tenantId: "maitreya", adminUserId: "existing-user" });
  const legacyForm = await app.request("/api/auth/maitreya/signup");
  assert.equal(legacyForm.status, 302);
  assert.equal(legacyForm.headers.get("location"), "/?registro=1");
  const users = new UserService(db);
  const request = (path: string, value: unknown, token?: string) => app.request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(value),
  });
  const password = "a-long-test-password";
  const signup = async (email: string, recovery: string) => {
    const res = await request("/api/auth/signup", { email, recovery, password, confirmation: password, name: "Ana", organization: "Maitreya" });
    assert.equal(res.status, 200, await res.clone().text());
    return await res.json() as { challenge: string };
  };
  const email = "owner@example.test", recovery = "recovery@example.test";
  const { challenge } = await signup(email, recovery);
  assert.equal(await users.getByEmail(email), null);
  const recoveryCode = codes.get(recovery)!;
  assert.equal((await request("/api/auth/verify", { challenge, recoveryCode })).status, 422);
  const verification = { challenge, accessCode: codes.get(email), recoveryCode };
  const results = await Promise.all([request("/api/auth/verify", verification), request("/api/auth/verify", verification)]);
  assert.deepEqual(results.map(result => result.status).sort(), [200, 422]);
  const { tenantId } = await results.find(result => result.ok)!.json() as { tenantId: string };
  const user = (await users.getByEmail(email))!;
  assert.equal(user.role, "user");
  assert.equal((await db.get<{ role: string }>(user.id, "user-tenants", tenantId))?.role, "owner");
  assert.notEqual(tenantId, "maitreya");
  assert.equal((await db.get<{ adminUserId: string }>("system", "tenant-membership", "maitreya"))?.adminUserId, "existing-user");
  const login = await request("/api/auth/login", { email, password });
  assert.equal(login.status, 200);
  const { token } = await login.json() as { token: string };
  const headers = { Authorization: `Bearer ${token}` };
  const companyResponse = await app.request("/api/company", { headers });
  assert.equal(companyResponse.status, 200);
  const company = await companyResponse.json() as { members: { userId: string; role: string; active: boolean }[] };
  assert.deepEqual(company.members.map(member => [member.userId, member.role, member.active]), [[user.id, "owner", true]]);
  const list = async () => {
    const res = await app.request("/api/actor-activation", { headers });
    assert.equal(res.status, 200, await res.clone().text());
    const response = await res.json() as { tenantId: string; actors: { displayName: string; publicationId: string; enabled: boolean }[] };
    assert.equal(response.tenantId, tenantId);
    return response.actors;
  };
  const actors = await list();
  assert.deepEqual(actors.map(actor => actor.displayName).sort(), ["Antonio", "Juan", "LAIA", "Marcos", "Pedro"]);
  assert.deepEqual(actors.filter(actor => actor.enabled).map(actor => actor.displayName), ["LAIA"]);
  assert.equal(agent.cognitionV2?.fullTenants?.has(tenantId), false);
  const chat = await app.request("/api/copilotkit/run", { method: "POST", headers: { ...headers, "Content-Type": "application/json", Accept: "text/event-stream" }, body: JSON.stringify({
    threadId: randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: "Hola, LAIA" }],
    tools: [], context: [], state: { personaId: "laia" },
  }) });
  assert.equal(chat.status, 200);
  assert.match(await chat.text(), /Respuesta gobernada/);
  assert.match(prompts.at(-1) ?? "", /"displayName":"LAIA"/);
  const marcos = actors.find(actor => actor.displayName === "Marcos")!;
  const activation = { publicationId: marcos.publicationId, enabled: true, owners: [user.id], sopIds: [], approvalId: "actor-activation:signup-marcos" };
  const proposal = await request("/api/actor-activation/requests", { ...activation, reason: "Activar Marcos" }, token);
  assert.equal(proposal.status, 200, await proposal.clone().text());
  const { payload } = await proposal.json() as { payload: { digest: string } };
  assert.equal((await request("/api/actor-activation/decisions", { owner: user.id, approvalId: activation.approvalId, digest: payload.digest, decision: "approve" }, token)).status, 200);
  assert.equal((await request("/api/actor-activation/apply", activation, token)).status, 200);
  assert.deepEqual((await list()).filter(actor => actor.enabled).map(actor => actor.displayName).sort(), ["LAIA", "Marcos"]);
  const secondEmail = "second@example.test";
  const second = await signup(secondEmail, secondEmail);
  const secondResult = await request("/api/auth/verify", { challenge: second.challenge, recoveryCode: codes.get(secondEmail) });
  assert.equal(secondResult.status, 200, await secondResult.clone().text());
  const secondTenant = (await secondResult.json() as { tenantId: string }).tenantId;
  assert.notEqual(secondTenant, tenantId);
  assert.equal((await app.request("/api/actor-activation", { headers: {...headers, "X-Tenant-Id": secondTenant} })).ok, false);
  const expiredEmail = "expired@example.test";
  const expired = await signup(expiredEmail, expiredEmail);
  const pending = await db.get<{ id: string; expiresAt: number }>("system", "signup-tokens", expired.challenge);
  assert.ok(pending);
  await db.put("system", "signup-tokens", { ...pending, expiresAt: Date.now() - 1 });
  assert.equal((await request("/api/auth/verify", { challenge: expired.challenge, recoveryCode: codes.get(expiredEmail) })).status, 422);
  assert.equal(await users.getByEmail(expiredEmail), null);
});
