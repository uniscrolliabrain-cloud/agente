import { cp, mkdir } from "node:fs/promises";

const source = new URL("../vendor/", import.meta.url);
const target = new URL("../dist/vendor/", import.meta.url);
await mkdir(target, { recursive: true });
for (const name of ["dogfooding-02", "agntia-webstudio-capabilities-0.3.0.tgz"]) {
  await cp(new URL(name, source), new URL(name, target), { recursive: true });
}
