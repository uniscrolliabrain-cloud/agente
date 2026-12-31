// Saca fotos y medidas del banco de pruebas: node fotos.mjs <carpeta web> <guion.json> <salida>
import { createServer } from "node:http"; import { readFile, writeFile, mkdir } from "node:fs/promises"; import { extname, join } from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(process.env.PW_DIR ?? "/app/")("playwright");
const [web, guion, out] = process.argv.slice(2), TYPES = { ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".bin": "application/octet-stream" };
await mkdir(out, { recursive: true });
let bajado = 0; const srv = createServer(async (q, r) => { try { let p = new URL(q.url, "http://x").pathname; if (p === "/") p = "/index.html"; const b = await readFile(join(web, p)); bajado += b.length; r.writeHead(200, { "content-type": TYPES[extname(p)] ?? "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8900);
const plan = JSON.parse(await readFile(guion, "utf8")), browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-gl=angle", "--enable-precise-memory-info", "--no-sandbox"] });
const page = await browser.newPage({ viewport: plan.size ?? { width: 1280, height: 720 }, deviceScaleFactor: 1 }), errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 400)); }); page.on("pageerror", (e) => errors.push(String(e.stack ?? e).slice(0, 900)));
await page.goto(`http://localhost:8900/?q=${plan.quality ?? "media"}`); 
try { await page.waitForFunction("window.listo", null, { timeout: 60000 }); } catch { console.log("NO ARRANCA", errors); process.exit(1); }
const log = [];
for (const s of plan.shots) {
  const t = Date.now();
  const res = await page.evaluate(async (s) => { const r = s.run ? await (0, eval)(`(async()=>{const e=window.engine;${s.run}})()`) : null; await new Promise((d) => setTimeout(d, s.wait ?? 1500)); return r ?? null; }, s);
  if (s.name) await page.screenshot({ path: join(out, `${s.name}.jpg`), type: "jpeg", quality: 86, timeout: 60000 });
  log.push({ name: s.name, ms: Date.now() - t, res, stats: await page.evaluate("window.stats") }); console.log(JSON.stringify(log.at(-1)));
}
console.log("bajado KB", Math.round(bajado / 1024)); if (errors.length) console.log("ERRORES", [...new Set(errors)].slice(0, 8)); await browser.close(); srv.close();
