// Comprobación visual local con Chromium headless y SwiftShader: capturas de zonas y errores de consola.
// Uso: node tests/visual.mjs [urlBase] [carpetaSalida] [filtroIds]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4173/';
const salida = process.argv[3] ?? '/tmp/nacar-capturas';
mkdirSync(salida, { recursive: true });

let rutas = [
  { id: 'N01', url: `${base}?nuevo=1&zona=N01`, espera: 2600 },
  { id: 'N01-mar', url: `${base}?nuevo=1&pos=0,-4,-8&yaw=3.1416&pitch=0.1`, espera: 1800 },
  { id: 'N02', url: `${base}?nuevo=1&zona=N02`, espera: 1800 },
  { id: 'N03-boro', url: `${base}?nuevo=1&pos=-25,-30,-60&yaw=3.1416&pitch=0.08`, espera: 1800 },
  { id: 'N04', url: `${base}?nuevo=1&zona=N04`, espera: 2200 },
  { id: 'N04-plaza', url: `${base}?nuevo=1&pos=26,-34,-108&yaw=3.1416&pitch=0.1`, espera: 2000 },
  { id: 'N05', url: `${base}?nuevo=1&zona=N05`, espera: 2000 },
  { id: 'N06', url: `${base}?nuevo=1&zona=N06`, espera: 2000 },
  { id: 'N07', url: `${base}?nuevo=1&zona=N07`, espera: 1800 },
  { id: 'N08', url: `${base}?nuevo=1&zona=N08`, espera: 1800 },
  { id: 'N09', url: `${base}?nuevo=1&zona=N09`, espera: 1800 },
  { id: 'N10', url: `${base}?nuevo=1&zona=N10`, espera: 1800 },
  { id: 'N11', url: `${base}?nuevo=1&zona=N11`, espera: 1800 },
  { id: 'N12', url: `${base}?nuevo=1&zona=N12`, espera: 1800 },
  { id: 'N13', url: `${base}?nuevo=1&zona=N13`, espera: 1800 },
  { id: 'N14', url: `${base}?nuevo=1&zona=N14`, espera: 1800 },
  { id: 'N15', url: `${base}?nuevo=1&zona=N15`, espera: 1800 },
  { id: 'N16', url: `${base}?nuevo=1&zona=N16`, espera: 1800 },
  { id: 'N17', url: `${base}?nuevo=1&zona=N17`, espera: 1800 },
  { id: 'N18', url: `${base}?nuevo=1&zona=N18`, espera: 1800 },
  { id: 'A01', url: `${base}?nuevo=1&zona=A01`, espera: 2600 },
  { id: 'A02', url: `${base}?nuevo=1&zona=A02`, espera: 2200 },
  { id: 'A03', url: `${base}?nuevo=1&zona=A03`, espera: 2200 },
  { id: 'A04', url: `${base}?nuevo=1&zona=A04`, espera: 2200 },
];
if (process.argv[4]) {
  const filtro = process.argv[4].split(',');
  rutas = rutas.filter((r) => filtro.includes(r.id));
}

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(180000);
const errores = [];
page.on('pageerror', (e) => errores.push(`pageerror: ${e.message}`));
page.setDefaultTimeout(120000);
page.on('console', (m) => { if (m.type() === 'error') errores.push(`console: ${m.text()}`); });

for (const r of rutas) {
  const t0 = Date.now();
  await page.goto(r.url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => Boolean(window.__nacar), null, { timeout: 30000 });
  await page.waitForTimeout(r.espera);
  await page.screenshot({ path: `${salida}/${r.id}.png` });
  const info = await page.evaluate(() => {
    const n = window.__nacar;
    return {
      zona: n.zonaActual(), ambiente: n.ambiente(),
      pos: n.jugador.pos.map((v) => Math.round(v * 10) / 10),
      enAgua: n.jugador.enAgua, enSuelo: n.jugador.enSuelo,
      pista: document.getElementById('pista')?.textContent,
    };
  });
  console.log(r.id, `${Date.now() - t0}ms`, JSON.stringify(info));
}
console.log(errores.length ? `ERRORES (${errores.length}):\n${errores.slice(0, 12).join('\n')}` : 'SIN_ERRORES');
await browser.close();
