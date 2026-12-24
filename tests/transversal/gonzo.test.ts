import assert from "node:assert/strict";
import { test } from "node:test";
import { withWorkName, formerNames } from "../../apps/server/src/engine/agents/personas/work-name.ts";
import { createInterlocutorDirectory } from "../../apps/server/src/engine/transversal/directory/index.ts";
import { PersonaRegistry } from "../../apps/server/src/engine/agents/personas/registry.ts";
import { NAMES } from "../../apps/server/src/engine/agents/personas/professional-brief.ts";
import type { AgentPersona, AgentStats } from "../../packages/domain/src/agent-persona.ts";
import type { CognitiveIdentity } from "../../packages/domain/src/cognition-v2.ts";

const persona = (id: string, displayName: string, role: string) => ({ id, displayName, role, language: "es", peers: [], personality: { tone: "warm", formality: "tu", traits: [], quirks: [] },
  capabilities: {}, values: [], metadata: { identityId: id, revision: 1, digest: "a".repeat(64) } }) as unknown as AgentPersona;

test("lo publicado como Lucas se llama Gonzo y responde a los dos nombres", async () => {
  const registry = new PersonaRegistry(), who = { tenantId: "agntia", actorId: "yo", owner: "yo", purpose: "chat" } as unknown as CognitiveIdentity;
  for (const p of [persona("agntia-lucas", "Lucas", "Creación de videojuegos"), persona("agntia-marcos", "Marcos", "Comercial")])
    registry.register("agntia", p, {} as AgentStats, { enabled: true, owners: ["yo"] });
  assert.equal(registry.get("agntia", "agntia-lucas")?.persona.displayName, "Gonzo");
  assert.equal(registry.resolveIdentity("agntia", "agntia-lucas", { revision: 1, digest: "a".repeat(64) })?.persona.id, "agntia-lucas");
  const directory = createInterlocutorDirectory({ registry, aliases: (_s, id) => formerNames(id), members: () => [{ tenantId: "agntia", actorId: "yo", displayName: "Alfonso", role: "owner", active: true }] });
  for (const name of ["Gonzo", "gonzo", "Lucas"]) {
    const found = await directory.resolve(who, name);
    assert.equal(found.status, "resolved", name);
    if (found.status === "resolved") assert.deepEqual([found.candidate.ref, found.candidate.display.displayName], [{ kind: "persona", personaId: "agntia-lucas" }, "Gonzo"]);
  }
  assert.ok((await directory.names!(who)).includes("Lucas"));
  assert.equal(NAMES.lucas, "Gonzo");
});
test("el cambio de nombre no toca a nadie más ni pisa una publicación nueva", () => {
  assert.equal(withWorkName(persona("agntia-marcos", "Lucas", "x")).displayName, "Lucas");
  assert.equal(withWorkName(persona("agntia-lucas", "Gonzalo", "x")).displayName, "Gonzalo");
});
