// Prueba el enlace corto /descargar de El Mundo: APK firmado si hay versión, y si no, la instalación desde el navegador.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { aparatoDe, apkDeVersiones, apkPublicado, descargarRoutes } from "../apps/server/src/descargar.ts";

const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 Chrome/140 Safari/537.36";

const conApk = async () =>
  "https://github.com/uniscrolliabrain-cloud/agente/releases/download/android-0.1.8/app-release.apk";
const sinApk = async () => null;
const app = (apk: () => Promise<string | null>) => {
  const a = new Hono();
  a.route("/", descargarRoutes(apk));
  return a;
};

test("reconoce el aparato por lo que dice el navegador", () => {
  assert.equal(aparatoDe(ANDROID), "android");
  assert.equal(aparatoDe(IPHONE), "iphone");
  assert.equal(aparatoDe(MAC), "ordenador");
});

test("saca el APK de la primera versión publicada y salta los borradores", () => {
  assert.equal(
    apkDeVersiones([
      { draft: true, assets: [{ name: "app-release.apk", browser_download_url: "https://example.test/apk" }] },
    ]),
    null,
  );
  assert.equal(
    apkDeVersiones([
      {
        draft: false,
        assets: [
          { name: "app-release.aab", browser_download_url: "https://example.test/aab" },
          { name: "app-release.apk", browser_download_url: "https://example.test/apk" },
        ],
      },
    ]),
    "https://example.test/apk",
  );
  assert.equal(apkDeVersiones("no es una lista"), null);
});

test("en Android con APK publicado, el botón descarga el firmado", async () => {
  const r = await app(conApk).request("/descargar", { headers: { "user-agent": ANDROID } });
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /href="\/descargar\/apk"/);
  assert.match(html, /Descargar la app/);
  assert.match(html, /APK firmado/);
  const ir = await app(conApk).request("/descargar/apk");
  assert.equal(ir.status, 302);
  assert.equal(
    ir.headers.get("location"),
    "https://github.com/uniscrolliabrain-cloud/agente/releases/download/android-0.1.8/app-release.apk",
  );
});

test("en Android sin APK, instala desde el navegador y dice dónde pulsar", async () => {
  const r = await app(sinApk).request("/descargar", { headers: { "user-agent": ANDROID } });
  const html = await r.text();
  assert.doesNotMatch(html, /href="\/descargar\/apk"/);
  assert.match(html, /Instalar aplicación/);
  assert.match(html, /id="instalar"/);
  assert.equal((await app(sinApk).request("/descargar/apk")).headers.get("location"), "/descargar");
});

test("en iPhone enseña los dos pasos y en ordenador la instalación del navegador", async () => {
  const iphone = await (await app(conApk).request("/descargar", { headers: { "user-agent": IPHONE } })).text();
  assert.match(iphone, /Compartir/);
  assert.match(iphone, /Añadir a pantalla de inicio/);
  assert.doesNotMatch(iphone, /descargar\/apk/);
  const pc = await (await app(conApk).request("/descargar", { headers: { "user-agent": MAC } })).text();
  assert.match(pc, /Instalar aplicación/);
  assert.doesNotMatch(pc, /descargar\/apk/);
});

test("en francés y sin cuentas, nombres ni contraseñas; al abrir lleva a la puerta de El Mundo", async () => {
  const fr = await (await app(conApk).request("/descargar?l=fr", { headers: { "user-agent": ANDROID } })).text();
  assert.match(fr, /Télécharger l'application/);
  assert.match(fr, /lang="fr"/);
  for (const h of [
    fr,
    await (await app(conApk).request("/descargar", { headers: { "user-agent": ANDROID } })).text(),
  ]) {
    assert.doesNotMatch(h, /contraseña|password|correo|email/i);
  }
  assert.match(fr, /href="\/\?puerta=mundo"/);
});

test("el manifiesto de /descargar abre en la puerta de El Mundo", async () => {
  const m = await (await app(conApk).request("/descargar/manifest.webmanifest")).json();
  assert.equal(m.start_url, "/?acceso=1&puerta=mundo");
  assert.equal(m.display, "standalone");
  assert.equal(m.scope, "/");
});

test("pregunta a GitHub de verdad: la petición se puede enviar y encuentra el APK", async () => {
  const lista = [{ draft: false, assets: [{ name: "app-release.apk", browser_download_url: "https://example.test/apk" }] }];
  const github = (async (url: string, init?: RequestInit) => {
    new Request(url, init);
    return Response.json(lista);
  }) as typeof fetch;
  assert.equal(await apkPublicado(github), "https://example.test/apk");
});
