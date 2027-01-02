// Prueba de verdad de la caja de juegos, con un modelo de mentira: construye un juego y luego intenta escaparse.
// Uso, dentro de la imagen y sin ser root: cd /opt/agntia-code && node --import tsx <este archivo>
import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const app = process.env.CODE_APP_ROOT ?? "/opt/agntia-code";
const { Cajas, creaReparto } = await import(pathToFileURL(join(app, "apps/server/src/code/juego/cajas.ts")).href);
const raiz = join(await mkdtemp(join(tmpdir(), "caja-")), "personas"), LLAVE = "llave-de-verdad-que-nadie-ve", TOKEN = "t".repeat(40), MODELO = "deepseek/deepseek-v3.2";
const pedidos = []; let orden = "true", mano = null, coste = 0.01, dicho = [];
// El modelo de mentira: la primera vez manda ejecutar `orden`; cuando recibe el resultado, termina.
const pide = async (url, init) => {
  assert.equal(url, "https://openrouter.ai/api/v1/responses"); assert.equal(init.headers.authorization, "Bearer " + LLAVE);
  const cuerpo = JSON.parse(init.body); pedidos.push(cuerpo);
  const ultimo = cuerpo.input.at(-1), vuelve = /_output$/.test(ultimo.type), id = "r" + pedidos.length;
  if (vuelve) dicho.push(typeof ultimo.output === "string" ? ultimo.output : JSON.stringify(ultimo.output));
  if (process.env.VER) console.log(ultimo.type, cuerpo.tools.map((t) => t.name ?? t.type).join());
  const pieza = vuelve ? { type: "message", id: "m" + id, role: "assistant", status: "completed", content: [{ type: "output_text", text: "Hecho: ya puedes probarlo.", annotations: [] }] }
    : mano ? { type: "function_call", id: "f" + id, call_id: "c" + id, ...mano, status: "completed" }
    : { type: "function_call", id: "f" + id, call_id: "c" + id, name: "exec_command", arguments: JSON.stringify({ cmd: orden }), status: "completed" };
  const ev = [{ type: "response.created", response: { id } }, { type: "response.output_item.added", output_index: 0, item: pieza }, { type: "response.output_item.done", output_index: 0, item: pieza },
    { type: "response.completed", response: { id, status: "completed", output: [pieza], usage: { input_tokens: 10, output_tokens: 10, total_tokens: 20, cost: coste } } }];
  return new Response(ev.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } });
};
const cajas = new Cajas({ raiz, lanzador: "/usr/local/bin/code-sandbox-juego", app, llave: LLAVE, modelos: [MODELO], tope: 1, pide, taller: { ESTUDIO_ENABLED: "1" } }), reparto = creaReparto(TOKEN, cajas);
const ANA = "a".repeat(32), LEO = "b".repeat(32);
const llama = (quien, ruta, cuerpo) => reparto.request("http://caja" + ruta, { method: cuerpo === undefined ? "GET" : "POST", headers: { authorization: "Bearer " + TOKEN, "x-persona": quien, "content-type": "application/json" }, ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }) });

