// PATRIMONIO_GIT_V1 - ramas, cambios, propuestas, uniones y fotos con nombre para cualquier conjunto de documentos, ideas, uniones, procedimientos y permisos.
//
// Una rama es un borrador: escribir en ella no toca ningún original. Para llegar al original hace falta una propuesta y el
// sí de una persona. Entonces se aplica pieza a pieza: si se corta a mitad, se sigue por donde iba y no se repite.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import type { Archivos } from "../espacio/archivos.ts";
import type { Drive } from "../espacio/drive.ts";
import { AGENTES, OPERACIONES, type Operacion, type Quien as Para, type Valor } from "../../../../packages/domain/src/permisos-agentes.ts";
import { sopSchema, type SOP } from "../../../../packages/domain/src/sop.ts";
import { abreRama, compara, comun, empieza, ensaya, guarda, historial, intacto, PRINCIPAL, propon, publica, rechaza, revisa, une, vuelve, type Cambio, type Foto, type Pieza as Ref, type Repo } from "../../../../packages/domain/src/patrimonio/historia.ts";
import type { Autor } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import type { Ambito, Contenido, Seccion } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import { autorDe, CASA, soloPersona, TODO, TOPE, type Nucleo, type Quien } from "./nucleo.ts";
import { aBloques, deBloques, deDoc, docDe, fijo, reponer } from "./documentos.ts";
import { sha } from "./evidencia.ts";

const REPOS = "patrimonio-repos", CAMBIOS = "patrimonio-cambios", CONTENIDOS = "patrimonio-contenidos";
type Aplicado = { estado: "pendiente" | "hecha"; hechos: string[]; fallos: { clave: string; por: string }[] };
export interface RepoGuardado { id: string; nombre: string; dueno: string; ambito: Ambito; version: number; ramas: Repo["ramas"]; propuestas: Repo["propuestas"]; publicadas: Repo["publicadas"];
  /** Lo nuevo que ya existe de verdad: `nuevo:x` → su dirección. */ alias: Record<string, string>; /** Lo que se empezó a crear, por si se corta. */ creando: Record<string, string>;
  aplicadas: Record<string, Aplicado>; resueltos: Record<string, Record<string, "nuestra" | "suya">>; pruebas: never[]; creado: string; cambiado: string }
export interface Escritura { nombre: string; contenido: Contenido }
export const huellaContenido = (c: Contenido) => c.que === "documento" ? c.doc ? sha(`docr\n${JSON.stringify(fijo(c.doc))}`) : huellaTexto(c.texto) : c.que === "archivo" ? c.huella : sha(JSON.stringify(fijo(c)));
const huellaTexto = (t: string) => sha(`doc\n${t}`), huellaUnida = (t: string) => huellaContenido(deBloques(t));
const texto = (c: Contenido | null | undefined): string => !c ? "" : c.que === "documento" ? c.texto : c.que === "pieza" ? [c.texto, c.datos.definicion ?? "", ...(c.datos.pasos ?? []).map((p, i) => `${i + 1}. ${p}`), ...(c.datos.secciones ?? []).map((s) => `## ${s.titulo}\n${s.dice ?? ""}`)].filter(Boolean).join("\n") : c.que === "relacion" ? `${c.de} ${c.clase} ${c.a}: ${c.por}` : c.que === "permiso" ? JSON.stringify(c.permisos) : "";
/** Líneas que entran y que salen. */
export function lineas(antes: string, ahora: string): { mas: number; menos: number } { const n = (t: string) => { const m = new Map<string, number>(); for (const l of t.split("\n")) if (l.trim()) m.set(l, (m.get(l) ?? 0) + 1); return m; }, a = n(antes), b = n(ahora); let mas = 0, menos = 0; for (const [l, k] of b) mas += Math.max(0, k - (a.get(l) ?? 0)); for (const [l, k] of a) menos += Math.max(0, k - (b.get(l) ?? 0)); return { mas, menos }; }
const dice = <T>(f: () => T): T => { try { return f(); } catch (e) { if (e instanceof AppError) throw e; throw new AppError(e instanceof Error ? e.message : "No se ha podido hacer", 409); } };
const diceA = async <T>(f: () => Promise<T>): Promise<T> => { try { return await f(); } catch (e) { if (e instanceof AppError) throw e; throw new AppError(e instanceof Error ? e.message : "No se ha podido hacer", 409); } };
export const idPropuesta = (repo: string, p: string) => `${repo}~${p}`;
export const parteId = (id: string): [string, string] => { const [r, p] = id.split("~"); if (!r || !p) throw new AppError("Esa propuesta no existe", 404); return [r, p]; };

export class Ramas {
  constructor(private readonly nucleo: Nucleo, private readonly drive: Drive, private readonly archivos: Archivos) {}
  private get db() { return this.nucleo.db; }
  private casa(id: string) { return `patrimonio-r-${id}`; }

