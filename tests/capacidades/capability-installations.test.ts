import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildCapabilityInstallations,
  type CapabilityInstallation,
} from "../../apps/server/src/capability-installations.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";

const manifestPin = {
  packageName: "@agntia/test",
  version: "1.0.0",
  origin: "test-child",
  manifestDigest: "a".repeat(64),
};
const pin = { ...manifestPin, artifactDigest: "b".repeat(64) };

test("startup selects only pinned installers and passes their runtime target and pin", async () => {
  const target: Parameters<CapabilityInstallation["install"]>[0] = {
    registry: new CapabilityRegistry(),
    executors: new Map(),
  };
  const installers = new Map([
    [pin.packageName, {
      install: async (actualTarget: typeof target, actualPin: typeof manifestPin) => {
        assert.equal(actualTarget, target);
        assert.deepEqual(actualPin, pin);
        return ["test.read"];
      },
    }],
  ]);
  assert.deepEqual(buildCapabilityInstallations(undefined, installers), []);
  const [installation] = buildCapabilityInstallations(JSON.stringify([pin]), installers);
  assert.equal(installation?.packageName, pin.packageName);
  assert.deepEqual(await installation?.install(target), ["test.read"]);
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([manifestPin]), installers),
    /CHILD_ARTIFACT_DIGEST_REQUIRED/);
});

test("startup rejects unknown and duplicate pins", () => {
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([pin])), /CHILD_PACKAGE_UNSUPPORTED/);
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([pin, pin])), /CHILD_PIN_DUPLICATE/);
});
