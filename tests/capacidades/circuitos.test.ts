// CAPACIDADES_CIRCUITOS_V1 (A01, C1): app real + PGlite, sin efectos externos.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { arrancar, EMPRESAS, type Arnes } from "./harness.ts";
import { parseViewEnvelope } from "../../packages/domain/src/view-envelope.ts";

let h: Arnes;
before(async () => { h = await arrancar(); });
after(async () => { if (h) await h.cerrar(); });

test("acciones.aprobar-y-ejecutar: revisión exacta, aislamiento y resultado local persistido", async () => {
  type Proposal = { id: string; hash: string; status: string; result?: string };
  const proposal = await h.json<Proposal>("a", "/api/actions", {
    method: "POST",
    body: { kind: "email.send", data: { to: ["fixture@example.com"], subject: "C1 A01", body: "Solo adaptador sample local." } },
  });
  assert.equal(proposal.status, "awaiting_review");
  const pending = (empresa: "a" | "b") => h.json<Proposal[]>(empresa, "/api/actions/pending");
  assert.ok((await pending("a")).some(x => x.id === proposal.id && x.hash === proposal.hash));
  assert.ok(!(await pending("b")).some(x => x.id === proposal.id));
  const decide = (empresa: "a" | "b", hash: string) => h.pedir(empresa, `/api/actions/${proposal.id}/decide`, {
    method: "POST", body: { decision: "approve", hash },
  });
  assert.equal((await decide("b", proposal.hash)).status, 404);
  assert.equal((await decide("a", "0".repeat(64))).status, 409);
  assert.ok((await pending("a")).some(x => x.id === proposal.id));
  const response = await decide("a", proposal.hash);
  assert.equal(response.status, 200, await response.clone().text());
  const approved = (await response.json()) as Proposal;
  assert.equal(approved.status, "succeeded");
  assert.match(approved.result ?? "", /local sent mail/);
  const replay = await decide("a", proposal.hash);
  assert.equal(replay.status, 200);
  assert.equal(((await replay.json()) as Proposal).status, "succeeded");
  assert.ok(!(await pending("a")).some(x => x.id === proposal.id));
});

test("apps.vista-modulo: sobre de vista real, identidad, procedencia y sin escritura", async () => {
  const request = (empresa: "a" | "b", viewId: string) => h.pedir(empresa, "/api/workspaces/acme-obras/view", {
    method: "POST", body: { viewId },
  });
  for (const empresa of ["a", "b"] as const) {
    const response = await request(empresa, "tablero");
    assert.equal(response.status, 200, await response.clone().text());
    const body = (await response.json()) as { view: unknown };
    const envelope = parseViewEnvelope(body.view);
    assert.ok(envelope);
    assert.equal(envelope.id, "acme-obras:tablero");
    assert.equal(envelope.tenantId, EMPRESAS[empresa]);
    assert.equal(envelope.source.workspaceId, "acme-obras");
    assert.equal(envelope.spec.kind, "board");
    assert.equal(envelope.provenance[0]?.ref, "acme-obras/obras.tablero");
    assert.equal(envelope.freshness.stale, true);
    assert.deepEqual(envelope.permissions.canAct, []);
  }
  assert.equal((await request("a", "no-existe")).status, 404);
});

test("whatsapp.bandeja: mensaje persistido solo en la empresa activa, sin conexión ni envío", async () => {
  const a = await h.json<{ members: { role: string; userId: string }[] }>("a", "/api/company");
  const owner = a.members.find(x => x.role === "owner")?.userId;
  assert.ok(owner);
  // Semilla local en la clave durable real: no simula un envío del proveedor.
  const message = {
    id: "c1-inbox-a", tenantId: EMPRESAS.a, owner, provider: "meta",
    accountId: "fixture-local", from: "34600000000", text: "Consulta de prueba",
    providerMessageId: "fixture-message-1", receivedAt: new Date().toISOString(), status: "received",
  };
  await h.db.put(`${EMPRESAS.a}:${owner}`, "whatsapp-inbox", message);
  type Inbox = { messages: { id: string; text: string; canReply: boolean }[]; nextCursor: string | null };
  const own = await h.json<Inbox>("a", "/api/whatsapp/inbox");
  const other = await h.json<Inbox>("b", "/api/whatsapp/inbox");
  assert.deepEqual(own.messages.map(x => x.id), [message.id]);
  assert.equal(own.messages[0].text, message.text);
  assert.equal(own.messages[0].canReply, false);
  assert.equal(own.nextCursor, null);
  assert.ok(!other.messages.some(x => x.id === message.id));
  assert.equal((await h.server.app.request("/api/whatsapp/inbox")).status, 401);
});