  // ---- guardar y leer
  async lista(q: Quien): Promise<RepoGuardado[]> { const ve = await this.nucleo.mira(q); return (await this.db.list<RepoGuardado>(CASA, REPOS, { limit: 2000 })).filter(ve).sort((a, b) => b.cambiado.localeCompare(a.cambiado)); }
  async fila(q: Quien, id: string): Promise<RepoGuardado> { const r = await this.db.get<RepoGuardado>(CASA, REPOS, id); if (!r || !(await this.nucleo.mira(q))(r)) throw new AppError("Eso no existe o no tienes acceso", 404); return r; }
  private async repo(g: RepoGuardado): Promise<Repo> { return { cambios: Object.fromEntries((await this.db.list<Cambio>(this.casa(g.id), CAMBIOS, { limit: TOPE })).map((c) => [c.id, c])), ramas: g.ramas, propuestas: g.propuestas, publicadas: g.publicadas }; }
  /** Cambia el conjunto. Primero lo que no cambia nunca (contenidos y cambios) y al final la fila: un corte no deja nada roto. Si dos llegan a la vez, el segundo vuelve a mirarlo. */
  private async cambia(q: Quien, id: string, hace: (r: Repo, g: RepoGuardado) => Promise<Repo | { repo: Repo; fila: Partial<RepoGuardado> }>): Promise<RepoGuardado> {
    for (let i = 0; i < 6; i++) {
      const g = await this.fila(q, id), r = await this.repo(g), sale = await diceA(() => hace(r, g)), { repo, fila } = "repo" in sale ? sale : { repo: sale, fila: {} };
      for (const c of Object.values(repo.cambios)) if (!Object.hasOwn(r.cambios, c.id)) await this.db.insertIfAbsent<Cambio>(this.casa(id), CAMBIOS, c);
      const saved = await this.db.compareAndSwap<RepoGuardado>(CASA, REPOS, id, { version: g.version }, { ramas: repo.ramas, propuestas: repo.propuestas, publicadas: repo.publicadas, ...fila, version: g.version + 1, cambiado: this.nucleo.iso() });
      if (saved) return saved;
    }
    throw new AppError("Hay mucha gente cambiándolo a la vez. Prueba otra vez.", 409);
  }
  private async mete(c: Contenido): Promise<string> { const id = huellaContenido(c); await this.db.insertIfAbsent(CASA, CONTENIDOS, { id, contenido: c }); return id; }
  async contenido(huella: string): Promise<Contenido | null> { return (await this.db.get<{ id: string; contenido: Contenido }>(CASA, CONTENIDOS, huella))?.contenido ?? null; }
  /** Cómo está ahora el original. `null`: ya no está o no se puede ver. */
  async vivo(q: Quien, clave: string): Promise<Escritura | null> {
    const persona = sinAgente(q);
    try {
      if (clave.startsWith("archivo:")) { const a = await this.archivos.abre(q.owner, clave.slice(8)); if (q.agente) await this.drive.permisos.exige(q.owner, q.agente, [{ op: "leer", sitio: a.sitio }]); return a.carpeta ? { nombre: a.nombre, contenido: { que: "carpeta" } } : a.access?.node.kind === "documento" ? { nombre: a.nombre, contenido: deDoc((await this.drive.doc(a.access)).doc) } : { nombre: a.nombre, contenido: { que: "archivo", huella: `v:${a.access?.node.blob ?? a.item?.fileId ?? a.id}` } }; }
      if (clave.startsWith("pieza:")) { const p = await this.nucleo.pieza(q.agente ? q : persona, clave.slice(6)); return p.papelera ? null : { nombre: p.nombre, contenido: { que: "pieza", clase: p.clase, texto: p.texto, datos: p.datos, estado: p.estado, pruebas: p.pruebas } }; }
      if (clave.startsWith("relacion:")) { const r = (await this.nucleo.relaciones(q)).find((x) => x.id === clave.slice(9)); return r && r.estado !== "rechazada" ? { nombre: r.por.slice(0, 80), contenido: { que: "relacion", de: r.de, clase: r.clase, a: r.a, por: r.por, confianza: r.confianza, pruebas: r.pruebas } } : null; }
      if (clave.startsWith("sop:")) { const s = await this.db.get<SOP>(q.owner, "sops", clave.slice(4)); return s ? { nombre: s.name, contenido: { que: "pieza", clase: "sop", texto: s.description, estado: s.active ? "aceptada" : "borrador", pruebas: [], datos: { pasos: s.steps.map((p) => p.title) } } } : null; }
    } catch (e) { if (e instanceof AppError && e.status === 404) return null; throw e; }
    return null;
  }

