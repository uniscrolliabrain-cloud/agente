// PATRIMONIO_NUCLEO_V1 - guarda las piezas del patrimonio y sus uniones, con su ámbito, sus versiones y quién las ve. Es la única puerta: nadie lee ni escribe por otro lado.
//
// PostgreSQL manda. Cada cambio deja su foto antes de hacerse. Un agente propone; aceptar, rechazar, cambiar el ámbito
// o hacer oficial algo solo lo hace una persona.
import { randomUUID } from "node:crypto";
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import { agentName } from "../mail/types.ts";
import type { Professional } from "../engine/agents/personas/professional-brief.ts";
import type { Permisos, Sitio } from "../espacio/permisos.ts";
import type { Operacion } from "../../../../packages/domain/src/permisos-agentes.ts";
import { idDe, propone as proponeRelacion, type Autor, type Clase, type Estado, type Prueba } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import { llano } from "../../../../packages/domain/src/ficha-archivo.ts";
import type { Ambito, ClasePieza, DatosPieza, EstadoPieza, Pieza, RelacionGuardada, Revision, Seccion } from "../../../../packages/domain/src/patrimonio/tipos.ts";

export type Db = Store | TenantScopedStore;
/** Quien pide algo. Si lo hace un agente, lo hace por esa persona y con los permisos que ella le da. */
export interface Quien { owner: string; tenantId: string; nombre: string; dirige: boolean; agente?: Professional; signal?: AbortSignal }
export const autorDe = (q: Quien): Autor => q.agente ? { id: q.agente, nombre: agentName(q.agente), clase: "agente" } : { id: q.owner, nombre: q.nombre, clase: "persona" };
export const soloPersona = (q: Quien, que = "Eso") => { if (q.agente) throw new AppError(`${que} solo puede hacerlo la persona.`, 403); };

/** Todo lo del patrimonio de una empresa vive junto; el almacén ya separa una empresa de otra. */
export const CASA = "patrimonio";
export const PIEZAS = "patrimonio-piezas";
const RELACIONES = "patrimonio-relaciones", REVISIONES = "patrimonio-revisiones", DEPARTAMENTOS = "patrimonio-departamentos";
export const TOPE = 20_000;
export interface Departamento { id: string; nombre: string; personas: string[]; version: number }
type ConDueno = { dueno: string; ambito: Ambito; pruebas: Prueba[]; papelera?: string };
const no = () => new AppError("Eso no existe o no tienes acceso", 404);
export const TODO: Sitio = { clave: "todo", nombre: "el patrimonio", cadena: ["todo"] };

export interface NucleoDeps {
  db: Db; permisos: Permisos; now?: () => number;
  /** Los archivos que este agente no puede leer. Vacío si es una persona. */ cerrados: (q: Quien) => Promise<ReadonlySet<string>>;
  /** Copia para Neo4j. Si falla, lo guardado sigue guardado. */ proyecta?: (tenantId: string, cambio: { piezas?: Pieza[]; relaciones?: RelacionGuardada[] }) => Promise<void>;
  /** El buscador por significado de siempre. */ memoria?: { mete: (p: Pieza) => Promise<void>; saca: (p: Pieza) => Promise<void> };
}
export class Nucleo {
  readonly db: Db;
  constructor(readonly deps: NucleoDeps) { this.db = deps.db; }
  iso() { return new Date((this.deps.now ?? Date.now)()).toISOString(); }
  /** Lo que un agente va a hacer pasa por los permisos de la persona. Una persona ya los tiene. */
  async exige(q: Quien, op: Operacion, sitios: Sitio[] = [TODO]) { q.signal?.throwIfAborted(); if (q.agente) await this.deps.permisos.exige(q.owner, q.agente, sitios.map((sitio) => ({ op, sitio }))); }
  /** El sitio de una pieza del patrimonio para poner reglas solo suyas: `patrimonio:<id>`. */
  sitio(p: { id: string; nombre: string }): Sitio { const clave = `patrimonio:${p.id}`; return { clave, nombre: p.nombre, cadena: [clave, "todo"] }; }

