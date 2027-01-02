// PERMISOS_AGENTES_V1 - guarda y hace cumplir lo que la persona deja hacer a cada agente con sus archivos.
//
// Las reglas solo las cambia una persona, desde su pantalla: ningún agente tiene con qué tocarlas. Aquí se miran antes de
// cada operación. «Preguntar» para la operación, deja la petición a la vista y su «sí» vale una vez y durante una hora.
import { createHash } from "node:crypto";
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import { AGENT_NAMES } from "../../../../packages/domain/src/agent-timeline.ts";
import { cambia, decide, enMemoria, OPERACIONES, type Agente, type Clave, type Operacion, type Quien, type Regla, type Valor } from "../../../../packages/domain/src/permisos-agentes.ts";

type Db = Store | TenantScopedStore;
/** Lo de cada persona va en su propia partición. */
export const partition = (owner: string) => `drive-${createHash("sha256").update(owner).digest("hex").slice(0, 32)}`;
export const NODES = "drive-nodes", MEDIA = "media-items";
/** Los archivos de la mediateca y de la empresa que están en la papelera (papelera-archivos.ts). */
export const TIRADOS = "files-trash";
const REGLAS = "permisos-agentes", PEDIDOS = "permisos-pedidos", UNA_HORA = 60 * 60 * 1000, MAX_REGLAS = 2000;
interface Guardadas { id: string; version: number; reglas: Regla[] }
export interface Pedido { id: string; agente: Agente; op: Operacion | "persona"; clave: Clave; nombre: string; /** Con `persona`: lo que haría, escrito por el servidor. */ que?: string; estado: "espera" | "si" | "no" | "usado"; at: string; hasta?: string }
/** Un sitio sobre el que se decide. Si es de otra persona, cuentan también las reglas de su dueño. */
export interface Sitio { clave: Clave; nombre: string; cadena: Clave[]; dueno?: { owner: string; cadena: Clave[] } }

export const cadenaEn = (id: string | null, padre: (id: string) => string | null | undefined): Clave[] => {
  const out: Clave[] = [];
  for (let at = id, i = 0; at && i < 60; i++) { out.push(`drive:${at}`); at = padre(at) ?? null; }
  return [...out, "todo"];
};
export const cadenaEmpresa = (id: string, coleccion: string | undefined): Clave[] => [`empresa:${id}`, ...(coleccion ? [`coleccion:${coleccion}`] : []), "empresa", "todo"];
export const reglasDe = async (db: Db, owner: string): Promise<Regla[]> => (await db.get<Guardadas>(partition(owner), REGLAS, "reglas"))?.reglas.filter((r) => !r.hasta || Date.parse(r.hasta) > Date.now()) ?? [];

/** ¿Está cerrada a la memoria esta fuente del buscador? Lo que se adjunta en un chat no lleva reglas: se le acaba de dar en mano. */
export async function memoriaCerrada(db: Db, owner: string, sourceId: string): Promise<boolean> {
  // Una idea se recuerda si se puede recordar todo de lo que sale.
  if (sourceId.startsWith("pieza:")) { for (const p of (await db.get<{ pruebas: { activo: string }[] }>("patrimonio", "patrimonio-piezas", sourceId.slice(6)))?.pruebas ?? []) { const m = /^archivo:(drive|empresa):(.+)$/.exec(p.activo); if (m && await memoriaCerrada(db, owner, `${m[1] === "drive" ? "propio:" : ""}${m[2]}`)) return true; } return false; }
  const propio = /^propio:(.+)$/.exec(sourceId)?.[1], empresa = /^(?:ficha:)?([A-Za-z0-9_-]{1,80})$/.exec(sourceId)?.[1];
  if (!propio && !empresa) return false;
  if (empresa && await db.get(owner, TIRADOS, empresa)) return true;
  const reglas = await reglasDe(db, owner);
  if (!reglas.length) return false;
  if (propio) {
    const cadena: Clave[] = [];
    for (let at: string | null = propio, i = 0; at && i < 60; i++) { cadena.push(`drive:${at}`); at = (await db.get<{ parent: string | null }>(partition(owner), NODES, at))?.parent ?? null; }
    return !enMemoria(reglas, [...cadena, "todo"]);
  }
  const item = await db.get<{ collection?: string }>(owner, MEDIA, empresa!);
  return item ? !enMemoria(reglas, cadenaEmpresa(empresa!, item.collection)) : false;
}