  // ---- empezar
  async crea(q: Quien, x: { id?: string | undefined; nombre: string; nudos?: readonly string[] | undefined; ambito?: Ambito | undefined }): Promise<RepoGuardado> {
    await this.nucleo.exige(q, "borradores"); if (q.agente && x.ambito && x.ambito.tipo !== "personal") throw new AppError("Un agente trabaja en lo personal. Abrirlo a la empresa lo decide la persona.", 403);
    const id = x.id ?? randomUUID(), ya = await this.db.get<RepoGuardado>(CASA, REPOS, id); if (ya) return this.fila(q, id);
    const foto: Foto = {}; for (const n of new Set(x.nudos ?? [])) { const v = await this.vivo(q, n); if (v) foto[n] = { nombre: v.nombre, huella: await this.mete(v.contenido) }; }
    const at = this.nucleo.iso(), r = empieza(foto, autorDe(q), at); for (const c of Object.values(r.cambios)) await this.db.insertIfAbsent<Cambio>(this.casa(id), CAMBIOS, c);
    const g: RepoGuardado = { id, nombre: x.nombre.slice(0, 160), dueno: q.owner, ambito: x.ambito ?? { tipo: "personal" }, version: 1, ramas: r.ramas, propuestas: {}, publicadas: {}, alias: {}, creando: {}, aplicadas: {}, resueltos: {}, pruebas: [], creado: at, cambiado: at };
    return await this.db.insertIfAbsent<RepoGuardado>(CASA, REPOS, g) ?? this.fila(q, id);
  }
  /** Mete en la principal lo que haya cambiado por fuera, y lo que se añada ahora. Así una rama nunca pisa lo que alguien tocó en su sitio. */
  async sincroniza(q: Quien, id: string, extra: readonly string[] = []): Promise<RepoGuardado> {
    return this.cambia(q, id, async (r, g) => {
      const c = r.cambios[r.ramas[PRINCIPAL]!]!, foto: Foto = { ...c.foto }; let toco = false;
      for (const k of new Set([...Object.keys(c.foto), ...extra])) {
        const real = g.alias[k] ?? k; if (real.startsWith("nuevo:") || !/^(?:archivo|pieza|relacion|sop):/.test(real)) continue;
        const v = await this.vivo(q.agente ? sinAgente(q) : q, real); if (!v) { if (foto[k]) { delete foto[k]; toco = true; } continue; }
        const huella = await this.mete(v.contenido), nombre = foto[k] && k.startsWith("nuevo:") ? foto[k]!.nombre : v.nombre; if (foto[k]?.huella !== huella || foto[k]?.nombre !== nombre) { foto[k] = { nombre, huella }; toco = true; }
      }
      if (!toco) return r;
      const raiz = empieza(foto, { id: "sistema", nombre: "Agntia", clase: "sistema" }, this.nucleo.iso()), nuevo = Object.values(raiz.cambios)[0]!, enlazado = guarda({ ...r, ramas: { ...r.ramas, " fuera": c.id } }, " fuera", c.id, { ...Object.fromEntries(Object.keys(c.foto).filter((k) => !foto[k]).map((k) => [k, null])), ...nuevo.foto }, nuevo.autor, "Se cambió fuera de aquí", nuevo.at), cabeza = enlazado.ramas[" fuera"]!; return { ...r, cambios: enlazado.cambios, ramas: { ...r.ramas, [PRINCIPAL]: cabeza } };
    });
  }
  async abre(q: Quien, id: string, nombre: string, desde?: string): Promise<RepoGuardado> { await this.nucleo.exige(q, "borradores"); await this.sincroniza(q, id); return this.cambia(q, id, async (r) => Object.hasOwn(r.ramas, nombre) ? r : abreRama(r, nombre, desde ?? PRINCIPAL)); }

