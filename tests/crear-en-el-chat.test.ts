// CREAR_EN_EL_CHAT_V1 y GASTO_A_LA_VISTA_V1 - con respuestas simuladas: aquí no se llama a ningún modelo.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createAuth } from "../apps/server/src/auth.ts";
import { creacionesDe, crearToolset } from "../apps/server/src/crear-tools.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { apuntaCoste, observeProviderCall } from "../apps/server/src/engine/observation/provider-usage.ts";
import { Drive } from "../apps/server/src/espacio/drive.ts";
import { NoSale } from "../apps/server/src/estudio-app.ts";
import { Files } from "../apps/server/src/files.ts";
import { creaGasto, desde } from "../apps/server/src/motores-gasto.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const until = async <T,>(read: () => Promise<T>, ok: (v: T) => boolean) => { for (let i = 0; i < 200; i++) { const v = await read(); if (ok(v)) return v; await new Promise((r) => setTimeout(r, 20)); } throw Error("no llega"); };

test("Crear en el chat: la imagen sale en su tarjeta, se guarda y se apunta lo que cuesta", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "crear-")); t.after(() => rm(dataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 }));
  const config = testConfig({ dataDir }), raw = await createStore({ dataDir: "memory://" }), db = new TenantScopedStore(raw, async () => "t"), auth = await createAuth(raw, config), scope = { tenantId: "t", actorId: "ana" };
  t.after(() => raw.close());
  const files = new Files(db, config, auth), drive = new Drive({ db, dataDir, tenantId: () => currentTenantScope()!.tenantId, isMember: async () => true }), pedidas: unknown[] = [], costes: unknown[] = [];
  let falla = false;
  const ia = { dibuja: async (e: unknown) => { pedidas.push(e); if (falla) throw new NoSale("Se ha acabado el saldo de OpenRouter."); return PNG; }, filma: async (e: unknown) => { pedidas.push(e); return Buffer.alloc(20, 1); } };
  const set = (con: typeof ia | undefined, messageId = "m1") => crearToolset({ db, files, drive }, con, scope, "ana", { threadId: "hilo", messageId }, new AbortController().signal, async () => {}, async (c) => { costes.push(c); })!;
  const usa = (s: ReturnType<typeof set>, name: string, args: unknown) => s.tools.find((x) => x.name === name)!.execute(args) as Promise<Record<string, unknown>>, ve = () => creacionesDe({ db, files }, scope, "hilo");
  assert.deepEqual(set(undefined).tools.map((x) => x.name), ["archivo_llevar"], "sin permiso para gastar no hay ni la herramienta");
  assert.equal(crearToolset({ db, files, drive }, ia, scope, "otra", { threadId: "hilo", messageId: "m" }, new AbortController().signal, async () => {}, async () => {}), null);

  const r = await usa(set(ia), "crear_imagen", { descripcion: "A fox by the sea" }); assert.equal(r.en_marcha, true); assert.match(String(r.cuesta), /0,9/);
  await usa(set(ia), "crear_imagen", { descripcion: "A fox by the sea" });
  const [hecha] = await until(ve, (v) => v[0]?.estado === "hecho"); assert.equal(pedidas.length, 1, "repetir lo mismo no se paga dos veces"); assert.equal(hecha!.messageId, "m1"); assert.match(hecha!.url!, /\/api\/files\/.+\/content/); assert.match(hecha!.nombre!, /\.png$/);
  assert.deepEqual(costes, [{ persona: "agntia-laia", model: "black-forest-labs/flux-3-image-klein", usd: 0.009 }]);
  const [media] = await runInTenantScope(scope, () => db.list<{ id: string; collection: string }>("ana", "media-items")); assert.equal(media!.collection, "fotos");
  // Lo adjuntado se lleva al Drive; lo de otra persona, no.
  const llevado = await usa(set(undefined), "archivo_llevar", { archivo: media!.id, donde: "drive", nombre: "Zorro" }); assert.equal(llevado.guardado, "Zorro.png"); assert.equal((await runInTenantScope(scope, () => drive.nodes("ana")))[0]!.name, "Zorro.png");
  // PERMISOS_AGENTES_V1 - ni guarda en una carpeta cerrada, ni saca copia de lo que no puede leer, ni gasta si no puede guardar.
  const pon = (en: string, permisos: object) => runInTenantScope(scope, () => drive.permisos.pone("ana", en, "laia", permisos)), cuantos = async () => (await runInTenantScope(scope, () => drive.nodes("ana"))).length;
  const cerrada = await runInTenantScope(scope, () => drive.createFolder("ana", "Privado", null)), habia = await cuantos();
  await pon(`drive:${cerrada.id}`, { crear: "no" }); assert.match(String((await usa(set(undefined), "archivo_llevar", { archivo: media!.id, donde: "drive", carpeta: cerrada.id })).error), /No tienes permiso para crear/);
  await pon(`empresa:${media!.id}`, { leer: "no" }); assert.match(String((await usa(set(undefined), "archivo_llevar", { archivo: media!.id, donde: "drive" })).error), /No tienes permiso para leer/); assert.match(String((await usa(set(ia, "m9"), "crear_video", { descripcion: "The fox runs", segundos: 3, foto: media!.id })).error), /No tienes permiso para leer/);
  await pon("empresa", { crear: "preguntar" }); assert.match(String((await usa(set(ia, "m9"), "crear_imagen", { descripcion: "A bear" })).error), /Necesitas su permiso/);
  assert.equal(await cuantos(), habia); assert.equal(pedidas.length, 1); await pon(`empresa:${media!.id}`, { leer: null }); await pon("empresa", { crear: null });
  assert.match(String((await usa(set(undefined), "archivo_llevar", { archivo: "5f0c2b6e-0000-4000-8000-000000000000", donde: "drive" })).error), /no está entre los tuyos/);
  const v = await usa(set(ia, "m2"), "crear_video", { descripcion: "The fox walks", segundos: 3, foto: media!.id }); assert.equal(v.en_marcha, true); assert.match(String((pedidas.at(-1) as { foto: string }).foto), /^data:image\/png/);
  const videos = await until(ve, (l) => l.some((x) => x.messageId === "m2" && x.estado === "hecho")); const video = videos.find((x) => x.messageId === "m2"); assert.equal(video!.tipo, "video"); assert.match(video!.nombre!, /\.mp4$/);
  assert.match(String((await usa(set(ia, "m2"), "crear_video", { descripcion: "The fox walks", segundos: 30 })).error), /no válidos/);
  falla = true; await usa(set(ia, "m3"), "crear_imagen", { descripcion: "A cat" });
  const mala = (await until(ve, (l) => l.some((x) => x.messageId === "m3" && x.estado === "fallo"))).find((x) => x.messageId === "m3")!; assert.match(mala.error!, /saldo/);
  // El vídeo se guarda por detrás: se espera a que acabe, y tiene que haber salido bien.
  const filmado = (await until(ve, (l) => l.every((x) => x.estado === "hecho" || x.estado === "fallo"))).find((x) => x.messageId === "m2")!; assert.equal(filmado.estado, "hecho"); assert.match(filmado.nombre!, /\.mp4$/);
});

