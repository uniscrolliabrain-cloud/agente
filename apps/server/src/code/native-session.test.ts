import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readNativeBinding, readSessionNative, writeNativeBinding } from "./native-session.ts";

const codexId = "01a28f56-1759-7a12-90f3-e84bb4c75a38";

describe("native engine continuity", () => {
  it("binds one Codex thread per session and checkout", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-native-"));
    try {
      const identity = { sessionId: "s1", engine: "codex" as const, checkout: "/workspace/repos/agente" };
      assert.equal(await readNativeBinding(root, identity), undefined);
      await writeNativeBinding(root, { ...identity, nativeId: codexId });
      assert.equal((await readNativeBinding(root, identity))?.nativeId, codexId);
      assert.equal(await readNativeBinding(root, { ...identity, checkout: "/workspace/repos/other" }), undefined);
      assert.equal(await readNativeBinding(root, { ...identity, sessionId: "s2" }), undefined);
      assert.equal((await readSessionNative(root, "s1"))?.checkout, identity.checkout);
    } finally { await rm(root, { recursive: true, force: true }); }
  });

  it("keeps legacy engine records readable but never resumes them as Codex", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-native-"));
    try {
      const directory = join(root, "sessions", "s1");
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, "native.json"), JSON.stringify({ sessionId: "s1", engine: "opencode", checkout: "/r/a", nativeId: "ses_dcbcbbd51ffefpl6krSSpH5Ex8", updatedAt: new Date().toISOString() }));
      assert.equal((await readSessionNative(root, "s1"))?.engine, "opencode");
      assert.equal(await readNativeBinding(root, { sessionId: "s1", engine: "codex", checkout: "/r/a" }), undefined);
    } finally { await rm(root, { recursive: true, force: true }); }
  });

  it("starts fresh instead of trusting a corrupt binding", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-native-"));
    try {
      const directory = join(root, "sessions", "s1");
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, "native.json"), "{not json");
      const identity = { sessionId: "s1", engine: "codex" as const, checkout: "/r/a" };
      assert.equal(await readNativeBinding(root, identity), undefined);
      await writeNativeBinding(root, { ...identity, nativeId: codexId });
      const stored = JSON.parse(await readFile(join(directory, "native.json"), "utf8"));
      assert.equal(stored.nativeId, codexId);
      assert.equal(stored.engine, "codex");
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
