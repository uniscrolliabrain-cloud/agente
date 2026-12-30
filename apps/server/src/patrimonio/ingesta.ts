// INGESTA_V1 - mete cientos de archivos poco a poco: los lee, busca repetidos y conflictos, y propone su ficha y su conocimiento. Se puede cortar y seguir. Nada se confirma solo.
import { createHash, randomUUID } from "node:crypto";
import { AppError } from "../errors.ts";
import type { Archivo, Archivos } from "../espacio/archivos.ts";
import type { Drive } from "../espacio/drive.ts";
import { proposeFicha } from "../espacio/ia.ts";
import type { Complete } from "../mail/agent.ts";
import { agentName } from "../mail/types.ts";
import { estaVacia, llano } from "../../../../packages/domain/src/ficha-archivo.ts";
import { nudoDe } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Conocimiento } from "./conocimiento.ts";
import type { Evidencia } from "./evidencia.ts";
import { CASA, type Nucleo, type Quien } from "./nucleo.ts";
import { conAgente, porQue, porTandas, type Faenas, type Pensar } from "./pensar.ts";

const LOTES = "patrimonio-lotes", FILAS = "patrimonio-lote-filas", TOPE_LOTE = 3000, DURA = 60 * 60_000;
interface Lote { id: string; dueno: string; nombre: string; profundo: boolean; estado: "trabajando" | "para_revisar" | "parado"; total: number; tope: string; at: string; aviso: string; version: number }
interface Fila { id: string; lote: string; clave: string; nombre: string; n: number; estado: "espera" | "hecho" | "repetido" | "conflicto" | "fallo"; huella: string; como?: string; ficha: boolean; propuestas: number; dice: string }
export class Ingesta {
  constructor(private readonly deps: { nucleo: Nucleo; drive: Drive; archivos: Archivos; evidencia: Evidencia; conocimiento: Conocimiento; pensar: Pensar; faenas: Faenas; complete: Complete; avisa: (owner: string, titulo: string, texto: string, clave: string) => Promise<unknown> }) {}
  private get db() { return this.deps.nucleo.db; }
  private casa(id: string) { return `patrimonio-l-${id}`; }
  async empieza(q: Quien, x: { id?: string | undefined; nombre?: string | undefined; carpeta?: string | null | undefined; archivos?: string[] | undefined; profundo?: boolean | undefined }) {
    await this.deps.nucleo.exige(q, "relacionar"); const { archivos } = this.deps, id = x.id ?? randomUUID(); if (await this.db.get<Lote>(CASA, LOTES, id)) return this.mira(q, id);
    const abre = async (clave: string) => { const a = await archivos.abre(q.owner, clave); if (q.agente) await this.deps.drive.permisos.exige(q.owner, q.agente, [{ op: "leer", sitio: a.sitio }]); return a; };
    let cosas: Archivo[]; if (x.archivos?.length) cosas = await Promise.all(x.archivos.map(abre)); else if (x.carpeta) cosas = await archivos.debajo(q.owner, (await abre(x.carpeta)).id); else cosas = (await archivos.todos(q.owner)).filter((a) => a.mio);
    cosas = [...new Map(cosas.filter((a) => !a.carpeta).map((a) => [a.clave, a])).values()]; if (!cosas.length) throw new AppError("Ahí no hay archivos", 422); if (cosas.length > TOPE_LOTE) throw new AppError(`Son ${cosas.length}. Hazlo por carpetas, de ${TOPE_LOTE} en ${TOPE_LOTE}.`, 422);
    let n = 0; for (const a of cosas) await this.db.insertIfAbsent<Fila>(this.casa(id), FILAS, { id: createHash("sha256").update(a.clave).digest("hex").slice(0, 32), lote: id, clave: a.clave, nombre: a.nombre, n: n++, estado: "espera", huella: "", ficha: false, propuestas: 0, dice: "" });
    await this.db.insertIfAbsent<Lote>(CASA, LOTES, { id, dueno: q.owner, nombre: x.nombre || "Archivos de golpe", profundo: x.profundo ?? true, estado: "trabajando", total: cosas.length, tope: new Date(Date.now() + DURA).toISOString(), at: new Date().toISOString(), aviso: "", version: 1 }); return this.mira(q, id);
  }
  private async fila(q: Quien, id: string) { const l = await this.db.get<Lote>(CASA, LOTES, id); if (!l || l.dueno !== q.owner) throw new AppError("Ese lote no existe", 404); return l; }
  private async pon(l: Lote, c: Partial<Lote>) { return await this.db.compareAndSwap<Lote>(CASA, LOTES, l.id, { version: l.version }, { ...c, version: l.version + 1 }) ?? (await this.db.get<Lote>(CASA, LOTES, l.id))!; }
  async lista(q: Quien) { return (await this.db.list<Lote>(CASA, LOTES, { limit: 500 })).filter((l) => l.dueno === q.owner).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 50); }
  async mira(q: Quien, id: string) {
    let l = await this.fila(q, id); if (l.estado === "trabajando") { if (Date.parse(l.tope) <= Date.now()) l = await this.pon(l, { estado: "parado", aviso: "Llegó a su hora de parar. Pulsa seguir y continúa por donde iba." }); else await this.deps.faenas.lanza(q, `lote-${id}`, l.tope, (dentro) => this.trabaja(dentro, id)); }
    const filas = (await this.db.list<Fila>(this.casa(id), FILAS, { limit: TOPE_LOTE })).sort((a, b) => a.n - b.n), cuenta = (e: Fila["estado"]) => filas.filter((f) => f.estado === e).length;
    return { id, nombre: l.nombre, estado: l.estado, aviso: l.aviso, total: l.total, hechos: l.total - cuenta("espera"), repetidos: cuenta("repetido"), conflictos: cuenta("conflicto"), fallos: cuenta("fallo"), fichas: filas.filter((f) => f.ficha).length, propuestas: filas.reduce((n, f) => n + f.propuestas, 0), archivos: filas.slice(0, 500).map(({ lote: _, n: __, huella: ___, ...f }) => ({ ...f, nudo: nudoDe("archivo", f.clave) })) };
  }
  async para(q: Quien, id: string) { const l = await this.fila(q, id); if (l.estado === "trabajando") await this.pon(l, { estado: "parado", aviso: "Lo has parado. Lo hecho está guardado." }); return this.mira(q, id); }
  /** Sigue por donde iba. Con `fallos`, vuelve a probar los que no salieron. */
  async sigue(q: Quien, id: string, fallos = false) { const l = await this.fila(q, id); if (fallos) for (const f of await this.db.list<Fila>(this.casa(id), FILAS, { limit: TOPE_LOTE })) if (f.estado === "fallo") await this.db.put(this.casa(id), FILAS, { ...f, estado: "espera", dice: "" }); await this.pon(l, { estado: "trabajando", aviso: "", tope: new Date(Date.now() + DURA).toISOString() }); return this.mira(q, id); }
  private async trabaja(q: Quien, id: string) {
    const l = await this.fila(q, id), yo = conAgente(q), filas = (await this.db.list<Fila>(this.casa(id), FILAS, { limit: TOPE_LOTE })).sort((a, b) => a.n - b.n), porHuella = new Map(filas.filter((f) => f.huella && f.estado !== "repetido").map((f) => [f.huella, f])), porNombre = new Map<string, Fila[]>(); for (const f of filas) porNombre.set(llano(f.nombre), [...(porNombre.get(llano(f.nombre)) ?? []), f]);
    let lleno = false; await porTandas(filas.filter((f) => f.estado === "espera"), 3, async (f) => {
      if (q.signal?.aborted || lleno || (await this.fila(q, id)).estado !== "trabajando") return; if (await this.deps.pensar.lleno(q.tenantId)) { lleno = true; return; }
      const pon = (c: Partial<Fila>) => this.db.put(this.casa(id), FILAS, { ...f, ...c });
      try {
        const a = await this.deps.archivos.abre(q.owner, f.clave); await this.deps.drive.permisos.exige(q.owner, yo.agente!, [{ op: "leer", sitio: a.sitio }, { op: "ficha", sitio: a.sitio }]);
        const huella = a.access?.node.kind === "documento" ? await this.deps.evidencia.huella(a) : createHash("sha256").update((await this.deps.evidencia.bytes(q.owner, a)).bytes).digest("hex"), igual = porHuella.get(huella); if (igual && igual.id !== f.id) { await pon({ estado: "repetido", huella, como: igual.clave, dice: `Es igual que «${igual.nombre}»` }); return; } porHuella.set(huella, { ...f, huella });
        const { trozos, aviso } = await this.deps.evidencia.trozos(yo, a, true), texto = trozos.map((t) => t.texto).join("\n\n"), ya = await this.deps.drive.fichas.una(q.owner, a.clave); let ficha = false, propuestas = 0;
        if (texto && a.mio && !ya?.ficha && !ya?.propuesta) { const r = await proposeFicha({ complete: this.deps.complete, tenantId: q.tenantId, agent: yo.agente!, ...(q.signal ? { signal: q.signal } : {}) }, { nombre: a.nombre, texto, apunte: "", previa: null }); if (!estaVacia(r.ficha)) { await this.deps.drive.fichas.propone(q.owner, a.clave, r.ficha, agentName(yo.agente!)); ficha = true; } }
        if (texto && l.profundo) propuestas = (await this.deps.conocimiento.extrae(yo, nudoDe("archivo", a.clave))).propuestas.length;
        const mismo = (porNombre.get(llano(f.nombre)) ?? []).find((x) => x.id !== f.id);
        await pon({ estado: mismo ? "conflicto" : "hecho", huella, ficha, propuestas, ...(mismo ? { como: mismo.clave } : {}), dice: mismo ? "Hay otro con el mismo nombre y distinto contenido. Mira cuál vale." : aviso || (ficha || propuestas ? "Espera tu visto bueno" : "Ya tenía ficha") });
      } catch (e) { if (!q.signal?.aborted) await pon({ estado: "fallo", dice: porQue(e) }); }
    });
    const ahora = await this.fila(q, id); if (ahora.estado !== "trabajando" || q.signal?.aborted) return; if (lleno) { await this.pon(ahora, { estado: "parado", aviso: "Hoy ya se ha llegado al tope de uso de la inteligencia. Mañana pulsa seguir." }); return; }
    await this.pon(ahora, { estado: "para_revisar" }); await this.deps.avisa(l.dueno, "Archivos leídos", `«${l.nombre}» ya está para que lo revises en Patrimonio.`, `lote:${id}`);
  }
}
