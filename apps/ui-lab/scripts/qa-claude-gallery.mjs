import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const origin = "http://127.0.0.1:5178";
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.goto(origin + "/?claude=1");
  const gallery = page.locator(".wl-claude-gallery");
  const screen = page.locator(".wl-claude-screen");
  await gallery.waitFor();
  const count = Number(await gallery.getAttribute("data-screen-count"));
  assert.ok(count >= 55, "Claude catalog unexpectedly reduced");
  const id = () => screen.getAttribute("data-screen-id");
  async function ready() {
    await screen.locator(":scope > *").first().waitFor({ state: "attached" });
    assert.equal(await screen.getByText("No se pudo cargar esta pantalla.", { exact: true }).count(), 0);
  }
  async function swipe(dx, dy) {
    await gallery.evaluate((el, [dx, dy]) => {
      const touch = (x, y) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
      const first = touch(195, 400), last = touch(195 + dx, 400 + dy);
      el.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [first], changedTouches: [first] }));
      el.dispatchEvent(new TouchEvent("touchend", { bubbles: true, touches: [], changedTouches: [last] }));
    }, [dx, dy]);
  }
  async function changed(previous) {
    await page.waitForFunction(old => document.querySelector(".wl-claude-screen")?.getAttribute("data-screen-id") !== old, previous);
    await ready();
  }
  await ready();
  const first = await id();
  await swipe(8, -150);
  assert.equal(await id(), first, "Vertical scroll changed screen");
  await swipe(-120, 10);
  await changed(first);
  const second = await id();
  await swipe(120, 10);
  await changed(second);
  assert.equal(await id(), first);
  await swipe(120, 10);
  await changed(first);
  const last = await id();
  await swipe(-120, 10);
  await changed(last);
  assert.equal(await id(), first, "Circular wrap failed");
  const seen = new Set([first]);
  for (let i = 0; i < count; i++) {
    const previous = await id();
    await swipe(-120, 10);
    await changed(previous);
    if (i < count - 1) { assert.ok(!seen.has(await id()), "Premature wrap"); seen.add(await id()); }
  }
  assert.equal(seen.size, count);
  assert.equal(await id(), first);
  assert.equal(await page.locator(".wl-claude-gallery > :not(.wl-claude-screen)").count(), 0, "Unexpected gallery chrome");
  assert.equal(await page.evaluate(() => localStorage.getItem("agente_auth")), null, "Claude gallery wrote a session");
  console.log("PASS: " + count + " registered Claude screens, circular horizontal gestures, vertical rejection, no gallery chrome or auth writes");
} finally {
  await browser.close();
}
