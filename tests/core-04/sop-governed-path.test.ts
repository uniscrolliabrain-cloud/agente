// Campaign core-20 aspect 04, PS-03 (C14): el catalogo y el compilador de
// patrones usan la misma decision que el executor SOP gobernado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { bootstrapCapabilities } from "../../apps/server/src/engine/capabilities/bootstrap.ts";
import { PatternCatalog } from "../../apps/server/src/engine/execution/pattern-catalog.ts";
import { PatternCompiler } from "../../apps/server/src/engine/execution/pattern-compiler.ts";
import { assertDirectSopStepSupported, isGovernedSopAdapter } from "../../apps/server/src/engine/execution/sop-fence.ts";

async function catalog() {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const all = await registry.list();
  return new PatternCatalog({ list: async () => all, get: async (_t, id) => all.find((c) => c.id === id),
    resolveBundle: async () => ({ capabilities: all, version: 1, publicationDigest: "1".repeat(64) }) });
}

test("C14: every catalog entry's governed path matches what the SOP executor allows", async () => {
  const snapshot = await (await catalog()).snapshot("t");
  for (const entry of snapshot.entries) {
    let allowed: "runner" | "direct" | null;
    if (isGovernedSopAdapter(entry)) allowed = "runner";
    else { try { assertDirectSopStepSupported(entry); allowed = "direct"; } catch { allowed = null; } }
    assert.equal(entry.sopGovernedPath, allowed, entry.capabilityId);
  }
  const byId = new Map(snapshot.entries.map((e) => [e.capabilityId, e]));
  assert.equal(byId.get("prepare_email")?.sopCompatible, true, "syntax is still valid");
  assert.equal(byId.get("prepare_email")?.sopGovernedPath, null, "but the governed executor denies it");
  assert.equal(byId.get("save_artifact")?.sopGovernedPath, "runner");
  assert.equal(byId.get("read_workspace")?.sopGovernedPath, "direct");
});

test("C14: a pattern step the governed executor always denies does not compile", async () => {
  const compiler = new PatternCompiler(await catalog());
  const pattern = (tool: string, version: string) => ({ id: "draft", name: "Draft", root: { kind: "pattern", id: "root", version: 1 },
    timestamp: "2026-12-08T00:00:00.000Z", patterns: [{ id: "root", version: 1,
      parts: [{ kind: "step", capabilityVersion: version, step: { id: "s", title: "S", tool, params: {} } }] }] });
  const versionOf = async (id: string) => (await (await catalog()).snapshot("t")).entries.find((e) => e.capabilityId === id)!.version;
  await assert.rejects(compiler.compile("t", pattern("prepare_email", await versionOf("prepare_email"))), /PATTERN_CAPABILITY_NOT_EXECUTABLE/);
  const ok = await compiler.compile("t", pattern("read_workspace", await versionOf("read_workspace")));
  assert.equal(ok.sop.steps[0]?.tool, "read_workspace");
});
