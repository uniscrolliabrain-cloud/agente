// PROYECTOS_V1 - lleva los proyectos: crearlos vacíos o desde un texto, apuntar tareas, moverlas por el tablero y enseñar cómo van.
//
// Un proyecto es una pieza del patrimonio y sus tareas, otras. Aquí no se guarda nada aparte: columnas y apartados son las
// secciones del proyecto, así que el grafo, el buscador, la historia y los permisos valen igual para él.
import { randomUUID } from "node:crypto";
import { AppError } from "../errors.ts";
import { apartadoLibre, columnaDe, COLUMNAS, completa, deTexto, EN_REVISION, esColumna, HECHO, lleva, POR_HACER, quita, TARJETAS, tituloDe } from "../../../../packages/domain/src/patrimonio/proyecto.ts";
import { nudoDe, parteNudo, type Ambito, type ClasePieza, type Pieza, type Seccion, type Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import { CASA, type Nucleo, type Quien } from "./nucleo.ts";
import { uuidDe } from "./ramas.ts";
import type { Panorama, Red } from "./red.ts";

export interface TarjetaProyecto extends Tarjeta { que_es?: ClasePieza; responsable?: string; fecha?: string }
export interface ResumenProyecto { id: string; nombre: string; texto: string; estado: Pieza["estado"]; ambito: Ambito; total: number; hechas: number; en_marcha: number; toca: string; creada: string; cambiada: string }
export interface ProyectosDeps { nucleo: Nucleo; red: Red; preparados?: ((tenantId: string) => Promise<{ clave: string; texto: string }[]>) | undefined }
const esTarjeta = (c: ClasePieza) => (TARJETAS as readonly string[]).includes(c), titulo = (t: string) => /^#\s+(.+)$/m.exec(t)?.[1]?.trim() ?? "Proyecto";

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

  async lista(q: Quien): Promise<{ proyectos: ResumenProyecto[]; preparados: { clave: string; nombre: string; tarjetas: number }[] }> {
    const todas = await this.deps.nucleo.piezas(q), por = new Map(todas.map((p) => [nudoDe("pieza", p.id), p]));
    const proyectos = todas.filter((p) => p.clase === "proyecto").map((p): ResumenProyecto => {
      const de = (c: string) => (p.datos.secciones?.find((s) => tituloDe(s.titulo) === c)?.nudos ?? []).filter((n) => !n.startsWith("pieza:") || por.has(n)), marcha = de("En marcha"), sigue = marcha[0] ?? de(POR_HACER)[0];
      return { id: p.id, nombre: p.nombre, texto: p.texto.slice(0, 200), estado: p.estado, ambito: p.ambito, total: COLUMNAS.slice(1).reduce((n, c) => n + de(c).length, 0), hechas: de(HECHO).length, en_marcha: marcha.length, toca: sigue ? por.get(sigue)?.nombre ?? "" : "", creada: p.creada, cambiada: p.cambiada };
    });
    if (q.agente || !q.dirige) return { proyectos, preparados: [] };
    const listos = await this.deps.preparados?.(q.tenantId) ?? [], faltan = await Promise.all(listos.map(async (x) => await this.deps.nucleo.db.get(CASA, "patrimonio-piezas", this.idDe(q, x.clave)) ? [] : [{ clave: x.clave, nombre: titulo(x.texto), tarjetas: deTexto(x.texto).apuntes.length }]));
    return { proyectos, preparados: faltan.flat() };
  }
  private idDe(q: Quien, clave: string) { return uuidDe(`proyecto-preparado|${q.tenantId}|${clave}`); }

  private pinta(p: Panorama, s: Seccion): { titulo: string; dice?: string; cosas: TarjetaProyecto[]; faltan: number } {
    const cosas = s.nudos.flatMap((n): TarjetaProyecto[] => { const t = p.tarjetas.get(n), x = parteNudo(n), y = x?.clase === "pieza" ? p.piezas.get(x.id) : undefined; return t ? [{ ...t, ...(y ? { que_es: y.clase, ...(y.datos.responsable ? { responsable: y.datos.responsable } : {}), ...(y.datos.fecha ? { fecha: y.datos.fecha } : {}) } : {}) }] : []; });
    return { titulo: s.titulo, ...(s.dice ? { dice: s.dice } : {}), cosas, faltan: s.nudos.length - cosas.length };
  }
  async abre(q: Quien, id: string) {
    const pieza = await this.suyo(q, id), p = await this.deps.red.panorama(q), ss = completa(pieza.datos.secciones), nudos = [nudoDe("pieza", id), ...ss.flatMap((s) => s.nudos)], v = await this.deps.red.vista(q, "tiempo", { nudos }, p);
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
  async mueve(q: Quien, x: { proyecto: string; nudo: string; a?: string | undefined; antes?: string | undefined; quitar?: boolean | undefined }): Promise<Pieza> {
    const { nucleo, red } = this.deps, p = await this.suyo(q, x.proyecto), z = parteNudo(x.nudo), t = x.quitar ? undefined : (await red.panorama(q, [x.nudo])).tarjetas.get(x.nudo); if (!x.quitar && (!t || !z)) throw new AppError("Eso no existe o no tienes acceso", 404);
    if (x.nudo === nudoDe("pieza", p.id)) throw new AppError("Un proyecto no se guarda dentro de sí mismo", 422);
    if (x.quitar) return this.ordena(q, p.id, (ss) => quita(ss, x.nudo, x.a), "Sacó algo");
    const pide = x.a ? tituloDe(x.a) ?? x.a : apartadoLibre(z!.clase), a = q.agente && pide === HECHO ? EN_REVISION : pide, antes = columnaDe(p.datos.secciones, x.nudo);
    const hecho = await this.ordena(q, p.id, (ss) => lleva(ss, x.nudo, a, x.antes), `Pasó «${t!.nombre.slice(0, 80)}» a ${a}`);
    if (z!.clase === "pieza" && antes !== a && (a === HECHO || antes === HECHO) && !q.agente) {
      const y = await nucleo.pieza(q, z!.id), estado = a === HECHO ? "aceptada" as const : "borrador" as const;
      // Quien no dirige puede mover lo suyo, pero no hacerlo oficial: el tablero manda y el sello se queda como estaba.
      if (esTarjeta(y.clase) && y.estado !== estado) await nucleo.estado(q, y.id, estado).catch((e: unknown) => { if (!(e instanceof AppError) || e.status !== 403) throw e; });
    }
    return hecho;
  }
  /** Quién ve el proyecto y lo que se apuntó en él. Archivos, chats y lo de otras personas siguen con sus permisos. */
  async ambito(q: Quien, id: string, ambito: Ambito): Promise<Pieza> {
    const p = await this.suyo(q, id), { nucleo } = this.deps;
    for (const n of new Set((p.datos.secciones ?? []).flatMap((s) => s.nudos))) { const z = parteNudo(n); if (z?.clase !== "pieza") continue; const y = await nucleo.pieza(q, z.id).catch(() => null); if (y && y.dueno === p.dueno && y.clase !== "proyecto" && !y.papelera && JSON.stringify(y.ambito) === JSON.stringify(p.ambito)) await nucleo.ambito(q, y.id, ambito); }
    return nucleo.ambito(q, id, ambito);
  }
  async pon(q: Quien, clave: string): Promise<Pieza> {
    if (!q.dirige) throw new AppError("Eso lo pone quien dirige la empresa", 403); const x = (await this.deps.preparados?.(q.tenantId) ?? []).find((y) => y.clave === clave); if (!x) throw new AppError("Ese proyecto ya no está preparado", 404);
    return this.nuevo(q, { id: this.idDe(q, clave), nombre: titulo(x.texto), contenido: x.texto });
  }
}
