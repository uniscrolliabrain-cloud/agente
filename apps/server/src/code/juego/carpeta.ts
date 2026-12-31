// Las carpetas de los juegos de una persona: crear uno, leerlo sin seguir enlaces, guardar versiones y volver atrás.
//
// JUEGO_CAJA_V1 - lo que hay dentro de la caja lo escribe un modelo: desde fuera solo se toca un archivo, index.html, y
// nunca se ejecuta ni se sigue un enlace. Por eso aquí no se usa Git: su configuración puede lanzar programas.
import { constants } from "node:fs";
import { copyFile, lstat, mkdir, open, readdir, readFile, readlink, realpath, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const SESION = /^[a-zA-Z0-9_-]{1,80}$/;
/** Un juego es un solo archivo. Con esto cabe de sobra uno con dibujos y sonidos dentro. */
export const MAX_JUEGO = 3 * 1024 * 1024;
const MAX_VERSIONES = 12, PLANTILLA = fileURLToPath(new URL("./plantilla/", import.meta.url));

/** La carpeta de un juego. La crea el puente, nunca el modelo; si alguien la cambia por un enlace, se niega. */
export async function carpetaDelJuego(raiz: string, sesion: string, crear: boolean): Promise<string> {
  if (!SESION.test(sesion)) throw Error("JUEGO_NO_VALIDO");
  const destino = join(raiz, "j-" + sesion), hay = await lstat(destino).catch((e: NodeJS.ErrnoException) => { if (e.code === "ENOENT") return null; throw e; });
  if (!hay) {
    if (!crear) throw Error("JUEGO_NO_ESTA");
    await mkdir(destino, { mode: 0o700 });
    for (const f of await readdir(PLANTILLA)) await copyFile(join(PLANTILLA, f), join(destino, f), constants.COPYFILE_EXCL);
  } else if (!hay.isDirectory()) throw Error("JUEGO_NO_VALIDO");
  if (await realpath(destino) !== destino) throw Error("JUEGO_NO_VALIDO");
  return destino;
}
/** Lee index.html solo si es un archivo normal y de tamaño razonable. */
async function lee(carpeta: string): Promise<string | null> {
  const f = await open(join(carpeta, "index.html"), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK).catch(() => null);
  if (!f) return null;
  try {
    const s = await f.stat(); if (!s.isFile() || s.size > MAX_JUEGO) return null;
    const b = Buffer.alloc(MAX_JUEGO + 1), { bytesRead } = await f.read(b, 0, b.length, 0);
    return bytesRead > MAX_JUEGO ? null : b.toString("utf8", 0, bytesRead);
  } finally { await f.close(); }
}
/** SCRIPTS_ROBLOX_V1 - dónde va cada script. Lo que esté en otro sitio no se enseña. */
export const SITIOS_ROBLOX = { server: "ServerScriptService", client: "StarterPlayerScripts", shared: "ReplicatedStorage" } as const;
export interface ScriptRoblox { donde: string; nombre: string; codigo: string; /** Algo que tiene que mirar un mayor antes de usarlo. */ ojo?: string }
const MAX_SCRIPT = 200 * 1024, MAX_SCRIPTS = 30, NOMBRE_SCRIPT = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,58}\.luau$/;
const OJO: readonly [RegExp, string][] = [
  [/\bloadstring\s*\(/, "Ejecuta código que le llega de fuera."], [/\brequire\s*\(\s*\d/, "Usa un módulo de otra persona."], [/\b(?:HttpService|RequestAsync|HttpGet|PostAsync)\b/, "Puede hablar con internet."],
  [/\b(?:PromptPurchase|PromptProductPurchase|PromptGamePassPurchase|PromptPremiumPurchase)\b/, "Pide gastar Robux."], [/\b(?:getfenv|setfenv)\s*\(/, "Esconde lo que hace."],
];
/** Los scripts de Roblox de un juego. No se ejecutan nunca aquí; tampoco se sigue un enlace, esté donde esté en el camino. */
export async function scriptsRoblox(raiz: string, sesion: string): Promise<ScriptRoblox[]> {
  const carpeta = await carpetaDelJuego(raiz, sesion, false).catch(() => null); if (!carpeta) return [];
  const sale: ScriptRoblox[] = [];
  for (const [sitio, donde] of Object.entries(SITIOS_ROBLOX)) for (const nombre of (await readdir(join(carpeta, "roblox", sitio)).catch(() => [] as string[])).sort()) {
    if (sale.length >= MAX_SCRIPTS || !NOMBRE_SCRIPT.test(nombre)) continue;
    const ruta = join(carpeta, "roblox", sitio, nombre), f = await open(ruta, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK).catch(() => null); if (!f) continue;
    try {
      const s = await f.stat(); if (!s.isFile() || s.size > MAX_SCRIPT || await readlink(`/proc/self/fd/${f.fd}`) !== ruta) continue;
      const b = Buffer.alloc(MAX_SCRIPT + 1), { bytesRead } = await f.read(b, 0, b.length, 0); if (!bytesRead || bytesRead > MAX_SCRIPT) continue;
      const codigo = b.toString("utf8", 0, bytesRead), ojo = OJO.filter(([que]) => que.test(codigo)).map(([, di]) => di).join(" ");
      sale.push({ donde, nombre, codigo, ...(ojo ? { ojo } : {}) });
    } finally { await f.close(); }
  }
  return sale;
}
export const tituloDe = (html: string) => (/<title[^>]*>([^<]{1,200})<\/title>/i.exec(html)?.[1] ?? "").replace(/[\x00-\x1f\x7f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "Juego sin nombre";

export interface JuegoGuardado { sesion: string; titulo: string; versiones: number; at: string }
/** Las versiones viven fuera de la caja: el modelo no puede tocarlas. */
export class Versiones {
  constructor(private readonly juegos: string, private readonly guardadas: string) {}
  private dir(sesion: string) { if (!SESION.test(sesion)) throw Error("JUEGO_NO_VALIDO"); return join(this.guardadas, "v-" + sesion); }
  private async numeros(sesion: string) { return (await readdir(this.dir(sesion)).catch(() => [] as string[])).flatMap((f) => /^\d+\.html$/.test(f) ? [parseInt(f)] : []).sort((a, b) => a - b); }
  private async escribe(ruta: string, html: string) { await writeFile(ruta + ".tmp", html, { mode: 0o600 }); await rename(ruta + ".tmp", ruta); }
  /** Guarda lo que haya ahora si ha cambiado. La plantilla sin tocar no cuenta. */
  async apunta(sesion: string): Promise<void> {
    const carpeta = await carpetaDelJuego(this.juegos, sesion, false).catch(() => null), html = carpeta && await lee(carpeta);
    if (!html) return;
    const n = await this.numeros(sesion), ultima = n.length ? await readFile(join(this.dir(sesion), n.at(-1) + ".html"), "utf8") : await readFile(join(PLANTILLA, "index.html"), "utf8");
    if (html === ultima) return;
    await mkdir(this.dir(sesion), { recursive: true, mode: 0o700 });
    await this.escribe(join(this.dir(sesion), `${(n.at(-1) ?? 0) + 1}.html`), html);
    for (const viejo of n.slice(0, Math.max(0, n.length + 1 - MAX_VERSIONES))) await rm(join(this.dir(sesion), viejo + ".html"), { force: true });
  }
  async lista(): Promise<JuegoGuardado[]> {
    const sale: JuegoGuardado[] = [];
    for (const d of await readdir(this.guardadas).catch(() => [] as string[])) {
      const sesion = d.slice(2); if (!d.startsWith("v-") || !SESION.test(sesion)) continue;
      const n = await this.numeros(sesion); if (!n.length) continue;
      const ruta = join(this.dir(sesion), n.at(-1) + ".html");
      sale.push({ sesion, titulo: tituloDe(await readFile(ruta, "utf8")), versiones: n.length, at: (await lstat(ruta)).mtime.toISOString() });
    }
    return sale.sort((a, b) => b.at.localeCompare(a.at));
  }
  async actual(sesion: string): Promise<string | null> { const n = await this.numeros(sesion); return n.length ? readFile(join(this.dir(sesion), n.at(-1) + ".html"), "utf8") : null; }
  /** Vuelve a la versión anterior, también en la carpeta donde trabaja el modelo. */
  async atras(sesion: string): Promise<boolean> {
    const n = await this.numeros(sesion); if (n.length < 2) return false;
    const carpeta = await carpetaDelJuego(this.juegos, sesion, false), antes = await readFile(join(this.dir(sesion), n.at(-2) + ".html"), "utf8");
    // Se cambia el archivo entero por uno nuevo: si había un enlace, se pisa el enlace y no lo que hay detrás.
    const nuevo = join(carpeta, ".vuelve-" + process.hrtime.bigint()); await writeFile(nuevo, antes, { flag: "wx", mode: 0o600 });
    await rm(join(carpeta, "index.html"), { recursive: true, force: true }); await rename(nuevo, join(carpeta, "index.html"));
    await rm(join(this.dir(sesion), n.at(-1) + ".html"), { force: true });
    return true;
  }
  /** Lo público es una copia hecha a propósito: lo que se cambie después no sale hasta volver a publicarlo. */
  async publica(sesion: string, si: boolean): Promise<string | null> {
    const ruta = join(this.guardadas, `p-${SESION.test(sesion) ? sesion : "_"}.html`);
    if (!si) { await rm(ruta, { force: true }); return null; }
    const html = await this.actual(sesion); if (!html) return null;
    await this.escribe(ruta, html); return tituloDe(html);
  }
  async publico(sesion: string): Promise<string | null> { return SESION.test(sesion) ? readFile(join(this.guardadas, `p-${sesion}.html`), "utf8").catch(() => null) : null; }
}