const PESO: Record<Valor, number> = { no: 0, preguntar: 1, si: 2 };
const HACE: Record<Operacion, string> = { ver: "ver", leer: "leer", memoria: "recordar", ficha: "proponer la ficha de", crear: "crear nada en", editar: "cambiar", organizar: "mover ni renombrar", papelera: "tirar a la papelera", relacionar: "proponer conocimiento sobre", borradores: "trabajar en un borrador de", evaluar: "repasar ni puntuar", publicar: "publicar" };

export class Permisos {
  constructor(private readonly db: Db, private readonly now: () => number = Date.now) {}
  reglas(owner: string) { return reglasDe(this.db, owner); }
  async version(owner: string) { return (await this.db.get<Guardadas>(partition(owner), REGLAS, "reglas"))?.version ?? 0; }
  /** La persona cambia una regla. Dos pantallas a la vez no se pisan: cada una cambia solo lo suyo. */
  async pone(owner: string, en: Clave, quien: Quien, permisos: Partial<Record<Operacion, Valor | null>>, hasta?: string | null): Promise<Regla[]> {
    for (let i = 0; i < 6; i++) {
      const old = await this.db.get<Guardadas>(partition(owner), REGLAS, "reglas"), reglas = cambia(old?.reglas ?? [], en, quien, permisos, hasta);
      if (reglas.length > MAX_REGLAS) throw new AppError("Tienes demasiadas reglas. Usa carpetas en vez de ir archivo por archivo.", 409);
      const saved = old ? await this.db.compareAndSwap<Guardadas>(partition(owner), REGLAS, "reglas", { version: old.version }, { version: old.version + 1, reglas })
        : await this.db.insertIfAbsent<Guardadas>(partition(owner), REGLAS, { id: "reglas", version: 1, reglas });
      if (saved) return saved.reglas;
    }
    throw new AppError("No se ha podido guardar. Prueba otra vez.", 409);
  }
  /** Lo que puede de verdad: lo más estricto entre la persona y, si el archivo es de otra, su dueño. */
  async valor(owner: string, quien: Quien, op: Operacion, sitio: Sitio, reglas?: Regla[]): Promise<Valor> {
    const mio = decide(reglas ?? await this.reglas(owner), sitio.cadena, quien, op).valor;
    if (!sitio.dueno || mio === "no") return mio;
    const suyo = decide(await this.reglas(sitio.dueno.owner), sitio.dueno.cadena, quien, op).valor;
    // Quien pregunta no puede responder por el dueño: lo que él quiere que se le pregunte, aquí es un no.
    return PESO[suyo] < PESO.si ? "no" : mio;
  }
  /** Lo que un agente va a hacer, todo o nada. No devuelve nada si puede; si no, dice por qué. */
  async exige(owner: string, agente: Agente, pasos: { op: Operacion; sitio: Sitio }[]): Promise<void> {
    const reglas = await this.reglas(owner), ya = new Map<string, Pedido>(), faltan: (Pedido & { op: Operacion })[] = [], now = this.now();
    for (const { op, sitio } of pasos) {
      if (await this.valor(owner, agente, "ver", sitio, reglas) === "no") throw new AppError("Ese archivo no existe o no tienes acceso", 404);
      const v = await this.valor(owner, agente, op, sitio, reglas), negado = () => new AppError(`No tienes permiso para ${HACE[op]} «${sitio.nombre}». Lo decide la persona en Permisos.`, 403);
      if (v === "no") throw negado();
      if (v === "si") continue;
      const id = createHash("sha256").update(JSON.stringify([agente, op, sitio.clave])).digest("hex").slice(0, 40);
      if (ya.has(id) || faltan.some((f) => f.id === id)) continue;
      const p = await this.db.get<Pedido>(partition(owner), PEDIDOS, id), vale = Boolean(p?.hasta && Date.parse(p.hasta) > now);
      if (p?.estado === "si" && vale) ya.set(id, p);
      else if (p?.estado === "no" && vale) throw negado();
      else faltan.push({ id, agente, op, clave: sitio.clave, nombre: sitio.nombre, estado: "espera", at: new Date(now).toISOString() });
    }
    if (faltan.length) {
      for (const f of faltan.slice(0, 20)) await this.db.put(partition(owner), PEDIDOS, f);
      throw new AppError(`Necesitas su permiso para ${HACE[faltan[0]!.op]} «${faltan[0]!.nombre}»${faltan.length > 1 ? ` y ${faltan.length - 1} cosas más` : ""}. Ya se lo has pedido: lo tiene en Patrimonio, en Permisos. Díselo, y cuando te diga que sí, repítelo. No se ha hecho nada.`, 403);
    }
    for (const p of ya.values()) if (!await this.db.compareAndSwap<Pedido>(partition(owner), PEDIDOS, p.id, { estado: "si", hasta: p.hasta! }, { estado: "usado" })) throw new AppError("Ese permiso ya se ha usado. Vuelve a pedirlo.", 409);
  }
  /**
   * Lo que por ley decide la persona y un agente quiere hacer en su nombre. No depende de ninguna regla: siempre se pregunta.
   * El sí vale para eso exacto (`exacto`), una vez y durante una hora. Sin él, no se hace nada.
   */
  async conSuSi(owner: string, agente: Agente, x: { clave: Clave; nombre: string; que: string; exacto: unknown }): Promise<void> {
    const id = createHash("sha256").update(JSON.stringify([agente, "persona", x.clave, x.exacto])).digest("hex").slice(0, 40), now = this.now();
    const p = await this.db.get<Pedido>(partition(owner), PEDIDOS, id), vale = Boolean(p?.hasta && Date.parse(p.hasta) > now);
    if (p?.estado === "no" && vale) throw new AppError(`Ha dicho que no a ${x.que}. No se ha hecho nada.`, 403);
    if (p?.estado === "si" && vale) { if (!await this.db.compareAndSwap<Pedido>(partition(owner), PEDIDOS, id, { estado: "si", hasta: p.hasta! }, { estado: "usado" })) throw new AppError("Ese permiso ya se ha usado. Vuelve a pedirlo.", 409); return; }
    await this.db.put(partition(owner), PEDIDOS, { id, agente, op: "persona", clave: x.clave, nombre: x.nombre, que: x.que, estado: "espera", at: new Date(now).toISOString() } satisfies Pedido);
    throw new AppError(`Para ${x.que} hace falta que la persona toque «Sí». Ya se lo has pedido: lo tiene en Proyectos y en Patrimonio. Díselo, y cuando te diga que ya está, repítelo igual. No se ha hecho nada.`, 403);
  }
  async pedidos(owner: string): Promise<Pedido[]> { return (await this.db.list<Pedido>(partition(owner), PEDIDOS, { limit: 500 })).filter((p) => p.estado === "espera").sort((a, b) => b.at.localeCompare(a.at)); }
  /** La persona contesta. Vale para una vez y caduca en una hora, sea sí o no. */
  async contesta(owner: string, id: string, vale: boolean): Promise<Pedido[]> {
    const saved = await this.db.compareAndSwap<Pedido>(partition(owner), PEDIDOS, id, { estado: "espera" }, { estado: vale ? "si" : "no", hasta: new Date(this.now() + UNA_HORA).toISOString() });
    if (!saved) throw new AppError("Esa petición ya no está", 404);
    return this.pedidos(owner);
  }
}
export const nombreAgente = (a: Agente) => AGENT_NAMES[a];
export { OPERACIONES };
