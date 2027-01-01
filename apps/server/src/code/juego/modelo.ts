// La única salida de la caja: lleva lo que pide Codex al modelo, con la llave puesta fuera, y cuenta lo que gasta cada persona.
//
// JUEGO_CAJA_V1 - la caja no tiene red ni ve la llave. Aquí solo pasa un tipo de petición, a los modelos de la lista, y
// sin herramientas del proveedor: con ellas el modelo podría navegar por su cuenta.
// JUEGO_ESTUDIO_V1 - por el mismo enchufe se llega al Estudio y al vídeo de esa persona, y a nada más de su puente.
import { createServer, type Server } from "node:http";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const DENTRO = new Set(["function", "custom", "namespace", "local_shell"]), MAX_PIDE = 8 * 1024 * 1024, MAX_SALE = 16_000;
/** Si el proveedor no dice el precio, se cuenta caro a propósito: dólares por letra partida, al leer y al escribir. */
const LEE = 3e-6, ESCRIBE = 15e-6;
const MANOS = /^\/engine-tools\/(?:estudio|video)-mcp$/;
const dia = (ahora: number) => new Date(ahora).toISOString().slice(0, 10);

export class Gasto {
  private cola: Promise<unknown> = Promise.resolve();
  constructor(private readonly archivo: string, readonly tope: number, private readonly ahora = Date.now) {}
  async hoy(): Promise<number> {
    const texto = await readFile(this.archivo, "utf8").catch((e: NodeJS.ErrnoException) => { if (e.code === "ENOENT") return null; throw e; });
    if (texto === null) return 0;
    const v = JSON.parse(texto) as { dia: string; usd: number };
    if (typeof v.usd !== "number" || !(v.usd >= 0)) throw Error("JUEGO_GASTO_ILEGIBLE");
    return v.dia === dia(this.ahora()) ? v.usd : 0;
  }
  async lleno() { return await this.hoy() >= this.tope; }
  suma(usd: number): Promise<void> {
    const hace = this.cola.then(async () => {
      const total = await this.hoy() + usd; await mkdir(dirname(this.archivo), { recursive: true, mode: 0o700 });
      await writeFile(this.archivo + ".tmp", JSON.stringify({ dia: dia(this.ahora()), usd: total }), { mode: 0o600 }); await rename(this.archivo + ".tmp", this.archivo);
    });
    this.cola = hace.catch(() => undefined); return hace;
  }
}
/** Lo que costó, leído del final de la respuesta. Null: no se sabe. */
export function costeDe(texto: string): number | null {
  let coste: number | null = null;
  for (const linea of texto.split("\n")) {
    const crudo = linea.startsWith("data:") ? linea.slice(5).trim() : linea.trim(); if (!crudo.startsWith("{")) continue;
    try {
      const v = JSON.parse(crudo) as { usage?: Uso; response?: { usage?: Uso } }, u = v.response?.usage ?? v.usage; if (!u) continue;
      if (typeof u.cost === "number" && u.cost >= 0) coste = u.cost;
      else if (typeof u.input_tokens === "number" && typeof u.output_tokens === "number") coste = u.input_tokens * LEE + u.output_tokens * ESCRIBE;
    } catch { /* un trozo a medias no dice el precio */ }
  }
  return coste;
}
interface Uso { cost?: number | null; input_tokens?: number; output_tokens?: number }

/** Deja pasar solo lo permitido. Null: no pasa. */
export function limpia(cuerpo: unknown, modelos: readonly string[]): Record<string, unknown> | null {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) return null;
  const { plugins: _p, models: _m, route: _r, provider: _v, background: _b, ...resto } = cuerpo as Record<string, unknown>;
  if (typeof resto.model !== "string" || !modelos.includes(resto.model)) return null;
  if (resto.tools !== undefined) { if (!Array.isArray(resto.tools)) return null; resto.tools = resto.tools.filter((t) => DENTRO.has(String((t as { type?: unknown } | null)?.type))); }
  resto.max_output_tokens = Math.min(typeof resto.max_output_tokens === "number" && resto.max_output_tokens > 0 ? resto.max_output_tokens : MAX_SALE, MAX_SALE);
  return resto;
}

