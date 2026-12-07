// Campaign core-20 aspect 02, PS-04 (T07, T08): una revocación humana corta
// los canales que ya estaban abiertos: el chat Fast sin persona y el SSE de
// notificaciones.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { testConfig } from "../helpers/config.ts";

test("T07: revoking the human mid-stream stops a chat without persona and leaves no completed receipt", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const memberships = new TenantService(db, testConfig());
    await memberships.addMembership("alice", "A", "member");
    await db.put("system", "users", { id: "alice", data: { id: "alice", active: true } });
    let revoked!: () => void;
    const revokedAt = new Promise<void>((r) => { revoked = r; });
    const runtime = new CognitionV2Runtime(db, db, new Set(["A"]), memberships, {
      stream: async (_request, _prompt, _lane, signal, emit) => {
        emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "antes " });
        await revokedAt;
        // Long enough for the 500 ms revocation monitor to observe the change.
        await new Promise((r) => setTimeout(r, 1500));
        signal.throwIfAborted();
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "DESPUES_DE_REVOCAR" });
        emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
        return "antes DESPUES_DE_REVOCAR";
      },
    });
    const input: RunAgentInput = { threadId: "t", runId: randomUUID(), state: {}, context: [], tools: [], forwardedProps: {},
      messages: [{ id: randomUUID(), role: "user", content: "Hola" }] };
    const events: BaseEvent[] = [];
    const done = new Promise<void>((resolve, reject) => runInTenantScope({ tenantId: "A", actorId: "alice" }, () => runtime.chat("alice", input))
      .subscribe({ next: (e) => { events.push(e); if (e.type === EventType.TEXT_MESSAGE_CONTENT) { void memberships.removeMembership("alice", "A").then(() => revoked()); } }, error: reject, complete: () => resolve() }));
    await done;
    assert.ok(!JSON.stringify(events).includes("DESPUES_DE_REVOCAR"), "no output after revocation");
    assert.equal(events.at(-1)?.type, EventType.RUN_ERROR);
    assert.equal((await db.rawQuery("SELECT id FROM cognition_v2_chat_runs WHERE tenant='A' AND state='completed'")).length, 0);
  } finally { await db.close(); }
});

test("T08: the notifications SSE closes when the human loses access", { timeout: 30000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), "agente-sse-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  try {
    await db.put("system", "tenant-membership", { id: "sse-a", tenantId: "sse-a", displayName: "a", createdAt: new Date().toISOString() });
    const users = new UserService(db);
    const user = await users.create({ email: "sse@a.local", password: "contrasena-larga-10", name: "Sse", role: "user" });
    const tenants = new TenantService(db, server.agent.config as never);
    await tenants.setMembership(user.id, "sse-a");
    await tenants.addMembership(user.id, "sse-a", "member");
    const login = await server.app.request("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "sse@a.local", password: "contrasena-larga-10" }),
    });
    const { token } = (await login.json()) as { token: string };
    const res = await server.app.request("/api/notifications/stream", { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(res.status, 200);
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let text = "";
    const readUntil = async (pattern: RegExp, ms: number) => {
      const deadline = Date.now() + ms;
      while (!pattern.test(text) && Date.now() < deadline) {
        const chunk = await Promise.race([reader.read(), new Promise<{ timeout: true }>((r) => setTimeout(() => r({ timeout: true }), deadline - Date.now()))]);
        if ("timeout" in chunk) break;
        if (chunk.done) { text += "\n[closed]"; break; }
        text += decoder.decode(chunk.value, { stream: true });
      }
      return pattern.test(text);
    };
    assert.ok(await readUntil(/event: ready/, 3000));
    await tenants.removeMembership(user.id, "sse-a");
    assert.ok(await readUntil(/event: revoked[\s\S]*\[closed\]/, 10000), `stream kept open after revocation: ${text}`);
  } finally {
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});
