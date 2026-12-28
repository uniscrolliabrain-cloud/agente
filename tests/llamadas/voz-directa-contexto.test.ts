// VOZ_DIRECTA_V1 - lo que se le cuenta a una voz en directo sale del contexto de siempre, sin dejar rastro ni dar permisos.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { company, TENANT } from "./adelanto-mundo.ts";

test("los apuntes salen de la empresa y de la conversación de verdad", { timeout: 120000 }, async (t) => {
  let v2!: CognitionV2Runtime;
  const identity = CognitionV2Runtime.prototype.identity;
  t.mock.method(CognitionV2Runtime.prototype, "identity", function (this: CognitionV2Runtime, ...input: Parameters<typeof identity>) { v2 = this; return identity.apply(this, input); });
  const { say, counts, owner, tenants } = await company(t, false), thread = "t-" + randomUUID();
  const notes = (extra: object = {}) => runInTenantScope({ tenantId: TENANT } as never, async () => v2.voiceNotes(await v2.identity(TENANT, owner.id, owner.id, "chat"),
    { threadId: thread, words: "", first: true, agent: "agntia-marcos", state: { timeZone: "Europe/Madrid", call: true }, ...extra }));
  await say(thread, "El color del local es turquesa");
  const before = await counts(), first = await notes();
  assert.match(first!.who, /Marcos/); assert.match(first!.who, /Ahora mismo son las/);
  assert.match(first!.facts.join("\n"), /turquesa/);
  const later = await notes({ words: "¿Qué hay de las ventas?", first: false });
  assert.doesNotMatch(later!.facts.join("\n"), /^Persona: El color/m, "la conversación no se repite en cada apunte");
  assert.deepEqual(await counts(), before, "ni turno, ni recibo, ni memoria");
  assert.equal(await notes({ agent: "no-existe" }), null);
  await assert.rejects(v2.identity(TENANT, "otra", owner.id, "chat"), /DENIED/);
  await tenants.removeMembership(owner.id, TENANT);
  await assert.rejects(notes(), "quien deja la empresa no recibe nada");
});
