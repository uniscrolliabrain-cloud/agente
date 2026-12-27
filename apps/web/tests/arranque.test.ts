// Entrada a la aplicación: vuelve a Inicio, recuerda los grupos plegados y ofrece instalarla.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";
import { AWAY_MS, comesHome } from "../src/lib/return-home";
import { foldedGroups, foldGroup } from "../src/lib/nav-groups";

const box = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => { box.set(k, v); }, removeItem: (k: string) => { box.delete(k); } } });
let standalone = false, agent = "Mozilla/5.0 (Linux; Android 15)";
Object.defineProperty(globalThis, "matchMedia", { configurable: true, value: () => ({ matches: standalone }) });
Object.defineProperty(globalThis, "navigator", { configurable: true, value: { get userAgent() { return agent; } } });
beforeEach(() => { box.clear(); standalone = false; agent = "Mozilla/5.0 (Linux; Android 15)"; });

test("la aplicación abre siempre en Inicio, también en el modo personal", () => {
  assert.match(readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8"), /setViewNow\] = useState<AppView>\("today"\)/);
});
test("al volver tras un rato fuera se va a Inicio, salvo que haya algo a medias", () => {
  assert.equal(comesHome(0, AWAY_MS, false), true);
  assert.equal(comesHome(0, AWAY_MS - 1, false), false);
  assert.equal(comesHome(0, AWAY_MS * 9, true), false);
  assert.equal(comesHome(null, AWAY_MS * 9, false), false);
});
test("los grupos plegados se recuerdan y lo guardado mal no rompe el menú", () => {
  foldGroup("espacio", true); foldGroup("empresa", true); foldGroup("espacio", true);
  assert.deepEqual(foldedGroups(), ["empresa", "espacio"]);
  foldGroup("empresa", false); assert.deepEqual(foldedGroups(), ["espacio"]);
  for (const bad of ["{", "3", "[1,null]"]) { box.set("agntia_sidebar_plegados_v1", bad); assert.deepEqual(foldedGroups(), []); }
});
test("instalar se ofrece en el móvil aunque el navegador no dé su diálogo; «Ahora no» dura una semana", async () => {
  const { askInstall, canOfferInstall, installPostponed, postponeInstall } = await import("../src/lib/install-app");
  box.set("agntia_instalar_no", "1"); // el «no» antiguo, que era para siempre
  assert.equal(canOfferInstall(), true); assert.equal(askInstall(), false, "sin diálogo se explican los pasos");
  postponeInstall(1000); assert.equal(installPostponed(1000 + 6 * 86_400_000), true); assert.equal(installPostponed(1000 + 8 * 86_400_000), false);
  postponeInstall(); assert.equal(canOfferInstall(), false); box.clear();
  standalone = true; assert.equal(canOfferInstall(), false, "ya instalada");
  standalone = false; agent = "Mozilla/5.0 (Windows)"; assert.equal(canOfferInstall(), false, "en ordenador, solo si el navegador lo ofrece");
});
