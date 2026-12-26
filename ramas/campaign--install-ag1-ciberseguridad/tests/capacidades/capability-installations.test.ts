import { test } from "node:test";
import assert from "node:assert/strict";
import { readCapabilityPackagePins, buildCapabilityInstallations } from "../../apps/server/src/capability-installations.ts";

const pin = { packageName: "@agntia/ciberseguridad", version: "0.1.0-alpha.2",
  origin: "agntia-ciberseguridad", manifestDigest: "a".repeat(64), artifactDigest: "b".repeat(64) };

test("unconfigured deployment preserves existing bootstrap", () => {
  assert.deepEqual(buildCapabilityInstallations(undefined), []);
  assert.deepEqual(buildCapabilityInstallations("[]"), []);
});
test("pins are closed, unique and include artifact digest", () => {
  assert.deepEqual(readCapabilityPackagePins(JSON.stringify([pin])), [pin]);
  assert.throws(() => readCapabilityPackagePins(JSON.stringify([pin, pin])), /CHILD_PIN_DUPLICATE/);
  assert.throws(() => readCapabilityPackagePins(JSON.stringify([{...pin, artifactDigest: undefined}])));
  assert.throws(() => readCapabilityPackagePins(JSON.stringify([{...pin, tenantId: "default"}])));
});
test("pins do not create authority or dynamically import arbitrary packages", () => {
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([pin])), /CYBER_TRUSTED_DEPENDENCIES_REQUIRED/);
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([{...pin, packageName: "unknown"}])), /CHILD_PACKAGE_UNSUPPORTED/);
});
