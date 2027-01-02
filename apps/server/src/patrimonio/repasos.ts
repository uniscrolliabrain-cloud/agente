// REPASOS_V1 - mira el patrimonio y dice qué falta, qué se repite, qué se contradice y qué se ha quedado viejo. Propone cambios y guarda cada evaluación para no perderla.
//
// Lo que se puede saber contando se cuenta, sin IA. La IA solo compara textos cuando se le pide, y cita lo que choca.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { llano } from "../../../../packages/domain/src/ficha-archivo.ts";
import { OPERACIONES } from "../../../../packages/domain/src/permisos-agentes.ts";
import { parecidos, redDe } from "../../../../packages/domain/src/neo.ts";
import { nudoDe, parteNudo, type Pieza, type Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import { AppError } from "../errors.ts";
import type { SOP } from "../../../../packages/domain/src/sop.ts";
import type { Evidencia } from "./evidencia.ts";
import type { Evaluacion, Juez } from "./juez.ts";
import { CASA, nudosDe, type Nucleo, type Quien } from "./nucleo.ts";
import { fence, type Pensar } from "./pensar.ts";
import type { Ramas } from "./ramas.ts";
import type { Panorama, Red } from "./red.ts";
import type { Archivos } from "../espacio/archivos.ts";

export type ClaseHallazgo = "parecido" | "repetido" | "contradice" | "obsoleto" | "hueco" | "sin_prueba" | "permiso" | "suelto";
export interface Hallazgo { id: string; que: ClaseHallazgo; dice: string; nudos: string[]; nombres: string[]; /** Si se acepta, la unión que se propone. */ une?: { de: string; clase: "se_parece" | "contradice" | "sustituye"; a: string; por: string }; grave: boolean }
export const PROCESOS = { documentos: "Revisión de documentos", aprobacion: "Qué espera aprobación", consistencia: "Contradicciones", propuesta: "Evaluar una propuesta", faltan: "Qué piezas faltan", permisos: "Permisos", estructura: "Calidad de la estructura", versiones: "Comparar versiones", procedencia: "Uniones y pruebas" } as const;
export type Proceso = keyof typeof PROCESOS;
/** Cada repaso que se hace queda guardado con lo que miró, lo que encontró y su nota. */
export const EVALUACIONES = "patrimonio-evaluaciones";
export interface EvaluacionGuardada { id: string; dueno: string; proceso: Proceso; nombre: string; mirado: number; bien: boolean; hallazgos: Hallazgo[]; nota: Evaluacion | null; lineas: string[]; at: string; nudo?: string; propuesta?: string; repo?: string; a?: string; b?: string }
const VIEJO = 365 * 86_400_000;
const palabras = (t: string) => new Set(llano(t).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3)), comun = (a: Set<string>, b: Set<string>) => { if (a.size < 3 || b.size < 3) return 0; let n = 0; for (const w of a) if (b.has(w)) n++; return n / (a.size + b.size - n); };
export class Repasos {
  constructor(private readonly deps: { nucleo: Nucleo; red: Red; evidencia: Evidencia; ramas: Ramas; juez: Juez; pensar: Pensar; archivos: Archivos }) {}
  private hallazgo(p: Panorama, que: ClaseHallazgo, dice: string, nudos: string[], x: Partial<Hallazgo> = {}): Hallazgo { return { id: `${que}:${[...nudos].sort().join("|")}`.slice(0, 600), que, dice, nudos, nombres: nudos.map((n) => p.tarjetas.get(n)?.nombre ?? "Algo que ya no está"), grave: false, ...x }; }
  /** Lo que descubre Neo. `solo`: mira solo esas cosas. `pensar`: compara también textos con la IA. */
  async descubre(q: Quien, x: { solo?: string[] | undefined; pensar?: boolean | undefined; que?: ClaseHallazgo[] | undefined } = {}, ya?: Panorama): Promise<Hallazgo[]> {
    const p = ya ?? await this.deps.red.panorama(q), solo = x.solo ? new Set(x.solo) : null, entra = (...ns: string[]) => !solo || ns.some((n) => solo.has(n)), out: Hallazgo[] = [], pon = (que: ClaseHallazgo, dice: string, nudos: string[], mas: Partial<Hallazgo> = {}) => { if (entra(...nudos)) out.push(this.hallazgo(p, que, dice, nudos, mas)); }, unidos = new Set(p.uniones.filter((r) => r.autor.clase !== "sistema").flatMap((r) => [`${r.de}|${r.a}`, `${r.a}|${r.de}`]));
    const piezas = [...p.piezas.values()], firmes = piezas.filter((y) => !["rechazada", "obsoleta", "archivada"].includes(y.estado)), nudo = (y: Pieza) => nudoDe("pieza", y.id), files = [...p.archivos.values()].filter((a) => !a.carpeta && p.lee.has(a.clave));
    const red = redDe(files.flatMap((a) => { const f = p.fichas.get(a.clave); return f?.ficha ? [{ clave: a.clave, nombre: a.nombre, at: a.at, ficha: f.ficha, autor: f.autor, propuesta: false }] : []; })), vistos = new Set<string>();
    for (const a of files) for (const s of parecidos(red, a.clave).filter((y) => y.por.length >= 3).slice(0, 5)) { const de = nudoDe("archivo", a.clave), b = nudoDe("archivo", s.nodo.clave!), k = [de, b].sort().join("|"); if (vistos.has(k) || unidos.has(`${de}|${b}`)) continue; vistos.add(k); const por = `Comparten ${s.por.slice(0, 4).map((y) => y.nombre).join(", ")}`; pon("parecido", por, [de, b], { une: { de, clase: "se_parece", a: b, por } }); }
    const blobs = new Map<string, string[]>(); for (const a of files) { const h = a.access?.node.blob; if (h) blobs.set(h, [...(blobs.get(h) ?? []), nudoDe("archivo", a.clave)]); } for (const ns of blobs.values()) if (ns.length > 1) pon("repetido", "Es el mismo archivo guardado varias veces", ns);
    const bolsas = firmes.filter((y) => !["mapa", "mesa", "expediente", "coleccion"].includes(y.clase)).slice(0, 1500).map((y) => ({ y, w: palabras(`${y.nombre} ${y.texto}`), n: llano(y.nombre) }));
    bolsas.forEach((a, i) => { for (const b of bolsas.slice(i + 1)) { if (unidos.has(`${nudo(a.y)}|${nudo(b.y)}`)) continue; const c = comun(a.w, b.w); if (c > .6 || (a.n === b.n && a.y.clase === b.y.clase)) pon("repetido", "Dicen casi lo mismo", [nudo(a.y), nudo(b.y)], { une: { de: nudo(a.y), clase: "se_parece", a: nudo(b.y), por: "Dicen casi lo mismo" } }); } });
    for (const y of firmes) {
      if (y.datos.sustituye && firmes.some((z) => z.id === y.datos.sustituye) && y.estado === "aceptada") pon("obsoleto", "Hay otra que la sustituye", [nudoDe("pieza", y.datos.sustituye), nudo(y)], { grave: true });
      if (["decision", "concepto", "hecho", "requisito"].includes(y.clase) && !y.pruebas.length) pon("sin_prueba", "No dice de dónde sale", [nudo(y)], { grave: y.estado === "aceptada" });
      if (y.clase === "pregunta" && y.estado !== "archivada") pon("hueco", "Pregunta sin contestar", [nudo(y)]); if (y.clase === "tarea" && !y.datos.responsable) pon("hueco", "Tarea sin responsable", [nudo(y)]); if (y.clase === "concepto" && !y.datos.definicion) pon("hueco", "Concepto sin definición", [nudo(y)]); if (y.clase === "sop" && !(y.datos.pasos?.length) && !y.datos.sopId) pon("hueco", "Procedimiento sin pasos", [nudo(y)]); if (["mesa", "expediente", "coleccion"].includes(y.clase)) { const ns = nudosDe(y.datos.secciones), faltan = ns.filter((n) => !p.tarjetas.has(n)).length; if (faltan) pon("hueco", `${faltan} ${faltan === 1 ? "cosa ya no está" : "cosas ya no están"} o no las puedes ver`, [nudo(y)], { grave: true }); for (const s of y.datos.secciones ?? []) if (!s.nudos.length && !s.secciones?.length) pon("hueco", `El apartado «${s.titulo}» está vacío`, [nudo(y)]); }
    }
    for (const r of p.uniones) { if (r.clase === "contradice" && r.estado !== "rechazada" && r.estado !== "obsoleta") pon("contradice", r.por, [r.de, r.a], { grave: true }); if (r.clase === "sustituye" && r.estado === "confirmada" && p.tarjetas.get(r.a)?.estado !== "obsoleta") pon("obsoleto", `Lo sustituye «${p.tarjetas.get(r.de)?.nombre ?? ""}»`, [r.a, r.de]); }
    const unido = new Set(p.uniones.flatMap((r) => [r.de, r.a])); for (const a of files) { const n = nudoDe("archivo", a.clave), f = p.fichas.get(a.clave); if (a.mio && !f?.ficha) pon("hueco", f?.propuesta ? "Su ficha espera tu visto bueno" : "No tiene ficha", [n]); if (!unido.has(n)) pon("suelto", "No está unido a nada", [n]); if (Date.now() - Date.parse(a.at) > VIEJO && p.uniones.some((r) => r.a === n && r.clase !== "parte_de")) pon("obsoleto", "Hace más de un año que no se toca y otras cosas se apoyan en él", [n]); }
    for (const t of p.tarjetas.values()) if (t.clase === "sop" && !t.dice.trim()) pon("hueco", "Procedimiento sin explicar para qué sirve", [t.nudo]);
    for (const s of await this.deps.nucleo.db.list<SOP>(q.owner, "sops", { limit: 1000 })) if (!s.steps.length) pon("hueco", "Procedimiento sin pasos", [nudoDe("sop", s.id)]);
    if (x.pensar) out.push(...await this.compara(q, p, solo));
    const fuera = x.que ? new Set(x.que) : null; return [...new Map(out.filter((h) => !fuera || fuera.has(h.que)).map((h) => [h.id, h])).values()].sort((a, b) => Number(b.grave) - Number(a.grave)).slice(0, 500);
  }
  /** Pares que hablan de lo mismo. La IA dice si se contradicen; sin las dos frases exactas, no cuenta. */
  private async compara(q: Quien, p: Panorama, solo: Set<string> | null): Promise<Hallazgo[]> {
    const sops = await this.deps.nucleo.db.list<SOP>(q.owner, "sops", { limit: 500 }), textos = [...sops.map((s) => ({ nudo: nudoDe("sop", s.id), texto: `${s.name}\n${s.description}\n${s.steps.map((y, i) => `${i + 1}. ${y.title}`).join("\n")}` })), ...[...p.piezas.values()].filter((y) => ["decision", "requisito", "hecho", "concepto", "sop"].includes(y.clase) && !["rechazada", "obsoleta", "archivada"].includes(y.estado)).map((y) => ({ nudo: nudoDe("pieza", y.id), texto: `${y.nombre}\n${y.texto}\n${y.datos.definicion ?? ""}\n${(y.datos.pasos ?? []).join("\n")}` }))].map((t) => ({ ...t, w: palabras(t.texto) }));
    if (solo) for (const n of solo) { const y = parteNudo(n); if (y?.clase === "archivo" && p.lee.has(y.id)) { const { trozos } = await this.deps.evidencia.trozos(q, await this.deps.archivos.abre(q.owner, y.id)); if (trozos.length) { const texto = trozos.map((t) => t.texto).join("\n").slice(0, 6000); textos.push({ nudo: n, texto, w: palabras(texto) }); } } }
    const pares = textos.flatMap((a, i) => textos.slice(i + 1).map((b) => ({ a, b, c: comun(a.w, b.w) }))).filter(({ a, b, c }) => c > .12 && (!solo || solo.has(a.nudo) || solo.has(b.nudo))).sort((x, y) => y.c - x.c).slice(0, 40), out: Hallazgo[] = [];
    for (let i = 0; i < pares.length; i += 8) {
      const grupo = pares.slice(i, i + 8), r = await this.deps.pensar.json({ ...q, agente: q.agente ?? "laia" }, "Comparas parejas de textos y dices solo las que se contradicen: que no se pueden cumplir o creer las dos a la vez. Que traten de lo mismo no es contradecirse. Forma: {\"chocan\":[{\"n\":number,\"por\":string,\"en_a\":string,\"en_b\":string}]}. «en_a» y «en_b» son las frases exactas, copiadas tal cual.", grupo.map(({ a, b }, n) => `Pareja ${n + 1}\nA:\n${fence(a.texto.slice(0, 2500))}\nB:\n${fence(b.texto.slice(0, 2500))}`).join("\n\n"), z.object({ chocan: z.array(z.object({ n: z.number().int(), por: z.string().trim().min(3).max(300), en_a: z.string().trim().min(4).max(500), en_b: z.string().trim().min(4).max(500) })).max(8).catch([]) }));
      for (const c of r.chocan) { const g = grupo[c.n - 1]; if (g && llano(g.a.texto).includes(llano(c.en_a)) && llano(g.b.texto).includes(llano(c.en_b))) out.push(this.hallazgo(p, "contradice", `${c.por}: «${c.en_a}» / «${c.en_b}»`, [g.a.nudo, g.b.nudo], { grave: true, une: { de: g.a.nudo, clase: "contradice", a: g.b.nudo, por: c.por } })); }
    }
    return out;
  }
  /** Lo que entra al repasar algo: una mesa o un expediente con lo de dentro, una carpeta con lo suyo, o una cosa sola. */
  dentro(p: Panorama, nudo?: string): string[] {
    if (!nudo) return [...p.tarjetas.values()].filter((t) => ["archivo", "pieza", "sop"].includes(t.clase)).map((t) => t.nudo); if (!p.tarjetas.has(nudo)) throw new AppError("Eso no existe o no tienes acceso", 404);
    const hijos = new Map<string, string[]>(); for (const r of p.uniones) if (r.clase === "parte_de") hijos.set(r.a, [...(hijos.get(r.a) ?? []), r.de]); const out = new Set([nudo]); for (const n of out) for (const h of hijos.get(n) ?? []) if (out.size < 3000) out.add(h); return [...out];
  }
  /** Los nueve repasos. Cada uno devuelve lo que ha mirado, lo que falla y si está bien. Se guarda para no perderlo. */
  async repasa(q: Quien, x: { proceso: Proceso; nudo?: string | undefined; propuesta?: string | undefined; repo?: string | undefined; a?: string | undefined; b?: string | undefined; pensar?: boolean | undefined }) {
    await this.deps.nucleo.exige(q, "evaluar");
    const r = await this.calcula(q, x), id = randomUUID(), guardada: EvaluacionGuardada = { id, dueno: q.owner, proceso: r.proceso as Proceso, nombre: r.nombre, mirado: r.mirado, bien: r.bien, hallazgos: r.hallazgos, nota: r.nota, lineas: r.lineas, at: r.at, ...(x.nudo ? { nudo: x.nudo } : {}), ...(x.propuesta ? { propuesta: x.propuesta } : {}), ...(x.repo ? { repo: x.repo } : {}), ...(x.a ? { a: x.a } : {}), ...(x.b ? { b: x.b } : {}) };
    await this.deps.nucleo.db.put(CASA, EVALUACIONES, guardada);
    return { ...r, evaluacion: id };
  }
  /** Las evaluaciones guardadas, la última primero. */
  async lista(q: Quien, f: { proceso?: Proceso | undefined; nudo?: string | undefined; tope?: number | undefined } = {}) {
    await this.deps.nucleo.exige(q, "evaluar");
    return (await this.deps.nucleo.db.list<EvaluacionGuardada>(CASA, EVALUACIONES, { limit: 2000 })).filter((e) => e.dueno === q.owner && (!f.proceso || e.proceso === f.proceso) && (!f.nudo || e.nudo === f.nudo || e.hallazgos.some((h) => h.nudos.includes(f.nudo!)))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, Math.min(100, f.tope ?? 50));
  }
  private async calcula(q: Quien, x: { proceso: Proceso; nudo?: string | undefined; propuesta?: string | undefined; repo?: string | undefined; a?: string | undefined; b?: string | undefined; pensar?: boolean | undefined }) {
    const hecho = (mirado: number, hallazgos: Hallazgo[], extra: { nota?: Evaluacion; lineas?: string[] } = {}) => ({ proceso: x.proceso, nombre: PROCESOS[x.proceso], mirado, bien: !hallazgos.some((h) => h.grave) && !(extra.nota?.suspende.length), hallazgos, nota: extra.nota ?? null, lineas: extra.lineas ?? [], at: new Date().toISOString() });
    if (x.proceso === "versiones") { if (!x.repo || !x.a || !x.b) throw new AppError("Di qué dos versiones hay que comparar", 422); const d = await this.deps.ramas.compara(q, x.repo, x.a, x.b); return hecho(d.length, [], { lineas: d.map((y) => `${y.que}: ${y.nombre} (+${y.mas} −${y.menos})`) }); }
    if (x.proceso === "propuesta") { if (!x.propuesta) throw new AppError("Di qué propuesta hay que evaluar", 422); const v = await this.deps.ramas.vista(q, x.propuesta), cosas = (await this.deps.ramas.lee(q, v.repo, v.estado === "esperando" || v.estado === "cambios_pedidos" ? v.origen : undefined)).cosas, toca = new Set(v.archivos.map((a) => a.clave)), partes = cosas.filter((c) => toca.has(c.clave)).map((c) => ({ nombre: c.nombre, texto: c.contenido?.que === "documento" ? c.contenido.texto : JSON.stringify(c.contenido) })); return hecho(partes.length, [], { nota: await this.deps.juez.nota(q, partes, v.titulo), lineas: v.comprobaciones.filter((c) => c.estado !== "ok").map((c) => c.detalle) }); }
    const p = await this.deps.red.panorama(q), solo = this.dentro(p, x.nudo), tarjeta = (n: string) => p.tarjetas.get(n) as Tarjeta, busca = (que: ClaseHallazgo[]) => this.descubre(q, { ...(x.nudo ? { solo } : {}), que, pensar: x.pensar && que.includes("contradice") }, p);
    if (x.proceso === "consistencia") return hecho(solo.length, await busca(["contradice", "repetido", "obsoleto"])); if (x.proceso === "faltan") return hecho(solo.length, await busca(["hueco", "suelto", "sin_prueba"]));
    if (x.proceso === "aprobacion") { const espera = solo.filter((n) => tarjeta(n).clase === "pieza" && ["propuesta", "en_revision"].includes(tarjeta(n).estado ?? "")), props = (await this.deps.ramas.portada(q)).propuestas.filter((y) => ["esperando", "incierta", "cambios_pedidos"].includes(y.estado)); return hecho(solo.length, espera.map((n) => this.hallazgo(p, "hueco", "Espera tu visto bueno", [n])), { lineas: props.map((y) => `Propuesta «${y.titulo}», de ${y.autor}: ${y.estado.replaceAll("_", " ")}`) }); }
    if (x.proceso === "permisos") {
      const { permisos } = this.deps.nucleo.deps, reglas = await permisos.reglas(q.owner), out: Hallazgo[] = [], abiertas = reglas.filter((r) => r.permisos.publicar === "si" || r.permisos.papelera === "si"), caducan = reglas.filter((r) => r.hasta && Date.parse(r.hasta) - Date.now() < 7 * 86_400_000);
      for (const y of p.piezas.values()) if (solo.includes(nudoDe("pieza", y.id)) && y.ambito.tipo !== "personal" && y.pruebas.some((z) => z.activo.startsWith("chat:"))) out.push(this.hallazgo(p, "permiso", "La ven otros y sale de una conversación privada. Ellos no pueden abrir la prueba.", [nudoDe("pieza", y.id)]));
      return hecho(solo.length, out, { lineas: [...abiertas.map((r) => `${r.quien} puede ${OPERACIONES.filter((o) => r.permisos[o] === "si").join(", ")} en ${r.en}`), ...caducan.map((r) => `El permiso de ${r.quien} en ${r.en} acaba el ${r.hasta!.slice(0, 10)}`)] });
    }
    if (x.proceso === "procedencia") {
      const dentro = new Set(solo), mios = p.uniones.filter((r) => r.autor.clase !== "sistema" && (dentro.has(r.de) || dentro.has(r.a))), out: Hallazgo[] = []; for (const r of mios) { if (!r.pruebas.length && r.estado !== "rechazada") out.push(this.hallazgo(p, "sin_prueba", `La unión «${r.clase.replaceAll("_", " ")}» no tiene prueba`, [r.de, r.a], { grave: r.estado === "confirmada" })); }
      const con = [...mios.map((r) => ({ ns: [r.de, r.a], pruebas: r.pruebas })), ...[...p.piezas.values()].filter((y) => dentro.has(nudoDe("pieza", y.id))).map((y) => ({ ns: [nudoDe("pieza", y.id)], pruebas: y.pruebas }))]; for (const c of con.slice(0, 400)) for (const y of c.pruebas) { const v = await this.deps.evidencia.vigente(q, y); if (v !== "si") out.push(this.hallazgo(p, v === "cambio" ? "obsoleto" : "sin_prueba", v === "cambio" ? "Su prueba es de una versión anterior. Hay que mirarla otra vez." : "Su prueba ya no está o no la puedes ver.", c.ns, { grave: v === "falta" })); }
      return hecho(con.length, [...new Map(out.map((h) => [h.id, h])).values()]);
    }
    const partes: { nombre: string; texto: string }[] = []; for (const n of solo.slice(0, 80)) { const t = tarjeta(n), y = parteNudo(n)!; if (y.clase === "archivo" && t.que !== "Carpeta" && p.lee.has(y.id)) partes.push({ nombre: t.nombre, texto: (await this.deps.evidencia.trozos(q, await this.deps.archivos.abre(q.owner, y.id))).trozos.map((z) => z.texto).join("\n").slice(0, 20_000) || t.dice }); else if (y.clase === "pieza") partes.push({ nombre: `${t.que}: ${t.nombre}`, texto: p.piezas.get(y.id)?.texto ?? t.dice }); else partes.push({ nombre: `${t.que}: ${t.nombre}`, texto: t.dice }); }
    const fallos = await busca(x.proceso === "documentos" ? ["hueco", "repetido", "obsoleto"] : ["hueco", "suelto", "sin_prueba", "contradice"]); return hecho(solo.length, fallos, { nota: await this.deps.juez.nota(q, partes, x.proceso === "documentos" ? "Que los documentos estén bien escritos y al día" : "Que la estructura esté completa, ordenada y unida") });
  }
}
