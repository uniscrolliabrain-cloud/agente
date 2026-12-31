// DRIVE_MINIATURAS_V1 - la foto pequeña de un archivo: mismos permisos, sin tocar el original y sin quedarse vieja.
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { partition } from "../apps/server/src/espacio/drive.ts";
import { setup } from "./helpers/espacio.ts";

const jpg = (n = 20) => Uint8Array.from([0xff, 0xd8, 0xff, ...Array<number>(n).fill(7)]), b = (s: string) => new TextEncoder().encode(s);
test("miniaturas: las guarda el dueño, las ve quien ve el archivo y se van con él", async (t) => {
  const { boss, eva, out, call, upload, dataDir, send } = await setup(t), f = await upload(boss, "Foto.jpg", b("original")), url = `/api/drive/${f.id}/miniatura`;
  assert.equal(f.mini, undefined); assert.equal((await call(boss, "GET", url)).status, 404);
  assert.equal((await call(boss, "PUT", `${url}?version=${f.version}`, b("<svg onload=x>"))).status, 422, "solo JPEG"); assert.equal((await call(boss, "PUT", `${url}?version=${f.version}`, jpg(210 * 1024))).status, 422, "solo pequeñas"); assert.equal((await call(boss, "PUT", `${url}?version=99`, jpg())).status, 409);
  assert.equal((await call(boss, "PUT", `${url}?version=${f.version}`, jpg())).status, 200);
  const n = (await call(boss, "GET", "/api/drive")).json.items[0]; assert.deepEqual([n.mini, n.version, n.updatedAt, n.size], [true, f.version, f.updatedAt, f.size], "mirar no es cambiar");
  const r = await call(boss, "GET", url); assert.deepEqual([r.status, r.headers.get("content-type"), r.headers.get("x-content-type-options")], [200, "image/jpeg", "nosniff"]);
  for (const who of [eva, out]) { assert.ok([403, 404].includes((await call(who, "GET", `${url}?de=${boss.id}`)).status)); assert.ok([403, 404].includes((await call(who, "PUT", `${url}?de=${boss.id}&version=${f.version}`, jpg())).status)); } assert.equal((await send(null, "GET", url)).status, 401);
  await call(boss, "PUT", `/api/drive/${f.id}/compartir`, { quien: "personas", personas: [eva.id], editar: true }); const v = (await call(boss, "GET", `/api/drive/${f.id}`)).json.version;
  assert.equal((await call(eva, "GET", `${url}?de=${boss.id}`)).status, 200); assert.equal((await call(eva, "PUT", `${url}?de=${boss.id}&version=${v}`, jpg())).status, 403, "ni quien puede editar");
  const s = await call(boss, "POST", "/api/drive/subidas", { nombre: "Foto.jpg", carpeta: null, tamano: 5, reemplaza: f.id }); await call(boss, "PUT", `/api/drive/subidas/${s.json.id}?desde=0`, b("nueva")); const otra = (await call(boss, "POST", `/api/drive/subidas/${s.json.id}/fin`)).json;
  assert.equal(otra.mini, undefined, "la de antes ya no vale"); assert.equal((await call(boss, "GET", url)).status, 404);
  await call(boss, "PUT", `${url}?version=${otra.version}`, jpg()); const dir = join(dataDir, "tenants", CANONICAL_TENANT_ID, "drive", partition(boss.id)); assert.equal((await readdir(dir)).length, 2);
  await call(boss, "PATCH", `/api/drive/${f.id}`, { papelera: true }); await call(boss, "DELETE", `/api/drive/${f.id}`); assert.deepEqual(await readdir(dir), []);
});
