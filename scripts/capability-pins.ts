import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { validateCapabilityPackage, type CapabilityPackage } from "../packages/domain/src/capability-package.ts";
import { childReleaseArchives, createFinalChildPackage, type FinalChildName } from "../apps/server/src/engine/capabilities/final-child-packages.ts";

// Pin generation builds manifests only. Any attempt to invoke a host port fails.
const unavailable = (): never => { throw Error("PIN_GENERATION_NO_EXECUTION"); };
type Candidate = { name: string; archive?: string; load: () => Promise<CapabilityPackage> };
const candidates: Candidate[] = [
  ...Object.entries(childReleaseArchives).map(([name, file]) => ({ name, archive: `dogfooding-02/${file}`,
    load: () => createFinalChildPackage(name as FinalChildName, {}, true) })),
  { name: "@agntia/google-drive-read", load: async () =>
    (await import("../apps/server/src/engine/capabilities/google-read-package.ts")).createGoogleReadPackage({ resolve: unavailable, current: unavailable }) },
  { name: "@agntia/webstudio-capabilities", archive: "agntia-webstudio-capabilities-0.3.0.tgz", load: async () =>
    (await import("../apps/server/src/engine/capabilities/webstudio-package.ts")).bindWebstudioCompanySource({ get: unavailable }) },
  { name: "@agntia-ventas/sales", archive: "dogfooding-02/agntia-ventas-sales-0.1.0.tgz", load: async () =>
    (await import("../apps/server/src/engine/capabilities/sales-package.ts")).createSalesCapabilityPackage({ resolve: unavailable, current: unavailable }, { calculate: unavailable }) },
  { name: "@agntia/video", archive: "dogfooding-02/agntia-video-0.4.0.tgz", load: async () =>
    (await import("../apps/server/src/engine/capabilities/video-package.ts")).createVideoCapabilityPackage({ preview: unavailable }, unavailable) },
];
const selected = process.argv.slice(2);
const names = selected.length === 0 ? ["@agntia/ciberseguridad", "@agntia/google-drive-read"] : selected;
if (new Set(names).size !== names.length || (names.includes("--all-vendored") && names.length !== 1))
  throw Error("PIN_SELECTION_INVALID");
if (!names.includes("--all-vendored") && names.some((name) => !candidates.some((candidate) => candidate.name === name)))
  throw Error("UNKNOWN_PACKAGE_PIN");
const pins = [];
for (const candidate of candidates.filter(({ name }) => names.includes("--all-vendored") || names.includes(name))) {
  const { manifest } = validateCapabilityPackage(await candidate.load());
  if (manifest.packageName !== candidate.name) throw Error(`PIN_FACTORY_NAME_MISMATCH: ${candidate.name}`);
  pins.push({ packageName: manifest.packageName, version: manifest.version, origin: manifest.origin, manifestDigest: digest(manifest),
    ...(candidate.archive ? { artifactDigest: createHash("sha256").update(readFileSync(resolve(process.cwd(), "vendor", candidate.archive))).digest("hex") } : {}) });
}
process.stdout.write(JSON.stringify(pins, null, 2) + "\n");
