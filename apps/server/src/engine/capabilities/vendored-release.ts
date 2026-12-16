import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

function installedPackageRoot(packageName: string, entry: string): string {
  let directory = dirname(fileURLToPath(import.meta.resolve(entry)));
  while (directory !== dirname(directory)) {
    try {
      const metadata = JSON.parse(readFileSync(join(directory, "package.json"), "utf8"));
      if (metadata.name === packageName) return directory;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    directory = dirname(directory);
  }
  throw Error(`CHILD_INSTALLED_PACKAGE_MISSING: ${packageName}`);
}

/** Bind a trusted archive pin to the actual resolved package before loading its factory. */
export function verifyVendoredRelease(packageName: string, archive: string, expected: string | undefined, entry = packageName): string {
  const bytes = readFileSync(new URL(`../../../../../vendor/${archive}`, import.meta.url));
  const measured = createHash("sha256").update(bytes).digest("hex");
  if (measured !== expected) throw Error(`CHILD_ARTIFACT_UNVERIFIED: ${packageName}`);
  const tar = gunzipSync(bytes, { maxOutputLength: 16 * 1024 * 1024 });
  const root = installedPackageRoot(packageName, entry);
  const seen = new Set<string>();
  let ended = false;
  for (let position = 0; position + 512 <= tar.length;) {
    const header = tar.subarray(position, position + 512);
    if (header.every((byte) => byte === 0)) { ended = true; break; }
    const name = header.subarray(0, 100).toString("utf8").split("\0", 1)[0]!;
    const size = header.subarray(124, 136).toString("ascii").split("\0", 1)[0]!.trim();
    const length = /^[0-7]+$/.test(size) ? Number.parseInt(size, 8) : NaN;
    const start = position + 512;
    const file = name.slice("package/".length);
    if (!name.startsWith("package/") || !Number.isSafeInteger(length) || start + length > tar.length ||
        !file.split("/").every((part) => part && part !== "." && part !== ".." && !/[\\\u0000-\u001f]/.test(part)) ||
        seen.has(file) || (header[156] !== 0 && header[156] !== 48))
      throw Error(`CHILD_ARCHIVE_INVALID: ${packageName}`);
    if (!readFileSync(join(root, file)).equals(tar.subarray(start, start + length)))
      throw Error(`CHILD_INSTALLED_BYTES_MISMATCH: ${packageName}/${file}`);
    seen.add(file);
    position = start + Math.ceil(length / 512) * 512;
  }
  if (!ended || !seen.has("package.json")) throw Error(`CHILD_ARCHIVE_INCOMPLETE: ${packageName}`);
  return measured;
}
