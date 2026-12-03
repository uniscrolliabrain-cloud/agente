import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { canonical, sha256, compileActor, compileActorCandidate } from "../packages/domain/src/actors/compiler.ts";
import { actorManifestSchema } from "../packages/domain/src/actors/manifest.ts";
import { publishActorIdentity } from "../scripts/lib/viva-actor-publication.ts";
import type { Store } from "../apps/server/src/db.ts";

function fixture() {
  const source = Buffer.from("pinned source");
  const blob = createHash("sha1").update("blob " + source.length + "\0").update(source).digest("hex");
  const assets = new Map<string, Buffer>();
  function ref(path: string, value: unknown) {
    const bytes = Buffer.from(JSON.stringify(value));
    assets.set(path, bytes);
    return { path, sha256: sha256(bytes) };
  }
  const portrait = ref("portrait.json", { illustration: true });
  const document = ref("story.json", { fictional: true });
  const manifest = actorManifestSchema.parse({
    schemaVersion: "1.0", identityId: "fractal-test", revision: 1,
    family: "generic", status: "reviewed", displayName: "Actor test", aliases: [],
    provenance: [{ path: "source/persona.json", commit: "a".repeat(40), blob }],
    components: {
      identity: ref("identity.json", { personality: { tone: "Claro" } }),
      professional: ref("professional.json", { role: "Asistente", responsibilities: [], domainRefs: [], capabilityRefs: [], sopRefs: [], skillRefs: [] }),
      representation: ref("representation.json", { portrait, appearance: [] }),
      narrative: ref("narrative.json", { classification: "fictional", documents: [document] }),
    },
  });
  const request = () => ({ tenantId: "tenant-a", personaId: "fractal-test", identityId: manifest.identityId,
    revision: manifest.revision, digest: sha256(canonical(manifest)), assignments: [] });
  const read = async (path: string) => {
    const bytes = assets.get(path);
    if (!bytes) throw Error("missing asset");
    return bytes;
  };
  const readSource = async () => ({ blob, bytes: source });
  return { manifest, request, read, readSource, assets, blob };
}

test("actor import is deterministic and has no activation or authority", async () => {
  const f = fixture();
  const plan = await compileActor(f.manifest, f.request(), f.read, f.readSource);
  assert.deepEqual(plan, await compileActor(f.manifest, f.request(), f.read, f.readSource));
  assert.equal(plan.authority, "none");
  assert.equal(plan.installable, false);
  assert.deepEqual(plan.activation, { enabled: false, owners: [], sopIds: [] });
  assert.deepEqual(plan.persona.capabilities.domains, []);
  assert.deepEqual(plan.provenance, f.manifest.provenance);
});

test("rejects invalid revision, identity, digest, path, duplicate aliases and assignments", async () => {
  const f = fixture();
  for (const request of [{ ...f.request(), revision: 2 }, { ...f.request(), identityId: "other" }])
    await assert.rejects(compileActor(f.manifest, request, f.read, f.readSource), /ACTOR_REVISION_MISMATCH/);
  await assert.rejects(compileActor(f.manifest, { ...f.request(), digest: "0".repeat(64) }, f.read, f.readSource), /ACTOR_DIGEST_MISMATCH/);
  await assert.rejects(compileActor({ ...f.manifest, revision: 0 }, f.request(), f.read, f.readSource));
  await assert.rejects(compileActor({ ...f.manifest, components: { ...f.manifest.components, identity: { path: "../identity.json", sha256: "0".repeat(64) } } }, f.request(), f.read, f.readSource));
  await assert.rejects(compileActor(f.manifest, { ...f.request(), assignments: ["user-a", "user-a"] }, f.read, f.readSource), /ACTOR_DUPLICATE_ASSIGNMENT/);
  f.manifest.aliases = ["Alias", " alias "];
  await assert.rejects(compileActor(f.manifest, f.request(), f.read, f.readSource), /ACTOR_DUPLICATE_ALIAS/);
});

