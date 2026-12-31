// Los dibujos de Maya y Gonzo, con un motor simulado: el filtro para menores, el tope del día y que no haya vídeos.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createAuth } from "../apps/server/src/auth.ts";
import { creacionesDe } from "../apps/server/src/crear-tools.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { Drive } from "../apps/server/src/espacio/drive.ts";
import { Files } from "../apps/server/src/files.ts";
import { agenteDelChat } from "../apps/server/src/juego-casa.ts";
import { dibujable, IMAGENES_AL_DIA, imagenesDeMaya } from "../apps/server/src/juego-imagen.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

test("qué se puede dibujar", () => {
  for (const si of ["A friendly dragon flying over a lake at sunset", "un castillo con lava y un caballero", "a skateboarding fox", "la célula con sus partes"]) assert.ok(dibujable(si), si);
  for (const no of ["a naked woman", "sexy elf", "a bloody corpse", "una chica en bikini", "Swastika flag", "una chica desnuda", "kids drinking beer", "un zombi con mucha sangre"]) assert.ok(!dibujable(no), no);
});

test("Maya y Gonzo dibujan con filtro y un solo tope", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "maya-")); t.after(() => rm(dataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 }));
  const config = testConfig({ dataDir }), raw = await createStore({ dataDir: "memory://" }), db = new TenantScopedStore(raw, async () => "juego"), auth = await createAuth(raw, config), scope = { tenantId: "juego", actorId: "hijo" };
  t.after(() => raw.close());
  const files = new Files(db, config, auth), drive = new Drive({ db, dataDir, tenantId: () => currentTenantScope()!.tenantId, isMember: async () => true }), pedidas: { descripcion: string; modelo: string }[] = [];
  const ia = { dibuja: async (e: { descripcion: string; modelo: string }) => { pedidas.push(e); return PNG; }, filma: async () => PNG };
  const usa = (mensaje: string, args: object) => runInTenantScope(scope, async () => imagenesDeMaya({ db, files, drive }, ia as never, scope, "hijo", { threadId: "h", messageId: mensaje }, new AbortController().signal, async () => {}, async () => {})!.tools[0]!.execute(args)) as Promise<Record<string, unknown>>;
  assert.match(String((await usa("m0", { descripcion: "a naked elf" })).error), /no se puede dibujar/); assert.equal(pedidas.length, 0, "lo que no pasa el filtro no se paga");
  for (let i = 0; i < IMAGENES_AL_DIA; i++) assert.equal((await usa(`m${i}`, { descripcion: `A dragon number ${i}`, modelo: "gpt" })).en_marcha, true);
  assert.match(String((await usa("mx", { descripcion: "One more dragon" })).error), /tope/);
  for (let i = 0; i < 200 && (await creacionesDe({ db, files }, scope, "h")).some((c) => c.estado === "marcha"); i++) await new Promise((r) => setTimeout(r, 20));
  const hechas = await creacionesDe({ db, files }, scope, "h");
  assert.equal(hechas.length, IMAGENES_AL_DIA); assert.ok(hechas.every((c) => c.estado === "hecho" && c.url && c.tipo === "imagen"));
  assert.equal(pedidas.length, IMAGENES_AL_DIA); assert.ok(pedidas.every((p) => p.modelo === "flux" && /suitable for children/.test(p.descripcion)), "siempre el barato y con la coletilla");
  assert.doesNotMatch(hechas[0]!.que, /suitable for children/);

  await runInTenantScope(scope, async () => {
    await db.put("hijo", "threads", { id: "maya", agent: "laia" }); await db.put("hijo", "threads", { id: "gonzo", agent: "lucas" });
    const dibuja = async () => null, con = (hilo: string, d?: typeof dibuja) => agenteDelChat(db, "hijo", hilo, undefined, d);
    const maya = await con("maya", dibuja), gonzo = await con("gonzo", dibuja), sin = await con("maya");
    assert.ok(maya.suyas); assert.match(maya.prompt, /crear_imagen[\s\S]*LÍMITES/);
    assert.ok(gonzo.suyas); assert.match(gonzo.prompt, /crear_imagen[\s\S]*LÍMITES/);
    assert.ok(!sin.suyas); assert.doesNotMatch(sin.prompt, /crear_imagen/);
  });
});
