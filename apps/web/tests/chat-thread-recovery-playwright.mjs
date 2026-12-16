import assert from "node:assert/strict";

const base = new URL(process.env.CHAT_RECOVERY_TEST_URL ?? "http://127.0.0.1:4173/?acceso=1");
assert.ok(["localhost", "127.0.0.1"].includes(base.hostname), "Use a local application");
const { chromium } = await import(new URL("../../ui-lab/node_modules/playwright/index.mjs", import.meta.url).href);
const browser = await chromium.launch({ executablePath: process.env.QA_CHROMIUM_EXECUTABLE });
try {
  const scenarios = [
    { existing: true, remembered: "hilo-ajeno-o-borrado" },
    { existing: false, remembered: "hilo-ajeno-o-borrado" },
    { existing: true, remembered: "hilo-activo" },
  ];
  for (const { existing, remembered } of scenarios) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.setDefaultTimeout(10_000);
    const tenantId = "empresa-activa";
    const user = { id: "owner-fixture", name: "Propietario", role: "user", tenantId };
    const thread = { id: "hilo-activo", title: "Conversación", messageCount: 0, messages: [] };
    const headers = { "X-Tenant-Id": tenantId };
    const attemptedThreads = [];
    let creates = 0;
    let runs = 0;
    await page.addInitScript(({ user, tenantId, remembered }) => {
      localStorage.setItem("agente_auth", JSON.stringify({ token: "token-fixture", mode: "live", tenantId }));
      localStorage.setItem("agente_user", JSON.stringify(user));
      localStorage.setItem("agente_active_thread", remembered);
    }, { user, tenantId, remembered });
    await page.route("**/api/**", async route => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      if (path === "/api/auth/me") return route.fulfill({ json: user });
      if (path === "/api/threads") {
        if (request.method() === "POST") {
          creates++;
          return route.fulfill({ status: 201, headers, json: thread });
        }
        return route.fulfill({ headers, json: existing ? [thread] : [] });
      }
      if (path.startsWith("/api/threads/")) {
        if (request.method() === "GET") attemptedThreads.push(path);
        if (path.endsWith(`/${thread.id}`)) return route.fulfill({ headers, json: thread });
        return route.fulfill({ status: 404, headers, json: { error: "Hilo fuera de la sesión" } });
      }
      if (path.endsWith("/company/notebook/informacion-01")) {
        return route.fulfill({ headers, json: { tenantId, id: "informacion-01", version: 0, blocks: null } });
      }
      if (path === "/api/copilotkit/run") {
        runs++;
        assert.equal(request.headers()["x-tenant-id"], tenantId);
        const { runId, threadId } = request.postDataJSON();
        assert.equal(threadId, thread.id);
        const events = [
          { type: "RUN_STARTED", runId, threadId },
          { type: "TEXT_MESSAGE_CONTENT", delta: "Respuesta al documento de la empresa activa" },
          { type: "RUN_FINISHED", runId, threadId },
        ];
        return route.fulfill({ headers, contentType: "text/event-stream", body: events.map(event => `data: ${JSON.stringify(event)}\n\n`).join("") });
      }
      return route.fulfill({ status: 503, headers, json: { error: "API ajena al fixture" } });
    });
    await page.goto(base.href);
    await page.locator('button[aria-label="Ajustes y cuenta"], button[aria-label="Ajustes"]').first().click();
    await page.locator(".settings-menu").getByRole("button", { name: "Tu Empresa" }).click();
    const notebook = page.getByRole("dialog", { name: "Mi Empresa", exact: true });
    const chat = notebook.getByRole("region", { name: "Chat con tu agente" });
    await chat.locator("textarea").fill("Quiero revisar mi documento");
    await chat.getByRole("button", { name: "Enviar", exact: true }).click();
    await chat.getByText("Respuesta al documento de la empresa activa", { exact: true }).waitFor();
    assert.deepEqual(attemptedThreads, [`/api/threads/${thread.id}`]);
    assert.equal(creates, existing ? 0 : 1);
    assert.equal(runs, 1);
    await page.close();
  }
  console.log("Mi Empresa recupera un hilo válido y puede enviar con la empresa activa en los tres escenarios");
} finally {
  await browser.close();
}
