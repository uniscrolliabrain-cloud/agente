import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { Hono } from "hono";
import { webComercial } from "../apps/server/src/web-comercial.ts";

const dist = mkdtempSync(join(tmpdir(), "web-"));
for (const dir of ["sitio/assets", "landing", "assets"]) mkdirSync(join(dist, dir), { recursive: true });
writeFileSync(join(dist, "index.html"), "APLICACION");
writeFileSync(join(dist, "sitio/index.html"), "PORTADA");
writeFileSync(join(dist, "sitio/assets/index-1.js"), "1");
writeFileSync(join(dist, "assets/app.js"), "APLICACION");
writeFileSync(join(dist, "landing/laia.webp"), "foto");
test.after(() => rmSync(dist, { recursive: true, force: true }));

const app = new Hono();
app.use("*", webComercial(dist));
app.all("*", (c) => c.text("APLICACION"));
const get = (host: string, path: string, method = "GET") => app.request(`http://${host}${path}`, { method, headers: { host } });

test("www entrega la portada, lo legal y sus fotos", async () => {
  for (const path of ["/", "/legal", "/legal/", "/?utm_source=x"]) {
    const page = await get("www.agntiapro.com", path);
    assert.equal(page.status, 200); assert.equal(await page.text(), "PORTADA");
  }
  const photo = await get("www.agntiapro.com", "/landing/laia.webp");
  assert.equal(await photo.text(), "foto"); assert.match(photo.headers.get("cache-control")!, /86400/);
  assert.match((await get("www.agntiapro.com", "/sitio/assets/index-1.js")).headers.get("cache-control")!, /immutable/);
});

test("www no da paso a la aplicación ni a su API", async () => {
  for (const [path, method] of [["/api/health", "GET"], ["/api/auth/login", "POST"], ["/assets/app.js", "GET"], ["/index.html", "GET"], ["/landing/..%2findex.html", "GET"]] as const) {
    const answer = await get("www.agntiapro.com", path, method);
    assert.equal(answer.status, 404, path); assert.doesNotMatch(await answer.text(), /APLICACION/);
  }
});

test("las entradas de antes llevan a la pantalla de acceso de la app", async () => {
  for (const path of ["/?acceso=1", "/login", "/api/auth/oauth/google/start"]) {
    const answer = await get("www.agntiapro.com", path);
    assert.equal(answer.status, 302); assert.equal(answer.headers.get("location"), "https://app.agntiapro.com/?acceso=1");
  }
});

test("el dominio sin www y las páginas legales antiguas llegan a su sitio", async () => {
  const apex = await get("agntiapro.com", "/legal?a=1");
  assert.equal(apex.status, 301); assert.equal(apex.headers.get("location"), "https://www.agntiapro.com/legal?a=1");
  assert.equal((await get("www.agntiapro.com", "/privacidad.html")).headers.get("location"), "/legal#privacidad");
});

test("la aplicación y la antesala siguen igual", async () => {
  for (const host of ["app.agntiapro.com", "antesala.agntiapro.com", "127.0.0.1:8787"])
    assert.equal(await (await get(host, "/")).text(), "APLICACION");
});
