// Agntia Code del espacio de juegos: una caja por persona, con su propio puente, sus juegos, su terminal y su tope de gasto.
//
// JUEGO_CAJA_V1 - es el multitenant dentro del multitenant. El puente de siempre es de una sola persona, así que aquí se
// arranca uno por cada una y este proceso solo reparte. Quién es cada cual lo dice la app con su llave; nunca el navegador.
import { spawn, type ChildProcess } from "node:child_process";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { access, mkdir, readdir, readFile, realpath, rename, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import type { Server } from "node:http";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { SESION, scriptsRoblox, Versiones } from "./carpeta.ts";
import { abreModelo, enchufe, Gasto } from "./modelo.ts";

export const PERSONA = /^[a-f0-9]{32}$/;
/** Los nombres de las carpetas de una persona. */
export const REPO = "juegos";
const MAX_CAJAS = 12, OCIOSA_MS = 30 * 60_000;
const LEE = /^\/(?:health|model-catalog|chats|tools|controls|loop|terminals|terminals\/t-[a-f0-9]{8}\/(?:stream|events)|sessions\/[a-zA-Z0-9_-]{1,80}\/(?:messages|events|native|notices|output\/[a-f0-9-]{36}))$/;
const MANDA = /^\/(?:runs|terminals|terminals\/t-[a-f0-9]{8}\/(?:input|paste|say|resize|close)|sessions\/[a-zA-Z0-9_-]{1,80}\/cancel)$/;
/** JUEGO_ESTUDIO_V1 - el Estudio y el vídeo de cada persona. Sin puntos seguidos: no se sale de esas dos rutas. */
const TALLER = /^\/(?:video|estudio)(?:\/(?!\.)[a-zA-Z0-9_.-]+)*$/, PESA = 62 * 1024 * 1024;
const igual = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export interface CajasOpciones { raiz: string; lanzador: string; app: string; llave: string; modelos: readonly string[]; tope: number; cable?: string; /** Lo que enciende el Estudio y el vídeo, tal cual lo lee el puente. */ taller?: Record<string, string>; pide?: typeof fetch }
/** Lo que se puede mirar de una persona sin encender su caja. */
interface Sitio { carpeta: string; gasto: Gasto; versiones: Versiones }
interface Caja extends Sitio { base: string; llave: string; hijo: ChildProcess; modelo: Server; terminal?: ChildProcess; usada: number }

async function puertoLibre() {
  const s = createServer(); await new Promise<void>((si, no) => { s.once("error", no); s.listen(0, "127.0.0.1", si); });
  const { port } = s.address() as { port: number }; await new Promise((si) => s.close(si)); return port;
}
const espera = (ms: number) => new Promise((si) => setTimeout(si, ms));

export class Cajas {
  private readonly abiertas = new Map<string, Promise<Caja>>();
  constructor(private readonly o: CajasOpciones) {
    if (o.llave.length < 8 || !o.modelos.length || !(o.tope > 0)) throw Error("JUEGO_CAJAS_CONFIG");
  }
  abre(persona: string): Promise<Caja> {
    if (!PERSONA.test(persona)) return Promise.reject(Error("PERSONA_NO_VALIDA"));
    const hay = this.abiertas.get(persona); if (hay) return hay.then((c) => { c.usada = Date.now(); return c; });
    if (this.abiertas.size >= MAX_CAJAS) return Promise.reject(Error("DEMASIADAS_CAJAS"));
    const nueva = this.monta(persona); this.abiertas.set(persona, nueva);
    nueva.then((c) => c.hijo.once("exit", () => { void this.suelta(persona, nueva); }), () => this.abiertas.delete(persona));
    return nueva;
  }
  /** Lo que pasa a cada proceso: nada del entorno de este, que lleva la llave de verdad. */
  private entorno(carpeta: string, mas: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
    return { PATH: process.env.PATH, LANG: "C.UTF-8", HOME: join(carpeta, "estado"), CODE_CAJA: carpeta, CODE_APP_ROOT: this.o.app, ...(this.o.cable ? { CODE_JUEGO_CABLE: this.o.cable } : {}), ...mas };
  }
  private indice: Promise<unknown> = Promise.resolve();
  /** La carpeta de cada persona tiene un nombre al azar que nadie más conoce: desde un terminal no se puede apuntar a la de otra. */
  private nombre(persona: string, crea = true): Promise<string | null> {
    const archivo = join(this.o.raiz, "indice.json"), hace = this.indice.then(async () => {
      const texto = await readFile(archivo, "utf8").catch((e: NodeJS.ErrnoException) => { if (e.code === "ENOENT") return "{}"; throw e; }), v = JSON.parse(texto) as Record<string, string>;
      const hay = v[persona]; if (hay) { if (!PERSONA.test(hay)) throw Error("JUEGO_INDICE"); return hay; }
      if (!crea) return null;
      const nuevo = v[persona] = randomBytes(16).toString("hex"); await writeFile(archivo + ".tmp", JSON.stringify(v), { mode: 0o600 }); await rename(archivo + ".tmp", archivo); return nuevo;
    });
    this.indice = hace.catch(() => undefined); return hace;
  }
  private sitioEn(carpeta: string): Sitio { return { carpeta, gasto: new Gasto(join(carpeta, "estado", "gasto.json"), this.o.tope), versiones: new Versiones(join(carpeta, REPO), join(carpeta, "estado", "versiones")) }; }
  async sitio(persona: string): Promise<Sitio | null> {
    const hay = this.abiertas.get(persona); if (hay) return hay;
    const nombre = await this.nombre(persona, false); return nombre ? this.sitioEn(join(await realpath(this.o.raiz), nombre)) : null;
  }
  get tope() { return this.o.tope; }
  private async monta(persona: string): Promise<Caja> {
    await mkdir(this.o.raiz, { recursive: true, mode: 0o700 });
    const carpeta = join(await realpath(this.o.raiz), (await this.nombre(persona))!);
    for (const d of ["", "estado", REPO, "motor", "casa", "terminal", "modelo"]) await mkdir(join(carpeta, d), { recursive: true, mode: 0o700 });
    // Si se apagó a medias queda un cerrojo de un proceso que ya no existe: esta caja la abre solo este reparto.
    const estado = join(carpeta, "estado"); for (const f of await readdir(estado)) if (f.endsWith(".lock")) await rm(join(estado, f), { recursive: true, force: true });
    let base: string | undefined;
    const { gasto, versiones } = this.sitioEn(carpeta), modelo = await abreModelo({ socket: enchufe(carpeta), gasto, llave: this.o.llave, modelos: this.o.modelos, puente: () => base, ...(this.o.pide ? { pide: this.o.pide } : {}) });
    try {
      const puerto = await puertoLibre(), llave = randomBytes(32).toString("hex"); base = `http://127.0.0.1:${puerto}`;
      const hijo = spawn(process.execPath, ["--import", "tsx", join(this.o.app, "apps/server/src/code/bridge.ts")], { cwd: this.o.app, stdio: ["ignore", "inherit", "inherit"], env: this.entorno(carpeta, {
        CODE_JUEGO: "1", CODE_STATE_ROOT: estado, CODE_REPOS_ROOT: join(carpeta, REPO), CODE_ALLOWED_CHECKOUT: REPO, CODE_BRIDGE_HOST: "127.0.0.1", CODE_BRIDGE_PORT: String(puerto), CODE_BRIDGE_TOKEN: llave,
        // El puente pide una llave para arrancar; la de verdad se queda aquí.
        AGNTIA_CODE: "dentro-de-la-caja", CODE_CODEX_MODEL: this.o.modelos[0], CODE_OPENROUTER_MODELS: this.o.modelos.join(","), CODE_RUN_MAX_MS: String(15 * 60_000),
        CODE_SANDBOX_REQUIRED: "1", CODE_SANDBOX_LAUNCHER: this.o.lanzador, CODE_TERMINAL_ENABLED: "1", CODE_TERMINAL_SOCKET: join(carpeta, "terminal", "host.sock"), ...this.o.taller }) });
      let muerto = false; hijo.once("exit", () => { muerto = true; }); hijo.once("error", () => { muerto = true; });
      for (let i = 0; ; i++) {
        if (muerto || i > 150) { hijo.kill("SIGKILL"); throw Error("CAJA_NO_ARRANCA"); }
        if (await fetch(base + "/health", { headers: { authorization: "Bearer " + llave }, signal: AbortSignal.timeout(2000) }).then((r) => r.ok, () => false)) break;
        await espera(100);
      }
      return { base, llave, carpeta, hijo, modelo, gasto, versiones, usada: Date.now() };
    } catch (e) { modelo.closeAllConnections(); modelo.close(); throw e; }
  }
  private async suelta(persona: string, esta: Promise<Caja>) {
    if (this.abiertas.get(persona) !== esta) return; this.abiertas.delete(persona);
    const c = await esta; c.hijo.kill("SIGTERM"); c.terminal?.kill("SIGKILL"); c.modelo.closeAllConnections(); c.modelo.close();
  }
  /** Una caja sin usar se apaga sola; sus juegos y chats se quedan. */
  async barre(ahora = Date.now()) {
    for (const [persona, p] of [...this.abiertas]) {
      const c = await p.catch(() => null); if (!c || ahora - c.usada < OCIOSA_MS || await this.ocupada(c)) continue;
      await this.suelta(persona, p);
    }
  }
  async cierra() { for (const [persona, p] of [...this.abiertas]) await this.suelta(persona, p).catch(() => undefined); }
  pide(c: Caja, ruta: string, init: RequestInit = {}) { return fetch(c.base + ruta, { ...init, redirect: "error", headers: { ...init.headers as Record<string, string>, authorization: "Bearer " + c.llave } }); }
  /** ¿Está construyendo ahora? Con la caja apagada, no. */
  async construye(persona: string): Promise<boolean> { const p = this.abiertas.get(persona); return p ? this.ocupada(await p) : false; }
  async ocupada(c: Caja): Promise<boolean> { const r = await this.pide(c, "/health", { signal: AbortSignal.timeout(5000) }).then((x) => x.json(), () => null) as { activeSession?: string | null } | null; return r === null || Boolean(r.activeSession); }
  /** El terminal arranca al abrir el primero, para que vea los juegos que haya en ese momento. */
  async terminal(c: Caja) {
    const socket = join(c.carpeta, "terminal", "host.sock");
    if (c.terminal && c.terminal.exitCode === null && c.terminal.signalCode === null) {
      const v = await this.pide(c, "/terminals").then((r) => r.json(), () => null) as { terminals?: unknown[] } | null; if (v?.terminals?.length) return;
      const viejo = c.terminal; await new Promise<void>((si) => { viejo.once("exit", () => si()); viejo.kill("SIGKILL"); });
    }
    await rm(socket, { force: true });
    c.terminal = spawn("bash", [this.o.lanzador, "terminal"], { stdio: ["ignore", "ignore", "inherit"], env: this.entorno(c.carpeta) });
    for (let i = 0; i < 100; i++) { if (await access(socket).then(() => true, () => false)) return; await espera(100); }
    throw Error("TERMINAL_NO_ARRANCA");
  }
}

export function creaReparto(token: string, cajas: Cajas) {
  if (token.length < 32) throw Error("CODE_BRIDGE_CONFIG_REQUIRED");
  const app = new Hono<{ Variables: { persona: string } }>();
  const tope = (maxSize: number) => bodyLimit({ maxSize, onError: (c) => c.json({ error: "body_too_large" }, 413) }), poco = tope(160_000), mucho = tope(PESA);
  app.use("*", (c, next) => (TALLER.test(c.req.path) ? mucho : poco)(c, next));
  app.use("*", async (c, next) => {
    if (!igual(c.req.header("authorization") ?? "", "Bearer " + token)) return c.json({ error: "unauthorized" }, 401);
    const persona = c.req.header("x-persona") ?? ""; if (!PERSONA.test(persona)) return c.json({ error: "persona" }, 400);
    c.header("Cache-Control", "no-store"); c.set("persona", persona); return next();
  });
  // Lo que se acaba de construir se guarda al mirarlo, nunca a medias de una ejecución.
  const alDia = async (persona: string, s: Sitio) => { if (!await cajas.construye(persona)) for (const d of await readdir(join(s.carpeta, REPO)).catch(() => [] as string[])) if (d.startsWith("j-") && SESION.test(d.slice(2))) await s.versiones.apunta(d.slice(2)); };
  app.get("/juegos", async (c) => {
    const persona = c.get("persona"), s = await cajas.sitio(persona); if (!s) return c.json({ juegos: [], gasto: 0, tope: cajas.tope });
    await alDia(persona, s); return c.json({ juegos: await s.versiones.lista(), gasto: await s.gasto.hoy(), tope: cajas.tope });
  });
  app.get("/juegos/:sesion", async (c) => {
    const persona = c.get("persona"), s = await cajas.sitio(persona), sesion = c.req.param("sesion"), publico = c.req.query("publico") === "1"; if (!s || !SESION.test(sesion)) return c.json({ error: "not_found" }, 404);
    if (!publico) await alDia(persona, s);
    const html = publico ? await s.versiones.publico(sesion) : await s.versiones.actual(sesion); return html === null ? c.json({ error: "not_found" }, 404) : c.json({ html });
  });
  // SCRIPTS_ROBLOX_V1 - los scripts que ha dejado Agntia Code, para copiarlos. Mientras trabaja no se leen a medias.
  app.get("/juegos/:sesion/scripts", async (c) => {
    const persona = c.get("persona"), s = await cajas.sitio(persona), sesion = c.req.param("sesion"); if (!s || !SESION.test(sesion)) return c.json({ scripts: [] });
    return await cajas.construye(persona) ? c.json({ error: "busy" }, 409) : c.json({ scripts: await scriptsRoblox(join(s.carpeta, REPO), sesion) });
  });
  app.post("/juegos/:sesion/atras", async (c) => {
    const persona = c.get("persona"), s = await cajas.sitio(persona), sesion = c.req.param("sesion"); if (!s || !SESION.test(sesion)) return c.json({ error: "not_found" }, 404);
    if (await cajas.construye(persona)) return c.json({ error: "busy" }, 409);
    await alDia(persona, s); return await s.versiones.atras(sesion) ? c.json({ ok: true }) : c.json({ error: "sin_anterior" }, 409);
  });
  app.post("/juegos/:sesion/publico", async (c) => {
    const { publico } = z.strictObject({ publico: z.boolean() }).parse(await c.req.json()), s = await cajas.sitio(c.get("persona")), sesion = c.req.param("sesion"); if (!s || !SESION.test(sesion)) return c.json({ error: "not_found" }, 404);
    const titulo = await s.versiones.publica(sesion, publico); return publico && titulo === null ? c.json({ error: "not_found" }, 404) : c.json({ titulo });
  });
  app.on(["GET", "POST", "PUT", "PATCH", "DELETE"], ["/video", "/video/*", "/estudio", "/estudio/*"], async (c) => {
    const ruta = c.req.path, sin = c.req.method === "GET" || c.req.method === "DELETE"; if (!TALLER.test(ruta)) return c.json({ error: "code_route_denied" }, 404);
    const k = await cajas.abre(c.get("persona")), headers: Record<string, string> = {}, after = c.req.query("after");
    for (const n of ["content-type", "range", "x-nombre", "x-licencia", "x-origen"]) { const v = c.req.header(n); if (v) headers[n] = v; }
    const r = await cajas.pide(k, ruta + (after && /^\d{1,12}$/.test(after) ? "?after=" + after : ""), { method: c.req.method, headers, signal: c.req.raw.signal, ...(sin || !c.req.raw.body ? {} : { body: c.req.raw.body, duplex: "half" }) } as RequestInit);
    const sale = new Headers({ "cache-control": "no-store", "x-content-type-options": "nosniff" }); for (const n of ["content-type", "content-length", "content-range", "accept-ranges", "cache-control"]) { const v = r.headers.get(n); if (v) sale.set(n, v); }
    return new Response(r.body, { status: r.status, headers: sale });
  });
  app.all("*", async (c) => {
    const get = c.req.method === "GET", ruta = c.req.path;
    if (!(get ? LEE : c.req.method === "POST" ? MANDA : /^$/).test(ruta)) return c.json({ error: "code_route_denied" }, 404);
    const persona = c.get("persona"), k = await cajas.abre(persona);
    if (!get && ruta === "/runs") { if (await k.gasto.lleno()) return c.json({ error: "tope_del_dia" }, 403); await alDia(persona, k); }
    if (get && ruta === "/terminals" && (!k.terminal || k.terminal.exitCode !== null || k.terminal.signalCode !== null)) return c.json({ enabled: true, server: false, max: 8, terminals: [] });
    if (!get && ruta === "/terminals") await cajas.terminal(k);
    const after = c.req.query("after"), body = get ? undefined : await c.req.text();
    const r = await cajas.pide(k, ruta + (after && /^\d{1,12}$/.test(after) ? "?after=" + after : ""), { method: c.req.method, signal: c.req.raw.signal, ...(body === undefined ? {} : { body, headers: { "content-type": "application/json" } }) });
    const headers = new Headers({ "content-type": r.headers.get("content-type") ?? "application/json", "cache-control": "no-store, no-transform" }), id = r.headers.get("x-code-run-id"); if (id) headers.set("x-code-run-id", id);
    return new Response(r.body, { status: r.status, headers });
  });
  app.onError((e, c) => { if (e instanceof z.ZodError || e instanceof SyntaxError) return c.json({ error: "invalid_request" }, 400); console.error(JSON.stringify({ event: "juego_caja_failed", message: e.message.slice(0, 80) })); return c.json({ error: "code_unavailable" }, 503); });
  return app;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.getuid?.() === 0) throw Error("CODE_REQUIRES_UNPRIVILEGED_USER");
  const e = process.env, cajas = new Cajas({ raiz: e.CODE_JUEGO_RAIZ ?? "/workspace/personas", lanzador: e.CODE_SANDBOX_LAUNCHER ?? "/usr/local/bin/code-sandbox-juego", app: e.CODE_APP_ROOT ?? "/opt/agntia-code", llave: e.AGNTIA_CODE ?? "",
    modelos: (e.CODE_OPENROUTER_MODELS ?? "").split(",").map((s) => s.trim()).filter(Boolean), tope: Number(e.CODE_JUEGO_TOPE_USD ?? "2"),
    taller: Object.fromEntries(["ESTUDIO_ENABLED", "CODE_VIDEO_URL", "CODE_VIDEO_TOKEN"].flatMap((n) => e[n] ? [[n, e[n]!]] : [])) });
  setInterval(() => { void cajas.barre(); }, 5 * 60_000).unref();
  for (const s of ["SIGTERM", "SIGINT"] as const) process.once(s, () => { void cajas.cierra().finally(() => process.exit(0)); });
  serve({ fetch: creaReparto(e.CODE_BRIDGE_TOKEN ?? "", cajas).fetch, hostname: e.CODE_BRIDGE_HOST ?? "127.0.0.1", port: Number(e.CODE_BRIDGE_PORT ?? "8789") });
}