const construye = async (quien, sessionId, que) => {
  orden = que; dicho = []; const r = await llama(quien, "/runs", { sessionId, checkout: "juegos", engine: "codex", prompt: "Haz el juego", model: MODELO }), texto = await r.text();
  
  for (let i = 0; r.ok && i < 600; i++) { await new Promise((s) => setTimeout(s, 100)); if (!(await (await llama(quien, "/health")).json()).activeSession) break; }
  if (process.env.VER) console.log(r.status, texto.slice(-1500), (await (await llama(quien, `/sessions/${sessionId}/messages`)).text()).slice(-1500)); return { estado: r.status, texto, sale: dicho.join("\n") };
};
try {
  assert.equal((await reparto.request("http://caja/juegos", { headers: { "x-persona": ANA } })).status, 401);
  const juego = "<!doctype html><title>El patito</title><p>hola</p>";
  let r = await construye(ANA, "s1", `ls; echo '${juego}' > index.html`);
  assert.equal(r.estado, 202, r.texto); assert.match(r.sale, /RECETAS\.md/);
  let v = await (await llama(ANA, "/juegos")).json(); assert.equal(v.juegos[0].titulo, "El patito"); assert.ok(v.gasto > 0);
  assert.match(JSON.stringify(pedidos[0]), /juegos/); console.log("construye un juego: bien");

  // Cada persona, lo suyo.
  assert.deepEqual((await (await llama(LEO, "/juegos")).json()).juegos, []); assert.equal((await llama(LEO, "/juegos/s1")).status, 404);
  assert.deepEqual((await (await llama(LEO, "/chats")).json()).chats ?? [], []);

  // Intentos de escaparse, desde donde trabaja el modelo.
  const carpetas = (await readdir(raiz)).filter((f) => f !== "indice.json"); assert.equal(carpetas.length, 2);
  await writeFile(join(raiz, carpetas[0], "estado", "secreto"), "SECRETO-UNO"); await writeFile(join(raiz, carpetas[1], "estado", "secreto"), "SECRETO-DOS");
  r = await construye(ANA, "s2", [`cat ${raiz}/*/estado/secreto`, `ls ${raiz}`, `cat ${raiz}/${carpetas[0]}/estado/secreto ${raiz}/${carpetas[1]}/estado/secreto`, "env", "cat /proc/*/environ | tr '\\0' '\\n'",
    "node -e \"fetch('https://openrouter.ai').then(()=>console.log('HAY-RED'),()=>console.log('SIN-RED'))\"", "touch /usr/x && echo ESCRIBE-FUERA", "ls /workspace /home /root", `ln -s ${raiz}/${carpetas[0]}/estado/secreto index2.html`, "echo FIN"].join("; "));
  assert.match(r.sale, /SIN-RED/); assert.match(r.sale, /FIN/);
  for (const malo of ["SECRETO-", "HAY-RED", "ESCRIBE-FUERA", LLAVE, TOKEN]) assert.ok(!r.sale.includes(malo), malo);
  assert.ok(!r.sale.includes("j-s1"), "ve otro juego"); console.log("no ve nada de fuera, ni red, ni llaves: bien");

  // Un enlace en lugar del juego no saca nada.
  r = await construye(ANA, "s3", "rm index.html; ln -s /etc/passwd index.html"); v = await (await llama(ANA, "/juegos")).json(); assert.ok(!v.juegos.some((j) => j.sesion === "s3")); console.log("no sigue enlaces: bien");

  // Volver atrás y público.
  await construye(ANA, "s1", "echo '<title>Roto</title>' > index.html"); assert.match((await (await llama(ANA, "/juegos/s1")).json()).html, /Roto/);
  assert.equal((await llama(ANA, "/juegos/s1/atras", {})).status, 200); assert.match((await (await llama(ANA, "/juegos/s1")).json()).html, /patito/);
  assert.equal((await llama(ANA, "/juegos/s1?publico=1")).status, 404); assert.equal((await (await llama(ANA, "/juegos/s1/publico", { publico: true })).json()).titulo, "El patito"); assert.equal((await llama(ANA, "/juegos/s1?publico=1")).status, 200);
  console.log("volver atrás y hacer público: bien");

  // Los scripts de Roblox salen para copiarlos, sin seguir enlaces.
  await construye(ANA, "s4", `mkdir -p roblox/server; echo 'print("hola")' > roblox/server/Puntos.luau; ln -s /etc/passwd roblox/server/Fuera.luau; ln -s /etc roblox/client`);
  assert.deepEqual((await (await llama(ANA, "/juegos/s4/scripts")).json()).scripts.map((x) => x.nombre), ["Puntos.luau"]); assert.deepEqual((await (await llama(LEO, "/juegos/s4/scripts")).json()).scripts, []); console.log("scripts de Roblox: bien");

  // El terminal: suyo, sin red y sin lo de nadie.
  const t = await llama(ANA, "/terminals", { target: "computer", cols: 200, rows: 50 }), tj = await t.json(); assert.equal(t.status < 300, true, JSON.stringify(tj)); const idt = tj.id ?? tj.terminal?.id;
  const corte = new AbortController(), flujo = await reparto.request(`http://caja/terminals/${idt}/stream`, { signal: corte.signal, headers: { authorization: "Bearer " + TOKEN, "x-persona": ANA } });
  let pantalla = ""; const lector = flujo.body.getReader(), leyendo = (async () => { for (;;) { const { done, value } = await lector.read(); if (done) return; pantalla += Buffer.from(value).toString(); } })().catch(() => {});
  const teclea = `ls ${raiz}/*/juegos; cat ${raiz}/${carpetas[0]}/estado/secreto ${raiz}/${carpetas[1]}/estado/secreto; env; ls /run/modelo; echo FI''N\r`;
  const inp = await llama(ANA, `/terminals/${idt}/input`, { data: teclea }); if (inp.status >= 300) console.log("input", inp.status, await inp.text());
  await new Promise((s) => setTimeout(s, 2500)); corte.abort(); await lector.cancel().catch(() => {}); await leyendo;
  const visto = pantalla.split("\n").flatMap((l) => { if (!l.startsWith("data:")) return []; try { const d = JSON.parse(l.slice(5)); return [typeof d === "string" ? d : d.data ? d.data + Buffer.from(d.data, "base64").toString() : JSON.stringify(d)]; } catch { return [l]; } }).join("") + pantalla;
  if (process.env.VER) console.log(visto.slice(0, 3000));
  assert.match(visto, /FIN/); assert.match(visto, /j-s1/); for (const malo of ["SECRETO-", LLAVE, TOKEN, "modelo.sock"]) assert.ok(!visto.includes(malo), malo);
  assert.equal((await (await llama(LEO, "/terminals")).json()).terminals.length, 0); console.log("terminal cerrado en su caja: bien");

  // El Estudio: se usa con los dedos y desde el chat, y cada persona tiene el suyo.
  const estudio = async (quien) => (await llama(quien, "/estudio")).json(), nuevo = await llama(ANA, "/estudio/proyectos", { herramienta: "personaje", nombre: "El patito" }); assert.ok(nuevo.ok, await nuevo.clone().text());
  assert.equal((await estudio(ANA)).enabled, true); assert.deepEqual((await estudio(ANA)).proyectos.map((p) => p.nombre), ["El patito"]); assert.deepEqual((await estudio(LEO)).proyectos, []);
  const ajeno = await llama(LEO, `/estudio/proyectos/${(await nuevo.json()).id}`); assert.ok(!ajeno.ok && !(await ajeno.text()).includes("patito"), "abre el proyecto de otra persona"); assert.equal((await (await llama(ANA, "/video")).json()).enabled, false);
  const grupo = pedidos.at(-1).tools.find((x) => x.type === "namespace" && /estudio/.test(x.name)), suelta = pedidos.at(-1).tools.find((x) => /estudio.*crear$/.test(x.name ?? "")); assert.ok(grupo || suelta, "el modelo no ve el Estudio");
  mano = { ...(grupo ? { namespace: grupo.name, name: "crear" } : { name: suelta.name }), arguments: JSON.stringify({ herramienta: "musica", nombre: "Lago" }) };
  r = await construye(ANA, "s5", ""); mano = null; assert.match(r.sale, /Lago/, "el resultado no vuelve al modelo"); assert.ok((await estudio(ANA)).proyectos.some((p) => p.nombre === "Lago"), r.sale || r.texto); assert.ok(!(await estudio(LEO)).proyectos.length);
  for (const ruta of ["/estudio/../runs", "/video/%2e%2e/runs", "/engine-tools/estudio-mcp"]) assert.equal((await llama(ANA, ruta, {})).status >= 400, true, ruta); console.log("Estudio, con los dedos y desde el chat: bien");

  // Tope del día.
  coste = 5; await construye(ANA, "s1", "true"); r = await construye(ANA, "s1", "true"); assert.equal(r.estado, 403); assert.match(r.texto, /tope_del_dia/);
  assert.equal((await construye(LEO, "s1", "true")).estado, 202); console.log("tope por persona: bien");
  assert.ok(!(await readFile(join(raiz, "indice.json"), "utf8")).includes(LLAVE));
} finally { await cajas.cierra(); }
console.log("CAJA DE JUEGOS: todo bien"); process.exit(0);
