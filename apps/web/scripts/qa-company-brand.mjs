// Toma capturas de la marca de dos empresas sintéticas sin acceder a servicios reales.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const origin = process.argv[2] ?? "http://127.0.0.1:4201";
const output = process.env.QA_OUTPUT_DIR ?? "/tmp/agntia-company-brand";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.QA_CHROMIUM_EXECUTABLE });
const cases = [
  { id: "alfa", name: "Empresa Alfa", primary: "#7739b9", secondary: "#298156" },
  { id: "beta", name: "Empresa Beta", primary: "#a23925", secondary: "#346393" },
];
try {
  for (const sample of cases) {
    for (const [device, viewport] of [
      ["movil", { width: 390, height: 844 }],
      ["escritorio", { width: 1440, height: 1000 }],
    ]) {
      for (const theme of ["light", "dark"]) {
        const page = await browser.newPage({ viewport, colorScheme: theme });
        const errors = [];
        const user = {
          id: "qa-owner", email: "owner@example.test", name: "Propietario de ensayo",
          role: "admin", tenantId: sample.id, companies: [{ tenantId: sample.id, displayName: "Sin ficha", role: "owner" }],
          setup: { sopIds: [], allowedTools: [], greeting: "" },
        };
        page.on("pageerror", error => errors.push(error.message));
        await page.addInitScript(({ user, theme }) => {
          localStorage.setItem("agente_auth", JSON.stringify({ token: "qa-session", mode: "live", tenantId: user.tenantId }));
          localStorage.setItem("agente_user", JSON.stringify(user));
          localStorage.setItem("agente_theme", theme);
        }, { user, theme });
        await page.route("**/api/**", route => {
          const path = new URL(route.request().url()).pathname;
          if (path === "/api/auth/me") return route.fulfill({ json: user });
          if (path === "/api/company/brand") return route.fulfill({ headers: { "X-Tenant-Id": sample.id }, json: {
            version: 1, name: sample.name, primary: sample.primary, secondary: sample.secondary,
            entryText: `Acceso de ${sample.name}`, logo: null, icon: null,
          } });
          return route.fulfill({ status: 503, json: { error: "Servicio de ensayo" } });
        });
        await page.goto(origin + "/?acceso=1");
        await page.waitForFunction(name => document.title === name, sample.name);
        await page.getByRole("button", { name: "Ajustes", exact: true }).click();
        await page.getByRole("button", { name: "Marca de empresa" }).click();
        assert.equal(await page.getByLabel("Nombre de la aplicación").inputValue(), sample.name);
        assert.equal(await page.getByLabel("Color principal").inputValue(), sample.primary);
        assert.equal(await page.getByLabel("Color secundario").inputValue(), sample.secondary);
        assert.equal(await page.locator("html").getAttribute("data-theme") === "dark", theme === "dark");
        assert.equal(await page.getByRole("button", { name: "Volver a la marca de AgntiaPro" }).count(), 1);
        assert.ok(await page.locator(".settings-menu .aj-body").evaluate(node => node.scrollWidth <= node.clientWidth), "la pantalla no se sale por los lados");
        assert.deepEqual(errors, []);
        // La cortina de entrada tapa la pantalla mientras se desvanece.
        await page.locator("#mo-boot").waitFor({ state: "hidden", timeout: 10_000 });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(output, `${sample.id}-${device}-${theme}.png`), animations: "disabled" });
        await page.close();
      }
    }
  }
  console.log("Ocho capturas verificadas para dos marcas de ensayo, móvil y escritorio, tema claro y oscuro.");
} finally {
  await browser.close();
}
