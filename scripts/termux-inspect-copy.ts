import { inspectRestoredEffects } from "../tests/helpers/termux-restore-effects.ts";
async function main(){const dir=process.argv[2],dsn=process.env.RESTORE_DATABASE_URL;if(!dir||!dsn)throw Error();console.log(JSON.stringify(await inspectRestoredEffects(dsn,dir)));}
main().catch(()=>{console.error("RESTORE_INSPECTION_FAILED");process.exitCode=1});
