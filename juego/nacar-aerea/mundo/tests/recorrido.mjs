// Recorrido funcional: ascensor Sima→Aérea→Sima, tirolina, diálogo con NPC y memoria.
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://127.0.0.1:4173/';
const dir = process.argv[3] ?? '/tmp/nacar-capturas';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
const errores = [];
page.on('pageerror', (e) => errores.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
page.setDefaultTimeout(120000);
const info = async () => page.evaluate(() => {
  const n = window.__nacar;
  return {
    zona: n.zonaActual(), pos: n.jugador.pos.map((v) => Math.round(v * 10) / 10), enAgua: n.jugador.enAgua, enSuelo: n.jugador.enSuelo,
    flags: Object.keys(n.estado.flags), viaje: n.viaje(),
  };
});
const r = {};
const parte = process.argv[4] ?? 'todo';

// 1) Ascensor: Sima del Umbral -> Aérea.
if (parte === 'todo' || parte === 'ascensor') {
await page.goto(`${base}?nuevo=1&zona=N06`, { waitUntil: 'load' });
await page.waitForFunction(() => Boolean(window.__nacar));
await page.waitForTimeout(1500);
const yN06 = await page.evaluate(() => window.__nacar.altura(24.6, -206.8));
await page.evaluate((y) => window.__nacar.teletransportar(24.6, y + 0.5, -206.8, 2.4), yN06);
await page.waitForTimeout(1200);
r.antesAscensor = await info();
r.pistaAscensor = await page.locator('#pista').textContent().catch(() => null);
await page.screenshot({ path: `${dir}/R01-ascensor-sima.png` });
await page.evaluate(() => window.__nacar.acelerar(5));
await page.keyboard.press('e');
await page.waitForFunction(() => window.__nacar.viaje() === null && window.__nacar.estado.flags.ascensorActivado, null, { timeout: 90000 });
await page.waitForTimeout(500);
r.trasSubir = await info();
console.log('SUBIR', JSON.stringify(r.antesAscensor), JSON.stringify(r.trasSubir), r.pistaAscensor);
await page.screenshot({ path: `${dir}/R02-aerea-llegada.png` });
// Volver a bajar.
await page.evaluate(() => window.__nacar.teletransportar(20, 272.6, -211.6, 0));
await page.waitForTimeout(1200);
r.pistaBajar = await page.locator('#pista').textContent().catch(() => null);
await page.keyboard.press('e');
await page.waitForFunction(() => window.__nacar.viaje() === null && window.__nacar.jugador.pos[1] < 0, null, { timeout: 90000 });
await page.waitForTimeout(600);
r.trasBajar = await info();
console.log('BAJAR', JSON.stringify(r.trasBajar), r.pistaBajar);
}

// 2) Tirolina A02 (Arco de las Cuerdas -> A03).
if (parte === 'todo' || parte === 'tirolina') {
await page.goto(`${base}?zona=A02`, { waitUntil: 'load' });
await page.waitForFunction(() => Boolean(window.__nacar));
await page.waitForTimeout(1500);
const gA02 = await page.evaluate(() => window.__nacar.sueloAereo(51.4, -223.6));
await page.evaluate((y) => window.__nacar.teletransportar(51.4, y + 0.6, -223.6, 2.6), gA02 ? gA02.y : 272.9);
await page.waitForTimeout(1200);
r.antesTirolina = await info();
r.pistaTirolina = await page.locator('#pista').textContent().catch(() => null);
await page.screenshot({ path: `${dir}/R03-tirolina-inicio.png` });
await page.evaluate(() => window.__nacar.acelerar(4));
await page.keyboard.press('e');
await page.waitForFunction(() => { const v = window.__nacar.viaje(); return v && v.t > 0.35; }, null, { timeout: 90000 });
r.enTirolina = await info();
await page.screenshot({ path: `${dir}/R04-tirolina-medio.png` });
await page.waitForFunction(() => window.__nacar.viaje() === null, null, { timeout: 120000 });
await page.waitForTimeout(600);
r.trasTirolina = await info();
console.log('TIROLINA', JSON.stringify(r.antesTirolina), JSON.stringify(r.enTirolina), JSON.stringify(r.trasTirolina), r.pistaTirolina);
await page.screenshot({ path: `${dir}/R05-tirolina-fin.png` });
}

// 3) Diálogo con NPC (Tesa en A02) y memoria de dos encuentros.
if (parte === 'todo' || parte === 'npc') {
await page.goto(`${base}?zona=A02`, { waitUntil: 'load' });
await page.waitForFunction(() => Boolean(window.__nacar));
await page.waitForTimeout(1500);
const tesa = await page.evaluate(() => window.__nacar.habitantes().find((h) => h.id === 'tesa'));
await page.evaluate((b) => window.__nacar.teletransportar(b[0] - 1.6, b[1] + 0.4, b[2] - 1.6, 0.8), tesa.base);
await page.waitForTimeout(1400);
r.pistaNpc = await page.locator('#pista').textContent().catch(() => null);
await page.keyboard.press('e');
await page.waitForTimeout(700);
r.burbuja1 = await page.locator('#burbuja').textContent().catch(() => null);
await page.screenshot({ path: `${dir}/R06-npc-tesa.png` });
await page.waitForTimeout(6500);
await page.keyboard.press('e');
await page.waitForTimeout(700);
r.burbuja2 = await page.locator('#burbuja').textContent().catch(() => null);
r.memoriaTesa = await page.evaluate(() => window.__nacar.estado.memorias.tesa);

// 4) Diálogo con Sira en N04 (reparación previa del farol) y captura de la plaza.
await page.goto(`${base}?nuevo=1&zona=N04`, { waitUntil: 'load' });
await page.waitForFunction(() => Boolean(window.__nacar));
await page.waitForTimeout(1800);
await page.screenshot({ path: `${dir}/R07-n04-plaza.png` });
const sira = await page.evaluate(() => window.__nacar.habitantes().find((h) => h.id === 'sira'));
await page.evaluate((b) => window.__nacar.teletransportar(b[0] - 1.5, b[1] + 0.4, b[2] - 2.0, 0.6), sira.base);
await page.waitForTimeout(1400);
r.pistaSira = await page.locator('#pista').textContent().catch(() => null);
await page.keyboard.press('e');
await page.waitForTimeout(700);
r.burbujaSira = await page.locator('#burbuja').textContent().catch(() => null);
await page.screenshot({ path: `${dir}/R08-npc-sira.png` });
console.log('NPC', JSON.stringify(r));
}

console.log(JSON.stringify(r, null, 1));
console.log(errores.length ? 'ERRORES: ' + errores.join(' | ') : 'SIN_ERRORES');
await browser.close();
