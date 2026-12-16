import { test } from "node:test";
import assert from "node:assert/strict";
import type { TransversalDelivery } from "../../../packages/domain/src/transversal.ts";
import { renderPendingDeliveries, toNotification, SqlDeliveryInbox } from "../../../apps/server/src/engine/transversal/deliveries/index.ts";
import type { DeliveryInbox } from "../../../apps/server/src/engine/transversal/ports.ts";

const sample: TransversalDelivery = {
  deliveryId: "d1", tenantId: "company-a", recipientActorId: "founder",
  humanOrigin: { threadId: "t1", runId: "r1" }, source: { kind: "persona", personaId: "ana" },
  kind: "errand_result", errandId: "e1", summary: "Propuesta pendiente de confirmación",
  receiptId: null, effectState: "uncertain", createdAt: "2026-12-16T12:00:00.000Z", readAt: null
};
test("uncertain remains uncertain in Fast data", () => {
  const data = JSON.parse(renderPendingDeliveries([sample]));
  assert.equal(data.authority, "none");
  assert.match(data.deliveries[0].state, /incierto/);
  assert.equal(data.deliveries[0].source.personaId, "ana");
});
test("notification preserves recipient, tenant and uncertainty", () => {
  const notice = toNotification(sample);
  assert.equal(notice.assignedTo, "founder");
  assert.equal(notice.tenantId, "company-a");
  assert.equal(notice.read, false);
  assert.match(notice.title, /incierto/);
});
test("SQL implementation conforms to frozen port", () => {
  const verify = (inbox: SqlDeliveryInbox): DeliveryInbox => inbox;
  assert.equal(typeof verify, "function");
});
test("durable record, unread and markRead; duplicate event suppression", {todo: "requires Store integration fixture"}, () => {});
test("different actor and tenant denied; real PostgreSQL RLS", {todo: "requires restricted PostgreSQL fixture"}, () => {});
test("500 deliveries, stable ordering and bounded batches", {todo: "requires Store integration fixture"}, () => {});
