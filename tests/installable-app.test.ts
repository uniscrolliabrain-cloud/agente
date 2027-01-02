// Comprueba el manifiesto, el aislamiento de avisos y el trabajador sin enviar mensajes reales.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import { Hono } from "hono";
import { BrowserPush, isBrowserPushEndpoint } from "../apps/server/src/browser-push.ts";
import { createStore } from "../apps/server/src/db.ts";
import { installationWebRoutes, androidAssetLinks } from "../apps/server/src/installation-web.ts";
import { notificationPrefsRoutes } from "../apps/server/src/notification-prefs.ts";
import type { CompanyBrand } from "../apps/server/src/company-brand.ts";

test("manifiesto usa solo la marca pública de la instalación y asset links valida la huella", async () => {
  let brand: CompanyBrand | null = null;
  const fingerprint = Array(32).fill("a2").join(":");
  const app = installationWebRoutes(async () => brand, () => androidAssetLinks(fingerprint));
  const manifest = await app.request("/manifest.webmanifest");
  assert.match(manifest.headers.get("content-type") ?? "", /application\/manifest\+json/);
  assert.equal(manifest.headers.get("cache-control"), "no-store");
  const base = await manifest.json();
  assert.equal(base.name, "AgntiaPro");
  assert.equal(base.theme_color, "#752cbf", "la franja de abajo del móvil es morada; la de arriba la aclara index.html");
  brand = { name: "Empresa Alfa", version: 1, entryText: "", primary: "#7739b9", secondary: "#298156", logo: null, icon: "AAAA" };
  const themed = await (await app.request("/manifest.webmanifest")).json();
  assert.equal(themed.name, "Empresa Alfa");
  assert.equal(themed.theme_color, "#7739b9");
  assert.ok(themed.icons.some((icon: { src: string }) => icon.src === "/app-icons/empresa-maskable.svg"));
  const icon = await app.request("/app-icons/empresa-maskable.svg");
  assert.equal(icon.status, 200);
  assert.match(await icon.text(), /data:image\/png;base64,AAAA/);
  assert.equal((await (await app.request("/.well-known/assetlinks.json")).json())[0].target.package_name, "com.agntiapro.android");
  assert.deepEqual(androidAssetLinks("huella inválida"), []);
});

test("aviso solo para el navegador consentido, con preferencia, empresa y sesión vigentes", async () => {
  const db = await createStore();
  try {
    let membership = true;
    const sends: string[] = [];
    const push = new BrowserPush(db, "clave-de-ensayo", async (owner, tenant) => membership && owner === "ana" && tenant === "alfa",
      async subscription => { sends.push(subscription.endpoint); });
    const unauthenticated = notificationPrefsRoutes(db);
    assert.equal((await unauthenticated.request("/browser")).status, 404);
    const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string } } } }>();
    app.use("*", async (c, next) => {
      c.set("owner", "ana");
      c.set("ctx", { tenantId: c.req.header("X-Test-Tenant") ?? "alfa", actor: { kind: "human" } });
      await next();
    });
    app.route("/", notificationPrefsRoutes(db, undefined, undefined, push));
    const { createHash } = await import("node:crypto");
    const id = createHash("sha256").update("sesion-ana").digest("hex");
    const headers = { Authorization: "Bearer sesion-ana", "Content-Type": "application/json" };
    await db.put("system", "sessions", { id, owner: "ana", expiresAt: Date.now() + 60_000, tenantId: "alfa" });
    const notice = { owner: "ana", tenantId: "alfa", type: "task.failed" };
    await push.deliver(notice);
    assert.deepEqual(sends, []);
    const subscription = { endpoint: "https://fcm.googleapis.com/fcm/send/ensayo", keys: {
      p256dh: Buffer.alloc(65, 4).toString("base64url"), auth: Buffer.alloc(16, 5).toString("base64url"),
    } };
    assert.equal((await app.request("/browser", { method: "PUT", headers, body: JSON.stringify(subscription) })).status, 200);
    assert.equal((await (await app.request("/browser", { headers: { ...headers, "X-Test-Tenant": "beta" } })).json()).enabled, false);
    await push.deliver({ ...notice, tenantId: "beta" });
    assert.equal(sends.length, 0);
    await push.deliver(notice);
    assert.deepEqual(sends, [subscription.endpoint]);
    await app.request("/prefs", { method: "PUT", headers, body: JSON.stringify({ disabled: ["task.failed"] }) });
    await push.deliver(notice);
    assert.equal(sends.length, 1);
    membership = false;
    await push.deliver({ ...notice, type: "info" });
    assert.equal(sends.length, 1);
    membership = true;
    await db.remove("system", "sessions", id);
    await push.deliver({ ...notice, type: "info" });
    assert.equal(sends.length, 1);
    assert.equal((await app.request("/browser", { method: "PUT", headers, body: "null" })).status, 200);
    assert.equal((await (await app.request("/browser", { headers })).json()).enabled, false);
  } finally { await db.close(); }
});

