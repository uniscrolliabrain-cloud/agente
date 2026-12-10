import assert from "node:assert/strict";
import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { arrancar, EMPRESAS } from "./harness.ts";

test("reacciones.evento-a-sop: el modo gobernado deniega la admisión sin principal", async (t) => {
  const keys = ["TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "CAPABILITY_RUNNER_PROFILE"];
  const prev = keys.map((key) => process.env[key]);
  t.after(() => {
    keys.forEach((key, index) => {
      if (prev[index] === undefined) delete process.env[key];
      else process.env[key] = prev[index];
    });
  });
  process.env.TENANT_CAPABILITY_BUNDLES = "required";
  process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED = "false";
  process.env.CAPABILITY_RUNNER_PROFILE = "governed_v2";

  const h = await arrancar();
  t.after(() => h.cerrar());
  const { agent } = h.server;
  assert.equal(agent.capabilityMode, "tenant");
  const sop = agencySops.find(({ id }) => id === "revisar-pipeline");
  assert.ok(sop);
  await h.json("a", "/api/sops", { method: "POST", body: sop });

  const tenantId = EMPRESAS.a;
  const ruleId = "mt05-reaccion-sin-principal";
  const eventType = "task.completed";
  const payload = { taskId: "mt05-origen" };
  await agent.reactions.register(tenantId, {
    id: ruleId, tenantId, name: ruleId, enabled: true,
    trigger: { eventType, filter: payload },
    actions: [{ kind: "run_sop", params: { sopId: sop.id } }],
    targets: [{ kind: "user", id: h.ownerId }],
    createdAt: new Date().toISOString(),
  });

  await assert.rejects(
    agent.createTask(tenantId, { kind: "sop", prompt: sop.name, input: { sopId: sop.id } }),
    { message: "TASK_PRINCIPAL_DENIED", status: 403 },
  );
  await agent.reactions.evaluate(tenantId, eventType, payload);
  const deliveries = await agent.db.list<{ ruleId: string }>(tenantId, "reaction-deliveries");
  assert.deepEqual(deliveries.map(({ ruleId }) => ruleId), [ruleId], "la regla sí hizo match");
  assert.deepEqual(await h.db.scanByStatus("tasks", ["queued"]), []);
});
