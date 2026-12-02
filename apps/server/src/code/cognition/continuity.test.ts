import { describe, it, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bindCodeSession } from "../continuity.ts";

const identity = { sessionId: "s1", engine: "pi" as const, checkout: "/workspace/repos/agente" };
const scratch = async (t: TestContext) => {
  const root = await mkdtemp(join(tmpdir(), "code-continuity-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
};

describe("CODE session binding", () => {
  it("persists identity privately and tolerates an identical rebind", async t => {
    const root = await scratch(t);
    assert.deepEqual(await bindCodeSession(root, identity), identity);
    assert.deepEqual(await bindCodeSession(root, identity), identity);
    const path = join(root, "sessions", "s1", "identity.json");
    assert.deepEqual(JSON.parse(await readFile(path, "utf8")), identity);
    assert.equal((await stat(path)).mode & 0o777, 0o600);
    assert.equal((await stat(join(root, "sessions", "s1"))).mode & 0o777, 0o700);
  });
  it("refuses to reuse a session for another engine or checkout", async t => {
    const root = await scratch(t);
    await bindCodeSession(root, identity);
    await assert.rejects(bindCodeSession(root, { ...identity, engine: "opencode" }), /CODE_SESSION_BINDING_MISMATCH/);
    await assert.rejects(bindCodeSession(root, { ...identity, checkout: "/workspace/repos/other" }), /CODE_SESSION_BINDING_MISMATCH/);
    assert.deepEqual(JSON.parse(await readFile(join(root, "sessions", "s1", "identity.json"), "utf8")), identity);
  });
  it("rejects an invalid identity before writing anything", async t => {
    const root = await scratch(t);
    await assert.rejects(bindCodeSession(root, { ...identity, sessionId: "../escape" }));
    await assert.rejects(bindCodeSession(root, { ...identity, engine: "shell" }));
    await assert.rejects(bindCodeSession(root, { ...identity, extra: true }));
  });
});
