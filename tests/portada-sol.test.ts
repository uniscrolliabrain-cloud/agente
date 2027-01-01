// Prueba la puerta elmundodesol.agntiapro.com: entra con la cuenta de siempre y no abre paso a ningún otro dominio.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import { createApp } from "../apps/server/src/app.ts";
import { createStore } from "../apps/server/src/db.ts";
import { paginaSol, portadaSol, SOL_HOST, SOL_ORIGIN } from "../apps/server/src/portada-sol.ts";
import { testConfig } from "./helpers/config.ts";

const INDEX = readFileSync(new URL("../apps/web/index.html", import.meta.url), "utf8");

test("la página lleva su nombre y no pierde nada de la app", () => {
  const html = paginaSol(INDEX);
  assert.match(html, /<title>El Mundo de Sol<\/title>/); assert.match(html, /name="robots" content="noindex"/);
  assert.match(html, /https:\/\/elmundodesol\.agntiapro\.com\/elmundo-compartir\.jpg/); assert.match(html, /id="mo-boot" data-dark=""/);
  assert.match(html, /application-name" content="El Mundo de Sol"/); assert.match(html, /og:title" content="El Mundo de Sol"/); assert.match(html, /theme-color" content="#08070f"/);
  assert.match(html, /src="\/src\/main\.tsx"/);
});

test("solo cambia en su dominio", async () => {
  const dist = mkdtempSync(join(tmpdir(), "sol-")); mkdirSync(dist, { recursive: true }); writeFileSync(join(dist, "index.html"), INDEX);
  try {
    const app = new Hono(); app.use("*", portadaSol(dist)); app.all("*", (c) => c.text("LA DE SIEMPRE"));
    const get = async (host: string, path = "/", method = "GET") => (await app.request(`http://${host}${path}`, { method, headers: { host } })).text();
    assert.match(await get(SOL_HOST), /El Mundo de Sol/);
    assert.equal(JSON.parse(await get(SOL_HOST, "/manifest.webmanifest")).name, "El Mundo de Sol");
    for (const host of ["app.agntiapro.com", "antesala.agntiapro.com", `otro.${SOL_HOST}`, `${SOL_HOST}.malo.com`]) assert.equal(await get(host), "LA DE SIEMPRE", host);
    assert.equal(await get(SOL_HOST, "/api/health"), "LA DE SIEMPRE"); assert.equal(await get(SOL_HOST, "/", "POST"), "LA DE SIEMPRE");
  } finally { rmSync(dist, { recursive: true, force: true }); }
});

test("la app acepta ese origen y ningún parecido", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "sol-app-")), config = testConfig({ dataDir }), db = await createStore({ dataDir }), server = await createApp(db, config);
  t.after(async () => { await server.agent.stop(); await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const entra = (origin: string) => server.app.request("/api/auth/agntia/entrar", { method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify({ direccion: "nadie", clave: "no-es-esta" }) });
  assert.equal((await entra(SOL_ORIGIN)).status, 401);
  for (const origin of ["http://elmundodesol.agntiapro.com", "https://otro.agntiapro.com", "https://x.elmundodesol.agntiapro.com", "https://elmundodesol.agntiapro.com.malo.com", "null"]) assert.equal((await entra(origin)).status, 403, origin);
});