  // ---- quién ve qué
  departamentos() { return this.db.list<Departamento>(CASA, DEPARTAMENTOS, { limit: 200 }); }
  async mira(q: Quien): Promise<(x: ConDueno) => boolean> {
    const suyos = new Set((await this.departamentos()).filter((d) => d.personas.includes(q.owner)).map((d) => d.id)), cerrados = await this.deps.cerrados(q);
    return (x) => {
      if (x.papelera && x.dueno !== q.owner) return false;
      const llega = x.dueno === q.owner || x.ambito.tipo === "empresa" || (x.ambito.tipo === "departamento" && (q.dirige || suyos.has(x.ambito.departamento))) || (x.ambito.tipo === "restringido" && x.ambito.personas.includes(q.owner));
      // Lo que sale de un archivo cerrado a este agente, tampoco se le cuenta por otro lado.
      return llega && !(cerrados.size && x.pruebas.some((p) => cerrados.has(p.activo)));
    };
  }
  private async ambitoVale(q: Quien, a: Ambito): Promise<Ambito> {
    if (a.tipo === "personal") return a;
    if (a.tipo === "departamento") { const d = (await this.departamentos()).find((x) => x.id === a.departamento); if (!d) throw new AppError("Ese departamento no existe", 404); if (!q.dirige && !d.personas.includes(q.owner)) throw new AppError("No estás en ese departamento", 403); }
    return a;
  }
  async guardaDepartamento(q: Quien, d: { id?: string | undefined; nombre: string; personas: string[] }) {
    soloPersona(q, "Decir quién está en un departamento"); if (!q.dirige) throw new AppError("Los departamentos los decide quien dirige la empresa", 403);
    const old = d.id ? await this.db.get<Departamento>(CASA, DEPARTAMENTOS, d.id) : null; if (d.id && !old) throw no();
    const nuevo: Departamento = { id: old?.id ?? randomUUID(), nombre: d.nombre, personas: [...new Set(d.personas)], version: (old?.version ?? 0) + 1 };
    const saved = old ? await this.db.compareAndSwap<Departamento>(CASA, DEPARTAMENTOS, old.id, { version: old.version }, { ...nuevo }) : await this.db.insertIfAbsent<Departamento>(CASA, DEPARTAMENTOS, nuevo);
    if (!saved) throw new AppError("Ha cambiado mientras tanto. Vuelve a abrirlo.", 409); return saved;
  }

