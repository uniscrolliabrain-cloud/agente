import { mkdir,copyFile } from "node:fs/promises";
await mkdir(new URL("../dist/vendor/",import.meta.url),{recursive:true});
await copyFile(new URL("../vendor/agntia-webstudio-capabilities-0.2.0.tgz",import.meta.url),new URL("../dist/vendor/agntia-webstudio-capabilities-0.2.0.tgz",import.meta.url));