test("pinned provenance requires reader, blob and actual bytes", async () => {
  const f = fixture();
  await assert.rejects(compileActor(f.manifest, f.request(), f.read), /ACTOR_PROVENANCE_READER_REQUIRED/);
  await assert.rejects(compileActor(f.manifest, f.request(), f.read, async () => ({ blob: f.blob, bytes: Buffer.from("altered") })), /ACTOR_PROVENANCE_INTEGRITY/);
  const original = f.manifest.provenance[0]!;
  f.manifest.provenance = [{ path: original.path, commit: original.commit }];
  await assert.rejects(compileActor(f.manifest, f.request(), f.read, f.readSource), /ACTOR_PROVENANCE_INVALID/);
});

test("all referenced assets, including nested assets, must match their digests", async () => {
  for (const path of ["identity.json", "portrait.json", "story.json"]) {
    const f = fixture();
    f.assets.set(path, Buffer.from("tampered"));
    await assert.rejects(compileActor(f.manifest, f.request(), f.read, f.readSource), /ACTOR_COMPONENT_INTEGRITY/);
  }
});

test("draft compiles only as explicit non-installable candidate and cannot publish", async () => {
  const f = fixture();
  f.manifest.status = "draft";
  const candidate = await compileActorCandidate(f.manifest, f.request(), f.read, f.readSource);
  assert.equal(candidate.kind, "actor-candidate-plan");
  assert.equal(candidate.installable, false);
  assert.equal(candidate.activation.enabled, false);
  await assert.rejects(compileActor(f.manifest, f.request(), f.read, f.readSource), /ACTOR_NOT_REVIEWED/);
  let called = false;
  await assert.rejects(publishActorIdentity({} as Store, { manifest: f.manifest, request: f.request(), read: f.read, readSource: f.readSource, approvalId: "approval", operationKey: "test" }, async () => { called = true; }), /ACTOR_NOT_REVIEWED/);
  assert.equal(called, false);
});

test("reviewed plan cannot reach storage when approval is rejected", async () => {
  const f = fixture();
  let transactions = 0;
  const db = { transaction: () => { transactions++; throw Error("unexpected transaction"); } } as unknown as Store;
  await assert.rejects(publishActorIdentity(db, { manifest: f.manifest, request: f.request(), read: f.read, readSource: f.readSource, approvalId: "approval", operationKey: "test" }, async () => { throw Error("denied"); }), /denied/);
  assert.equal(transactions, 0);
});

test("CLI resolves the exact pinned Git commit/path/blob and keeps drafts non-installable", () => {
  const root = mkdtempSync(join(tmpdir(), "viva-actor-"));
  try {
    const git = (...args: string[]) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git("init", "--quiet");
    mkdirSync(join(root, "source"));
    writeFileSync(join(root, "source/persona.json"), "pinned source");
    git("add", "source/persona.json");
    git("-c", "user.name=VIVA test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", "commit", "--quiet", "-m", "fixture");
    const f = fixture();
    const actorRoot = join(root, "actor");
    mkdirSync(actorRoot);
    for (const [path, bytes] of f.assets) writeFileSync(join(actorRoot, path), bytes);
    f.manifest.status = "draft";
    f.manifest.provenance[0]!.commit = git("rev-parse", "HEAD");
    const requestPath = join(root, "request.json");
    const script = fileURLToPath(new URL("../scripts/actors/compile.ts", import.meta.url));
    function run() {
      writeFileSync(join(actorRoot, "manifest.json"), JSON.stringify(f.manifest));
      writeFileSync(requestPath, JSON.stringify(f.request()));
      return JSON.parse(execFileSync(process.execPath, ["--import", "tsx", script, "--candidate", actorRoot, requestPath], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
    }
    assert.equal(run().kind, "actor-candidate-plan");
    f.manifest.provenance[0]!.path = "source/missing.json";
    assert.throws(run);
    f.manifest.provenance[0]!.path = "source/persona.json";
    f.manifest.provenance[0]!.commit = git("rev-parse", "HEAD^{tree}");
    assert.throws(run);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