  // ---- piezas
  async piezas(q: Quien, f: { clases?: readonly ClasePieza[] | undefined; estados?: readonly EstadoPieza[] | undefined; texto?: string | undefined; papelera?: boolean | undefined } = {}): Promise<Pieza[]> {
    const ve = await this.mira(q), ws = llano(f.texto ?? "").split(/\s+/).filter(Boolean);
    return (await this.db.list<Pieza>(CASA, PIEZAS, { limit: TOPE })).filter((p) => ve(p) && Boolean(p.papelera) === Boolean(f.papelera) && (!f.clases || f.clases.includes(p.clase)) && (!f.estados || f.estados.includes(p.estado)) && (!ws.length || ((t) => ws.every((w) => t.includes(w)))(llano(`${p.nombre} ${p.texto} ${p.datos.definicion ?? ""} ${(p.datos.alias ?? []).join(" ")}`))))
      .sort((a, b) => b.cambiada.localeCompare(a.cambiada));
  }
  async pieza(q: Quien, id: string): Promise<Pieza> { const p = await this.db.get<Pieza>(CASA, PIEZAS, id); if (!p || !(await this.mira(q))(p)) throw no(); return p; }
  /** `id` fijo: repetir la misma orden no crea otra. */
  /** Comprueba, antes de crear o tocar nada, si esta persona puede dar ese ámbito a algo oficial. */
  async compruebaAmbito(q: Quien, ambito: Ambito, estado: EstadoPieza = "aceptada"): Promise<Ambito> {
    if (q.agente && ambito.tipo !== "personal") throw new AppError("Un agente guarda en lo personal. Pasarlo a la empresa lo decide la persona.", 403);
    if (estado === "aceptada" && ambito.tipo !== "personal" && !q.dirige) throw new AppError("Hacer algo oficial para la empresa lo decide quien la dirige. Guárdalo como propuesta.", 403);
    return this.ambitoVale(q, ambito);
  }
  async crea(q: Quien, x: { id?: string | undefined; clase: ClasePieza; nombre: string; texto?: string | undefined; ambito?: Ambito | undefined; estado?: EstadoPieza | undefined; pruebas?: Prueba[] | undefined; datos?: DatosPieza | undefined }): Promise<Pieza> {
    await this.exige(q, "relacionar"); await this.exige(q, "crear");
    const at = this.iso(), autor = autorDe(q), ambito = await this.ambitoVale(q, x.ambito ?? { tipo: "personal" });
    // Lo de un agente nace como propuesta. Lo que alguien monta para trabajar (mesa, mapa, expediente) no afirma nada: vale desde el principio.
    const montado = ["mapa", "expediente", "coleccion", "mesa", "proyecto"].includes(x.clase), pide = x.estado ?? (montado ? "aceptada" : "propuesta"), estado = q.agente && !montado && !["borrador", "propuesta"].includes(pide) ? "propuesta" : pide;
    if (q.agente && ambito.tipo !== "personal") throw new AppError("Un agente guarda en lo personal. Pasarlo a la empresa lo decide la persona.", 403);
    if (estado === "aceptada" && ambito.tipo !== "personal" && !q.dirige) throw new AppError("Hacer algo oficial para la empresa lo decide quien la dirige. Guárdalo como propuesta.", 403);
    const p: Pieza = { id: x.id ?? randomUUID(), clase: x.clase, nombre: x.nombre.trim().slice(0, 300), texto: (x.texto ?? "").trim(), ambito, estado, dueno: q.owner, autor, pruebas: x.pruebas ?? [], datos: x.datos ?? {}, version: 1, creada: at, cambiada: at };
    const saved = await this.db.insertIfAbsent<Pieza>(CASA, PIEZAS, p);
    if (!saved) { const ya = await this.pieza(q, p.id); return ya; }
    await this.apunta(`pieza:${p.id}`, saved, autor, "Se creó"); await this.avisa(q, { piezas: [saved] }); return saved;
  }
  async cambia(q: Quien, id: string, version: number | null, c: Partial<Pick<Pieza, "nombre" | "texto" | "datos" | "pruebas" | "clase">>, que = "Cambió"): Promise<Pieza> {
    const p = await this.pieza(q, id); await this.exige(q, "relacionar"); await this.exige(q, "editar", [this.sitio(p)]); this.toca(q, p);
    // Un agente no reescribe lo que una persona ya aceptó: lo propone en una rama.
    if (q.agente && p.estado === "aceptada" && !["mapa", "expediente", "coleccion", "mesa", "proyecto"].includes(p.clase)) throw new AppError(`«${p.nombre}» ya es oficial. Propón el cambio en una rama.`, 403);
    return this.escribe(q, p, version, { ...c, ...(c.datos ? { datos: { ...p.datos, ...c.datos } } : {}) }, que);
  }
  async estado(q: Quien, id: string, estado: EstadoPieza): Promise<Pieza> {
    const p = await this.pieza(q, id); if (q.agente && !["propuesta", "en_revision"].includes(estado)) soloPersona(q, "Aceptar, rechazar o archivar"); await this.exige(q, "relacionar"); this.toca(q, p, estado === "aceptada");
    const saved = await this.escribe(q, p, null, { estado, ...(q.agente ? {} : { decidio: { quien: autorDe(q), at: this.iso() } }) }, `Pasó a ${estado}`);
    // Un concepto o una decisión nueva que sustituye a otra la deja obsoleta, sin borrarla.
    if (estado === "aceptada" && p.datos.sustituye) { const vieja = await this.pieza(q, p.datos.sustituye).catch(() => null); if (vieja && vieja.estado !== "obsoleta") { this.toca(q, vieja, true); await this.escribe(q, vieja, null, { estado: "obsoleta" }, `Lo sustituye «${p.nombre}»`); await this.une(q, { de: `pieza:${p.id}`, clase: "sustituye", a: `pieza:${vieja.id}`, por: "Lo ha decidido una persona", confianza: 1, confirmada: true, ambito: p.ambito }); } }
    return saved;
  }
  async ambito(q: Quien, id: string, ambito: Ambito): Promise<Pieza> {
    soloPersona(q, "Cambiar quién ve algo"); const p = await this.pieza(q, id); if (p.dueno !== q.owner && !q.dirige) throw new AppError("Eso lo decide su dueño", 403);
    if (ambito.tipo !== "personal" && p.estado === "aceptada" && !q.dirige) throw new AppError("Hacer algo oficial para la empresa lo decide quien la dirige. Pásalo antes a propuesta.", 403);
    return this.escribe(q, p, null, { ambito: await this.ambitoVale(q, ambito) }, `Cambió quién lo ve: ${ambito.tipo}`);
  }
  /** A la papelera, o de vuelta. Los agentes no pasan de aquí. */
  async papelera(q: Quien, id: string, dentro = true): Promise<Pieza> { const p = await this.pieza(q, id); await this.exige(q, "papelera", [this.sitio(p)]); this.toca(q, p); return this.escribe(q, p, null, { papelera: dentro ? this.iso() : "" }, dentro ? "Fue a la papelera" : "Volvió de la papelera"); }
  async borra(q: Quien, id: string) { soloPersona(q, "Borrar para siempre"); const p = await this.pieza(q, id); if (p.dueno !== q.owner) throw no(); if (!p.papelera) throw new AppError("Primero tiene que estar en la papelera", 409); await this.db.remove(CASA, PIEZAS, id); for (const r of await this.revisiones(`pieza:${id}`)) await this.db.remove(CASA, REVISIONES, r.id); await this.avisa(q, { piezas: [p] }); return { borrada: p.nombre }; }
  private toca(q: Quien, p: ConDueno, oficial = false) {
    if (p.dueno !== q.owner && !q.dirige) throw new AppError("Es de otra persona. Puedes proponerle el cambio.", 403);
    if (oficial && p.ambito.tipo !== "personal" && !q.dirige) throw new AppError("Hacer algo oficial para la empresa lo decide quien la dirige", 403);
  }
  private async escribe(q: Quien, p: Pieza, version: number | null, c: Partial<Pieza>, que: string): Promise<Pieza> {
    if (version !== null && version !== p.version) throw new AppError("Ha cambiado en otro sitio. Vuelve a abrirlo.", 409);
    const autor = autorDe(q); await this.apunta(`pieza:${p.id}`, p, p.autor, "Antes de cambiar");
    const saved = await this.db.compareAndSwap<Pieza>(CASA, PIEZAS, p.id, { version: p.version }, { ...c, version: p.version + 1, cambiada: this.iso() });
    if (!saved) throw new AppError("Ha cambiado en otro sitio. Vuelve a abrirlo.", 409);
    await this.apunta(`pieza:${p.id}`, saved, autor, que); await this.avisa(q, { piezas: [saved] }); return saved;
  }
  private async apunta(ref: string, valor: Pieza | RelacionGuardada, quien: Autor, que: string) { await this.db.insertIfAbsent<Revision>(CASA, REVISIONES, { id: `${ref}@${valor.version}`, ref, version: valor.version, at: "cambiada" in valor ? valor.cambiada : valor.decidio?.at ?? valor.at, quien, que, valor }); }
  private async avisa(q: Quien, c: { piezas?: Pieza[]; relaciones?: RelacionGuardada[] }) {
    await this.deps.proyecta?.(q.tenantId, c).catch((e: unknown) => backgroundFailure("patrimonio en neo4j", e));
    for (const p of c.piezas ?? []) await (p.estado === "aceptada" && !p.papelera ? this.deps.memoria?.mete(p) : this.deps.memoria?.saca(p))?.catch((e: unknown) => backgroundFailure("patrimonio en la memoria", e));
  }