test("el push no acepta destinos ajenos a los servicios del navegador", () => {
  assert.equal(isBrowserPushEndpoint("https://fcm.googleapis.com/fcm/send/id:123"), true);
  assert.equal(isBrowserPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/ensayo"), true);
  for (const url of ["https://example.test/aviso", "http://fcm.googleapis.com/fcm/send/token",
    "https://fcm.googleapis.com.example.test/fcm/send/token", "https://example.test@fcm.googleapis.com/fcm/send/token",
    "https://fcm.googleapis.com:444/fcm/send/token", "https://fcm.googleapis.com/other/token"])
    assert.equal(isBrowserPushEndpoint(url), false, url);
});

test("el trabajador solo guarda la pantalla genérica y nunca intercepta una API", async () => {
  const code = await readFile(new URL("../apps/web/public/sw.js", import.meta.url), "utf8");
  const listeners = new Map<string, (event: Record<string, unknown>) => void>();
  const cacheWrites: string[] = [];
  const notifications: string[] = [];
  const launches: string[] = [];
  let edge: Response | undefined;
  runInNewContext(code, {
    URL, Request: class { constructor(readonly url: string) {} },
    Response,
    fetch: async () => { if (!edge) throw Error("offline"); return edge; },
    caches: { open: async () => ({
      add: async (request: { url: string }) => { cacheWrites.push(request.url); },
      match: async (path: string) => path === "/offline.html" ? new Response("Sin conexión") : path === "/volviendo.html" ? new Response("Ahora volvemos") : undefined,
    }) },
    self: {
      addEventListener: (name: string, handler: (event: Record<string, unknown>) => void) => listeners.set(name, handler),
      location: { origin: "https://app.example.test" },
      skipWaiting: async () => undefined,
      clients: { openWindow: async (path: string) => launches.push(path) },
      registration: { showNotification: async (title: string) => notifications.push(title) },
    },
  });
  const capture = (name: string, data: Record<string, unknown> = {}) => {
    let promise: Promise<unknown> | undefined;
    listeners.get(name)?.({ ...data, waitUntil: (p: Promise<unknown>) => { promise = p; },
      respondWith: (p: Promise<unknown>) => { promise = p; } });
    return promise;
  };
  await capture("install");
  assert.deepEqual(cacheWrites, ["/offline.html", "/volviendo.html"]);
  const request = (path: string, mode = "navigate") => ({ method: "GET", url: "https://app.example.test" + path, mode });
  assert.equal(capture("fetch", { request: request("/api/threads") }), undefined);
  assert.equal(capture("fetch", { request: request("/assets/app.js", "cors") }), undefined);
  const offline = await capture("fetch", { request: request("/") }) as Response;
  assert.equal(await offline.text(), "Sin conexión");
  for (const [status, text] of [[502, "Ahora volvemos"], [530, "Ahora volvemos"], [200, "origen"], [404, "origen"], [500, "origen"]] as const) {
    edge = new Response("origen", { status });
    assert.equal(await (await capture("fetch", { request: request("/") }) as Response).text(), text, String(status));
  }
  assert.equal(capture("push", { data: { text: () => '{"contenido":"privado"}' } }), undefined);
  await capture("push", { data: { text: () => "aviso" } });
  assert.deepEqual(notifications, ["AgntiaPro"]);
  await capture("notificationclick", { notification: { close() {} } });
  assert.deepEqual(launches, ["/?acceso=1&avisos=1"]);
});

test("el servidor oculta Web Push sin configuración y monta el consentimiento bajo el principal autenticado", async t => {
  const { default: webPush } = await import("web-push");
  const { arrancar, EMPRESAS } = await import("./capacidades/harness.ts");
  const { publicKey, privateKey } = webPush.generateVAPIDKeys();
  const names = ["WEB_PUSH_VAPID_SUBJECT", "WEB_PUSH_VAPID_PUBLIC_KEY", "WEB_PUSH_VAPID_PRIVATE_KEY"] as const;
  const previous = names.map(name => process.env[name]);
  t.after(() => names.forEach((name, index) => {
    const value = previous[index];
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }));
  names.forEach(name => { delete process.env[name]; });
  const without = await arrancar({ config: { mode: "live" } });
  try {
    assert.equal((await without.pedir("a", "/api/notifications/browser")).status, 404);
  } finally { await without.cerrar(); }

  process.env.WEB_PUSH_VAPID_SUBJECT = "mailto:nobody@example.test";
  process.env.WEB_PUSH_VAPID_PUBLIC_KEY = publicKey;
  process.env.WEB_PUSH_VAPID_PRIVATE_KEY = privateKey;
  const withPush = await arrancar({ config: { mode: "live" } });
  try {
    const settings = await withPush.pedir("a", "/api/notifications/browser");
    assert.equal(settings.status, 200);
    assert.equal(settings.headers.get("x-tenant-id"), EMPRESAS.a);
    assert.deepEqual(await settings.json(), { publicKey, enabled: false });
    assert.equal((await withPush.server.app.request("/api/notifications/browser")).status, 401);
  } finally { await withPush.cerrar(); }
});