export async function abreModelo(o: { socket: string; gasto: Gasto; llave: string; modelos: readonly string[]; pide?: typeof fetch; /** El puente de esta persona, cuando ya ha arrancado. */ puente?: () => string | undefined }): Promise<Server> {
  const pide = o.pide ?? fetch; let turno: Promise<unknown> = Promise.resolve();
  const servidor = createServer((req, res) => {
    const di = (estado: number, mensaje: string) => { if (!res.headersSent) res.writeHead(estado, { "content-type": "application/json" }); res.end(JSON.stringify({ error: { message: mensaje } })); };
    void (async () => {
      if (o.puente && MANOS.test(req.url ?? "")) {
        const base = o.puente(); if (!base) return di(503, "Todavía no está listo."); if (req.method !== "POST") return di(405, "Solo POST.");
        const trozos: Buffer[] = []; let pesa = 0;
        for await (const t of req) { pesa += (t as Buffer).length; if (pesa > MAX_PIDE) return di(413, "Es demasiado largo."); trozos.push(t as Buffer); }
        // La llave es la de esta ejecución y la comprueba el puente.
        const r = await fetch(base + req.url, { method: "POST", redirect: "error", signal: AbortSignal.timeout(110_000), headers: { authorization: req.headers.authorization ?? "", "content-type": "application/json" }, body: Buffer.concat(trozos) });
        res.writeHead(r.status, { "content-type": r.headers.get("content-type") ?? "application/json", "cache-control": "no-store" }); res.end(Buffer.from(await r.arrayBuffer())); return;
      }
      if (req.method !== "POST" || req.url !== "/v1/responses") return di(404, "Aquí solo se habla con el modelo.");
      // De una en una: así dos a la vez no pueden pasarse del tope.
      let libre = () => {}; const antes = turno; turno = new Promise<void>((si) => { libre = si; }); await antes;
      try {
        const trozos: Buffer[] = []; let pesa = 0;
        for await (const t of req) { pesa += (t as Buffer).length; if (pesa > MAX_PIDE) return di(413, "Es demasiado largo."); trozos.push(t as Buffer); }
        let crudo: unknown; try { crudo = JSON.parse(Buffer.concat(trozos).toString("utf8")); } catch { return di(400, "No se entiende."); }
        const cuerpo = limpia(crudo, o.modelos); if (!cuerpo) return di(403, "Ese modelo no está permitido.");
        if (await o.gasto.lleno()) return di(403, "Se ha llegado al tope de gasto de hoy.");
        const corta = new AbortController(); res.on("close", () => { if (!res.writableEnded) corta.abort(); });
        const sale = JSON.stringify(cuerpo), aOjo = sale.length / 3 * LEE; let cola = "", coste: number | null = null, llamado = false, letras = 0;
        try {
          llamado = true;
          const r = await pide("https://openrouter.ai/api/v1/responses", { method: "POST", redirect: "error", signal: AbortSignal.any([corta.signal, AbortSignal.timeout(10 * 60_000)]), headers: { authorization: "Bearer " + o.llave, "content-type": "application/json" }, body: sale });
          if (!r.ok) { llamado = false; await r.body?.cancel(); return di(r.status === 429 || r.status >= 500 ? r.status : 403, "El modelo no ha contestado."); }
          res.writeHead(200, { "content-type": r.headers.get("content-type") ?? "application/json", "cache-control": "no-store" });
          const lee = new TextDecoder();
          for await (const t of (r.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
            letras += t.length; cola += lee.decode(t, { stream: true });
            const fin = cola.lastIndexOf("\n"); if (fin >= 0) { coste = costeDe(cola.slice(0, fin)) ?? coste; cola = cola.slice(fin + 1); }
            if (!res.write(t)) await new Promise<void>((si) => { res.once("drain", si); res.once("close", si); });
          }
          coste = costeDe(cola) ?? coste; res.end();
        } finally { if (llamado) await o.gasto.suma(coste ?? aOjo + letras / 3 * ESCRIBE); }
      } finally { libre(); }
    })().catch(() => { if (res.headersSent) res.destroy(); else di(502, "El modelo no ha contestado."); });
  });
  await mkdir(dirname(o.socket), { recursive: true, mode: 0o700 }); await rm(o.socket, { force: true });
  await new Promise<void>((si, no) => { servidor.once("error", no); servidor.listen(o.socket, () => si()); });
  return servidor;
}
/** Dónde está el enchufe dentro de la caja de una persona. */
export const enchufe = (caja: string) => join(caja, "modelo", "modelo.sock");