  // ---- trabajar en una rama
  async escribe(q: Quien, id: string, rama: string, cosas: Record<string, Escritura | null>, mensaje: string, esperada?: string): Promise<{ cabeza: string }> {
    await this.nucleo.exige(q, "borradores");
    const refs: Record<string, Ref | null> = {}, r0 = await this.repo(await this.fila(q, id)), hay = r0.cambios[r0.ramas[rama] ?? ""]?.foto ?? {};
    for (const [k, x] of Object.entries(cosas)) { let v = x;
      // Quien escribe solo texto (un agente) no quita el formato ni las fotos de lo que no ha tocado.
      if (v?.contenido.que === "documento" && !v.contenido.doc && hay[k]) { const antes = await this.contenido(hay[k]!.huella); if (antes?.que === "documento" && antes.doc) v = { ...v, contenido: deDoc(reponer(docDe(antes), v.contenido.texto)) }; }
      if (!/^(?:nuevo|archivo|pieza|relacion):.{1,300}$/.test(k)) throw new AppError(`«${k}» no es una dirección que valga`, 422); if (v?.contenido.que === "permiso" && q.agente && (!v.contenido.en.startsWith("nuevo:") || v.contenido.permisos.publicar)) soloPersona(q, "Proponer permisos sobre lo que ya existe"); refs[k] = v ? { nombre: v.nombre.slice(0, 400), huella: await this.mete(v.contenido) } : null; }
    const g = await this.cambia(q, id, async (r) => guarda(r, rama, esperada ?? r.ramas[rama] ?? "", refs, autorDe(q), mensaje, this.nucleo.iso())); return { cabeza: g.ramas[rama]! };
  }
  /** Lo que hay en una rama, en una foto con nombre o en un cambio concreto. */
  async lee(q: Quien, id: string, donde: string = PRINCIPAL): Promise<{ foto: Foto; cosas: { clave: string; nombre: string; contenido: Contenido | null }[]; cambio: Cambio }> {
    const g = await this.fila(q, id), r = await this.repo(g), c = r.cambios[r.ramas[donde] ?? r.publicadas[donde]?.cambio ?? donde]; if (!c) throw new AppError("Esa rama o esa versión no existe", 404);
    const cosas = []; for (const [clave, p] of Object.entries(c.foto)) { if (q.agente && clave.startsWith("archivo:") && !await this.vivo(q, clave).catch(() => null)) continue; cosas.push({ clave, nombre: p.nombre, contenido: await this.contenido(p.huella) }); } return { foto: c.foto, cosas, cambio: c };
  }
  async compara(q: Quien, id: string, a: string, b: string) {
    const [x, y] = [await this.lee(q, id, a), await this.lee(q, id, b)]; return Promise.all(compara(x.foto, y.foto).map(async (d) => ({ clave: d.activo, que: d.que, nombre: (d.ahora ?? d.antes)!.nombre, ...lineas(texto(d.antes && await this.contenido(d.antes.huella)), texto(d.ahora && await this.contenido(d.ahora.huella))) })));
  }
  async historial(q: Quien, id: string, rama: string = PRINCIPAL) { const r = await this.repo(await this.fila(q, id)); return dice(() => historial(r, rama)).slice(0, 300).map((c) => ({ id: c.id, mensaje: c.mensaje, autor: c.autor, at: c.at, intacto: intacto(c), cosas: Object.keys(c.foto).length })); }
  async vuelve(q: Quien, id: string, rama: string, a: string) { await this.nucleo.exige(q, "borradores"); return this.cambia(q, id, async (r) => vuelve(r, rama, a, autorDe(q), this.nucleo.iso())); }
  // ---- propuestas
  async propon(q: Quien, id: string, rama: string, titulo: string): Promise<string> {
    await this.nucleo.exige(q, "borradores"); let pid = "";
    await this.cambia(q, id, async (r) => { const ya = Object.values(r.propuestas).find((p) => p.de === rama && p.estado === "abierta"); if (ya) { pid = ya.id; return r; } pid = randomUUID().slice(0, 13); return propon(r, pid, titulo, rama, autorDe(q), this.nucleo.iso()); }); return idPropuesta(id, pid);
  }
  /** Un agente opina; el sí que cuenta es el de una persona. */
  async opina(q: Quien, propuesta: string, vale: boolean, nota: string) { const [id, p] = parteId(propuesta); await this.nucleo.exige(q, "evaluar"); await this.cambia(q, id, async (r) => revisa(r, p, vale, nota, autorDe(q), this.nucleo.iso())); return this.vista(q, propuesta); }
  async resuelve(q: Quien, propuesta: string, elige: Record<string, "nuestra" | "suya">) { soloPersona(q, "Decidir entre dos cambios que chocan"); const [id, p] = parteId(propuesta); await this.cambia(q, id, async (r, g) => ({ repo: r, fila: { resueltos: { ...g.resueltos, [p]: { ...g.resueltos[p], ...elige } } } })); return this.vista(q, propuesta); }
  async descarta(q: Quien, propuesta: string) { soloPersona(q, "Rechazar una propuesta"); const [id, p] = parteId(propuesta); await this.cambia(q, id, async (r) => rechaza(r, p, autorDe(q))); return this.vista(q, propuesta); }
  /** Para unir: un bloque por párrafo, con su formato. */
  private textoDe = async (h: string) => { const c = await this.contenido(h); return c?.que === "documento" ? aBloques(c) : null; };
  private firma(g: RepoGuardado, p: string) { const x = g.propuestas[p]!; return Number.parseInt(sha(JSON.stringify([g.ramas[x.de], g.ramas[x.a], x.revisiones.length, x.estado, g.resueltos[p] ?? {}, g.aplicadas[p]?.estado ?? ""])).slice(0, 8), 16); }
  /** Lo que enseña la pantalla de propuestas. */
  async vista(q: Quien, propuesta: string) {
    const [id, pid] = parteId(propuesta), g = await this.fila(q, id), r = await this.repo(g), p = Object.hasOwn(g.propuestas, pid) ? g.propuestas[pid]! : null; if (!p) throw new AppError("Esa propuesta no existe", 404);
    const abierta = p.estado === "abierta", ens = abierta ? await diceA(() => ensaya(r, pid, this.textoDe, huellaUnida)) : null, cambios = ens?.cambios ?? compara(comun(r, p.cabeza, g.ramas[p.a]!)?.id === p.cabeza ? r.cambios[r.cambios[p.cabeza]?.padres[0] ?? ""]?.foto ?? {} : {}, r.cambios[p.cabeza]?.foto ?? {}), suyo = g.resueltos[pid] ?? {}, quedan = ens?.choques.filter((c) => !suyo[c.activo]) ?? [], ap = g.aplicadas[pid];
    const archivos = await Promise.all(cambios.map(async (d) => { const antes = d.antes && await this.contenido(d.antes.huella), junto = ens?.textos[d.activo], ahora = junto !== undefined ? deBloques(junto) : d.ahora && await this.contenido(d.ahora.huella), c = ahora || antes; return { clave: d.activo, ruta: `${c?.que === "relacion" ? "uniones/" : c?.que === "permiso" ? "permisos/" : c?.que === "pieza" ? "conocimiento/" : ""}${(d.ahora ?? d.antes)!.nombre}`, clase: c?.que ?? "documento", ...(c?.que === "permiso" ? { dice: `${c.quien}: ${Object.entries(c.permisos).map(([o, v]) => `${o} ${v}`).join(", ")}` } : {}), ...lineas(texto(antes), texto(ahora || null)) }; }));
    const chocan = (ens?.choques ?? []).map((c) => ({ clave: c.activo, por: c.por, nombre: (c.suya ?? c.nuestra ?? c.base)!.nombre, elegida: suyo[c.activo] ?? null }));
    const voces = p.revisiones, ultima = voces.at(-1), no = [...voces].reverse().find((v) => v.quien.clase === "persona"), decide = !q.agente && (g.dueno === q.owner || (g.ambito.tipo !== "personal" && q.dirige)), suyos = Object.values(r.cambios).every(intacto), sinProbar = (await Promise.all(cambios.flatMap((d) => d.ahora ? [this.contenido(d.ahora.huella)] : []))).filter((c) => c?.que === "relacion" && !c.pruebas.length).length;
    return { id: propuesta, repo: id, titulo: p.titulo, origen: p.de, destino: p.a, autor: p.autor.nombre, creadaAt: p.at, estado: p.estado === "rechazada" ? "rechazada" as const : p.estado === "unida" ? ap?.estado === "hecha" ? "fusionada" as const : "incierta" as const : no && !no.vale ? "cambios_pedidos" as const : "esperando" as const,
      revision: this.firma(g, pid), archivos, versionesNuevas: archivos.filter((a) => a.clase === "documento").length, relaciones: archivos.filter((a) => a.clase === "relacion").length,
      revisada: ultima ? { quien: ultima.quien.nombre, at: ultima.at, texto: ultima.nota || (ultima.vale ? "Le parece bien." : "Pide cambios."), aprobada: ultima.vale } : null,
      choques: chocan, fallos: ap?.fallos ?? [], hechos: ap?.hechos.length ?? 0,
      comprobaciones: [{ id: "identidad" as const, estado: "ok" as const, detalle: `${p.autor.nombre}, ${p.autor.clase === "agente" ? "agente de tu equipo" : "persona"}` }, { id: "permiso" as const, estado: decide || !abierta ? "ok" as const : "espera" as const, detalle: decide ? "Puedes decidirlo tú" : "Lo decide su dueño" },
        { id: "procedencia" as const, estado: quedan.length ? "falla" as const : sinProbar ? "espera" as const : "ok" as const, detalle: quedan.length ? `${quedan.length} ${quedan.length === 1 ? "cosa choca" : "cosas chocan"} con lo de ahora. Elige cuál queda.` : sinProbar ? `${sinProbar} ${sinProbar === 1 ? "unión va" : "uniones van"} sin prueba` : "Todo dice de dónde sale" },
        { id: "firma" as const, estado: !suyos ? "falla" as const : p.estado === "unida" && ap?.estado === "hecha" ? "ok" as const : "espera" as const, detalle: !suyos ? "Alguien ha tocado un cambio ya guardado" : p.estado === "unida" ? ap?.estado === "hecha" ? "Unido y guardado en su sitio" : "Unido. Falta terminar de guardarlo: pulsa aprobar para seguir" : "Se une cuando digas que sí" }],
      puede: { aprobar: decide && suyos && !quedan.length && (abierta || (p.estado === "unida" && ap?.estado !== "hecha")), pedirCambios: decide && abierta } };
  }
  async decide(q: Quien, propuesta: string, x: { decision: "aprobar" | "pedir_cambios"; revision: number; motivo?: string | undefined }) {
    soloPersona(q, "Decidir una propuesta"); const [id, p] = parteId(propuesta), g = await this.fila(q, id); if (!g.propuestas[p]) throw new AppError("Esa propuesta no existe", 404); if (this.firma(g, p) !== x.revision) throw new AppError("La propuesta ha cambiado mientras tanto. Vuelve a mirarla.", 409);
    if (g.dueno !== q.owner && !(q.dirige && g.ambito.tipo !== "personal")) throw new AppError("Esto lo decide su dueño", 403);
    if (g.propuestas[p]!.estado === "abierta") await this.cambia(q, id, async (r) => revisa(r, p, x.decision === "aprobar", x.motivo ?? "", autorDe(q), this.nucleo.iso()));
    if (x.decision === "aprobar") await this.junta(q, id, p, autorDe(q)); return this.vista(q, propuesta);
  }
  /** Un agente con permiso para publicar une lo que una persona ya aprobó, y nada más. */
  async publicaAprobada(q: Quien, propuesta: string) {
    const [id, p] = parteId(propuesta); await this.nucleo.exige(q, "publicar"); const g = await this.fila(q, id), x = g.propuestas[p]; if (!x) throw new AppError("Esa propuesta no existe", 404);
    const si = [...x.revisiones].reverse().find((v) => v.quien.clase === "persona"); if (!si?.vale || (x.estado === "abierta" && si.cabeza !== g.ramas[x.de])) throw new AppError("Falta el sí de la persona sobre lo último. No se ha unido nada.", 403);
    await this.junta(q, id, p, si.quien); return this.vista(q, propuesta);
  }
  private async junta(q: Quien, id: string, p: string, quien: Autor) {
    let g = await this.sincroniza(q, id);
    if (g.propuestas[p]!.estado === "abierta") g = await this.cambia(q, id, async (r, f) => {
      const ens = await ensaya(r, p, this.textoDe, huellaUnida), elegido = f.resueltos[p] ?? {}, res: Record<string, Ref | null> = {}; for (const c of ens.choques) { const e = elegido[c.activo]; if (e) res[c.activo] = (e === "suya" ? c.suya : c.nuestra) ?? null; }
      const { repo, textos } = await une(r, p, quien, this.nucleo.iso(), this.textoDe, huellaUnida, res); for (const t of Object.values(textos)) await this.mete(deBloques(t));
      return { repo, fila: { aplicadas: { ...f.aplicadas, [p]: { estado: "pendiente" as const, hechos: [], fallos: [] } } } };
    });
    await this.aplica(sinAgente(q), id, p);
  }

