// Start UI Lab or its production preview; set UI_LAB_QA_URL to its URL.
// Optional CHROMIUM_EXECUTABLE_PATH selects an installed Chromium.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.UI_LAB_QA_URL || 'http://localhost:5178';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
let checked = 0;
try {
  for (const width of [390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true, isMobile: width === 390, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/?embed=1&view=apps-launcher-v3`);
    await page.locator('.alp-rest-layer').tap({ position: { x: 20, y: 20 } });
    const nav = page.getByRole('navigation', { name: 'Navegación del sistema' });
    await nav.waitFor();
    const screen = async value => { await page.locator(`.alp-root[data-screen="${value}"]`).waitFor(); };
    const bounds = await nav.boundingBox();
    assert(bounds.y + bounds.height <= 901, 'Navigation stays within viewport');
    await page.locator('.alp-fav-grid .alp-app').first().tap();
    await screen('app'); // One tap, including on touch devices.
    const appName = await page.locator('.alp-surface:visible').getAttribute('aria-label');
    const draft = page.locator('.alp-surface:visible textarea');
    await draft.fill('Borrador conservado al cambiar de app');
    await nav.getByRole('button', { name: 'Inicio', exact: true }).tap();
    await screen('home');
    await nav.getByRole('button', { name: 'Recientes', exact: true }).tap();
    await screen('recents');
    await page.getByRole('button', { name: `Abrir ${appName}`, exact: true }).tap();
    await screen('app');
    assert.equal(await page.locator('.alp-surface:visible textarea').inputValue(), 'Borrador conservado al cambiar de app');
    await nav.getByRole('button', { name: 'Inicio', exact: true }).tap();
    await page.getByRole('button', { name: 'Cajón de aplicaciones', exact: true }).tap();
    await screen('drawer');
    const names = await page.locator('.alp-app--drawer').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')));
    assert.equal(names.length, 35);
    for (const name of names) {
      await page.getByRole('button', { name, exact: true }).tap();
      await screen('app');
      await nav.getByRole('button', { name: 'Atrás', exact: true }).tap();
      await screen('drawer');
    }
    await page.keyboard.press('Escape');
    await screen('home');
    const order = () => page.locator('[data-desktop-icon]').evaluateAll(nodes => nodes.map(node => node.dataset.desktopIcon));
    const before = await order();
    const first = await page.locator('[data-desktop-icon] .alp-app').nth(0).boundingBox();
    const second = await page.locator('[data-desktop-icon] .alp-app').nth(1).boundingBox();
    const cdp = await context.newCDPSession(page);
    const start = { x: first.x + first.width / 2, y: first.y + first.height / 2 };
    const end = { x: second.x + second.width / 2, y: second.y + second.height / 2 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
    await page.waitForTimeout(520); // User's long press, not a network wait.
    await page.locator('.alp-drag-preview').waitFor();
    for (let step = 1; step <= 8; step++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + (end.x - start.x) * step / 8, y: start.y + (end.y - start.y) * step / 8 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.locator('.alp-drag-preview').waitFor({ state: 'detached' });
    assert.deepEqual((await order()).slice(0, 2), [before[1], before[0]], 'One long-press gesture moves the icon');
    assert.equal(await page.getByRole('button', { name: /^Mover .* (antes|después)$/ }).count(), 0);
    await nav.getByRole('button', { name: 'Atrás', exact: true }).tap();
    await screen('home');
    await page.getByRole('button', { name: 'Listo', exact: true }).waitFor({ state: 'detached' });
    await page.reload();
    await page.locator('.alp-rest-layer').tap({ position: { x: 20, y: 20 } });
    await screen('home');
    assert.deepEqual((await order()).slice(0, 2), [before[1], before[0]], 'Order survives reload');
    await page.getByRole('button', { name: 'Organizar iconos', exact: true }).click();
    await page.locator('[data-desktop-icon] .alp-app').first().focus();
    await page.keyboard.press('ArrowRight');
    assert.deepEqual((await order()).slice(0, 2), before.slice(0, 2), 'Keyboard can reorder without arrow buttons');
    await page.keyboard.press('Escape');
    await page.screenshot({ path: `/tmp/launcher-android-${width}.png` });
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}px: 35 apps, single tap, Back/Home/Recents, draft retained, touch reorder, persistence, keyboard, no page errors`);
    checked++;
    await context.close();
  }
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: true });
    await page.goto(`${base}/full-app.html`);
    if (width < 600) await page.getByRole('button', { name: 'Abrir menú', exact: true }).click();
    await page.getByRole('button', { name: 'Apps', exact: true }).first().click();
    await page.locator('.alp-rest-layer').tap({ position: { x: 20, y: 20 } });
    const nav = page.getByRole('navigation', { name: 'Navegación del sistema' });
    await nav.waitFor();
    const rect = await nav.boundingBox();
    assert(rect.y + rect.height <= 901, 'Navigation visible inside the full application shell');
    await page.locator('.alp-fav-grid .alp-app').first().tap();
    const surface = page.locator('.alp-surface:visible');
    await surface.waitFor();
    await surface.getByRole('button', { name: /^Cerrar / }).click();
    await nav.getByRole('button', { name: 'Recientes', exact: true }).tap();
    await page.waitForTimeout(300); // Closing animation must not hijack a later navigation.
    await page.locator('.alp-root[data-screen="recents"]').waitFor();
    await nav.getByRole('button', { name: 'Inicio', exact: true }).tap();
    await page.locator('.alp-root[data-screen="home"]').waitFor();
    await page.screenshot({ path: `/tmp/launcher-clone-${width}.png` });
    console.log(`PASS full app ${width}px: navigation visible, exit and closing-animation cancellation`);
    await page.close();
  }
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${base}/?embed=1&view=apps-launcher-v3`);
    await page.locator('.alp-rest-layer').click({ position: { x: 20, y: 20 } });
    await page.locator('.alp-fav-grid .alp-app').first().click();
    const source = await page.locator('.alp-surface:visible').getAttribute('aria-label');
    await page.locator('.alp-surface:visible .awd-related button').first().click();
    await page.locator('.alp-system-nav').getByRole('button', { name: 'Inicio', exact: true }).click();
    await page.locator('.alp-fav-grid').getByRole('button', { name: source, exact: true }).click();
    const row = page.locator('.alp-surface:visible .awd-record').last();
    const subject = await row.locator('small').textContent();
    await row.click();
    await page.locator('.alp-surface:visible .awd-related button').first().click();
    await page.locator('.alp-surface:visible .awd-record[aria-pressed="true"] small').filter({ hasText: subject }).waitFor();
    assert.equal(await page.locator('.alp-surface:visible .awd-record[aria-pressed="true"] small').textContent(), subject);
    await page.locator('.alp-system-nav').getByRole('button', { name: 'Atrás', exact: true }).click();
    assert.equal(await page.locator('.alp-surface:visible').getAttribute('aria-label'), source);
    console.log('PASS cached linked workspace: exact subject and Back restores previous app');
    await page.close();
  }
} finally { await browser.close(); }
assert.equal(checked, 3);
