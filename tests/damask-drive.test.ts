// DAMASK_DRIVE_V2 - versiones de Drive con un Damask de mentira que se puede apagar: nada se pierde ni sobra.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { DamaskDrive, DAMASK_DRIVE_BORRAR, DAMASK_DRIVE_LINKS, type DamaskDriveLink } from "../apps/server/src/espacio/damask-drive.ts";
import { Drive, partition } from "../apps/server/src/espacio/drive.ts";

const T = "empresa-a", ANA = "ana", b = (s: string) => new TextEncoder().encode(s), sha = (s: string) => createHash("sha256").update(s).digest("hex");
interface V { id: string; n: number; bytes: Buffer }
class Falso {
  activos = new Map<string, { nombre: string; versiones: V[]; ahora: string }>(); caido = false; /** Guarda, pero se corta la respuesta. */ corta = false; seq = 0;
  fetchImpl = async (url: URL, init: RequestInit): Promise<Response> => {
    if (this.caido) throw new TypeError("fetch failed");
    const j = (x: unknown, status = 200) => { if (this.corta && init.method === "POST") { this.corta = false; throw new TypeError("se cortó"); } return new Response(JSON.stringify(x), { status }); }, p = url.pathname.replace("/api/v1", ""), m = init.method ?? "GET";
    if (p === "/workspace/me") return new Response(JSON.stringify({ workspace: { id: "ws" }, user: { id: "u" }, role: "editor" }));
    const ficha = (id: string) => ({ id, workspace_id: "ws", original_filename: this.activos.get(id)!.nombre }), ver = (id: string, v: V) => ({ id: v.id, version_num: v.n, size: v.bytes.length, is_current: this.activos.get(id)!.ahora === v.id, created_at: "2026-12-31T00:00:00Z" });
    const archivo = async () => { const f = (init.body as FormData).get("file") as File; return { nombre: f.name, bytes: Buffer.from(await f.arrayBuffer()) }; };
    if (p === "/assets" && m === "GET") return j({ assets: [...this.activos].filter(([, a]) => a.nombre.includes(url.searchParams.get("q") ?? "")).map(([id]) => ficha(id)) });
    if (p === "/assets") { const f = await archivo(), id = `a${++this.seq}`, v = { id: `v${++this.seq}`, n: 1, bytes: f.bytes }; this.activos.set(id, { nombre: f.nombre, versiones: [v], ahora: v.id }); return j(ficha(id), 201); }
    const [, , id = "", , vid = "", que = ""] = p.split("/"), a = this.activos.get(id); if (!a) return new Response("{}", { status: 404 });
    if (m === "DELETE") { this.activos.delete(id); return new Response(null, { status: 204 }); }
    if (p === `/assets/${id}`) return j(ficha(id));
    if (p.endsWith("/versions") && m === "GET") return j([...a.versiones].reverse().map((v) => ver(id, v)));
    if (p.endsWith("/versions")) { const f = await archivo(); if (a.versiones.find((v) => v.id === a.ahora)!.bytes.equals(f.bytes)) return new Response("{}", { status: 409 }); const v = { id: `v${++this.seq}`, n: a.versiones.length + 1, bytes: f.bytes }; a.versiones.push(v); a.ahora = v.id; return j({ asset: ficha(id), version: ver(id, v) }, 201); }
    const v = a.versiones.find((x) => x.id === vid); if (!v) return new Response("{}", { status: 404 });
    if (que === "file") return new Response(new Uint8Array(v.bytes));
    if (que === "restore") { a.ahora = v.id; return j({ asset: ficha(id), version: ver(id, v) }); }
    return new Response("{}", { status: 404 });
  };
  textos() { return [...this.activos.values()].map((a) => a.versiones.map((v) => v.bytes.toString())); }
}
async function monta(t: TestContext) {
  const dataDir = await mkdtemp(join(tmpdir(), "damask-")), db = await createStore({ dataDir }), damask = new Falso(), ref: { d?: DamaskDrive } = {};
  t.after(async () => { await new Promise((r) => setTimeout(r, 50)); await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const drive = new Drive({ db, dataDir, tenantId: () => T, isMember: async () => true, versiones: { admite: (...a) => ref.d!.admite(...a), cambiado: (...a) => ref.d!.cambiado(...a), borrado: (...a) => ref.d!.borrado(...a) } });
  const nuevo = () => ref.d = new DamaskDrive({ db, drive, ports: { baseUrl: "http://127.0.0.1:1", bindings: { [T]: { workspaceId: "ws", serviceUserId: "u", token: "token-de-mentira-1234", role: "editor" } }, fetchImpl: damask.fetchImpl } });
  nuevo();
  const pon = (s: string, replaces?: string, name = "nota.txt") => drive.save(ANA, { name, parent: null, bytes: b(s), ...(replaces ? { replaces } : {}) });
  const lee = async (id: string) => (await drive.bytes(await drive.open(ANA, id))).toString(), disco = async () => (await readdir(join(dataDir, "tenants", T, "drive", partition(ANA)))).length;
  const ficha = (id: string) => db.get<DamaskDriveLink>(partition(ANA), DAMASK_DRIVE_LINKS, id), quieto = async (id: string) => { for (let i = 0; i < 100 && (await ficha(id))?.pendientes?.length; i++) await new Promise((r) => setTimeout(r, 10)); };
  return { db, drive, damask, ref, nuevo, pon, lee, disco, ficha, quieto };
}

test("cada cambio es una versión, se vuelve a cualquiera y en el disco solo queda la de ahora", async (t) => {
  const s = await monta(t), f = await s.pon("uno"); assert.equal((await s.ref.d!.estado(ANA, f.id, T)).activo, false);
  await s.ref.d!.activar(ANA, f.id, T); await s.pon("dos", f.id); await s.quieto(f.id); await s.pon("tres", f.id); await s.quieto(f.id);
  let e = await s.ref.d!.estado(ANA, f.id, T); assert.deepEqual([e.versiones.length, e.esperando, await s.disco()], [3, 0, 1]);
  e = await s.ref.d!.restaurar(ANA, f.id, e.versiones.find((v) => v.version_num === 1)!.id, T);
  assert.deepEqual([await s.lee(f.id), e.versiones.length, e.versiones.find((v) => v.is_current)!.version_num, await s.disco()], ["uno", 3, 1, 1]);
  assert.ok(![...s.damask.activos.values()][0]!.nombre.includes("nota"), "en Damask no se ve el título");
});
test("con Damask caído no se pierde ninguna versión y al volver entran en orden, también tras reiniciar", async (t) => {
  const s = await monta(t), f = await s.pon("uno"); await s.ref.d!.activar(ANA, f.id, T); s.damask.caido = true;
  for (const x of ["dos", "tres", "cuatro"]) await s.pon(x, f.id);
  assert.equal(await s.lee(f.id), "cuatro"); assert.deepEqual([(await s.ficha(f.id))!.pendientes!.length, await s.disco()], [3, 3]);
  await assert.rejects(s.ref.d!.estado(ANA, f.id, T)); await assert.rejects(s.ref.d!.restaurar(ANA, f.id, "v2", T)); assert.equal(await s.lee(f.id), "cuatro");
  s.damask.caido = false; s.nuevo(); const e = await s.ref.d!.estado(ANA, f.id, T);
  assert.deepEqual([e.esperando, s.damask.textos(), await s.disco()], [0, [["uno", "dos", "tres", "cuatro"]], 1]);
});
test("si se corta la respuesta, ni el alta ni una versión se repiten", async (t) => {
  const s = await monta(t), f = await s.pon("uno"); s.damask.corta = true;
  await assert.rejects(s.ref.d!.activar(ANA, f.id, T)); assert.equal(s.damask.activos.size, 1);
  await s.ref.d!.activar(ANA, f.id, T); assert.deepEqual(s.damask.textos(), [["uno"]]);
  s.damask.corta = true; await s.pon("dos", f.id); await new Promise((r) => setTimeout(r, 60)); assert.equal((await s.ref.d!.estado(ANA, f.id, T)).esperando, 0); assert.deepEqual(s.damask.textos(), [["uno", "dos"]]);
});
test("apagar y encender conserva la historia, y volver atrás apagado guarda antes la de ahora", async (t) => {
  const s = await monta(t), f = await s.pon("uno"); await s.ref.d!.activar(ANA, f.id, T); await s.pon("dos", f.id); await s.quieto(f.id);
  await s.ref.d!.desactivar(ANA, f.id, T); await s.pon("sin guardar", f.id); assert.equal((await s.ref.d!.estado(ANA, f.id, T)).activo, false); assert.deepEqual(s.damask.textos(), [["uno", "dos"]]);
  const v1 = (await s.ref.d!.estado(ANA, f.id, T)).versiones.find((v) => v.version_num === 1)!; await s.ref.d!.restaurar(ANA, f.id, v1.id, T);
  assert.equal(await s.lee(f.id), "uno"); assert.deepEqual(s.damask.textos(), [["uno", "dos", "sin guardar"]]);
});
test("un enlace antiguo, sin cola ni huellas, no pierde los bytes que Damask no llegó a tener", async (t) => {
  const s = await monta(t), f = await s.pon("uno"); await s.ref.d!.activar(ANA, f.id, T); await s.ref.d!.desactivar(ANA, f.id, T); await s.pon("nunca subida", f.id);
  const l = (await s.ficha(f.id))!; await s.db.put(partition(ANA), DAMASK_DRIVE_LINKS, { id: l.id, assetId: l.assetId, activadoEn: l.activadoEn });
  await s.pon("tres", f.id); await s.quieto(f.id); assert.deepEqual(s.damask.textos(), [["uno", "nunca subida", "tres"]]); assert.equal(await s.disco(), 1);
});
test("borrar para siempre borra también en Damask, aunque en ese momento esté caído", async (t) => {
  const s = await monta(t), f = await s.pon("uno"); await s.ref.d!.activar(ANA, f.id, T); s.damask.caido = true; await s.pon("dos", f.id);
  await s.drive.patch(ANA, f.id, { papelera: true }); assert.equal(s.damask.activos.size, 1, "en la papelera sigue"); await s.drive.erase(ANA, f.id);
  assert.deepEqual([await s.disco(), await s.ficha(f.id), (await s.db.list(partition(ANA), DAMASK_DRIVE_BORRAR)).length], [0, null, 1]);
  await new Promise((r) => setTimeout(r, 30)); s.damask.caido = false; await s.ref.d!.repasa(ANA); assert.deepEqual([s.damask.activos.size, (await s.db.list(partition(ANA), DAMASK_DRIVE_BORRAR)).length], [0, 0]);
});
test("una rama puede citar un contenido por su huella; otra persona no llega a él", async (t) => {
  const s = await monta(t), f = await s.pon("uno"), viejo = f.blob!; assert.equal(await s.ref.d!.huellaActual(ANA, f.id), null);
  await s.ref.d!.activar(ANA, f.id, T); await s.pon("dos", f.id); await s.quieto(f.id);
  assert.equal((await s.ref.d!.huellaActual(ANA, f.id))!.huella, sha("dos")); assert.ok((await s.ficha(f.id))!.huellas![sha("uno")]!.blobs.includes(viejo));
  assert.equal((await s.ref.d!.bytesDeHuella(ANA, f.id, sha("uno"), T))!.toString(), "uno"); assert.equal(await s.ref.d!.bytesDeHuella(ANA, f.id, sha("otro"), T), null);
  await assert.rejects(s.ref.d!.huellaActual("eva", f.id, ANA), /no existe/); await assert.rejects(s.ref.d!.bytesDeHuella("eva", f.id, sha("uno"), T, ANA), /no existe/);
});
test("con versiones, más de 100 MB no entra; sin ellas, Drive sigue igual", async (t) => {
  const s = await monta(t), f = await s.pon("uno"), grande = 101 * 1024 * 1024; await s.ref.d!.admite(ANA, f.id, grande);
  await s.ref.d!.activar(ANA, f.id, T); await assert.rejects(s.drive.startUpload(ANA, { name: "nota.txt", parent: null, size: grande, replaces: f.id }), /100 MB/);
  const g = await s.pon("x"); await s.pon("y", g.id); assert.equal(await s.disco(), 2, "sin versiones no se guarda la de antes");
});
