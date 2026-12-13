import {mkdir,copyFile} from "node:fs/promises";
const dest=new URL("../dist/vendor/webstudio-capabilities/",import.meta.url);
await mkdir(dest,{recursive:true});
for(const name of ["audit-html.mjs","index.mjs"])await copyFile(new URL("../vendor/webstudio-capabilities/"+name,import.meta.url),new URL(name,dest));