  // ---- llevarlo al original
  /** Pone cada cosa en su sitio. Se puede repetir: lo ya hecho no se hace otra vez. */
  private async aplica(q: Quien, id: string, pid: string): Promise<void> {
    const g = await this.fila(q, id); if (g.aplicadas[pid]?.estado === "hecha") return;
    const r = await this.repo(g), union = Object.values(r.cambios).filter((c) => c.padres.length === 2 && c.padres[1] === g.propuestas[pid]!.cabeza).sort((a, b) => b.at.localeCompare(a.at))[0], despues = union, antes = union && r.cambios[union.padres[0]!]; if (!despues || !antes) throw new AppError("No encuentro la unión. Vuelve a abrir la propuesta.", 409);
    const PRIMERO = ["carpeta", "documento", "archivo", "pieza", "relacion", "permiso"], cosas = (await Promise.all(compara(antes.foto, despues.foto).map(async (d) => ({ d, c: d.ahora ? await this.contenido(d.ahora.huella) : null })))).sort((a, b) => PRIMERO.indexOf(a.c?.que ?? "permiso") - PRIMERO.indexOf(b.c?.que ?? "permiso")), hechos = new Set(g.aplicadas[pid]?.hechos ?? []), alias = { ...g.alias }, creando = { ...g.creando }; let fallos: Aplicado["fallos"] = [];
    const apunta = (estado: Aplicado["estado"]) => this.cambia(q, id, async (x, f) => ({ repo: x, fila: { alias: { ...f.alias, ...alias }, creando: { ...f.creando, ...creando }, aplicadas: { ...f.aplicadas, [pid]: { estado, hechos: [...hechos], fallos } } } }));
    const real = (n: string) => alias[n] ?? n, sec = (ss: Seccion[] = []): Seccion[] => ss.map((s) => ({ ...s, nudos: s.nudos.map(real).filter((n) => !n.startsWith("nuevo:")), ...(s.secciones ? { secciones: sec(s.secciones) } : {}) }));
    for (const { d, c } of cosas) {
      if (hechos.has(d.activo)) continue;
      try {
        const clave = real(d.activo);
        if (!d.ahora) { if (clave.startsWith("archivo:drive:")) { const nodo = clave.slice(14); await this.drive.patch(q.owner, nodo, { papelera: true }); } else if (clave.startsWith("pieza:")) await this.nucleo.papelera(q, clave.slice(6)); else if (clave.startsWith("relacion:")) await this.nucleo.decide(q, clave.slice(9), "obsoleta"); }
        else if (!c) throw new AppError("Falta su contenido", 409);
        else if (clave.startsWith("nuevo:")) {
          if (c.que === "documento" || c.que === "carpeta") {
            const partes = d.ahora.nombre.split("/").map((x) => x.trim()).filter(Boolean), nombre = partes.pop() ?? "Sin título", carpeta = await this.carpetas(q.owner, partes);
            if (c.que === "carpeta") alias[d.activo] = `archivo:drive:${await this.carpetas(q.owner, [...partes, nombre])}`;
            else {
              // Si se cortó justo después de crearlo, se reconoce por su nombre, su sitio y la hora en que se empezó.
              const desde = creando[d.activo], hecho = desde ? (await this.drive.nodes(q.owner)).find((n) => n.kind === "documento" && n.name === nombre && n.parent === carpeta && n.createdAt >= desde && !n.trashedAt) : undefined;
              if (!hecho) { creando[d.activo] = this.nucleo.iso(); await apunta("pendiente"); } alias[d.activo] = `archivo:drive:${(hecho ?? await this.drive.createDoc(q.owner, nombre, carpeta, docDe(c), q.nombre)).id}`;
            }
          } else if (c.que === "pieza") {
            const idPieza = uuidDe(`${id}|${d.activo}`), datos = { ...c.datos, ...(c.datos.secciones ? { secciones: sec(c.datos.secciones) } : {}), ...(c.datos.mapa ? { mapa: { ...c.datos.mapa, nodos: c.datos.mapa.nodos.map((n) => n.clase === "activo" ? { ...n, dice: real(n.dice) } : n) } } : {}) };
            if (c.clase === "sop" && c.datos.pasos?.length) datos.sopId = await this.procedimiento(q, idPieza, d.ahora.nombre, c.texto, c.datos.pasos);
            await this.nucleo.crea(q, { id: idPieza, clase: c.clase, nombre: d.ahora.nombre, texto: c.texto, datos, pruebas: c.pruebas.map((p) => ({ ...p, activo: real(p.activo) })), estado: g.ambito.tipo === "personal" || q.dirige ? "aceptada" : "propuesta", ambito: g.ambito }); alias[d.activo] = `pieza:${idPieza}`;
          } else if (c.que === "relacion") { const [de, a] = [real(c.de), real(c.a)]; if (de.startsWith("nuevo:") || a.startsWith("nuevo:")) throw new AppError("Une algo que no se ha creado", 409); alias[d.activo] = `relacion:${(await this.nucleo.une(q, { de, clase: c.clase, a, por: c.por, confianza: c.confianza, pruebas: c.pruebas.map((p) => ({ ...p, activo: real(p.activo) })), ambito: g.ambito, confirmada: true })).id}`; }
          else if (c.que === "permiso") { const en = real(c.en).replace(/^archivo:/, ""), quien = c.quien as Para; if (quien !== "todos" && !AGENTES.includes(quien)) throw new AppError("Ese permiso no es de nadie del equipo", 422); await this.drive.permisos.pone(q.owner, en, quien, Object.fromEntries(Object.entries(c.permisos).filter(([op]) => (OPERACIONES as readonly string[]).includes(op))) as Partial<Record<Operacion, Valor>>); alias[d.activo] = `permiso:${en}`; }
        } else if (c.que === "documento" && clave.startsWith("archivo:drive:")) {
          const a = await this.archivos.abre(q.owner, clave.slice(8)); if (!a.access) throw new AppError("Ese documento ya no está", 404); const access = await this.drive.open(q.owner, a.access.node.id, a.access.owner, "editar"), ahora = await this.drive.doc(access), pone = deDoc(ahora.doc), es = [huellaContenido(pone), huellaTexto(pone.texto)];
          if (es[0] !== d.ahora.huella) { if (d.antes && !es.includes(d.antes.huella)) throw new AppError("Alguien lo ha cambiado justo ahora. Vuelve a aprobar para mirarlo otra vez.", 409); await this.drive.saveDoc(access, ahora.version, c.doc ? docDe(c) : reponer(ahora.doc, c.texto), q.nombre, true); }
          if (d.antes && d.antes.nombre !== d.ahora.nombre) await this.drive.patch(q.owner, a.access.node.id, { name: d.ahora.nombre.split("/").at(-1)! });
        } else if ((c.que === "archivo" || c.que === "carpeta") && clave.startsWith("archivo:drive:")) { if (d.que === "renombrado") await this.drive.patch(q.owner, clave.slice(14), { name: d.ahora.nombre.split("/").at(-1)! }); }
        else if (c.que === "pieza" && clave.startsWith("pieza:")) { const p = await this.nucleo.pieza(q, clave.slice(6)); await this.nucleo.cambia(q, p.id, p.version, { nombre: d.ahora.nombre, texto: c.texto, datos: c.datos, pruebas: c.pruebas }, `Unido desde «${g.propuestas[pid]!.titulo}»`); }
        else if (c.que === "relacion") await this.nucleo.une(q, { de: real(c.de), clase: c.clase, a: real(c.a), por: c.por, confianza: c.confianza, pruebas: c.pruebas, confirmada: true, ambito: g.ambito });
        hechos.add(d.activo); fallos = fallos.filter((f) => f.clave !== d.activo); await apunta("pendiente");
      } catch (e) { if (!(e instanceof AppError)) backgroundFailure("aplicar una propuesta", e); fallos = [...fallos, { clave: d.activo, por: e instanceof AppError ? e.message : "No se ha podido guardar" }]; }
    }
    await apunta(fallos.length ? "pendiente" : "hecha");
  }
  /** Las carpetas de un camino: usa las que hay y crea las que faltan. */
  async carpetas(owner: string, partes: string[]): Promise<string | null> { let en: string | null = null; for (const nombre of partes) { const ya = (await this.drive.nodes(owner)).find((n) => n.kind === "carpeta" && !n.trashedAt && n.parent === en && n.name.toLowerCase() === nombre.toLowerCase()); en = (ya ?? await this.drive.createFolder(owner, nombre.slice(0, 160), en)).id; } return en; }
  /** El procedimiento nace apagado: encenderlo y dárselo a alguien es de la persona. */
  private async procedimiento(q: Quien, pieza: string, nombre: string, para: string, pasos: string[]): Promise<string> {
    const id = `patrimonio-${pieza.slice(0, 8)}`, sop = sopSchema.parse({ id, name: nombre.slice(0, 160), description: para.slice(0, 3900), category: "Patrimonio", inputs: [{ name: "caso", description: "sobre qué se hace esta vez", required: false }], allowedTools: ["llm_generate", "save_artifact"], active: false,
      steps: [...pasos.slice(0, 48).map((p, i) => ({ id: `paso_${i + 1}`, title: p.slice(0, 190), tool: "llm_generate", params: { instruction: `Haz este paso de «${nombre}» para el caso {{input.caso}}: ${p}\nNo inventes datos: si falta algo, escribe FALTA_DATO y qué falta. No afirmes que se envió, publicó o cobró nada.${i ? ` Lo anterior: {{paso_${i}}}` : ""}` } })), { id: "guardar", title: "Guardar el resultado", tool: "save_artifact", params: { kind: "report", title: nombre.slice(0, 150), summary: "Resultado del procedimiento", data: { resultado: `{{paso_${Math.min(48, pasos.length)}}}` } } }] });
    await this.db.insertIfAbsent<SOP>(q.owner, "sops", sop); return id;
  }