test("Gasto: por día, semana y mes, por agente y por modelo, sin enseñar llaves", async (t) => {
  const db = await createStore({ dataDir: "memory://" }); t.after(() => db.close());
  assert.deepEqual(desde(new Date("2026-12-29T10:00:00Z")), { hoy: "2026-12-29T00:00:00.000Z", semana: "2026-12-28T00:00:00.000Z", mes: "2026-12-01T00:00:00.000Z" });
  assert.equal(desde(new Date("2026-12-27T10:00:00Z")).semana, "2026-12-21T00:00:00.000Z", "el domingo es de la semana que acaba");
  const llama = (persona: string | null, lane: "fast" | "slow", provider: string, model: string) => observeProviderCall(db, { tenantId: "t", lane, persona, correlation: null }, async (usa) => { usa({ provider, model, inputTokens: 1000, outputTokens: 100 }); });
  await llama("agntia-marcos", "fast", "openrouter", "autor/uno"); await llama("agntia-marcos", "fast", "openrouter", "autor/uno"); await llama(null, "slow", "google", "gemini-3.5-flash-lite"); await llama(null, "fast", "openrouter", "autor/raro");
  await apuntaCoste(db, "t", { persona: "agntia-marcos", model: "black-forest-labs/flux-3-image-klein", usd: 0.009 }); await apuntaCoste(db, "otra", { persona: null, model: "autor/uno", usd: 50 });
  const usos: Record<string, object> = { "/key:or": { usage_daily: 0.2, usage_weekly: 0.5, usage_monthly: 2 }, "/key:code": { usage_daily: 0.1, usage_weekly: 0.1, usage_monthly: 1 }, "/credits:or": { total_credits: 10, total_usage: 7 }, "/models:": [{ id: "autor/uno", pricing: { prompt: "0.000001", completion: "0.00001" } }] };
  const http = (async (url: string, init?: RequestInit) => Response.json({ data: usos[`${url.slice("https://openrouter.ai/api/v1".length)}:${new Headers(init?.headers).get("authorization")?.slice(7) ?? ""}`] })) as typeof fetch;
  const lee = creaGasto(db, { fetch: http, env: { FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: "autor/uno", FAST_LLM_API_KEY: "or", AGNTIA_CODE: "code" } });
  await new Promise((r) => setTimeout(r, 100));
  const g = await lee("t"), hoy = g.periodos.hoy; assert.equal(g.saldo, 3); assert.deepEqual(hoy.cobrado, { app: 0.2, code: 0.1 }); assert.equal(g.periodos.mes.cobrado.app, 2);
  const marcos = hoy.agentes.find((a) => a.nombre === "Marcos")!; assert.ok(Math.abs(marcos.usd! - 0.013) < 1e-9); assert.equal(marcos.veces, 3); assert.equal(marcos.dentro!.length, 2);
  assert.equal(hoy.agentes.find((a) => a.nombre === "Slow")!.usd, 0); assert.equal(hoy.modelos.find((m) => m.nombre === "autor/raro")!.usd, null, "sin precio no se inventa"); assert.ok(hoy.modelos.some((m) => m.nombre === "Flux 3 Klein"));
  const sin = await creaGasto(db, { fetch: (async () => { throw Error("red"); }) as typeof fetch, env: {} })("t"); assert.equal(sin.saldo, null); assert.equal(sin.periodos.hoy.cobrado.app, null); assert.equal(sin.periodos.hoy.agentes.find((a) => a.nombre === "Marcos")!.veces, 3);
});
