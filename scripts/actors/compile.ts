import { readFile, realpath, stat, readdir } from "node:fs/promises";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { execFileSync } from "node:child_process";
import { compileFractalIdentityCatalog } from "../../packages/domain/src/actors/fractal.ts";
import { compileActor, compileActorCandidate, type ReadActorSource } from "../../packages/domain/src/actors/compiler.ts";

const LIMIT = 262144;
const decode = (bytes: Uint8Array) => new TextDecoder("utf-8", { fatal: true }).decode(bytes);

async function main() {
  const args = process.argv.slice(2);
  const catalog = args[0] === "--catalog";
  const candidate = args[0] === "--candidate";
  const [rootArg, requestArg] = candidate || catalog ? args.slice(1) : args;
  if (!rootArg || !requestArg || args.length !== (candidate || catalog ? 3 : 2))
    throw new Error("Usage: compile.ts [--candidate] <actor-root> <request.json> | --catalog <fractal-root> <tenant-id>");
  const root = await realpath(rootArg);
  async function read(path: string) {
    const requested = resolve(root, path);
    const target = await realpath(requested);
    const rel = relative(root, target);
    if (!rel || isAbsolute(rel) || rel === ".." || rel.startsWith(".." + sep) || requested !== target)
      throw new Error("ACTOR_PATH_ESCAPE");
    const info = await stat(target);
    if (!info.isFile() || info.size > LIMIT) throw new Error("ACTOR_FILE_LIMIT");
    const bytes = await readFile(target);
    if (bytes.length > LIMIT) throw new Error("ACTOR_FILE_LIMIT");
    return bytes;
  }

  // Resolve provenance from the local Git object database only. No provider,
  // working-tree fallback, shell interpolation or lazy fetch of missing objects.
  const git = (...args: string[]) => execFileSync("git", ["--no-replace-objects", "--literal-pathspecs", "-C", root, ...args], {
    env: { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_TERMINAL_PROMPT: "0" },
    maxBuffer: LIMIT, timeout: 10000, stdio: ["ignore", "pipe", "pipe"],
  });
  const readSource: ReadActorSource = async source => {
    if (decode(git("cat-file", "-t", source.commit)).trim() !== "commit") throw new Error("ACTOR_PROVENANCE_COMMIT");
    const entry = decode(git("ls-tree", "--full-tree", "-z", source.commit, "--", source.path));
    const match = /^(100644|100755) blob ([a-f0-9]{40})\t([^\0]+)\0$/.exec(entry);
    if (!match || match[3] !== source.path || match[2] !== source.blob) throw new Error("ACTOR_PROVENANCE_PATH");
    return { blob: match[2], bytes: git("cat-file", "blob", match[2]) };
  };
  if (catalog) {
    const directory = resolve(root, "manifests");
    if (await realpath(directory) !== directory) throw Error("ACTOR_PATH_ESCAPE");
    const entries = await readdir(directory, { withFileTypes: true });
    if (entries.length > 1000 || entries.some(entry => !entry.isDirectory() || !/^[a-z][a-z0-9-]*$/.test(entry.name)))
      throw Error("FRACTAL_CANDIDATE_DIRECTORY");
    const candidates = [];
    for (const entry of entries.sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
      const readComponent = (path: string) => read("manifests/" + entry.name + "/" + path);
      const manifest = JSON.parse(decode(await readComponent("manifest.json")));
      if (manifest.identityId !== entry.name) throw Error("FRACTAL_MANIFEST_DIRECTORY");
      candidates.push({ manifest, read: readComponent });
    }
    const plan = await compileFractalIdentityCatalog({
      reconciliation: JSON.parse(decode(await read("identity-reconciliation.json"))),
      organization: JSON.parse(decode(await read("organization-candidate.json"))),
      candidates, tenantId: requestArg, readSource,
    });
    process.stdout.write(JSON.stringify(plan, null, 2) + "\n");
    return;
  }
  const requestInfo = await stat(requestArg);
  if (!requestInfo.isFile() || requestInfo.size > LIMIT) throw new Error("ACTOR_REQUEST_LIMIT");
  const requestBytes = await readFile(requestArg);
  if (requestBytes.length > LIMIT) throw new Error("ACTOR_REQUEST_LIMIT");
  const manifest = JSON.parse(decode(await read("manifest.json")));
  const request = JSON.parse(decode(requestBytes));
  const plan = await (candidate ? compileActorCandidate : compileActor)(manifest, request, read, readSource);
  process.stdout.write(JSON.stringify(plan, null, 2) + "\n");
}
main().catch(() => { process.stderr.write("ACTOR_COMPILE_REJECTED\n"); process.exitCode = 1; });
