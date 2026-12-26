// ASISTENTE_VOZ_V1 - lo que el asistente pide al servidor: las voces de Claude y Codex, el resumen y los modelos.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { crc32, deflateRawSync } from "node:zlib";
import { Hono } from "hono";
import { tarFromZip, voiceModelRoutes } from "../../apps/server/src/asistente-modelos.ts";
import { callsRoutes } from "../../apps/server/src/calls.ts";

function zip(files: Record<string, string>): Buffer {
  const parts: Buffer[] = [], index: Buffer[] = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const raw = Buffer.from(text), packed = deflateRawSync(raw), named = Buffer.from(name), head = Buffer.alloc(30), entry = Buffer.alloc(46);
    head.writeUInt32LE(0x04034b50); head.writeUInt16LE(named.length, 26);
    entry.writeUInt32LE(0x02014b50); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(crc32(raw), 16); entry.writeUInt32LE(packed.length, 20); entry.writeUInt32LE(raw.length, 24); entry.writeUInt16LE(named.length, 28); entry.writeUInt32LE(at, 42);
    parts.push(head, named, packed); index.push(entry, named); at += 30 + named.length + packed.length;
  }
  const end = Buffer.alloc(22), list = Buffer.concat(index);
  end.writeUInt32LE(0x06054b50); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(list.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, list, end]);
}

test("Claude y Codex hablan con voces distintas y su resumen no lleva claves", async () => {
  let founder = false, seen = "";
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", "u1"); c.set("ctx", { tenantId: "agntia" }); await next(); });
  app.route("/", callsRoutes({ db: { get: async () => null, put: async () => {} } as never, registry: { list: () => [], get: () => undefined } as never,
    canUseCode: async () => founder, brief: async (_scope, _system, text) => { seen = text; return "Ha arreglado el fallo."; } }));
  const brief = (text: string) => app.request("/brief", { method: "POST", body: JSON.stringify({ text }), headers: { "content-type": "application/json" } });
  assert.deepEqual((await (await app.request("/")).json() as any).tools, []);
  assert.notEqual((await brief("hola")).status, 200);
  assert.equal(seen, "", "sin permiso no se gasta");
  founder = true;
  const { tools } = await (await app.request("/")).json() as any;
  assert.deepEqual(tools.map((a: any) => [a.key, a.face]), [["claude", null], ["codex", null]]);
  assert.ok(tools[0].voice.id && tools[1].voice.id && tools[0].voice.id !== tools[1].voice.id);
  const fake = "sk-" + "a1B2".repeat(12);
  assert.deepEqual(await (await brief(`Hecho. >>> ${fake}`)).json(), { text: "Ha arreglado el fallo." });
  assert.ok(!seen.includes(fake) && seen.split(">>>").length === 2, "ni claves ni salirse del texto");
});

test("los modelos se bajan una vez, solo si son los esperados, y con sus carpetas", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "voz-")); t.after(() => rm(dir, { recursive: true, force: true }));
  const bytes = zip({ "m/am/a.txt": "uno", "m/b.txt": "dos" }), sha256 = createHash("sha256").update(bytes).digest("hex");
  let asked = 0;
  const source = { url: "https://x.test/m.zip", type: "application/gzip", prepare: async (b: Buffer) => tarFromZip(b) };
  const app = voiceModelRoutes({ dir, fetch: (async () => { asked++; return new Response(new Uint8Array(bytes)); }) as never, models: { bueno: { ...source, sha256 }, otro: { ...source, sha256: "0".repeat(64) } } });
  const [one, two] = await Promise.all([app.request("/bueno"), app.request("/bueno")]);
  const tar = Buffer.from(await one!.arrayBuffer());
  assert.deepEqual([one!.status, two!.status, asked], [200, 200, 1]);
  assert.match(one!.headers.get("cache-control")!, /immutable/);
  const names: string[] = [];
  for (let at = 0; tar[at];) { const size = parseInt(tar.toString("ascii", at + 124, at + 135), 8); names.push(tar.toString("ascii", at + 156, at + 157) + tar.toString("utf8", at, at + 100).replace(/\0+$/, "")); at += 512 + Math.ceil(size / 512) * 512; }
  assert.deepEqual(names, ["5m/", "5m/am/", "0m/am/a.txt", "0m/b.txt"]);
  for (let i = 0; i < 3; i++) assert.notEqual((await app.request("/otro")).status, 200);
  assert.equal(asked, 2, "tras un fallo no insiste sin parar");
  assert.deepEqual(await readdir(dir), ["bueno"]);
  assert.notEqual((await app.request("/constructor")).status, 200);
  assert.throws(() => tarFromZip(zip({ "../fuera": "x" })));
});