  // ---- historia
  async revisiones(ref: string) { return (await this.db.list<Revision>(CASA, REVISIONES, { limit: TOPE })).filter((r) => r.ref === ref).sort((a, b) => b.version - a.version); }
  async historia(q: Quien, ref: string) { const ve = await this.mira(q); return (await this.revisiones(ref)).filter((r) => ve(r.valor)); }
  /** Cómo estaba todo en un momento: la última foto de cada cosa hasta entonces, vista con los permisos de hoy. */
  async sabiamos(q: Quien, hasta: string): Promise<{ piezas: Pieza[]; relaciones: RelacionGuardada[] }> {
    const ve = await this.mira(q), hoy = new Map<string, Pieza | RelacionGuardada>([...(await this.db.list<Pieza>(CASA, PIEZAS, { limit: TOPE })).map((p) => [`pieza:${p.id}`, p] as const), ...(await this.db.list<RelacionGuardada>(CASA, RELACIONES, { limit: TOPE })).map((r) => [`relacion:${r.id}`, r] as const)]), ultima = new Map<string, Revision>();
    for (const r of await this.db.list<Revision>(CASA, REVISIONES, { limit: TOPE })) { const actual = hoy.get(r.ref); if (r.at <= hasta && actual && ve(actual) && ve(r.valor) && (ultima.get(r.ref)?.version ?? 0) < r.version) ultima.set(r.ref, r); }
    const vals = [...ultima.values()]; return { piezas: vals.filter((r) => r.ref.startsWith("pieza:")).map((r) => r.valor as Pieza).filter((p) => !p.papelera), relaciones: vals.filter((r) => r.ref.startsWith("relacion:")).map((r) => r.valor as RelacionGuardada) };
  }

