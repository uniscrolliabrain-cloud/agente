import { verifyBackupInventory } from "../apps/server/src/backup-integrity.ts";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
async function main(){const dir=process.argv[2];if(!dir)throw Error();await verifyBackupInventory(dir);const m=JSON.parse(await readFile(join(dir,"manifest.json"),"utf8"));if(m.database?.coverage!=="logical_dump"||!m.database?.dumpIncluded)throw Error();console.log(JSON.stringify({verified:true,createdAt:m.createdAt,bytes:m.bytes,serverVersion:m.database.dump.serverVersion,consistency:m.consistency}));}
main().catch(()=>{console.error("COPY_VERIFICATION_FAILED");process.exitCode=1});
