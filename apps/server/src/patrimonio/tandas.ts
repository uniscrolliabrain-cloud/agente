// TANDAS_V1 - varias versiones de un mismo documento, una por agente y cada una en su rama, para quedarse con lo mejor de cada una.
import { AppError } from "../errors.ts";
import { agentName } from "../mail/types.ts";
import { toMarkdown } from "../espacio/documento.ts";
import type { Archivos } from "../espacio/archivos.ts";
import type { Drive } from "../espacio/drive.ts";
import type { Professional } from "../engine/agents/personas/professional-brief.ts";
import type { SOP } from "../../../../packages/domain/src/sop.ts";
import { nudoDe } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import { apartados, sha } from "./evidencia.ts";
import { ENFOQUES } from "./equipo.ts";
import type { Juez } from "./juez.ts";
import { CASA, soloPersona, type Nucleo, type Quien } from "./nucleo.ts";
import { fence, porQue, porTandas, type Faenas, type Pensar } from "./pensar.ts";
import type { Ramas } from "./ramas.ts";

interface VersionAgente { agente: Professional; rama: string; estado: "trabajando" | "lista" | "fallo"; nota: number | null; criterios: { nombre: string; nota: number }[]; juicio: string; textos: Record<string, string>; vuelta: number }
interface Flujo { minima: number; vueltas: number; sops: Record<string, string[]> }
interface Guardada { id: string; revision: number; dueno: string; archivo: string; repo: string; partes: { id: string; titulo: string; original: string }[]; versiones: VersionAgente[]; flujo: Flujo; tope: string; montajes: number; at: string }
const TANDAS = "patrimonio-tandas";
export class Tandas {
  constructor(private readonly deps: { nucleo: Nucleo; ramas: Ramas; drive: Drive; archivos: Archivos; pensar: Pensar; juez: Juez; faenas: Faenas }) {}
  private get db() { return this.deps.nucleo.db; }
  private id(q: Quien, archivo: string) { return sha(`${q.owner}|${archivo}`).slice(0, 32); }
  private async fila(q: Quien, id: string) { const t = await this.db.get<Guardada>(CASA, TANDAS, id); if (!t || t.dueno !== q.owner) throw new AppError("Esas versiones no existen", 404); return t; }
  /** Cambia solo lo suyo aunque otro agente guarde a la vez. */
  private async cambia(id: string, hace: (t: Guardada) => Partial<Guardada>): Promise<Guardada> { for (let i = 0; i < 30; i++) { const t = (await this.db.get<Guardada>(CASA, TANDAS, id))!, s = await this.db.compareAndSwap<Guardada>(CASA, TANDAS, id, { revision: t.revision }, { ...hace(t), revision: t.revision + 1 }); if (s) return s; } throw new AppError("Hay mucha gente cambiándolo a la vez. Prueba otra vez.", 409); }
  private async pinta(q: Quien, t: Guardada) { const sops = (await this.db.list<SOP>(q.owner, "sops", { limit: 1000 })).map((s) => ({ id: s.id, nombre: s.name })), quieta = t.versiones.every((v) => v.estado !== "trabajando"); return { id: t.id, revision: t.revision, archivo: t.archivo, partes: t.partes, versiones: t.versiones.map(({ vuelta: _, ...v }) => v), flujo: t.flujo, sops, puede: { montar: !q.agente && quieta && t.versiones.some((v) => v.estado === "lista"), cambiarFlujo: quieta } }; }
  async lee(q: Quien, archivo: string) {
    await this.deps.archivos.abre(q.owner, archivo); let t = await this.db.get<Guardada>(CASA, TANDAS, this.id(q, archivo)); if (!t || t.dueno !== q.owner) return null;
    if (t.versiones.some((v) => v.estado === "trabajando")) { if (Date.parse(t.tope) <= Date.now()) t = await this.cambia(t.id, (x) => ({ versiones: x.versiones.map((v) => v.estado === "trabajando" ? { ...v, estado: "fallo" as const, juicio: "Llegó a su hora de parar." } : v) })); else { const id = t.id; await this.deps.faenas.lanza(q, `tanda-${id}`, t.tope, (dentro) => this.trabaja(dentro, id)); } }
    return this.pinta(q, t);
  }
  async pide(q: Quien, archivo: string, agentes: Professional[]) {
    const a = await this.deps.archivos.abre(q.owner, archivo); if (!a.access || a.tipo !== "documento") throw new AppError("Por ahora solo se hacen versiones de documentos escritos en Agntia. Conviértelo antes.", 422); await this.deps.nucleo.exige(q, "borradores", [a.sitio]); for (const x of agentes) await this.deps.drive.permisos.exige(q.owner, x, [{ op: "leer", sitio: a.sitio }, { op: "borradores", sitio: a.sitio }]);
    const id = this.id(q, archivo), vieja = await this.db.get<Guardada>(CASA, TANDAS, id); if (vieja?.versiones.some((v) => v.estado === "trabajando") && Date.parse(vieja.tope) > Date.now()) throw new AppError("Ya están trabajando en este archivo", 409);
    const texto = toMarkdown((await this.deps.drive.doc(a.access)).doc), partes = apartados(texto, 6000).slice(0, 40).map((p, i) => ({ id: `p${i + 1}`, titulo: /^#{1,3} (.+)$/m.exec(p.texto)?.[1]?.slice(0, 120) ?? (i ? `Parte ${i + 1}` : a.nombre), original: p.texto })); if (!partes.length) throw new AppError("El documento está vacío", 422); if (partes.map((p) => p.original).join("").length < texto.replace(/\s/g, "").length * .9) throw new AppError("Es demasiado largo para hacer versiones de una vez. Pártelo en dos.", 422);
    const n = (vieja?.montajes ?? 0) + 1, repo = vieja?.repo ?? `tanda-${id}`; await this.deps.ramas.crea(q, { id: repo, nombre: a.nombre, nudos: [nudoDe("archivo", archivo)] }); await this.deps.ramas.sincroniza(q, repo);
    const nueva: Omit<Guardada, "revision"> = { id, dueno: q.owner, archivo, repo, partes, versiones: [...new Set(agentes)].map((x) => ({ agente: x, rama: `${x}-${n}`, estado: "trabajando" as const, nota: null, criterios: [], juicio: "", textos: {}, vuelta: 0 })), flujo: vieja?.flujo ?? { minima: 7, vueltas: 1, sops: {} }, tope: new Date(Date.now() + 40 * 60_000).toISOString(), montajes: n, at: new Date().toISOString() };
    if (vieja) await this.cambia(id, () => nueva); else await this.db.insertIfAbsent<Guardada>(CASA, TANDAS, { ...nueva, revision: 1 }); return this.lee(q, archivo);
  }
  async flujo(q: Quien, id: string, revision: number, flujo: Flujo) { soloPersona(q, "Cambiar cómo trabajan"); const t = await this.fila(q, id), s = t.revision === revision && t.versiones.every((v) => v.estado !== "trabajando") ? await this.db.compareAndSwap<Guardada>(CASA, TANDAS, id, { revision }, { flujo, revision: revision + 1 }) : null; if (!s) throw new AppError("Ha cambiado mientras tanto. Vuelve a mirarlo.", 409); return this.pinta(q, s); }
  /** Junta la parte elegida de cada agente en una propuesta. El original no cambia todavía. */
  async monta(q: Quien, id: string, revision: number, elegidas: Record<string, string>) {
    soloPersona(q, "Montar la versión final"); const t = await this.fila(q, id); if (t.revision !== revision) throw new AppError("Las versiones han cambiado mientras tanto. Vuelve a mirarlas.", 409);
    const texto = t.partes.map((p) => { const a = elegidas[p.id]; if (!a || a === "original") return p.original; const v = t.versiones.find((x) => x.agente === a && x.estado === "lista"); if (!v || v.textos[p.id] === undefined) throw new AppError(`${a} no tiene lista «${p.titulo}»`, 422); return v.textos[p.id]!; }).join("\n\n"), rama = `montaje-${Date.now().toString(36)}`, clave = nudoDe("archivo", t.archivo), nombre = (await this.deps.archivos.abre(q.owner, t.archivo)).nombre;
    await this.deps.ramas.abre(q, t.repo, rama); await this.deps.ramas.escribe(q, t.repo, rama, { [clave]: { nombre, contenido: { que: "documento", texto } } }, "Montó lo mejor de cada versión"); return { propuesta: await this.deps.ramas.propon(q, t.repo, rama, `Lo mejor de cada versión de «${nombre}»`.slice(0, 160)) };
  }
  private async trabaja(q: Quien, id: string) { const t = await this.fila(q, id); await porTandas(t.versiones.filter((v) => v.estado === "trabajando"), 3, (v) => this.hace(q, t, v.agente)); }
  private async hace(q: Quien, t: Guardada, agente: Professional) {
    const yo: Quien = { ...q, agente }, pon = (c: Partial<VersionAgente>) => this.cambia(t.id, (x) => ({ versiones: x.versiones.map((v) => v.agente === agente ? { ...v, ...c } : v) })), yoSoy = t.versiones.findIndex((v) => v.agente === agente), v = t.versiones[yoSoy]!;
    try {
      const suyos = t.flujo.sops[agente] ?? [], guias = (await Promise.all(suyos.map((s) => this.db.get<SOP>(q.owner, "sops", s)))).filter((s) => s !== null).map((s) => `${s.name}: ${s.steps.map((p) => p.title).join("; ")}`).join("\n"), revisa = t.versiones.find((x) => x.agente !== agente)?.agente ?? (agente === "laia" ? "marcos" : "laia"), indice = t.partes.map((p) => p.titulo).join(" · "); let pegas = "";
      for (let vuelta = v.vuelta; ; vuelta++) {
        const ahora = (await this.fila(q, t.id)).versiones.find((x) => x.agente === agente)!, textos: Record<string, string> = vuelta === ahora.vuelta && !pegas ? { ...ahora.textos } : {};
        for (const p of t.partes) if (textos[p.id] === undefined) { q.signal?.throwIfAborted(); textos[p.id] = await this.deps.pensar.texto(yo, "Mejoras una parte de un documento, en Markdown. Conserva todos los datos y el sentido. Devuelve solo esa parte.", `Tu enfoque: ${ENFOQUES[yoSoy % ENFOQUES.length]}.\nPartes del documento: ${indice}\n${guias ? `Sigue estos procedimientos:\n${fence(guias)}\n` : ""}\nParte «${p.titulo}»:\n${fence((pegas && ahora.textos[p.id]) || p.original)}${pegas ? `\n\nArregla esto:\n${fence(pegas)}` : ""}`) || p.original; await pon({ textos: { ...textos }, vuelta }); }
        const partes = t.partes.map((p) => ({ nombre: p.titulo, texto: textos[p.id]! })), n = await this.deps.juez.nota({ ...q, agente: revisa }, partes, "Mejorar este documento sin perder datos"); if (n.total !== null && n.total < t.flujo.minima && vuelta < t.flujo.vueltas) { pegas = [...n.mejorar, ...n.suspende.map((s) => `No llega en ${s}`)].join("\n") || n.juicio; if (pegas) { await pon({ nota: n.total, vuelta: vuelta + 1 }); continue; } }
        const nombre = (await this.deps.archivos.abre(q.owner, t.archivo)).nombre; await this.deps.ramas.abre(yo, t.repo, v.rama); await this.deps.ramas.escribe(yo, t.repo, v.rama, { [nudoDe("archivo", t.archivo)]: { nombre, contenido: { que: "documento", texto: partes.map((p) => p.texto).join("\n\n") } } }, `La versión de ${agentName(agente)}`);
        await pon({ estado: "lista", nota: n.total, criterios: n.criterios.flatMap((c) => c.nota === null ? [] : [{ nombre: c.nombre, nota: c.nota }]), juicio: [n.juicio, n.aviso].filter(Boolean).join(" ") }); return;
      }
    } catch (e) { if (!q.signal?.aborted) await pon({ estado: "fallo", juicio: porQue(e) }); }
  }
}