  // ---- uniones
  async relaciones(q: Quien): Promise<RelacionGuardada[]> { const ve = await this.mira(q), cerrados = await this.deps.cerrados(q); return (await this.db.list<RelacionGuardada>(CASA, RELACIONES, { limit: TOPE })).filter((r) => ve(r) && !cerrados.has(r.de) && !cerrados.has(r.a)); }
  /** Propone una unión. La misma dos veces suma pruebas. Lo rechazado no vuelve solo. */
  async une(q: Quien, r: { de: string; clase: Clase; a: string; por: string; confianza?: number | undefined; pruebas?: Prueba[] | undefined; ambito?: Ambito | undefined; modelo?: string | undefined; confirmada?: boolean | undefined }): Promise<RelacionGuardada> {
    await this.exige(q, "relacionar");
    const at = this.iso(), autor = autorDe(q), ambito = q.agente ? { tipo: "personal" } as const : await this.ambitoVale(q, r.ambito ?? { tipo: "personal" }), id = `${idDe(r.de, r.clase, r.a)}${ambito.tipo === "personal" ? `-${idDe(q.owner, r.clase, r.a).slice(0, 12)}` : ""}`;
    const vieja = await this.db.get<RelacionGuardada>(CASA, RELACIONES, id); let hecha: RelacionGuardada;
    try { const [sale] = proponeRelacion(vieja ? [{ ...vieja, id: idDe(r.de, r.clase, r.a) }] : [], { de: r.de, clase: r.clase, a: r.a, por: r.por, autor, at, ...(r.pruebas ? { pruebas: r.pruebas } : {}), ...(r.confianza === undefined ? {} : { confianza: r.confianza }) }); hecha = { ...sale!, id, dueno: vieja?.dueno ?? q.owner, ambito: vieja?.ambito ?? ambito, version: vieja?.version ?? 0, ...(r.modelo ? { modelo: r.modelo } : {}) }; }
    catch (e) { throw new AppError(e instanceof Error ? e.message : "Esa unión no vale", 422); }
    if (vieja && JSON.stringify(hecha.pruebas) === JSON.stringify(vieja.pruebas) && !(r.confirmada && !q.agente && vieja.estado !== "confirmada")) return vieja;
    if (r.confirmada && !q.agente) { this.toca(q, hecha, true); hecha = { ...hecha, estado: "confirmada", decidio: { quien: autor, at } }; }
    return this.guardaRelacion(q, vieja, hecha, vieja ? "Sumó pruebas" : "Se propuso");
  }
  private async guardaRelacion(q: Quien, vieja: RelacionGuardada | null, r: RelacionGuardada, que: string) {
    const nueva = { ...r, version: (vieja?.version ?? 0) + 1 }; if (vieja) await this.apunta(`relacion:${r.id}`, vieja, vieja.autor, "Antes de cambiar");
    const saved = vieja ? await this.db.compareAndSwap<RelacionGuardada>(CASA, RELACIONES, r.id, { version: vieja.version }, { ...nueva }) : await this.db.insertIfAbsent<RelacionGuardada>(CASA, RELACIONES, nueva);
    if (!saved) throw new AppError("Esa unión ha cambiado mientras tanto. Vuelve a mirarla.", 409);
    await this.apunta(`relacion:${r.id}`, saved, autorDe(q), que); await this.avisa(q, { relaciones: [saved] }); return saved;
  }
  async decide(q: Quien, id: string, estado: Exclude<Estado, "propuesta">): Promise<RelacionGuardada> {
    if (q.agente && estado !== "en_revision") soloPersona(q, "Aceptar o rechazar una unión"); await this.exige(q, "relacionar");
    const r = await this.db.get<RelacionGuardada>(CASA, RELACIONES, id); if (!r || !(await this.mira(q))(r)) throw no(); this.toca(q, r, estado === "confirmada");
    return this.guardaRelacion(q, r, { ...r, estado, decidio: { quien: autorDe(q), at: this.iso() } }, `Pasó a ${estado}`);
  }
}
/** Todos los nudos que hay en unos apartados, también los de dentro. */
export const nudosDe = (s: readonly Seccion[] = []): string[] => [...new Set(s.flatMap((x) => [...x.nudos, ...nudosDe(x.secciones ?? [])]))];
