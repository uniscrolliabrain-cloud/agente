// ESTUDIO_V1 - la cola: lo pesado va de uno en uno y de todo queda apuntado cuánto tardó y cuánta memoria usó.
import { spawn } from "node:child_process";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Quien, Trabajo } from "../../../../../packages/domain/src/estudio/tipos.ts";
import { Negado, nuevoId } from "./almacen.ts";

export type Carril = "pesado" | "app" | "receta";
const A_LA_VEZ: Record<Carril, number> = { pesado: 1, app: 4, receta: 2 };
export interface Faena { apunta(texto: string): void; corta: AbortSignal; /** Lanza un programa midiendo su memoria. */ programa(bin: string, args: string[], o?: { ms?: number; cwd?: string }): Promise<string> }
export interface Encargo { tipo: string; titulo: string; proyecto: string | null; quien: Quien; carril: Carril; hace: (f: Faena, t: Trabajo) => Promise<{ medio?: string | null } | void> }

/** Memoria de un programa y de los que él lanza, sumada. */
async function memoriaGrupo(grupo: number | undefined): Promise<number> {
  const todos = (await readdir("/proc").catch(() => [] as string[])).filter((n) => /^\d+$/.test(n)); let paginas = 0;
  await Promise.all(todos.map((n) => readFile(`/proc/${n}/stat`, "utf8").then((s) => { const c = s.slice(s.lastIndexOf(")") + 2).split(" "); if (Number(c[2]) === grupo) paginas += Number(c[21]); }, () => undefined)));
  return Math.round(paginas * 4096 / 1_048_576);
}

export class Cola {
  private trabajos: Trabajo[] = [];
  private espera: { t: Trabajo; e: Encargo; corta: AbortController }[] = [];
  private marcha = new Map<string, { carril: Carril; corta: AbortController }>();
  private avisos = new Map<string, Set<() => void>>();
  private escribe: Promise<unknown> = Promise.resolve();
  readonly lista: Promise<void>;
  constructor(private readonly archivo: string) {
    this.lista = readFile(archivo, "utf8").then((t) => {
      this.trabajos = (JSON.parse(t) as Trabajo[]).map((x) => x.estado === "espera" || x.estado === "marcha" ? { ...x, estado: "fallido", error: "Se cortó al reiniciar. Vuelve a pedirlo." } : x);
    }, () => undefined);
  }
  private guarda() {
    const texto = JSON.stringify(this.trabajos);
    this.escribe = this.escribe.then(async () => { await mkdir(dirname(this.archivo), { recursive: true, mode: 0o700 }); await writeFile(this.archivo + ".tmp", texto, { mode: 0o600 }); await rename(this.archivo + ".tmp", this.archivo); }).catch(() => undefined);
  }
  todos() { return this.trabajos; }
  uno(id: string) { const t = this.trabajos.find((x) => x.id === id); if (!t) throw new Negado("Ese trabajo no existe."); return t; }
  lanza(e: Encargo): Trabajo {
    if (this.espera.length >= 30) throw new Negado("Hay demasiados trabajos en espera. Deja que acaben algunos.");
    const t: Trabajo = { id: nuevoId(), tipo: e.tipo, titulo: e.titulo, proyecto: e.proyecto, quien: e.quien, estado: "espera", creado: new Date().toISOString(), ms: null, memoriaMb: null, registro: [], medio: null, error: null };
    this.trabajos = [t, ...this.trabajos].slice(0, 200); this.espera.push({ t, e, corta: new AbortController() }); this.guarda(); queueMicrotask(() => this.sigue()); return t;
  }
  private sigue() {
    for (const x of [...this.espera]) {
      const { t, e, corta } = x; if ([...this.marcha.values()].filter((m) => m.carril === e.carril).length >= A_LA_VEZ[e.carril]) continue;
      this.espera.splice(this.espera.indexOf(x), 1); this.marcha.set(t.id, { carril: e.carril, corta }); t.estado = "marcha"; this.guarda();
      const desde = Date.now(), apunta = (s: string) => { t.registro = [...t.registro, `${((Date.now() - desde) / 1000).toFixed(1)} s · ${s.replace(/[\x00-\x1f]+/g, " ").slice(0, 300)}`].slice(-40); };
      const programa: Faena["programa"] = (bin, args, o = {}) => new Promise((bien, mal) => {
        const hijo = spawn(bin, args, { cwd: o.cwd, stdio: ["ignore", "pipe", "pipe"], detached: true, env: { PATH: process.env.PATH, HOME: "/tmp", LANG: "C.UTF-8", OMP_NUM_THREADS: "3" } });
        const mata = () => { try { process.kill(-hijo.pid!, "SIGKILL"); } catch { /* ya ha acabado */ } };
        let sale = "", falla = ""; hijo.stdout.on("data", (b: Buffer) => { sale = (sale + b).slice(-20_000); }); hijo.stderr.on("data", (b: Buffer) => { falla = (falla + b).slice(-4000); });
        const mide = setInterval(() => { void memoriaGrupo(hijo.pid).then((mb) => { if (mb > (t.memoriaMb ?? 0)) t.memoriaMb = mb; }); }, 120);
        const tope = setTimeout(() => { falla = "Ha tardado demasiado y se ha parado."; mata(); }, o.ms ?? 300_000); corta.signal.addEventListener("abort", mata, { once: true });
        const fin = () => { clearInterval(mide); clearTimeout(tope); corta.signal.removeEventListener("abort", mata); };
        hijo.once("error", () => { fin(); mal(new Negado(`Falta el programa «${bin.split("/").at(-1)}» en este servidor.`)); });
        hijo.once("close", (codigo) => { fin(); if (codigo === 0) bien(sale); else mal(new Negado(corta.signal.aborted ? "Parado." : (falla.split("\n").filter((l) => /error/i.test(l)).at(-1)?.trim() || falla.trim().split("\n").at(-1) || "El programa ha fallado.").slice(0, 300))); });
      });
      void (async () => {
        try { const r = await e.hace({ apunta, corta: corta.signal, programa }, t); t.medio = (r && r.medio) || null; t.estado = "hecho"; }
        catch (err) { t.estado = "fallido"; t.error = err instanceof Negado ? err.message : "Ha fallado por dentro."; if (!(err instanceof Negado)) console.warn(JSON.stringify({ event: "estudio_trabajo", tipo: t.tipo, error: err instanceof Error ? err.message.slice(0, 200) : "?" })); }
        t.ms = Date.now() - desde; this.marcha.delete(t.id); this.guarda(); this.avisa(t.id); this.sigue();
      })();
    }
  }
  private avisa(id: string) { for (const f of this.avisos.get(id) ?? []) f(); this.avisos.delete(id); }
  /** Vuelve al acabar o al pasar ese tiempo, lo que llegue antes. */
  async acaba(id: string, ms: number): Promise<Trabajo> {
    const t = this.uno(id); if (t.estado === "hecho" || t.estado === "fallido") return t;
    await new Promise<void>((ya) => { const r = setTimeout(ya, ms), s = this.avisos.get(id) ?? new Set(); s.add(() => { clearTimeout(r); ya(); }); this.avisos.set(id, s); });
    return this.uno(id);
  }
  para(id: string) {
    const t = this.uno(id), i = this.espera.findIndex((x) => x.t.id === id);
    if (i >= 0) { this.espera.splice(i, 1); t.estado = "fallido"; t.error = "Parado."; this.guarda(); this.avisa(id); } else this.marcha.get(id)?.corta.abort();
    return t;
  }
}
