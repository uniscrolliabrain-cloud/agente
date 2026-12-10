import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { AutomationThreads } from "../../apps/server/src/engine/automation-thread.ts";
import { arrancar, EMPRESAS, type Arnes } from "../capacidades/harness.ts";

let h: Arnes;
let owner: string;

before(async () => {
  h = await arrancar();
  const company = await h.json<{ members: { userId: string; role: string }[] }>("a", "/api/company");
  const member = company.members.find(({ role }) => role === "owner");
  assert.ok(member);
  owner = member.userId;
});

after(async () => { if (h) await h.cerrar(); });

test("cada sesión guarda los hilos y mensajes en el espacio de su empresa", async () => {
  for (const [empresa, title] of [["a", "Agenda A"], ["b", "Agenda B"]] as const) {
    const key = `${EMPRESAS[empresa]}:${owner}`;
    const thread = await h.json<{ id: string }>(empresa, "/api/threads", {
      method: "POST", body: { title },
    });
    const messages = [{ id: "saludo", role: "user", content: title }];
    await h.json(empresa, `/api/threads/${thread.id}`, { method: "PUT", body: { messages } });
    assert.deepEqual((await h.db.list<{ id: string }>(key, "threads")).map(({ id }) => id), [thread.id]);
    assert.deepEqual((await h.db.get<{ messages: unknown[] }>(key, "conversations", thread.id))?.messages, messages);
    const visible = await h.json<{ id: string }[]>(empresa, "/api/threads");
    assert.deepEqual(visible.map(({ id }) => id), [thread.id]);
  }
});

test("cada sesión conserva su propio hilo principal al volver a abrirlo", async () => {
  for (const [empresa, content] of [["a", "Bienvenida A"], ["b", "Bienvenida B"]] as const) {
    const key = `${EMPRESAS[empresa]}:${owner}`;
    const main = await h.json<{ threadId: string; existing: boolean }>(empresa, "/api/main-thread");
    assert.equal(main.existing, false);
    const messages = [{ id: "saludo", role: "user", content }];
    await h.json(empresa, "/api/conversation", { method: "PUT", body: { messages } });
    const conversation = await h.json<{ id: string; messages: unknown[] }>(empresa, "/api/conversation");
    assert.deepEqual(conversation, { id: main.threadId, messages });
    assert.equal((await h.db.get<{ threadId: string }>(key, "conversation-settings", "main"))?.threadId, main.threadId);
    assert.deepEqual(await h.json(empresa, "/api/main-thread"), { threadId: main.threadId, existing: true });
  }
});

test("el hilo de la empresa activa conserva su vínculo de automatización al consultarlo", async () => {
  const thread = await h.json<{ id: string }>("b", "/api/threads", {
    method: "POST", body: { title: "Seguimiento" },
  });
  const links = new AutomationThreads(h.db);
  const scope = { tenantId: EMPRESAS.b, actorId: owner };
  const link = await links.open(scope, { threadId: thread.id, personaId: "laia", automationId: "seguimiento" });
  const visible = await h.json<{ automation: unknown }>("b", `/api/threads/${thread.id}`);
  assert.deepEqual(visible.automation, link);
  assert.equal((await h.pedir("b", `/api/threads/${thread.id}`, { method: "DELETE" })).status, 200);
  assert.equal(await links.get(scope, thread.id), null);
});