  // ---- fotos con nombre
  /** La foto de todo junto. No cambia nunca más. Un agente la guarda; ponerle nombre oficial es de la persona. */
  async foto(q: Quien, id: string, nombre: string, nudos: readonly string[]) {
    await this.nucleo.exige(q, "borradores"); await this.crea(q, { id, nombre, nudos }); if (!q.agente) return { repo: id, ...await this.publica(q, id, nombre, nudos) }; const g = await this.sincroniza(q, id, nudos); return { repo: id, version: null, cambio: g.ramas[PRINCIPAL]!, quien: autorDe(q), at: g.cambiado };
  }
  async publica(q: Quien, id: string, nombre: string, extra: readonly string[] = []) { soloPersona(q, "Poner nombre a una versión"); await this.sincroniza(q, id, extra); const g = await this.cambia(q, id, async (r) => publica(r, nombre, autorDe(q), this.nucleo.iso())); return { version: nombre, ...g.publicadas[nombre]! }; }
  async borraRama(q: Quien, id: string, rama: string) { if (rama === PRINCIPAL) throw new AppError("La principal no se borra", 422); await this.nucleo.exige(q, "papelera"); await this.cambia(q, id, async (r) => { if (Object.values(r.propuestas).some((p) => p.de === rama && p.estado === "abierta")) throw new AppError("Tiene una propuesta abierta. Decídela antes.", 409); const { [rama]: _, ...resto } = r.ramas; return { ...r, ramas: resto }; }); return { quitada: rama, di: "Sus cambios siguen guardados en el historial." }; }
  async portada(q: Quien) {
    const todos = await this.lista(q), ramas = todos.flatMap((g) => Object.entries(g.ramas).filter(([n]) => n !== PRINCIPAL).map(([n, c]) => ({ nombre: `${g.nombre} / ${n}`, principal: false, cambios: c === g.ramas[PRINCIPAL] ? 0 : 1, repo: g.id, rama: n })));
    return { ramas: [{ nombre: PRINCIPAL, principal: true, cambios: 0 }, ...ramas], propuestas: todos.flatMap((g) => Object.values(g.propuestas).map((p) => { const v = [...p.revisiones].reverse().find((x) => x.quien.clase === "persona"); return { id: idPropuesta(g.id, p.id), titulo: p.titulo, origen: p.de, destino: p.a, autor: p.autor.nombre, creadaAt: p.at, estado: p.estado === "rechazada" ? "rechazada" as const : p.estado === "unida" ? g.aplicadas[p.id]?.estado === "hecha" ? "fusionada" as const : "incierta" as const : v && !v.vale ? "cambios_pedidos" as const : "esperando" as const }; })).sort((a, b) => b.creadaAt.localeCompare(a.creadaAt)).slice(0, 200) };
  }
}
export const sinAgente = ({ agente: _, ...q }: Quien): Quien => q;
export const uuidDe = (semilla: string) => { const h = sha(semilla); return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };
export const nombreRama = z.string().trim().regex(/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,60}$/u, "Ese nombre de rama no vale");
export { PRINCIPAL, TODO };
