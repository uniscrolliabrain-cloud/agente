// TESTS_CONCURRENCY_V1 — dos usuarios, mismo recurso.
// Ver: docs/audits/04-multi-usuario-concurrente/roadmap.md §8.

import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../apps/server/src/app.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import type { Config } from "../apps/server/src/config.ts";
import { readConfig } from "../apps/server/src/config.ts";

let db: Store;
let server: Awaited<ReturnType<typeof createApp>>;
let token: string;
let directory: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-concurrency-"));
  db = await createStore({ dataDir: join(directory, "db") });
  const config: Config = {
  // TEST_CONFIG_BASE_V1 - Config gano campos obligatorios; se parte del
  // config real y el literal de abajo solo sobreescribe lo que el test necesita.
  ...readConfig(),
    mode: "sample",
    port: 8787,
    host: "127.0.0.1",
    publicUrl: "http://localhost:8787",
    dataDir: directory,
    agentBackend: "sample",
    googleRedirectUri: "http://localhost:8787/api/google/callback",
    allowedOrigins: [],
  };
  server = await createApp(db, config);
  const session = await server.app.request("/api/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  token = (await session.json()).token;
});

after(async () => {
  await server.agent.stop();
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

const headers = () => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" });

test("dos usuarios concurrentes en el mismo thread: uno guarda, el otro recibe 409", async () => {
  // 1. Crear thread.
  const created = await server.app.request("/api/threads", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ title: "Concurrency test" }),
  });
  const thread = await created.json();
  const id = thread.id;

  // 2. Usuario A lee el estado.
  const stateA = await server.app.request(`/api/threads/${id}/state`, { headers: headers() });
  const snapshotA = await stateA.json();

  // 3. Usuario A guarda con expectedUpdatedAt.
  const saveA = await server.app.request(`/api/threads/${id}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({
      messages: [{ id: "m1", role: "user", content: "from A" }],
      expectedUpdatedAt: snapshotA.updatedAt,
    }),
  });
  assert.equal(saveA.status, 200, "usuario A guarda sin conflicto");

  // 4. Usuario B intenta guardar con el MISMO expectedUpdatedAt.
  const saveB = await server.app.request(`/api/threads/${id}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({
      messages: [{ id: "m2", role: "user", content: "from B" }],
      expectedUpdatedAt: snapshotA.updatedAt,
    }),
  });
  assert.equal(saveB.status, 409, "usuario B recibe 409");
  const conflict = await saveB.json();
  assert.match(conflict.error, /Recarga|modificado/i);
});

test("notificaciones dirigidas por userId no llegan a otros", async () => {
  // Crear notificación directa para user-A.
  const created = await server.app.request("/api/agent/notifications/direct", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      userId: "user-A",
      title: "Solo para A",
      body: "Contenido privado",
    }),
  });
  assert.equal(created.status, 201);
  const notif = await created.json();
  assert.equal(notif.assignedTo, "user-A");
});

test("AG08: one authenticated actor cannot simulate two users via presence headers", async () => {
  const created = await server.app.request("/api/threads", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ title: "Presence test" }),
  });
  const thread = await created.json();

  const first = await server.app.request(`/api/threads/${thread.id}/presence`, {
    method: "POST",
    headers: { ...headers(), "x-user-id": "user-A" },
    body: "{}",
  });
  assert.equal(first.status, 200);
  assert.deepEqual((await first.json()).others, []);

  const touch = await server.app.request(`/api/threads/${thread.id}/presence`, {
    method: "POST",
    headers: { ...headers(), "x-user-id": "user-B" },
    body: "{}",
  });
  assert.equal(touch.status, 200);
  const result = await touch.json();
  assert.deepEqual(result.others, []);
});

 test("AG08: simultaneous replacements sharing a revision cannot both commit", async () => {
  const created = await server.app.request("/api/threads", {
    method: "POST", headers: headers(), body: JSON.stringify({ title: "Concurrent CAS" }),
  });
  assert.equal(created.status, 201);
  const thread = await created.json();
  const snapshots = ["a", "b"].map(id => [{ id, role: "user", content: id }]);
  const writes = await Promise.all(snapshots.map(messages =>
    server.app.request(`/api/threads/${thread.id}`, {
      method: "PUT", headers: headers(),
      body: JSON.stringify({ messages, expectedUpdatedAt: thread.updatedAt }),
    })));
  assert.deepEqual(writes.map(r => r.status).sort(), [200, 409]);
  const winner = writes.findIndex(r => r.status === 200);
  const confirmed = await writes[winner].json();
  const state = await server.app.request(`/api/threads/${thread.id}/state`, { headers: headers() });
  assert.equal(state.status, 200);
  const persisted = await state.json();
  assert.deepEqual(persisted.messages, snapshots[winner]);
  assert.equal(persisted.updatedAt, confirmed.updatedAt);
  assert.ok(Date.parse(persisted.updatedAt) > Date.parse(thread.updatedAt));
});

