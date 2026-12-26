import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import type { PolicyContext } from "../apps/server/src/engine/authz/pdp.ts";
import type { Auth } from "../apps/server/src/auth.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { Files } from "../apps/server/src/files.ts";
import { mediaRoutes, defaultCollection } from "../apps/server/src/media-routes.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";

test("mediateca: sube vídeo y foto, clasifica, edita y aísla por dueño", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "mediateca-"));
  t.after(() => rm(dataDir, { recursive: true, force: true }));
  const db = await createStore({ dataDir });
  const tdb = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "default");
  const files = new Files(tdb, testConfig({ dataDir }), { sign: (_o: string, path: string) => path } as unknown as Auth);
  let submitted = 0;
  let rejectDispatch = false;
  const app = (owner: string) => {
    const a = new Hono<{ Variables: { owner: string; ctx: PolicyContext } }>();
    a.use("*", (c, next) => {
      c.set("owner", owner);
      c.set("ctx", { tenantId: "default", actor: { kind: "human", id: owner, userId: owner, tenantId: "default", active: true, roles: ["owner"], profile: {name: owner, language: "es"} } });
      return runInTenantScope({ tenantId: "default", actorId: owner }, next);
    });
    a.onError((e, c) => c.json({ error: e.message }, ((e as { status?: number }).status ?? 500) as 422));
    a.route("/api/mediateca", mediaRoutes(tdb, files, { state: async () => ({ available: true, active: true, can: true }), set: async () => {}, submit: async (ctx, principal, artifact) => {
      submitted++;
      assert.equal(ctx.actor.id, principal);
      assert.equal((await files.get(principal, artifact.id)).contentSha256, artifact.contentSha256);
      if (rejectDispatch) throw Error("admission unavailable");
      return { status: "accepted", proposalId: "proposal", receiptId: "receipt", taskId: "task" };
    } }));
    return a;
  };
  const upload = async (owner: string, name: string, bytes: Uint8Array, extra: Record<string, string> = {}) => {
    const form = new FormData();
    form.append("file", new File([bytes as Uint8Array<ArrayBuffer>], name));
    for (const [k, v] of Object.entries(extra)) form.append(k, v);
    return app(owner).request("/api/mediateca", { method: "POST", body: form });
  };

  const reel = await upload("ana", "lanzamiento.mp4", new Uint8Array(2048).fill(7), { collection: "reels", tags: "navidad, #ofertas" });
  assert.equal(reel.status, 201);
  const reelItem = await reel.json() as { id: string; collection: string; title: string; tags: string[]; mimeType: string };
  assert.equal(reelItem.collection, "reels");
  assert.equal(reelItem.title, "lanzamiento");
  assert.deepEqual(reelItem.tags, ["navidad", "ofertas"]);
  assert.equal(reelItem.mimeType, "video/mp4");
  assert.equal(submitted, 0);

  const captureBytes = new Uint8Array([5, 9, 12, 20]);
  const capture = await upload("ana", "captura.webm", captureBytes, {
    collection: "videos", title: "SOP empresarial", tags: "sop-empresarial,captura-conocimiento", processKnowledge: "true",
  });
  assert.equal(capture.status, 201);
  const captureItem = await capture.json() as { id: string; fileId: string; collection: string; title: string; tags: string[]; processing?: { status: string; taskId?: string } };
  assert.deepEqual(captureItem.processing, {status:"accepted",proposalId:"proposal",receiptId:"receipt",taskId:"task"});
  assert.equal(submitted, 1);
  assert.equal(captureItem.id, captureItem.fileId);
  assert.equal(captureItem.collection, "videos");
  assert.equal(captureItem.title, "SOP empresarial");
  assert.deepEqual(captureItem.tags, ["sop-empresarial", "captura-conocimiento"]);
  await runInTenantScope({ tenantId: "default", actorId: "ana" }, async () => {
    assert.deepEqual(new Uint8Array(await files.bytes("ana", captureItem.fileId)), captureBytes);
    await assert.rejects(files.get("luis", captureItem.fileId));
  });

  const photo = await (await upload("ana", "logo.png", new Uint8Array([137, 80, 78, 71]))).json() as { collection: string };
  assert.equal(photo.collection, "fotos");

  const rejected = await upload("ana", "virus.exe", new Uint8Array([1]));
  assert.equal(rejected.status, 422);

  const list = await (await app("ana").request("/api/mediateca")).json() as { items: { id: string }[] };
  assert.equal(list.items.length, 3);
  assert.ok(list.items.some(i => i.id === captureItem.id));
  const reels = await (await app("ana").request("/api/mediateca?coleccion=reels")).json() as { items: { id: string }[] };
  assert.deepEqual(reels.items.map(i => i.id), [reelItem.id]);

  const edited = await (await app("ana").request(`/api/mediateca/${reelItem.id}`, {
    method: "PATCH", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collection: "marca", title: "Guía de marca", tags: ["logo"] }),
  })).json() as { collection: string; title: string; tags: string[] };
  assert.deepEqual([edited.collection, edited.title, edited.tags], ["marca", "Guía de marca", ["logo"]]);

  const other = await (await app("luis").request("/api/mediateca")).json() as { items: unknown[] };
  assert.equal(other.items.length, 0);
  assert.equal((await app("luis").request(`/api/mediateca/${reelItem.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: "{}" })).status, 404);
  rejectDispatch = true;
  const saved = await upload("ana", "failed-admission.webm", captureBytes, { processKnowledge: "true" });
  assert.equal(saved.status, 201);
  const item = await saved.json() as {fileId:string;processing:{status:string}};
  assert.equal(item.processing.status, "dispatch_failed");
  await runInTenantScope({tenantId:"default",actorId:"ana"}, async () => {
    assert.deepEqual(new Uint8Array(await files.bytes("ana", item.fileId)), captureBytes);
  });
  rejectDispatch = false;
  const retried = await app("ana").request(`/api/mediateca/${item.fileId}/process`, {method:"POST"});
  assert.equal((await retried.json()).processing.status, "accepted");
  assert.equal((await app("luis").request(`/api/mediateca/${item.fileId}/process`, {method:"POST"})).status, 404);
});

test("colección por defecto según el tipo de archivo", () => {
  assert.equal(defaultCollection("video/mp4"), "videos");
  assert.equal(defaultCollection("image/png"), "fotos");
  assert.equal(defaultCollection("audio/mpeg"), "audio");
  assert.equal(defaultCollection("application/pdf"), "documentos");
  assert.equal(defaultCollection("application/zip"), "otros");
});

test("rangos de reproducción: inicio, sufijo, recorte y fuera de límites", async () => {
  const { byteRange } = await import("../apps/server/src/media-routes.ts");
  assert.deepEqual(byteRange("bytes=0-99", 1000), { start: 0, end: 99 });
  assert.deepEqual(byteRange("bytes=900-", 1000), { start: 900, end: 999 });
  assert.deepEqual(byteRange("bytes=-100", 1000), { start: 900, end: 999 });
  assert.deepEqual(byteRange("bytes=950-5000", 1000), { start: 950, end: 999 });
  assert.equal(byteRange("bytes=1000-", 1000), "invalid");
  assert.equal(byteRange(undefined, 1000), undefined);
  assert.equal(byteRange("items=0-1", 1000), undefined);
});
