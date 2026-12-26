// Run with local Vite (127.0.0.1:5173) and Playwright installed; no provider or real tenant.
// CAMERA_PLAYWRIGHT_MODULE may point to a separately installed Playwright module.
import assert from "node:assert/strict";
const { chromium } = await import(process.env.CAMERA_PLAYWRIGHT_MODULE ?? "playwright");
const browser = await chromium.launch({
  ...(process.env.CAMERA_CHROMIUM_PATH ? { executablePath: process.env.CAMERA_CHROMIUM_PATH } : {}),
  args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--no-sandbox"],
});
const url = new URL("/tests/fixtures/knowledge-camera.html", process.env.CAMERA_TEST_URL ?? "http://127.0.0.1:5173");
assert.equal(url.hostname, "127.0.0.1");
const routeNotifications = page => page.route(url => url.pathname.startsWith("/api/"), route => route.fulfill({
  status: 200, contentType: "application/json", headers: { "X-Tenant-Id": "test-company" },
  body: JSON.stringify({ notifications: [] }),
}));
const captureTracks = () => {
  window.__captureTracks = [];
  const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async constraints => {
    const stream = await original(constraints);
    window.__captureTracks.push(...stream.getTracks());
    return stream;
  };
};
try {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({
      viewport: { width: 360, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce",
      isMobile: true, hasTouch: true, permissions: ["camera", "microphone"],
    });
    await context.addInitScript(captureTracks);
    const page = await context.newPage();
    await routeNotifications(page);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    let posts = 0;
    let active = false, reads = 0;
    await page.route("**/api/mediateca/captura", async route => {
      if (route.request().method() === "PUT") active = JSON.parse(route.request().postData()).active;
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ available: true, can: true, active }) });
    });
    await page.route("**/api/mediateca/test-1", async route => {
      reads++;
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: "test-1", processing: { status: "ready" } }) });
    });
    await page.route("**/api/mediateca", async route => {
      posts++;
      assert.equal(active, true, "enviar la grabación es lo que enciende la lectura");
      const req = route.request();
      assert.equal(req.method(), "POST");
      assert.equal(req.headers()["x-tenant-id"], "test-company");
      const body = req.postDataBuffer().toString("latin1");
      assert.match(body, /sop-empresarial,captura-conocimiento/);
      assert.match(body, /name="processKnowledge"\r\n\r\ntrue/);
      assert.match(body, /name="file"; filename="sop-empresarial-.*\.(webm|mp4)"/);
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({
        id: "test-1", fileId: "test-1", collection: "videos", tags: ["sop-empresarial", "captura-conocimiento"], processing: { status: "accepted", taskId: "task-1" },
      }) });
    });
    url.searchParams.set("theme", theme);
    await page.goto(url.href);
    const trigger = page.getByRole("button", { name: "Grabar conocimiento" });
    const gear = page.getByRole("button", { name: "Ajustes" });
    await trigger.waitFor();
    const a = await trigger.boundingBox(), b = await gear.boundingBox();
    assert.ok(a && b && a.x + a.width <= b.x && b.x + b.width <= 360);
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Grabar conocimiento" });
    await dialog.getByRole("button", { name: "Grabar", exact: true }).waitFor();
    await page.waitForFunction(() => document.querySelector(".kc-live")?.readyState >= 2);
    assert.equal(await page.evaluate(() => window.__captureTracks.filter(t => t.readyState === "live").length), 2);
    const bounds = await dialog.boundingBox();
    assert.ok(bounds && bounds.x >= 0 && bounds.y >= 0 && bounds.y + bounds.height <= 800);
    assert.equal(await dialog.evaluate(el => el.scrollWidth > el.clientWidth), false);
    await dialog.getByRole("button", { name: "Grabar", exact: true }).click();
    await page.waitForTimeout(1400);
    await dialog.getByRole("button", { name: "Finalizar" }).click();
    await dialog.getByRole("button", { name: "Enviar a Juan" }).waitFor();
    assert.equal(await page.evaluate(() => window.__captureTracks.filter(t => t.readyState === "live").length), 0);
    await dialog.getByText("Gemini, de Google", { exact: false }).waitFor();
    if (process.env.CAMERA_SHOTS) await page.screenshot({ path: `${process.env.CAMERA_SHOTS}/enviar-${theme}.png` });
    await dialog.getByRole("button", { name: "Enviar a Juan" }).click();
    await dialog.getByText("Grabación guardada").waitFor();
    await dialog.getByText("Juan la está leyendo").waitFor();
    await dialog.getByText("Tu equipo ya la ha leído").waitFor();
    if (process.env.CAMERA_SHOTS) await page.screenshot({ path: `${process.env.CAMERA_SHOTS}/leida-${theme}.png` });
    await dialog.getByRole("button", { name: "Que Juan deje de leerlas" }).click();
    await dialog.getByText("Juan ya no leerá", { exact: false }).waitFor();
    assert.equal(active, false); assert.equal(reads, 1, "leída, se deja de preguntar");
    await dialog.getByRole("button", { name: "Listo" }).click();
    assert.equal(await dialog.count(), 0);
    assert.equal(posts, 1);
    assert.deepEqual(errors, []);
    console.log(theme + ": record + save PASS");
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, reducedMotion: "reduce", isMobile: true, hasTouch: true });
  await context.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("Denied", "NotAllowedError")); });
  const page = await context.newPage();
  await routeNotifications(page);
  let posts = 0;
  await page.route("**/api/mediateca", async route => {
    posts++;
    await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Guardado no confirmado" }) });
  });
  await page.goto(url.href);
  await page.getByRole("button", { name: "Grabar conocimiento" }).click();
  const dialog = page.getByRole("dialog", { name: "Grabar conocimiento" });
  await dialog.getByRole("alert").waitFor();
  const bounds = await dialog.boundingBox();
  assert.ok(bounds && bounds.width <= 320 && bounds.y >= 0 && bounds.y + bounds.height <= 640);
  const chooser = page.waitForEvent("filechooser");
  await dialog.getByRole("button", { name: "Abrir cámara del dispositivo" }).click();
  await (await chooser).setFiles({ name: "captura.mp4", mimeType: "video/mp4", buffer: Buffer.from("synthetic capture") });
  await dialog.getByRole("button", { name: "Guardar en Conocimiento" }).click();
  await dialog.getByText("Guardado no confirmado", { exact: false }).waitFor();
  const link = dialog.getByRole("link", { name: "Conservar copia local" });
  await link.waitFor();
  assert.match(await link.getAttribute("href"), /^blob:/);
  assert.equal(posts, 1);
  await dialog.getByRole("button", { name: "Cerrar", exact: true }).last().click();
  assert.equal(await dialog.count(), 0);
  console.log("permission denied + native fallback + HTTP failure PASS");
  await context.close();
} finally { await browser.close(); }
