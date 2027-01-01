// Prueba los clips de sonido: cada uno ve lo suyo, a El Mundo solo pasa lo compartido, y limpiar no toca el original.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import type { Auth } from "../apps/server/src/auth.ts";
import { clipsRoutes, pareceSonido } from "../apps/server/src/clips.ts";
import { hayLimpieza, limpia } from "../apps/server/src/clips-limpia.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { Files } from "../apps/server/src/files.ts";
import { abiertoEnJuego } from "../apps/server/src/juego.ts";
import { PapeleraArchivos } from "../apps/server/src/papelera-archivos.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";

/** Un tono con soplo, muy bajo. */
function wav(seg = 1, bajo = 0.05) {
  const hz = 22050, n = Math.floor(hz * seg), b = Buffer.alloc(44 + n * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(hz, 24); b.writeUInt32LE(hz * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round((Math.sin(i / hz * 440 * 2 * Math.PI) * bajo + (Math.random() - 0.5) * bajo * 0.1) * 32767), 44 + i * 2); return b;
}
async function monta(t: any) {
  const dataDir = await mkdtemp(join(tmpdir(), "clips-")); const db = await createStore({ dataDir }); t.after(async () => { await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const tdb = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "agntia"), files = new Files(tdb, testConfig({ dataDir }), { sign: (_o: string, p: string) => p } as unknown as Auth); let veces = 0;
  const rutas = clipsRoutes({ db: tdb, files, papelera: () => new PapeleraArchivos({ db: tdb, files, rag: { source: async () => null, removeSource: async () => undefined, revisaCierres: async () => undefined } as never }), comparte: async (c) => ["fundador", "padre"].includes(c.get("owner")), limpia: async () => { veces++; return new Uint8Array(Buffer.from("ID3-limpio-de-mentira")); } });
  const como = async (owner: string, tenantId: string, ruta: string, method = "GET", body?: unknown) => {
    const app = new Hono<any>(); app.use("*", (c, next) => { c.set("owner", owner); c.set("ctx", { tenantId, actor: owner === "agente" ? { kind: "agent" } : { kind: "human", userId: owner } }); return runInTenantScope({ tenantId, actorId: owner }, next); }); app.onError((e, c) => c.json({ error: e.message }, (e as any).status ?? (e as any).statusCode ?? 500)); app.route("/api/clips", rutas as never);
    const r = await app.request("/api/clips" + ruta, { method, ...(body === undefined ? {} : body instanceof FormData ? { body } : { body: JSON.stringify(body), headers: { "content-type": "application/json" } }) });
    return { estado: r.status, tipo: r.headers.get("content-type"), bytes: Buffer.from(await r.clone().arrayBuffer()), json: await r.json().catch(() => null) as any };
  };
  const sube = (owner: string, tenant: string, bytes: Uint8Array, nombre = "bocina.wav", mas: Record<string, string> = {}) => { const f = new FormData(); f.append("file", new File([bytes as Uint8Array<ArrayBuffer>], nombre)); for (const [k, v] of Object.entries(mas)) f.append(k, v); return como(owner, tenant, "", "POST", f); };
  return { como, sube, veces: () => veces };
}

test("clips: a El Mundo solo pasa lo compartido, se oye igual y al borrarlo desaparece", async (t) => {
  const { como, sube } = await monta(t), dato = wav();
  const secreto = (await sube("fundador", "agntia", dato, "secreto.wav")).json, clip = (await sube("fundador", "agntia", dato, "bocina.wav", { compartir: "1", cancion: "1" })).json;
  assert.equal(clip.compartido, true); assert.equal(clip.cancion, true);
  const delHijo = await como("hijo", "juego", ""); assert.deepEqual(delHijo.json.clips.map((c: any) => [c.nombre, c.mio]), [["bocina", false]]); assert.equal(delHijo.json.comparte, false);
  assert.doesNotMatch(JSON.stringify(delHijo.json), /fundador|agntia/);
  const oye = await como("hijo", "juego", `/${clip.id}/sonido`); assert.equal(oye.estado, 200); assert.equal(oye.tipo, "audio/wav"); assert.ok(oye.bytes.equals(dato));
  assert.equal((await como("hijo", "juego", `/${secreto.id}/sonido`)).estado, 404); assert.equal((await como("ana", "agntia", `/${clip.id}/sonido`)).estado, 404, "compartir con El Mundo no lo abre en la empresa");
  for (const [m, b] of [["PATCH", { nombre: "mío" }], ["DELETE", undefined]] as const) assert.equal((await como("hijo", "juego", `/${clip.id}`, m, b)).estado, 404);
  assert.equal((await como("fundador", "agntia", `/${clip.id}`, "PATCH", { compartido: false })).json.compartido, false); assert.equal((await como("hijo", "juego", `/${clip.id}/sonido`)).estado, 404);
  await como("fundador", "agntia", `/${clip.id}`, "PATCH", { compartido: true }); assert.equal((await como("fundador", "agntia", `/${clip.id}`, "DELETE")).estado, 200);
  assert.deepEqual((await como("hijo", "juego", "")).json.clips, []); assert.deepEqual((await como("fundador", "agntia", "")).json.clips.map((c: any) => c.nombre), ["secreto"]);
});
test("clips: el hijo guarda los suyos pero no los reparte, y un agente no entra", async (t) => {
  const { como, sube } = await monta(t); assert.equal((await sube("hijo", "juego", wav(), "a.wav", { compartir: "1" })).estado, 403);
  const a = (await sube("hijo", "juego", wav(), "a.wav")).json; assert.equal((await como("hijo", "juego", `/${a.id}`, "PATCH", { compartido: true })).estado, 403); assert.deepEqual((await como("padre", "juego", "")).json.clips, []);
  const p = (await sube("padre", "juego", wav(), "p.wav", { compartir: "1" })).json; assert.deepEqual((await como("hijo", "juego", "")).json.clips.map((c: any) => c.id).sort(), [a.id, p.id].sort());
  assert.equal((await como("agente", "agntia", "")).estado, 403); assert.ok(abiertoEnJuego("GET", "/api/clips", false)); assert.ok(!abiertoEnJuego("GET", "/api/mediateca", false));
});
test("clips: solo sonidos de verdad", async (t) => {
  const { sube } = await monta(t); assert.equal((await sube("fundador", "agntia", Buffer.from("esto no es un sonido, es texto"), "x.mp3")).estado, 422); assert.equal((await sube("fundador", "agntia", wav(), "x.exe")).estado, 422); assert.ok(pareceSonido(wav())); assert.ok(!pareceSonido(new Uint8Array(3)));
});
test("clips: limpiar guarda una copia una sola vez, el original sigue y se puede volver a él", async (t) => {
  const { como, sube, veces } = await monta(t), dato = wav(), c = (await sube("fundador", "agntia", dato, "sucio.wav", { compartir: "1" })).json, pon = (limpio: boolean) => como("fundador", "agntia", `/${c.id}`, "PATCH", { limpio });
  assert.equal((await pon(true)).json.limpio, true); const oye = await como("hijo", "juego", `/${c.id}/sonido`); assert.equal(oye.tipo, "audio/mpeg"); assert.match(oye.bytes.toString(), /limpio-de-mentira/); assert.ok((await como("fundador", "agntia", `/${c.id}/sonido?original=1`)).bytes.equals(dato));
  await pon(false); assert.ok((await como("hijo", "juego", `/${c.id}/sonido`)).bytes.equals(dato)); await pon(true); assert.equal(veces(), 1); assert.equal((await como("fundador", "agntia", "")).json.clips.length, 1, "la copia no sale como otro clip");
  assert.equal((await como("fundador", "agntia", `/${c.id}`, "PATCH", { estilo: "house", nombre: "Bocina" })).json.limpio, true);
});
test("clips: ffmpeg de verdad devuelve un MP3 con el volumen subido", async (t) => {
  if (!await hayLimpieza()) return t.skip("este ordenador no tiene ffmpeg");
  const sale = await limpia(wav(4, 0.02)); assert.ok(pareceSonido(sale)); assert.ok(sale.length > 20_000); await assert.rejects(limpia(Buffer.from("RIFF----WAVE basura")), /original sigue igual/); await assert.rejects(limpia(wav(2, 0)), /casi no tiene sonido/);
});
