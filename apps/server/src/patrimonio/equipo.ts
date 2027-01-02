// EQUIPO_V1 - una frase lanza el encargo: varios agentes investigan, escriben, revisan y juntan, cada uno en su rama; JEV puntúa y la persona elige.
//
// Nada llega a los originales: cada versión acaba en una propuesta. Lo empieza alguien, tiene hora de parar y tope de gasto.
// Cada paso se guarda al acabar: si se corta, sigue por donde iba.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { AppError } from "../errors.ts";
import { agentName } from "../mail/types.ts";
import { PROFESSIONALS, type Professional } from "../engine/agents/personas/professional-brief.ts";
import { CLASES } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import { CLASES_PIEZA, CRITERIOS, type Contenido } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Busca } from "./busca.ts";
import type { Evaluacion, Juez } from "./juez.ts";
import { CASA, soloPersona, type Nucleo, type Quien } from "./nucleo.ts";
import { Faenas, fence, porQue, porTandas, type Pensar } from "./pensar.ts";
import { PRINCIPAL, type Escritura, type Ramas } from "./ramas.ts";

const ENCARGOS = "patrimonio-encargos", VERSIONES = "patrimonio-versiones", DOCS = 14, DURA = 45 * 60_000, PROGRAMAS = "patrimonio-programas", ESPACIOS = "patrimonio-espacios";
export const ENFOQUES = ["lo más sencillo que funcione y se pueda usar mañana", "lo más completo, sin dejar huecos", "pensado desde quien lo va a usar cada día", "pensado para el control, la seguridad y las pruebas", "pensado para crecer y reutilizarse en otros casos", "lo más barato de mantener", "distinto a lo habitual, con una idea propia", "como lo haría el mejor de su sector"] as const;
const corto = (n: number) => z.string().trim().max(n).catch("");
const plan = z.object({
  resumen: corto(2000), carpetas: z.array(z.string().trim().min(1).max(300)).max(40).catch([]),
  documentos: z.array(z.object({ clave: z.string().trim().min(1).max(60), carpeta: corto(300), nombre: z.string().trim().min(1).max(160), para: corto(800) })).max(DOCS).catch([]),
  conocimiento: z.array(z.object({ clave: z.string().trim().min(1).max(60), clase: z.enum(CLASES_PIEZA), nombre: z.string().trim().min(1).max(200), texto: corto(3000), responsable: corto(100), definicion: corto(800), pasos: z.array(z.string().trim().min(3).max(600)).max(40).catch([]) })).max(40).catch([]),
  uniones: z.array(z.object({ de: z.string().max(60), clase: z.enum(CLASES), a: z.string().max(60), por: z.string().trim().min(3).max(300) })).max(80).catch([]),
  mapas: z.array(z.object({ clave: z.string().trim().min(1).max(60), nombre: z.string().trim().min(1).max(160), para: corto(800) })).max(4).catch([]),
  permisos: z.array(z.object({ en: z.string().max(300), quien: z.enum(["todos", ...PROFESSIONALS]), permisos: z.partialRecord(z.enum(["ver", "leer", "editar", "crear", "organizar", "papelera"]), z.enum(["si", "preguntar", "no"])) })).max(20).catch([]),
}).refine((p) => p.documentos.length + p.conocimiento.length > 0);
type Plan = z.output<typeof plan>;
export interface Papeles { investiga: Professional; escribe: Professional[]; revisa: Professional; junta: Professional }
export interface Encargo { id: string; dueno: string; pedido: string; forma: "enfoques" | "equipo"; repo: string; estado: "trabajando" | "lista" | "parada" | "elegida"; minima: number; vueltas: number; base: string[]; tope: string; at: string; aviso: string; elegida?: string; version: number }
type Fase = "investigar" | "planear" | "escribir" | "revisar" | "juntar" | "puntuar" | "lista" | "fallo";
export interface Version { id: string; encargo: string; dueno: string; agente: Professional; rama: string; enfoque: string; papeles: Papeles; fase: Fase; vuelta: number; material: string; plan: Plan | null; escritos: string[]; pegas: string; nota: Evaluacion | null; propuesta: string; fallo: string; cambiado: string }

