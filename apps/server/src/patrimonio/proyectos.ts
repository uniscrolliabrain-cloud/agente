// PROYECTOS_V1 - lleva los proyectos: crearlos vacíos o desde un texto, apuntar tareas, moverlas por el tablero y enseñar cómo van.
//
// Un proyecto es una pieza del patrimonio y sus tareas, otras. Aquí no se guarda nada aparte: columnas y apartados son las
// secciones del proyecto, así que el grafo, el buscador, la historia y los permisos valen igual para él.
import { randomUUID } from "node:crypto";
import { AppError } from "../errors.ts";
import { apartadoLibre, columnaDe, COLUMNAS, completa, deTexto, EN_REVISION, esColumna, HECHO, lleva, POR_HACER, quita, TARJETAS, tituloDe } from "../../../../packages/domain/src/patrimonio/proyecto.ts";
import { nudoDe, parteNudo, type Ambito, type ClasePieza, type Pieza, type Revision, type Seccion, type Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import { CASA, type Nucleo, type Quien } from "./nucleo.ts";
import { uuidDe } from "./ramas.ts";
import { APPS, type Panorama, type Red } from "./red.ts";
import type { Project as Antiguo } from "../../../../packages/domain/src/agent.ts";

export interface TarjetaProyecto extends Tarjeta { que_es?: ClasePieza; responsable?: string; fecha?: string }
export interface ResumenProyecto { id: string; nombre: string; texto: string; estado: Pieza["estado"]; ambito: Ambito; total: number; hechas: number; en_marcha: number; toca: string; creada: string; cambiada: string }
export interface ProyectosDeps { nucleo: Nucleo; red: Red; preparados?: ((tenantId: string) => Promise<{ clave: string; texto: string }[]>) | undefined }
const esTarjeta = (c: ClasePieza) => (TARJETAS as readonly string[]).includes(c), titulo = (t: string) => /^#\s+(.+)$/m.exec(t)?.[1]?.trim() ?? "Proyecto";

/** Cómo queda escrito en la historia que algo se deshizo o se rehízo: qué versión se quitó y a cuál se volvió. */
const VUELTA = /(Deshizo|Rehízo) \((\d+)→(\d+)\)$/, UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const hechas = (ss: readonly Seccion[] = []) => ss.find((s) => s.titulo === HECHO)?.nudos ?? [], idAntiguo = (id: string) => UUID.test(id) ? id : uuidDe(`proyecto-antiguo|${id}`);

export class Proyectos {
  constructor(private readonly deps: ProyectosDeps) {}
  private async suyo(q: Quien, id: string): Promise<Pieza> { const p = await this.deps.nucleo.pieza(q, id); if (p.clase !== "proyecto") throw new AppError("Eso no es un proyecto", 422); return p; }
  /** Cambia los apartados. Si otra persona o un agente ha guardado a la vez, se vuelve a leer y se repite sobre lo suyo. */
  private async ordena(q: Quien, id: string, haz: (ss: Seccion[]) => Seccion[], que: string): Promise<Pieza> {
    for (let i = 0; ; i++) {
      const p = await this.suyo(q, id), antes = completa(p.datos.secciones), luego = haz(antes); if (JSON.stringify(luego) === JSON.stringify(p.datos.secciones)) return p;
      try { return await this.deps.nucleo.cambia(q, id, p.version, { datos: { secciones: luego } }, que); } catch (e) { if (!(e instanceof AppError) || e.status !== 409 || i >= 4) throw e; }
    }
  }

  async lista(q: Quien): Promise<{ proyectos: ResumenProyecto[]; preparados: { clave: string; nombre: string; tarjetas: number }[]; antiguos: { id: string; nombre: string }[] }> {
    const todas = await this.deps.nucleo.piezas(q), por = new Map(todas.map((p) => [nudoDe("pieza", p.id), p]));
    const proyectos = todas.filter((p) => p.clase === "proyecto").map((p): ResumenProyecto => {
      const de = (c: string) => (p.datos.secciones?.find((s) => tituloDe(s.titulo) === c)?.nudos ?? []).filter((n) => !n.startsWith("pieza:") || por.has(n)), marcha = de("En marcha"), sigue = marcha[0] ?? de(POR_HACER)[0];
      return { id: p.id, nombre: p.nombre, texto: p.texto.slice(0, 200), estado: p.estado, ambito: p.ambito, total: COLUMNAS.slice(1).reduce((n, c) => n + de(c).length, 0), hechas: de(HECHO).length, en_marcha: marcha.length, toca: sigue ? por.get(sigue)?.nombre ?? "" : "", creada: p.creada, cambiada: p.cambiada };
    });
    const antiguos = (await this.antiguos(q)).map((x) => ({ id: x.id, nombre: x.name })); if (!q.dirige) return { proyectos, preparados: [], antiguos };
    const listos = await this.deps.preparados?.(q.tenantId) ?? [], faltan = await Promise.all(listos.map(async (x) => await this.deps.nucleo.db.get(CASA, "patrimonio-piezas", this.idDe(q, x.clave)) ? [] : [{ clave: x.clave, nombre: titulo(x.texto), tarjetas: deTexto(x.texto).apuntes.length }]));
    return { proyectos, preparados: faltan.flat(), antiguos };
  }
  private idDe(q: Quien, clave: string) { return uuidDe(`proyecto-preparado|${q.tenantId}|${clave}`); }

  private pinta(p: Panorama, s: Seccion): { titulo: string; dice?: string; cosas: TarjetaProyecto[]; faltan: number } {
    const cosas = s.nudos.flatMap((n): TarjetaProyecto[] => { const t = p.tarjetas.get(n), x = parteNudo(n), y = x?.clase === "pieza" ? p.piezas.get(x.id) : undefined; return t ? [{ ...t, ...(y ? { que_es: y.clase, ...(y.datos.responsable ? { responsable: y.datos.responsable } : {}), ...(y.datos.fecha ? { fecha: y.datos.fecha } : {}) } : {}) }] : []; });
    return { titulo: s.titulo, ...(s.dice ? { dice: s.dice } : {}), cosas, faltan: s.nudos.length - cosas.length };
  }
  async abre(q: Quien, id: string) {
    const pieza = await this.suyo(q, id), p = await this.deps.red.panorama(q), ss = completa(pieza.datos.secciones), nudos = [nudoDe("pieza", id), ...ss.flatMap((s) => s.nudos)], v = await this.deps.red.vista(q, "tiempo", { nudos }, p);
    // Un agente necesita saber qué hay y con qué dirección, no cómo se pinta: así cabe entero un tablero grande.
    if (q.agente) { const cosas = (s: Seccion) => { const y = this.pinta(p, s); return { sitio: s.titulo, cosas: y.cosas.map((c) => ({ nudo: c.nudo, nombre: c.nombre, ...(c.que_es && c.que_es !== "tarea" ? { es: c.que_es } : {}), ...(c.responsable ? { lleva: c.responsable } : {}), ...(c.fecha ? { fecha: c.fecha } : {}) })), ...(y.faltan ? { no_se_ven: y.faltan } : {}) }; }; return { id, nombre: pieza.nombre, texto: pieza.texto, terminado: pieza.estado === "archivada", lo_ve: pieza.ambito.tipo, tablero: ss.map(cosas), ultimo: ("sucesos" in v ? v.sucesos! : []).slice(0, 8).map((x) => `${x.at.slice(0, 10)} ${x.nombre}: ${x.que}${x.quien ? ` (${x.quien})` : ""}`) }; }
    return { pieza, puede: pieza.dueno === q.owner || q.dirige, columnas: ss.filter((s) => esColumna(s.titulo)).map((s) => this.pinta(p, s)), apartados: ss.filter((s) => !esColumna(s.titulo)).map((s) => this.pinta(p, s)), ultimo: "sucesos" in v ? v.sucesos!.slice(0, 30) : [] };
  }

  /** Vacío o desde un texto. Primero las tareas y al final el proyecto: si se corta, repetir la misma orden lo termina sin duplicar. */
  async nuevo(q: Quien, x: { id?: string | undefined; nombre: string; texto?: string | undefined; contenido?: string | undefined; ambito?: Ambito | undefined }): Promise<Pieza> {
    const { nucleo, red } = this.deps, id = x.id ?? randomUUID(), ya = x.id ? await nucleo.pieza(q, id).catch(() => null) : null; if (ya) return ya;
    if (x.ambito && x.ambito.tipo !== "personal" && !q.dirige) throw new AppError("Un proyecto de la empresa lo abre quien la dirige. Créalo para ti y pide que lo pase.", 403);
    const l = deTexto(x.contenido ?? ""), ambito: Ambito = x.ambito ?? { tipo: "personal" }; if (l.sobran) throw new AppError("Son demasiadas tareas para un solo proyecto. Repártelas en dos.", 422);
    const hechos: { sitio: string; nudo: string }[] = new Array(l.apuntes.length);
    for (let i = 0; i < l.apuntes.length; i += 8) await Promise.all(l.apuntes.slice(i, i + 8).map(async (a, j) => { const n = i + j, sitio = q.agente && a.sitio === HECHO ? EN_REVISION : a.sitio, y = await this.guarda(q, { id: uuidDe(`${id}|${n}|${a.nombre}`), clase: a.clase, nombre: a.nombre, texto: a.texto, responsable: a.responsable, ambito, sitio }); hechos[n] = { sitio, nudo: nudoDe("pieza", y.id) }; }));
    const existe = l.nudos.length ? (await red.panorama(q, l.nudos.map((n) => n.nudo))).tarjetas : null;
    let secciones = completa(); for (const n of [...hechos, ...l.nudos.filter((y) => existe!.has(y.nudo))]) secciones = lleva(secciones, n.nudo, n.sitio);
    return nucleo.crea(q, { id, clase: "proyecto", nombre: x.nombre, texto: x.texto?.trim() || l.texto, ambito, datos: { secciones } });
  }
  /** Una tarea por hacer es un borrador: nada que aprobar. Al darla por hecha queda como oficial, con quién lo dijo. */
  private guarda(q: Quien, x: { id: string; clase: ClasePieza; nombre: string; texto?: string | undefined; responsable?: string | undefined; fecha?: string | undefined; ambito: Ambito; sitio: string }) {
    const firme = !q.agente && (x.ambito.tipo === "personal" || q.dirige) && (x.sitio === HECHO || x.clase === "decision");
    return this.deps.nucleo.crea(q, { id: x.id, clase: x.clase, nombre: x.nombre, texto: x.texto, ambito: q.agente ? { tipo: "personal" } : x.ambito, estado: firme ? "aceptada" : x.clase === "decision" ? "propuesta" : "borrador", datos: { ...(x.responsable ? { responsable: x.responsable } : {}), ...(x.fecha ? { fecha: x.fecha } : {}) } });
  }
  async apunta(q: Quien, x: { id?: string | undefined; proyecto: string; nombre: string; clase?: ClasePieza | undefined; texto?: string | undefined; responsable?: string | undefined; fecha?: string | undefined; columna?: string | undefined }) {
    const p = await this.suyo(q, x.proyecto), clase = x.clase ?? "tarea", pide = x.columna ? tituloDe(x.columna) ?? POR_HACER : clase === "decision" ? "Decisiones" : clase === "idea" ? "Ideas" : POR_HACER, sitio = q.agente && pide === HECHO ? EN_REVISION : pide;
    const y = await this.guarda(q, { id: x.id ?? randomUUID(), clase, nombre: x.nombre, texto: x.texto, responsable: x.responsable, fecha: x.fecha, ambito: p.ambito, sitio }), nudo = nudoDe("pieza", y.id);
    await this.ordena(q, p.id, (ss) => ss.some((s) => s.nudos.includes(nudo)) ? ss : lleva(ss, nudo, sitio), `Apuntó «${x.nombre.slice(0, 80)}»`); return y;
  }
  /** Lo que por ley es de la persona. Si lo quiere hacer un agente, hace falta su sí para eso exacto; con él, se hace en su nombre. */
  private async enSuNombre(q: Quien, x: { id: string; nombre: string; que: string; exacto: unknown }): Promise<Quien> {
    if (!q.agente) return q; await this.deps.nucleo.exige(q, "relacionar");
    await this.deps.nucleo.deps.permisos.conSuSi(q.owner, q.agente, { clave: `pieza:${x.id}`, nombre: x.nombre, que: x.que, exacto: x.exacto }); const { agente: _, ...persona } = q; return persona;
  }
  /** Al entrar en Hecho queda oficial y al salir vuelve a ser un borrador. */
  private async sella(q: Quien, nudo: string, hecho: boolean) {
    const z = parteNudo(nudo); if (z?.clase !== "pieza") return; const y = await this.deps.nucleo.pieza(q, z.id).catch(() => null), estado = hecho ? "aceptada" as const : "borrador" as const;
    // Quien no dirige puede mover lo suyo, pero no hacerlo oficial: el tablero manda y el sello se queda como estaba.
    if (y && esTarjeta(y.clase) && y.estado !== estado) await this.deps.nucleo.estado(q, y.id, estado).catch((e: unknown) => { if (!(e instanceof AppError) || e.status !== 403) throw e; });
  }
  async mueve(quien: Quien, x: { proyecto: string; nudo: string; a?: string | undefined; antes?: string | undefined; quitar?: boolean | undefined }) {
    let q = quien; const { red } = this.deps, p = await this.suyo(q, x.proyecto), z = parteNudo(x.nudo), t = (await red.panorama(q, [x.nudo])).tarjetas.get(x.nudo), corto = `«${(t?.nombre ?? "algo").slice(0, 80)}»`;
    if (!x.quitar && (!t || !z)) throw new AppError(z?.clase === "app" ? `Esa aplicación no existe. Hay estas: ${APPS.join(", ")}.` : "Eso no existe o no tienes acceso", 404);
    if (x.nudo === nudoDe("pieza", p.id)) throw new AppError("Un proyecto no se guarda dentro de sí mismo", 422);
    const pide = x.quitar ? null : x.a ? tituloDe(x.a) ?? x.a : apartadoLibre(z!.clase), antes = columnaDe(p.datos.secciones, x.nudo), sale = antes === HECHO && (x.quitar ? !x.a || tituloDe(x.a) === HECHO : esColumna(pide!) && pide !== HECHO);
    if (sale) q = await this.enSuNombre(q, { id: p.id, nombre: p.nombre, que: `sacar ${corto} de Hecho, en «${p.nombre}»`, exacto: ["sacar", x.nudo, pide, x.antes ?? null] });
    const a = q.agente && pide === HECHO && antes !== HECHO ? EN_REVISION : pide;
    const hecho = a === null ? await this.ordena(q, p.id, (ss) => quita(ss, x.nudo, x.a), `Sacó ${corto}`) : await this.ordena(q, p.id, (ss) => lleva(ss, x.nudo, a, x.antes), `Pasó ${corto} a ${a}`);
    if (!q.agente && (sale || (a === HECHO && antes !== HECHO))) await this.sella(q, x.nudo, a === HECHO);
    return quien.agente ? { id: p.id, nombre: p.nombre, hecho: a === null ? `${corto} ya no está en el proyecto. No se ha borrado.` : a !== pide ? `${corto} está en «${EN_REVISION}», NO en «${HECHO}»: darlo por hecho lo hace la persona, con la flecha del tablero. Díselo así.` : `${corto} está en «${a}».` } : hecho;
  }

  // ---- deshacer. Cada cambio deja su versión en la historia: deshacer escribe una versión nueva igual que una anterior, así que tampoco borra nada.
  private async version(q: Quien, id: string, v: number) { const r = v < 1 ? null : await this.deps.nucleo.db.get<Revision>(CASA, "patrimonio-revisiones", `pieza:${id}@${v}`); if (v >= 1 && !r) throw new AppError("De ese cambio ya no queda historia", 409); void q; return r as (Revision & { valor: Pieza }) | null; }
  async deshaz(quien: Quien, id: string, rehacer: boolean) {
    let q = quien; const { nucleo } = this.deps, p = await this.suyo(q, id); await nucleo.exige(q, "relacionar");
    const igual = (y: Pieza) => JSON.stringify([y.nombre, y.texto, completa(y.datos.secciones)]) === JSON.stringify([p.nombre, p.texto, completa(p.datos.secciones)]);
    const fin = async (v: number) => { for (let i = v; ;) { const m = VUELTA.exec((await this.version(q, id, i))?.que ?? ""); if (!m) return i; i = Number(m[3]); } };
    let de = 0, a = 0, que = "";
    if (rehacer) {
      // Se busca lo último deshecho que no se haya vuelto a poner. Un cambio nuevo por medio lo cierra.
      for (let v = p.version, puestos = 0; v >= 1; v--) { const r = (await this.version(q, id, v))!, m = VUELTA.exec(r.que); if (!m) { if (v > 1 && this.soloSello(r.valor, (await this.version(q, id, v - 1))!.valor)) continue; break; } if (m[1] === "Rehízo") { puestos++; continue; } if (puestos) { puestos--; continue; } de = Number(m[3]); a = Number(m[2]); que = r.que.replace(VUELTA, "").replace(/ · $/, ""); break; }
      if (!a) throw new AppError("No hay nada que rehacer en este proyecto", 409);
    } else {
      de = await fin(p.version); a = de - 1;
      for (; a >= 1; a--) { a = await fin(a); if (!igual((await this.version(q, id, a))!.valor)) break; de = a; }
      if (a < 1) throw new AppError("No hay nada más que deshacer en este proyecto. Para quitarlo entero, a la papelera.", 409); que = (await this.version(q, id, de))!.que;
    }
    const y = (await this.version(q, id, a))!.valor, ss = completa(y.datos.secciones), eran = hechas(p.datos.secciones), seran = hechas(ss), cambian = [...new Set([...eran, ...seran])].filter((n) => eran.includes(n) !== seran.includes(n));
    if (cambian.length) q = await this.enSuNombre(q, { id, nombre: p.nombre, que: `${rehacer ? "rehacer" : "deshacer"} «${que.slice(0, 120)}» en «${p.nombre}», que cambia lo que está en Hecho`, exacto: [rehacer ? "rehacer" : "deshacer", p.version] });
    // Deshacer un apunte lo manda a la papelera: si no, quedaría suelto. Rehacerlo lo recupera.
    const nudos = (xs: readonly Seccion[] | undefined) => new Set((xs ?? []).flatMap((s) => s.nudos)), hay = nudos(p.datos.secciones), habra = nudos(ss), suelto = que.startsWith("Apuntó") ? [...(rehacer ? habra : hay)].find((n) => n.startsWith("pieza:") && !(rehacer ? hay : habra).has(n)) : undefined;
    if (suelto && rehacer) await nucleo.papelera(q, suelto.slice(6), false);
    await nucleo.cambia(q, id, p.version, { nombre: y.nombre, texto: y.texto, datos: { ...y.datos, secciones: ss } }, `${que.slice(0, 200)} · ${rehacer ? "Rehízo" : "Deshizo"} (${de}→${a})`);
    if (suelto && !rehacer) await nucleo.papelera(q, suelto.slice(6), true);
    for (const n of cambian) await this.sella(q, n, seran.includes(n));
    return { id, nombre: y.nombre, hecho: `${rehacer ? "Vuelto a poner" : "Deshecho"}: ${que}` };
  }
  /** Una versión que solo cambió quién lo ve, si está terminado o si está en la papelera. */
  private soloSello(y: Pieza, antes: Pieza) { return JSON.stringify([y.nombre, y.texto, y.datos]) === JSON.stringify([antes.nombre, antes.texto, antes.datos]); }

  async termina(quien: Quien, id: string, abrir: boolean) {
    const p = await this.suyo(quien, id), estado = abrir ? "aceptada" as const : "archivada" as const; if (p.estado === estado) return { id, nombre: p.nombre, estado };
    const q = await this.enSuNombre(quien, { id, nombre: p.nombre, que: abrir ? `volver a abrir «${p.nombre}»` : `dar por terminado «${p.nombre}»`, exacto: [estado] }), y = await this.deps.nucleo.estado(q, id, estado); return { id, nombre: y.nombre, estado: y.estado };
  }
  /** Los de la versión anterior de la app que aún no se han traído, estén aquí a la vista o en la papelera. */
  private async antiguos(q: Quien): Promise<Antiguo[]> { const xs = await this.deps.nucleo.db.list<Antiguo>(q.owner, "projects", { limit: 500 }), ya = await Promise.all(xs.map((x) => this.deps.nucleo.db.get(CASA, "patrimonio-piezas", idAntiguo(x.id)))); return xs.filter((_, i) => !ya[i]).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)); }
  /** Mismas notas y pasos, y lo que entregó el equipo, en su descripción. El antiguo no se toca. */
  async trae(q: Quien, id: string) {
    const { db } = this.deps.nucleo, x = await db.get<Antiguo>(q.owner, "projects", id); if (!x) throw new AppError("Ese proyecto no existe o no tienes acceso", 404);
    const una = (t: string) => t.replace(/\s*\n\s*/g, " ").trim(), pasos = x.blocks.filter((b) => b.text.trim()), entregas = (await Promise.all(x.linkedArtifactIds.map((a) => db.get<{ title: string; summary: string }>(q.owner, "agent-artifacts", a)))).flatMap((a) => a ? [`${a.title}: ${a.summary}`] : []);
    const texto = [x.description, ...pasos.filter((b) => b.type !== "checklist").map((b) => b.text.trim()), entregas.length ? `Entregado antes:\n${entregas.join("\n")}` : ""].filter(Boolean).join("\n\n").slice(0, 20_000);
    const y = await this.nuevo(q, { id: idAntiguo(x.id), nombre: x.name.slice(0, 200), ...(texto ? { texto } : {}), contenido: `## Por hacer\n${pasos.filter((b) => b.type === "checklist").map((b) => `- [${b.checked ? "x" : " "}] ${una(b.text)}`).join("\n")}` });
    return !q.agente && ["completed", "archived"].includes(x.status) ? this.deps.nucleo.estado(q, y.id, "archivada") : y;
  }
  /** Quién ve el proyecto y lo que se apuntó en él. Archivos, chats y lo de otras personas siguen con sus permisos. */
  async ambito(quien: Quien, id: string, ambito: Ambito): Promise<Pieza> {
    const p = await this.suyo(quien, id), { nucleo } = this.deps, dep = ambito.tipo === "departamento" ? (await nucleo.departamentos()).find((d) => d.id === ambito.departamento) : undefined; if (ambito.tipo === "departamento" && !dep) throw new AppError("Ese departamento no existe", 404);
    const q = await this.enSuNombre(quien, { id, nombre: p.nombre, que: `que «${p.nombre}» y sus tareas ${ambito.tipo === "personal" ? "solo las veas tú" : ambito.tipo === "empresa" ? "las vea toda la empresa" : dep ? `las vea ${dep.nombre}` : `las vean ${ambito.tipo === "restringido" ? ambito.personas.length : 0} personas elegidas`}`, exacto: ambito });
    for (const n of new Set((p.datos.secciones ?? []).flatMap((s) => s.nudos))) { const z = parteNudo(n); if (z?.clase !== "pieza") continue; const y = await nucleo.pieza(q, z.id).catch(() => null); if (y && y.dueno === p.dueno && y.clase !== "proyecto" && !y.papelera && JSON.stringify(y.ambito) === JSON.stringify(p.ambito)) await nucleo.ambito(q, y.id, ambito); }
    return nucleo.ambito(q, id, ambito);
  }
  async pon(quien: Quien, clave: string): Promise<Pieza> {
    let q = quien; if (!q.dirige) throw new AppError("Eso lo pone quien dirige la empresa", 403); const x = (await this.deps.preparados?.(q.tenantId) ?? []).find((y) => y.clave === clave); if (!x) throw new AppError("Ese proyecto ya no está preparado", 404);
    q = await this.enSuNombre(q, { id: this.idDe(q, clave), nombre: titulo(x.texto), que: `poner el proyecto «${titulo(x.texto)}», que ya venía escrito`, exacto: [clave, x.texto] });
    return this.nuevo(q, { id: this.idDe(q, clave), nombre: titulo(x.texto), contenido: x.texto });
  }
}