test("AG08: metadata edit and message replacement preserve committed fields or return conflict", async () => {
  const created = await server.app.request("/api/threads", {
    method: "POST", headers: headers(), body: JSON.stringify({ title: "Original" }),
  });
  assert.equal(created.status, 201);
  const thread = await created.json();
  const messages = [{ id: "m", role: "user", content: "persisted" }];
  const [rename, save] = await Promise.all([
    server.app.request(`/api/threads/${thread.id}`, {
      method: "PATCH", headers: headers(), body: JSON.stringify({ title: "Renamed" }),
    }),
    server.app.request(`/api/threads/${thread.id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify({ messages, expectedUpdatedAt: thread.updatedAt }),
    }),
  ]);
  assert.ok([200, 409].includes(rename.status));
  assert.ok([200, 409].includes(save.status));
  assert.ok(rename.status === 200 || save.status === 200);
  const response = await server.app.request(`/api/threads/${thread.id}`, { headers: headers() });
  assert.equal(response.status, 200);
  const current = await response.json();
  assert.equal(current.title, rename.status === 200 ? "Renamed" : "Original");
  assert.deepEqual(current.messages, save.status === 200 ? messages : []);
  assert.equal(current.messageCount, current.messages.length);
  assert.ok(Date.parse(current.updatedAt) > Date.parse(thread.updatedAt));
});


test("AG08: thread presence read and leave require an existing scoped thread", async () => {
  const created = await server.app.request("/api/threads", {
    method: "POST", headers: headers(), body: JSON.stringify({ title: "Presence lifecycle" }),
  });
  assert.equal(created.status, 201);
  const thread = await created.json();
  const base = `/api/threads/${thread.id}/presence`;
  const touch = await server.app.request(base, { method: "POST", headers: headers(), body: "{}" });
  assert.equal(touch.status, 200);
  const read = await server.app.request(base, { headers: headers() });
  assert.equal(read.status, 200);
  assert.deepEqual(await read.json(), { others: [] });
  const leave = await server.app.request(base + "/leave", { method: "POST", headers: headers(), body: "{}" });
  assert.equal(leave.status, 200);
  const missing = "/api/threads/00000000-0000-4000-8000-000000000000/presence";
  assert.equal((await server.app.request(missing, { headers: headers() })).status, 404);
  assert.equal((await server.app.request(missing + "/leave", { method: "POST", headers: headers(), body: "{}" })).status, 404);
});


test("AG08 C04: append preserves prior messages, replays idempotently and rejects conflicting IDs", async () => {
  const created = await server.app.request("/api/threads", {
    method: "POST", headers: headers(), body: JSON.stringify({ title: "Append" }),
  });
  assert.equal(created.status, 201);
  const thread = await created.json();
  const url = `/api/threads/${thread.id}/messages`;
  const append = (messages: unknown[]) => server.app.request(url, {
    method: "POST", headers: headers(), body: JSON.stringify({ messages }),
  });
  const a = { id: "a", role: "user", content: "first" };
  const b = { id: "b", role: "assistant", content: "second" };
  assert.equal((await append([a])).status, 200);
  const second = await append([b]);
  assert.equal(second.status, 200);
  const committed = await second.json();
  const replay = await append([a, b]);
  assert.equal(replay.status, 200);
  assert.equal((await replay.json()).updatedAt, committed.updatedAt);
  assert.equal((await append([{ ...a, content: "altered" }])).status, 409);
  const state = await server.app.request(`/api/threads/${thread.id}`, { headers: headers() });
  assert.equal(state.status, 200);
  const persisted = await state.json();
  assert.deepEqual(persisted.messages, [a, b]);
  assert.equal(persisted.messageCount, 2);
});