/** Un encargo que se repite solo cada cierto número de horas. */
export interface Programacion { id: string; dueno: string; pedido: string; forma: "enfoques" | "equipo"; agentes: Professional[]; enfoques?: string[]; nudos?: string[]; minima: number; vueltas: number; cada_horas: number; activa: boolean; proxima: string; ultimo?: string; aviso: string; creada: string }
/** El espacio de trabajo propio de un agente: lo que ha hecho y lo que toca ahora, guardado aparte de los encargos. */
export interface EspacioAgente { id: string; dueno: string; agente: Professional; objetivo: string; encargos: string[]; resultados: { encargo: string; version: string; rama: string; propuesta: string; nota: number | null; fase: Fase }[]; actualizado: string }
export class Equipo {
  constructor(private readonly deps: { nucleo: Nucleo; ramas: Ramas; busca: Busca; pensar: Pensar; juez: Juez; faenas: Faenas; avisa: (owner: string, titulo: string, texto: string, clave: string) => Promise<unknown> }) {}
  private get db() { return this.deps.nucleo.db; }
  async encarga(q: Quien, x: { id?: string | undefined; pedido: string; forma?: "enfoques" | "equipo" | undefined; agentes?: Professional[] | undefined; papeles?: Partial<Papeles> | undefined; minima?: number | undefined; vueltas?: number | undefined; nudos?: string[] | undefined; enfoques?: string[] | undefined }): Promise<ReturnType<Equipo["mira"]>> {
    await this.deps.nucleo.exige(q, "borradores"); await this.deps.nucleo.exige(q, "evaluar"); const forma = x.forma ?? "enfoques", id = x.id ?? randomUUID(), ya = await this.db.get<Encargo>(CASA, ENCARGOS, id); if (ya) return this.mira(q, id);
    if (await this.deps.pensar.lleno(q.tenantId)) throw new AppError("Hoy ya se ha llegado al tope de uso de la inteligencia. Mañana sigue.", 429);
    const agentes = [...new Set(x.agentes?.length ? x.agentes : PROFESSIONALS.slice(0, 5))].slice(0, 8), repo = await this.deps.ramas.crea(q, { id: `encargo-${id}`, nombre: x.pedido.slice(0, 120), nudos: x.nudos ?? [] }), at = new Date().toISOString();
    const e: Encargo = { id, dueno: q.owner, pedido: x.pedido, forma, repo: repo.id, estado: "trabajando", minima: x.minima ?? 7, vueltas: Math.min(3, x.vueltas ?? 1), base: x.nudos ?? [], tope: new Date(Date.now() + DURA).toISOString(), at, aviso: "", version: 1 };
    const otro = (a: Professional, n = 1) => agentes[(agentes.indexOf(a) + n) % agentes.length] ?? PROFESSIONALS.find((p) => p !== a)!, distinto = (a: Professional) => { const b = otro(a); return b === a ? PROFESSIONALS.find((p) => p !== a)! : b; };
    const propios = (x.enfoques ?? []).map((s) => s.trim()).filter(Boolean).slice(0, 8), vs = forma === "equipo" ? [{ agente: x.papeles?.junta ?? agentes[0]!, enfoque: "el mejor resultado entre todos", papeles: { investiga: x.papeles?.investiga ?? agentes[0]!, escribe: x.papeles?.escribe?.length ? x.papeles.escribe : agentes.slice(1, 4).length ? agentes.slice(1, 4) : [agentes[0]!], revisa: x.papeles?.revisa ?? distinto(agentes.at(-1)!), junta: x.papeles?.junta ?? agentes[0]! } }] : agentes.map((a, i) => ({ agente: a, enfoque: propios[i] ?? ENFOQUES[i % ENFOQUES.length]!, papeles: { investiga: a, escribe: [a], revisa: distinto(a), junta: a } }));
    for (const v of vs) { await this.db.insertIfAbsent<Version>(CASA, VERSIONES, { id: `${id}~${v.agente}`, encargo: id, dueno: q.owner, agente: v.agente, rama: forma === "equipo" ? "equipo" : `version-${v.agente}`, enfoque: v.enfoque, papeles: v.papeles, fase: "investigar", vuelta: 0, material: "", plan: null, escritos: [], pegas: "", nota: null, propuesta: "", fallo: "", cambiado: at }); await this.apuntaEspacio(q.owner, v.agente, { objetivo: x.pedido, encargo: id }); }
    await this.db.insertIfAbsent<Encargo>(CASA, ENCARGOS, e); return this.mira(q, id);
  }
  private async fila(q: Quien, id: string) { const e = await this.db.get<Encargo>(CASA, ENCARGOS, id); if (!e || e.dueno !== q.owner) throw new AppError("Ese encargo no existe o no tienes acceso", 404); return e; }
  private async versiones(id: string) { return (await this.db.list<Version>(CASA, VERSIONES, { limit: 5000 })).filter((v) => v.encargo === id); }
  async lista(q: Quien) { return (await this.db.list<Encargo>(CASA, ENCARGOS, { limit: 1000 })).filter((e) => e.dueno === q.owner).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 100).map((e) => ({ id: e.id, pedido: e.pedido, forma: e.forma, estado: e.estado, at: e.at })); }
  /** Cómo va. Si se había cortado, lo pone otra vez en marcha. */
  async mira(q: Quien, id: string) {
    let e = await this.fila(q, id); if (e.estado === "trabajando") { if (Date.parse(e.tope) <= Date.now()) e = await this.cierra(e, "parada", "Llegó a su hora de parar. Lo hecho está guardado."); else await this.deps.faenas.lanza(q, `encargo-${id}`, e.tope, (dentro) => this.trabaja(dentro, id)); }
    const vs = await this.versiones(id), orden = [...vs].sort((a, b) => Number(Boolean(a.nota?.suspende.length)) - Number(Boolean(b.nota?.suspende.length)) || (b.nota?.total ?? -1) - (a.nota?.total ?? -1));
    return { id, pedido: e.pedido, forma: e.forma, estado: e.estado, aviso: e.aviso, minima: e.minima, tope: e.tope, repo: e.repo, elegida: e.elegida ?? null, mejores: orden.filter((v) => v.fase === "lista" && v.nota?.total !== null && !v.nota?.suspende.length).slice(0, 3).map((v) => v.id),
      versiones: orden.map((v) => ({ id: v.id, agente: v.agente, nombre: agentName(v.agente), rama: v.rama, enfoque: v.enfoque, papeles: v.papeles, fase: v.fase, vuelta: v.vuelta, resumen: v.plan?.resumen ?? "", tiene: { documentos: v.plan?.documentos.map((d) => d.nombre) ?? [], conocimiento: v.plan?.conocimiento.map((c) => c.nombre) ?? [], carpetas: v.plan?.carpetas ?? [], mapas: v.plan?.mapas?.map((m) => m.nombre) ?? [] }, nota: v.nota, propuesta: v.propuesta, fallo: v.fallo })) };
  }
  private async cierra(e: Encargo, estado: Encargo["estado"], aviso: string): Promise<Encargo> { return await this.db.compareAndSwap<Encargo>(CASA, ENCARGOS, e.id, { version: e.version }, { estado, aviso, version: e.version + 1 }) ?? (await this.db.get<Encargo>(CASA, ENCARGOS, e.id))!; }
  async para(q: Quien, id: string) { const e = await this.fila(q, id); if (e.estado === "trabajando") await this.cierra(e, "parada", "Lo has parado. Lo hecho está guardado."); return this.mira(q, id); }
  /** Elegir abre su propuesta. Se une con el sí de siempre, viendo antes qué cambia. */
  async elige(q: Quien, id: string, version: string) { soloPersona(q, "Elegir una versión"); const e = await this.fila(q, id), v = (await this.versiones(id)).find((x) => x.id === version); if (!v?.propuesta) throw new AppError("Esa versión no está terminada", 409); if (e.estado === "trabajando") throw new AppError("Todavía están trabajando. Espera o páralo antes.", 409); await this.db.compareAndSwap<Encargo>(CASA, ENCARGOS, id, { version: e.version }, { estado: "elegida", elegida: version, version: e.version + 1 }); return { propuesta: v.propuesta }; }
  /** Junta en una propuesta lo que elijas de varias versiones. Si dos traen lo mismo, queda lo de la primera. */
  async consolida(q: Quien, x: { id: string; versiones: string[]; titulo?: string | undefined }) {
    soloPersona(q, "Juntar propuestas"); await this.deps.nucleo.exige(q, "borradores");
    const e = await this.fila(q, x.id); if (e.estado === "trabajando") throw new AppError("Todavía están trabajando. Espera o páralo antes.", 409);
    const todos = await this.versiones(x.id), elige = [...new Set(x.versiones)].map((id) => todos.find((v) => v.id === id));
    if (!elige.length || elige.some((v) => !v?.propuesta && v?.fase !== "lista")) throw new AppError("Alguna de esas versiones no está terminada", 409);
    const rama = `consolidada-${randomUUID().slice(0, 6)}`; await this.deps.ramas.abre(q, e.repo, rama, PRINCIPAL);
    const cosas: Record<string, Escritura | null> = {}, usados = new Set<string>(), nombres = new Map<string, string>(), vistas = new Set<string>(); let n = 0;
    for (const [i, v] of (elige as Version[]).entries()) {
      const suyas = (await this.deps.ramas.lee(q, e.repo, v.rama)).cosas, mapa = new Map<string, string | null>(), mapas: { clave: string; nombre: string; contenido: Extract<Contenido, { que: "pieza" }> }[] = [];
      const libre = (orig: string) => { if (!usados.has(orig)) return orig; let k = `nuevo:v${i}-${++n}:${orig.slice(6).slice(0, 240)}`; while (usados.has(k)) k = `nuevo:v${i}-${++n}:${orig.slice(6).slice(0, 240)}`; return k; };
      for (const c of suyas) {
        if (!c.clave.startsWith("nuevo:") || !c.contenido) continue; const x0 = c.contenido;
        if (x0.que === "relacion" || x0.que === "permiso") continue;
        const marca = `${x0.que}|${c.nombre}`, ya = nombres.get(marca);
        if (ya) { mapa.set(c.clave, ya); continue; }
        const destino = libre(c.clave); usados.add(destino); nombres.set(marca, destino); mapa.set(c.clave, destino);
        if (x0.que === "pieza" && x0.clase === "mapa") { mapas.push({ clave: destino, nombre: c.nombre, contenido: x0 }); continue; }
        cosas[destino] = { nombre: c.nombre, contenido: x0 };
      }
      for (const c of suyas) {
        if (!c.clave.startsWith("nuevo:") || !c.contenido) continue; const x0 = c.contenido;
        if (x0.que === "relacion") {
          const de = x0.de.startsWith("nuevo:") ? mapa.get(x0.de) ?? null : x0.de, a = x0.a.startsWith("nuevo:") ? mapa.get(x0.a) ?? null : x0.a;
          if (!de || !a || de === a) continue; const marca = `rel|${x0.clase}|${de}|${a}`; if (vistas.has(marca)) continue; vistas.add(marca);
          cosas[libre(c.clave)] = { nombre: c.nombre, contenido: { ...x0, de, a } };
        } else if (x0.que === "permiso") {
          const en = x0.en.startsWith("nuevo:") ? mapa.get(x0.en) ?? null : x0.en; if (!en) continue; const marca = `perm|${en}|${x0.quien}`; if (vistas.has(marca)) continue; vistas.add(marca);
          cosas[libre(c.clave)] = { nombre: c.nombre, contenido: { ...x0, en } };
        }
      }
      for (const m of mapas) {
        const mp = m.contenido.datos.mapa; if (!mp) { cosas[m.clave] = { nombre: m.nombre, contenido: m.contenido }; continue; }
        const nodos = mp.nodos.flatMap((y) => y.clase !== "activo" ? [y] : (() => { const d = y.dice.startsWith("nuevo:") ? mapa.get(y.dice) ?? null : y.dice; return d ? [{ ...y, dice: d }] : []; })()), ids = new Set(nodos.map((y) => y.id));
        cosas[m.clave] = { nombre: m.nombre, contenido: { ...m.contenido, datos: { ...m.contenido.datos, mapa: { nodos, lineas: mp.lineas.filter((l) => ids.has(l.de) && ids.has(l.a)) } } } };
      }
    }
    if (!Object.keys(cosas).length) throw new AppError("Esas versiones no tienen nada que juntar", 422);
    await this.deps.ramas.escribe(q, e.repo, rama, cosas, `Juntó ${elige.length} ${elige.length === 1 ? "versión" : "versiones"}`);
    const propuesta = await this.deps.ramas.propon(q, e.repo, rama, (x.titulo || `${e.pedido} (juntado)`).slice(0, 160));
    return { propuesta, rama, versiones: (elige as Version[]).map((v) => v.id), cosas: Object.keys(cosas).length };
  }
  /** Las notas de las versiones, lado a lado criterio por criterio, y cuál gana en cada uno. */
  async compara(q: Quien, x: { id: string; versiones?: string[] | undefined }) {
    const e = await this.fila(q, x.id), vs = (await this.versiones(x.id)).filter((v) => v.nota && (!x.versiones?.length || x.versiones.includes(v.id)));
    const filas = vs.map((v) => ({ version: v.id, agente: v.agente, nombre: agentName(v.agente), total: v.nota!.total, suspende: v.nota!.suspende, criterios: Object.fromEntries(v.nota!.criterios.map((c) => [c.id, c.nota])) as Record<string, number | null> }));
    const dimensiones = CRITERIOS.map((c) => { const notas = filas.map((f) => ({ version: f.version, agente: f.agente, nombre: f.nombre, nota: f.criterios[c.id] ?? null })), con = notas.filter((y) => y.nota !== null), max = con.length ? Math.max(...con.map((y) => y.nota!)) : null; return { id: c.id, nombre: c.nombre, notas, gana: max === null ? [] : con.filter((y) => y.nota === max).map((y) => y.version) }; });
    const conTotal = filas.filter((f) => f.total !== null), max = conTotal.length ? Math.max(...conTotal.map((f) => f.total!)) : null;
    return { encargo: x.id, pedido: e.pedido, sin_jev: !conTotal.length, versiones: filas, dimensiones, ganadora: max === null ? null : conTotal.filter((f) => f.total === max).map((f) => f.version), aviso: conTotal.length ? "" : "JEV no ha puesto nota a ninguna versión. Sin JEV no hay comparación por nota." };
  }
  /** Guarda en el espacio propio del agente su objetivo y lo que va terminando. */
  private async apuntaEspacio(owner: string, agente: Professional, x: { objetivo?: string; encargo?: string; resultado?: EspacioAgente["resultados"][number] }) {
    const id = `${owner}|${agente}`, ya = await this.db.get<EspacioAgente>(CASA, ESPACIOS, id).catch(() => null), ahora = new Date().toISOString();
    const nuevo: EspacioAgente = { id, dueno: owner, agente, objetivo: x.objetivo ?? ya?.objetivo ?? "", encargos: x.encargo && !(ya?.encargos ?? []).includes(x.encargo) ? [...(ya?.encargos ?? []), x.encargo].slice(-200) : ya?.encargos ?? [], resultados: x.resultado ? [...(ya?.resultados ?? []).filter((r) => r.version !== x.resultado!.version), x.resultado].slice(-200) : ya?.resultados ?? [], actualizado: ahora };
    await this.db.put(CASA, ESPACIOS, nuevo).catch(() => undefined);
  }
  /** Programa un encargo para que se repita solo. Solo lo hace una persona. */
  async programa(q: Quien, x: { id?: string | undefined; pedido: string; forma?: "enfoques" | "equipo" | undefined; agentes?: Professional[] | undefined; enfoques?: string[] | undefined; nudos?: string[] | undefined; minima?: number | undefined; vueltas?: number | undefined; cada_horas: number }) {
    soloPersona(q, "Programar un encargo"); const ya = x.id ? await this.db.get<Programacion>(CASA, PROGRAMAS, x.id) : null; if (x.id && (!ya || ya.dueno !== q.owner)) throw new AppError("Esa programación no existe o no tienes acceso", 404);
    const ahora = Date.now(), agentes = x.agentes?.length ? [...new Set(x.agentes)].slice(0, 8) : PROFESSIONALS.slice(0, 5), enfoques = (x.enfoques ?? []).map((s) => s.trim()).filter(Boolean).slice(0, 8);
    const p: Programacion = { id: ya?.id ?? randomUUID(), dueno: q.owner, pedido: x.pedido, forma: x.forma ?? "enfoques", agentes: [...agentes], ...(enfoques.length ? { enfoques } : {}), ...(x.nudos?.length ? { nudos: x.nudos } : {}), minima: x.minima ?? 7, vueltas: Math.min(3, x.vueltas ?? 1), cada_horas: x.cada_horas, activa: true, proxima: new Date(ahora + x.cada_horas * 3_600_000).toISOString(), aviso: "", creada: ya?.creada ?? new Date(ahora).toISOString(), ...(ya?.ultimo ? { ultimo: ya.ultimo } : {}) };
    await this.db.put(CASA, PROGRAMAS, p); return p;
  }
  async programaciones(q: Quien) { return (await this.db.list<Programacion>(CASA, PROGRAMAS, { limit: 500 })).filter((p) => p.dueno === q.owner).sort((a, b) => b.creada.localeCompare(a.creada)); }
  async paraPrograma(q: Quien, id: string) { soloPersona(q, "Parar una programación"); const p = await this.db.get<Programacion>(CASA, PROGRAMAS, id); if (!p || p.dueno !== q.owner) throw new AppError("Esa programación no existe o no tienes acceso", 404); const parada = { ...p, activa: false }; await this.db.put(CASA, PROGRAMAS, parada); return parada; }
  /** Los encargos programados que ya tocan a esta hora. */
  async programados(ahora: number) { const iso = new Date(ahora).toISOString(); return (await this.db.list<Programacion>(CASA, PROGRAMAS, { limit: 1000 })).filter((p) => p.activa && p.proxima <= iso); }
  /** Lanza un encargo programado y deja apuntado cuándo toca el siguiente. Si no se puede, lo dice y prueba en una hora. */
  async lanzaProgramado(q: Quien, p: Programacion, ahora = Date.now()) {
    let ultimo = p.ultimo, aviso = "";
    try { const e = await this.encarga(q, { pedido: p.pedido, forma: p.forma, agentes: p.agentes, ...(p.enfoques?.length ? { enfoques: p.enfoques } : {}), ...(p.nudos?.length ? { nudos: p.nudos } : {}), minima: p.minima, vueltas: p.vueltas }); ultimo = e.id; }
    catch (err) { aviso = porQue(err); }
    const hecha: Programacion = { ...p, ...(ultimo ? { ultimo } : {}), aviso, proxima: new Date(ahora + (aviso ? 3_600_000 : p.cada_horas * 3_600_000)).toISOString() };
    await this.db.put(CASA, PROGRAMAS, hecha); return hecha;
  }
  /** El espacio de trabajo de un agente: su espacio guardado y lo que ha hecho en los encargos, con su nota, propuesta y permisos. */
  async espacio(q: Quien, agente: Professional) {
    const encargos = (await this.db.list<Encargo>(CASA, ENCARGOS, { limit: 1000 })).filter((e) => e.dueno === q.owner), porEncargo = new Map(encargos.map((e) => [e.id, e])), suyas = (await this.db.list<Version>(CASA, VERSIONES, { limit: 5000 })).filter((v) => v.dueno === q.owner && v.agente === agente && porEncargo.has(v.encargo)).sort((a, b) => b.cambiado.localeCompare(a.cambiado));
    const reglas = (await this.deps.nucleo.deps.permisos.reglas(q.owner)).filter((r) => r.quien === agente), guardado = await this.db.get<EspacioAgente>(CASA, ESPACIOS, `${q.owner}|${agente}`).catch(() => null);
    return { agente, nombre: agentName(agente), objetivo: guardado?.objetivo ?? "", guardado: Boolean(guardado), resultados: guardado?.resultados ?? [], actualizado: guardado?.actualizado ?? null, encargos: suyas.slice(0, 100).map((v) => { const e = porEncargo.get(v.encargo)!; return { encargo: e.id, pedido: e.pedido, estado: e.estado, version: v.id, rama: v.rama, fase: v.fase, enfoque: v.enfoque, resumen: v.plan?.resumen ?? "", escritos: v.escritos.length, nota: v.nota, propuesta: v.propuesta, fallo: v.fallo, cuando: v.cambiado }; }), permisos: reglas.map((r) => ({ en: r.en, permisos: r.permisos, ...(r.hasta ? { hasta: r.hasta } : {}) })) };
  }

  // ---- el trabajo
  private async trabaja(q: Quien, id: string) {
    await porTandas(await this.versiones(id), 3, async (v) => { if (v.fase !== "lista" && v.fase !== "fallo") await this.hace(q, id, v); });
    const e = (await this.db.get<Encargo>(CASA, ENCARGOS, id))!; if (e.estado !== "trabajando") return; const vs = await this.versiones(id), bien = vs.filter((v) => v.fase === "lista").length;
    await this.cierra(e, bien ? "lista" : "parada", bien ? bien < vs.length ? `${vs.length - bien} no han podido terminar.` : "" : "Ninguna versión ha podido terminar."); await this.deps.avisa(e.dueno, bien ? "Ya puedes elegir" : "El encargo no ha salido", `${e.pedido.slice(0, 120)}: ${bien ? `${bien} ${bien === 1 ? "versión lista" : "versiones listas"} en Patrimonio.` : "mira qué ha pasado en Patrimonio."}`, `encargo:${id}`);
  }
  private async hace(q: Quien, id: string, desde: Version) {
    let v = desde; const { pensar, ramas, juez, busca } = this.deps, como = (a: Professional): Quien => ({ ...q, agente: a }), guarda = async (c: Partial<Version>) => { v = { ...v, ...c, cambiado: new Date().toISOString() }; await this.db.put(CASA, VERSIONES, v); if (v.fase === "lista" || v.fase === "fallo") await this.apuntaEspacio(q.owner, v.agente, { resultado: { encargo: id, version: v.id, rama: v.rama, propuesta: v.propuesta, nota: v.nota?.total ?? null, fase: v.fase } }); };
    try {
      const e = await this.fila(q, id);
      while (v.fase !== "lista") {
        q.signal?.throwIfAborted(); if ((await this.fila(q, id)).estado !== "trabajando") return;
        const encargo = `Lo que pide la persona:\n${fence(e.pedido)}\n\nTu enfoque: ${v.enfoque}.`;
        if (v.fase === "investigar") {
          const yo = como(v.papeles.investiga), { hay } = await busca.busca(yo, { texto: e.pedido, tope: 12 }), base = (await ramas.lee(yo, e.repo)).cosas.map((c) => `«${c.nombre}» (${c.clave})\n${c.contenido?.que === "documento" ? c.contenido.texto.slice(0, 6000) : c.contenido?.que === "pieza" ? c.contenido.texto : ""}`);
          const hallado = [...base, ...hay.map((h) => `${h.que} «${h.nombre}»\n${h.texto.slice(0, 1200)}`)].join("\n\n").slice(0, 40_000);
          await guarda({ material: hallado ? (await pensar.texto(yo, "Investigas para el equipo. Resume lo que ya hay y sirve para el encargo, diciendo de qué archivo o idea sale, y lista lo que falta por saber.", `${encargo}\n\nLo que hay guardado:\n${fence(hallado)}`)).slice(0, 14_000) : "No hay nada guardado sobre esto.", fase: "planear" });
        } else if (v.fase === "planear") {
          const p = await pensar.json(como(v.papeles.junta), `Diseñas el conjunto entero: carpetas, documentos, conocimiento, procedimientos, uniones, mapas y permisos. Forma: {"resumen":string,"carpetas":["Carpeta/Dentro"],"documentos":[{"clave":"d1","carpeta":"Carpeta/Dentro","nombre":string,"para":"qué tiene que contener"}],"conocimiento":[{"clave":"k1","clase":"${CLASES_PIEZA.join("|")}","nombre":string,"texto":string,"responsable":string,"definicion":string,"pasos":string[]}],"uniones":[{"de":"d1","clase":"${CLASES.join("|")}","a":"k1","por":string}],"mapas":[{"clave":"m1","nombre":string,"para":string}],"permisos":[{"en":"Carpeta/Dentro","quien":"todos|${PROFESSIONALS.join("|")}","permisos":{"leer":"si|preguntar|no","editar":"si|preguntar|no"}}]}. Hasta ${DOCS} documentos. Los procedimientos son conocimiento de clase «sop» con sus «pasos». En «uniones» puedes usar claves nuevas (d1, k1) o direcciones que ya existen y empiezan por «archivo:», «pieza:», «sop:» o «chat:»; añade un mapa si el encargo pide uno conceptual. Pone permisos solo si el encargo lo pide. No escribas los documentos todavía.`, `${encargo}\n\nLo investigado:\n${fence(v.material)}${e.base.length ? `\n\nCosas existentes de las que parte: ${e.base.join(", ")}` : ""}${v.pegas ? `\n\nLo que hay que arreglar de la vuelta anterior:\n${fence(v.pegas)}${v.plan ? `\n\nEl plan anterior:\n${fence(JSON.stringify(v.plan))}` : ""}` : ""}`, plan);
          await ramas.abre(como(v.papeles.junta), e.repo, v.rama); await this.estructura(como(v.papeles.junta), e.repo, v.rama, v.plan, p); await guarda({ plan: p, escritos: [], fase: "escribir" });
        } else if (v.fase === "escribir") {
          const p = v.plan!, manos = v.papeles.escribe, quedan = p.documentos.filter((d) => !v.escritos.includes(d.clave)), indice = p.documentos.map((d) => `- ${d.nombre}: ${d.para}`).join("\n");
          // Varios escriben a la vez, cada uno en su rama. Quien junta lo pasa después a la del equipo.
          await porTandas(manos.map((a, i) => ({ a, suyos: quedan.filter((d) => p.documentos.indexOf(d) % manos.length === i) })), 4, async ({ a, suyos }) => {
            const yo = como(a), rama = manos.length > 1 ? `${v.rama}-${a}` : v.rama; if (suyos.length && rama !== v.rama) await ramas.abre(yo, e.repo, rama, v.rama);
            for (const d of suyos) {
              const antes = (await ramas.lee(yo, e.repo, rama)).cosas.find((c) => c.clave === claveDoc(d.clave))?.contenido, texto = await pensar.texto(yo, "Escribes un documento completo y útil, en Markdown, con títulos, listas y tablas cuando ayuden. Devuelve solo el documento.", `${encargo}\n\nDocumento: «${d.nombre}». Tiene que contener: ${d.para}\n\nLos demás documentos del conjunto, para no repetirte ni contradecirlos:\n${indice}\n\nConocimiento del conjunto:\n${fence(JSON.stringify(p.conocimiento).slice(0, 12_000))}\n\nLo investigado:\n${fence(v.material)}${antes?.que === "documento" && antes.texto.trim() ? `\n\nLa versión anterior:\n${fence(antes.texto.slice(0, 30_000))}` : ""}${v.pegas ? `\n\nLo que hay que arreglar:\n${fence(v.pegas)}` : ""}`);
              if (!texto) throw new AppError(`«${d.nombre}» ha salido vacío`, 503); await ramas.escribe(yo, e.repo, rama, { [claveDoc(d.clave)]: { nombre: ruta(d.carpeta, d.nombre), contenido: { que: "documento", texto: texto.slice(0, 200_000) } } }, `Escribió «${d.nombre}»`); await guarda({ escritos: [...v.escritos, d.clave] });
            }
          });
          await guarda({ fase: manos.length > 1 ? "juntar" : "revisar" });
        } else if (v.fase === "juntar") {
          const yo = como(v.papeles.junta); for (const a of v.papeles.escribe) { const suya = await ramas.lee(yo, e.repo, `${v.rama}-${a}`).catch((x: unknown) => { if (x instanceof AppError && x.status === 404) return null; throw x; }); if (!suya) continue; const suyos = v.plan!.documentos.filter((_, i) => v.papeles.escribe[i % v.papeles.escribe.length] === a).map((d) => claveDoc(d.clave)), trae = Object.fromEntries(suya.cosas.filter((c) => suyos.includes(c.clave) && c.contenido).map((c) => [c.clave, { nombre: c.nombre, contenido: c.contenido! }])); if (Object.keys(trae).length) await ramas.escribe(yo, e.repo, v.rama, trae, `Juntó lo de ${agentName(a)}`); }
          await guarda({ fase: "revisar" });
        } else if (v.fase === "revisar") {
          const yo = como(v.papeles.revisa), r = await pensar.json(yo, "Revisas lo que ha hecho otra persona del equipo. Busca contradicciones, huecos, cosas inventadas y pasos sin responsable. Forma: {\"vale\": boolean, \"pegas\": string[]}. Cada pega dice en qué documento está y cómo se arregla.", `${encargo}\n\nEl resultado:\n${fence((await this.partes(yo, e.repo, v.rama)).map((x) => `# ${x.nombre}\n${x.texto}`).join("\n\n").slice(0, 60_000))}`, z.object({ vale: z.boolean(), pegas: z.array(z.string().max(800)).max(20).catch([]) }));
          await guarda({ pegas: r.pegas.map((p) => `- ${p}`).join("\n"), fase: "puntuar" });
        } else if (v.fase === "puntuar") {
          const yo = como(v.papeles.revisa), nota = await juez.nota(yo, await this.partes(yo, e.repo, v.rama), e.pedido), repite = v.vuelta < e.vueltas && ((nota.total !== null && nota.total < e.minima) || nota.suspende.length > 0 || (nota.total === null && Boolean(v.pegas)));
          if (repite) await guarda({ nota, vuelta: v.vuelta + 1, pegas: [v.pegas, ...nota.mejorar.map((m) => `- ${m}`), ...nota.suspende.map((s) => `- No llega al mínimo en ${s}`)].filter(Boolean).join("\n"), fase: "planear" });
          else await guarda({ nota, propuesta: await ramas.propon(como(v.papeles.junta), e.repo, v.rama, `${agentName(v.agente)}: ${e.pedido}`.slice(0, 160)), fase: "lista" });
        } else return;
      }
    } catch (error) { if (q.signal?.aborted) return; await guarda({ fase: "fallo", fallo: porQue(error) }); }
  }
  /** Pone en la rama todo lo que no son documentos, y quita lo que el plan nuevo ya no quiere. */
  private async estructura(q: Quien, repo: string, rama: string, viejo: Plan | null, p: Plan) {
    const cosas: Record<string, Escritura | null> = {}, dir = (c: string) => `nuevo:c:${c.split("/").map((x) => x.trim()).filter(Boolean).join("/")}`.slice(0, 280), nudo = (k: string) => p.documentos.some((d) => d.clave === k) ? claveDoc(k) : p.conocimiento.some((c) => c.clave === k) ? `nuevo:k:${k}` : /^(?:archivo|pieza|sop|chat):.{1,380}$/.test(k) ? k : null, pon = (k: string, nombre: string, contenido: Contenido) => { cosas[k] = { nombre, contenido }; };
    for (const c of p.carpetas) pon(dir(c), c, { que: "carpeta" });
    for (const k of p.conocimiento) pon(`nuevo:k:${k.clave}`, k.nombre, { que: "pieza", clase: k.clase, texto: k.texto, estado: "propuesta", pruebas: [], datos: { ...(k.responsable ? { responsable: k.responsable } : {}), ...(k.definicion ? { definicion: k.definicion } : {}), ...(k.pasos.length ? { pasos: k.pasos } : {}) } });
    p.uniones.forEach((u) => { const de = nudo(u.de), a = nudo(u.a); if (de && a && de !== a) pon(`nuevo:u:${u.de}-${u.clase}-${u.a}`, u.por.slice(0, 80), { que: "relacion", de, clase: u.clase, a, por: u.por, confianza: .7, pruebas: [] }); });
    for (const m of p.mapas ?? []) {
      const nodos = [...p.documentos.map((d) => claveDoc(d.clave)), ...p.conocimiento.map((c) => `nuevo:k:${c.clave}`), ...new Set(p.uniones.flatMap((u) => [nudo(u.de), nudo(u.a)].filter((k): k is string => typeof k === "string" && /^(?:archivo|pieza|sop|chat):/.test(k))).slice(0, 40))], ids = new Map(nodos.map((k, i) => [k, `n${i}`])), vs = nodos.map((k, i) => { const vuelta = i ? Math.ceil((Math.sqrt(1 + 4 * i / 3) - 1) / 2) : 0, en = i - 3 * vuelta * (vuelta - 1) - 1, a = vuelta ? en / (6 * vuelta) * Math.PI * 2 : 0; return { id: `n${i}`, clase: "activo" as const, dice: k, x: Math.round(Math.cos(a) * vuelta * 260), y: Math.round(Math.sin(a) * vuelta * 170), ancho: 200, alto: 80 }; });
      const lineas = p.uniones.flatMap((u, i) => { const de = ids.get(nudo(u.de) ?? ""), a = ids.get(nudo(u.a) ?? ""); return de && a && de !== a ? [{ id: `u${i}`, de, a, dice: u.clase.replaceAll("_", " ") }] : []; });
      pon(`nuevo:mapa:${m.clave}`, m.nombre, { que: "pieza", clase: "mapa", texto: m.para, estado: "propuesta", pruebas: [], datos: { mapa: { nodos: vs, lineas } } });
    }
    for (const x of p.permisos) if (p.carpetas.some((c) => dir(c) === dir(x.en))) pon(`nuevo:p:${x.en}-${x.quien}`.slice(0, 280), `${x.quien} en ${x.en}`, { que: "permiso", en: dir(x.en), quien: x.quien, permisos: x.permisos });
    const hay = new Set(Object.keys((await this.deps.ramas.lee(q, repo, rama)).foto)); if (viejo) for (const k of hay) if (k.startsWith("nuevo:") && !cosas[k] && !p.documentos.some((d) => claveDoc(d.clave) === k)) cosas[k] = null;
    if (Object.keys(cosas).length) await this.deps.ramas.escribe(q, repo, rama, cosas, viejo ? "Rehízo el plan" : "Hizo el plan");
  }
  private async partes(q: Quien, repo: string, rama: string) { return (await this.deps.ramas.lee(q, repo, rama)).cosas.filter((c) => c.contenido).map((c) => { const x = c.contenido!; return { nombre: c.nombre, texto: x.que === "documento" ? x.texto : x.que === "pieza" ? `${x.clase}. ${x.texto} ${x.datos.definicion ?? ""} ${x.datos.responsable ? `Responsable: ${x.datos.responsable}.` : ""}\n${(x.datos.pasos ?? []).map((p, i) => `${i + 1}. ${p}`).join("\n")}` : x.que === "relacion" ? `Unión (${x.clase}): ${x.por}` : x.que === "permiso" ? `Permiso para ${x.quien}: ${JSON.stringify(x.permisos)}` : x.que }; }); }
}
const claveDoc = (k: string) => `nuevo:d:${k}`, ruta = (carpeta: string, nombre: string) => [...carpeta.split("/").map((x) => x.trim()).filter(Boolean), nombre.replaceAll("/", "-")].join("/");
