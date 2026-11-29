import { readFile, realpath, stat } from "node:fs/promises";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { compileActor } from "../../packages/domain/src/actors/compiler.ts";
async function main() {
  const [rootArg, requestArg] = process.argv.slice(2);
  if(!rootArg || !requestArg || process.argv.length!==4) throw new Error("Usage: pnpm exec tsx scripts/actors/compile.ts <actor-root> <request.json>");
  const root=await realpath(rootArg);
  async function read(path:string) {
    const target=await realpath(resolve(root,path));
    const rel=relative(root,target);
    if(!rel || isAbsolute(rel) || rel===".." || rel.startsWith(".."+sep)) throw new Error("ACTOR_PATH_ESCAPE");
    const info=await stat(target);
    if(!info.isFile() || info.size>262144) throw new Error("ACTOR_FILE_LIMIT");
    return readFile(target);
  }
  const requestInfo=await stat(requestArg);
  if(!requestInfo.isFile() || requestInfo.size>262144) throw new Error("ACTOR_REQUEST_LIMIT");
  const plan=await compileActor(JSON.parse((await read("manifest.json")).toString("utf8")),JSON.parse(await readFile(requestArg,"utf8")),read);
  process.stdout.write(JSON.stringify(plan,null,2)+"\n");
}
main().catch(()=>{process.stderr.write("ACTOR_COMPILE_REJECTED\n");process.exitCode=1;});
