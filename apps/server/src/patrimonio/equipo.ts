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
import { CLASES_PIEZA, type Contenido } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Busca } from "./busca.ts";
import type { Evaluacion, Juez } from "./juez.ts";
import { CASA, soloPersona, type Nucleo, type Quien } from "./nucleo.ts";
import { Faenas, fence, porQue, porTandas, type Pensar } from "./pensar.ts";
import type { Escritura, Ramas } from "./ramas.ts";

const ENCARGOS = "patrimonio-encargos", VERSIONES = "patrimonio-versiones", DOCS = 14, DURA = 45 * 60_000;
export const ENFOQUES = ["lo más sencillo que funcione y se pueda usar mañana", "lo más completo, sin dejar huecos", "pensado desde quien lo va a usar cada día", "pensado para el control, la seguridad y las pruebas", "pensado para crecer y reutilizarse en otros casos", "lo más barato de mantener", "distinto a lo habitual, con una idea propia", "como lo haría el mejor de su sector"] as const;
const corto = (n: number) => z.string().trim().max(n).catch("");
const plan = z.object({
  resumen: corto(2000), carpetas: z.array(z.string().trim().min(1).max(300)).max(40).catch([]),
  documentos: z.array(z.object({ clave: z.string().trim().min(1).max(60), carpeta: corto(300), nombre: z.string().trim().min(1).max(160), para: corto(800) })).max(DOCS).catch([]),
  conocimiento: z.array(z.object({ clave: z.string().trim().min(1).max(60), clase: z.enum(CLASES_PIEZA), nombre: z.string().trim().min(1).max(200), texto: corto(3000), responsable: corto(100), definicion: corto(800), pasos: z.array(z.string().trim().min(3).max(600)).max(40).catch([]) })).max(40).catch([]),
  uniones: z.array(z.object({ de: z.string().max(60), clase: z.enum(CLASES), a: z.string().max(60), por: z.string().trim().min(3).max(300) })).max(80).catch([]),
  permisos: z.array(z.object({ en: z.string().max(300), quien: z.enum(["todos", ...PROFESSIONALS]), permisos: z.partialRecord(z.enum(["ver", "leer", "editar", "crear", "organizar", "papelera"]), z.enum(["si", "preguntar", "no"])) })).max(20).catch([]),
}).refine((p) => p.documentos.length + p.conocimiento.length > 0);
type Plan = z.output<typeof plan>;
export interface Papeles { investiga: Professional; escribe: Professional[]; revisa: Professional; junta: Professional }
export interface Encargo { id: string; dueno: string; pedido: string; forma: "enfoques" | "equipo"; repo: string; estado: "trabajando" | "lista" | "parada" | "elegida"; minima: number; vueltas: number; base: string[]; tope: string; at: string; aviso: string; elegida?: string; version: number }
type Fase = "investigar" | "planear" | "escribir" | "revisar" | "juntar" | "puntuar" | "lista" | "fallo";
export interface Version { id: string; encargo: string; dueno: string; agente: Professional; rama: string; enfoque: string; papeles: Papeles; fase: Fase; vuelta: number; material: string; plan: Plan | null; escritos: string[]; pegas: string; nota: Evaluacion | null; propuesta: string; fallo: string; cambiado: string }

export class Equipo {
  constructor(private readonly deps: { nucleo: Nucleo; ramas: Ramas; busca: Busca; pensar: Pensar; juez: Juez; faenas: Faenas; avisa: (owner: string, titulo: string, texto: string, clave: string) => Promise<unknown> }) {}
  private get db() { return this.deps.nucleo.db; }
  async encarga(q: Quien, x: { id?: string | undefined; pedido: string; forma?: "enfoques" | "equipo" | undefined; agentes?: Professional[] | undefined; papeles?: Partial<Papeles> | undefined; minima?: number | undefined; vueltas?: number | undefined; nudos?: string[] | undefined }): Promise<ReturnType<Equipo["mira"]>> {
    await this.deps.nucleo.exige(q, "borradores"); await this.deps.nucleo.exige(q, "evaluar"); const forma = x.forma ?? "enfoques", id = x.id ?? randomUUID(), ya = await this.db.get<Encargo>(CASA, ENCARGOS, id); if (ya) return this.mira(q, id);
    if (await this.deps.pensar.lleno(q.tenantId)) throw new AppError("Hoy ya se ha llegado al tope de uso de la inteligencia. Mañana sigue.", 429);
    const agentes = [...new Set(x.agentes?.length ? x.agentes : PROFESSIONALS.slice(0, 5))].slice(0, 8), repo = await this.deps.ramas.crea(q, { id: `encargo-${id}`, nombre: x.pedido.slice(0, 120), nudos: x.nudos ?? [] }), at = new Date().toISOString();
    const e: Encargo = { id, dueno: q.owner, pedido: x.pedido, forma, repo: repo.id, estado: "trabajando", minima: x.minima ?? 7, vueltas: Math.min(3, x.vueltas ?? 1), base: x.nudos ?? [], tope: new Date(Date.now() + DURA).toISOString(), at, aviso: "", version: 1 };
    const otro = (a: Professional, n = 1) => agentes[(agentes.indexOf(a) + n) % agentes.length] ?? PROFESSIONALS.find((p) => p !== a)!, distinto = (a: Professional) => { const b = otro(a); return b === a ? PROFESSIONALS.find((p) => p !== a)! : b; };
    const vs = forma === "equipo" ? [{ agente: x.papeles?.junta ?? agentes[0]!, enfoque: "el mejor resultado entre todos", papeles: { investiga: x.papeles?.investiga ?? agentes[0]!, escribe: x.papeles?.escribe?.length ? x.papeles.escribe : agentes.slice(1, 4).length ? agentes.slice(1, 4) : [agentes[0]!], revisa: x.papeles?.revisa ?? distinto(agentes.at(-1)!), junta: x.papeles?.junta ?? agentes[0]! } }] : agentes.map((a, i) => ({ agente: a, enfoque: ENFOQUES[i % ENFOQUES.length]!, papeles: { investiga: a, escribe: [a], revisa: distinto(a), junta: a } }));
    for (const v of vs) await this.db.insertIfAbsent<Version>(CASA, VERSIONES, { id: `${id}~${v.agente}`, encargo: id, dueno: q.owner, agente: v.agente, rama: forma === "equipo" ? "equipo" : `version-${v.agente}`, enfoque: v.enfoque, papeles: v.papeles, fase: "investigar", vuelta: 0, material: "", plan: null, escritos: [], pegas: "", nota: null, propuesta: "", fallo: "", cambiado: at });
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
      versiones: orden.map((v) => ({ id: v.id, agente: v.agente, nombre: agentName(v.agente), rama: v.rama, enfoque: v.enfoque, papeles: v.papeles, fase: v.fase, vuelta: v.vuelta, resumen: v.plan?.resumen ?? "", tiene: { documentos: v.plan?.documentos.map((d) => d.nombre) ?? [], conocimiento: v.plan?.conocimiento.map((c) => c.nombre) ?? [], carpetas: v.plan?.carpetas ?? [] }, nota: v.nota, propuesta: v.propuesta, fallo: v.fallo })) };
  }
  private async cierra(e: Encargo, estado: Encargo["estado"], aviso: string): Promise<Encargo> { return await this.db.compareAndSwap<Encargo>(CASA, ENCARGOS, e.id, { version: e.version }, { estado, aviso, version: e.version + 1 }) ?? (await this.db.get<Encargo>(CASA, ENCARGOS, e.id))!; }
  async para(q: Quien, id: string) { const e = await this.fila(q, id); if (e.estado === "trabajando") await this.cierra(e, "parada", "Lo has parado. Lo hecho está guardado."); return this.mira(q, id); }
  /** Elegir abre su propuesta. Se une con el sí de siempre, viendo antes qué cambia. */
  async elige(q: Quien, id: string, version: string) { soloPersona(q, "Elegir una versión"); const e = await this.fila(q, id), v = (await this.versiones(id)).find((x) => x.id === version); if (!v?.propuesta) throw new AppError("Esa versión no está terminada", 409); if (e.estado === "trabajando") throw new AppError("Todavía están trabajando. Espera o páralo antes.", 409); await this.db.compareAndSwap<Encargo>(CASA, ENCARGOS, id, { version: e.version }, { estado: "elegida", elegida: version, version: e.version + 1 }); return { propuesta: v.propuesta }; }

  // ---- el trabajo
  private async trabaja(q: Quien, id: string) {
    await porTandas(await this.versiones(id), 3, async (v) => { if (v.fase !== "lista" && v.fase !== "fallo") await this.hace(q, id, v); });
    const e = (await this.db.get<Encargo>(CASA, ENCARGOS, id))!; if (e.estado !== "trabajando") return; const vs = await this.versiones(id), bien = vs.filter((v) => v.fase === "lista").length;
    await this.cierra(e, bien ? "lista" : "parada", bien ? bien < vs.length ? `${vs.length - bien} no han podido terminar.` : "" : "Ninguna versión ha podido terminar."); await this.deps.avisa(e.dueno, bien ? "Ya puedes elegir" : "El encargo no ha salido", `${e.pedido.slice(0, 120)}: ${bien ? `${bien} ${bien === 1 ? "versión lista" : "versiones listas"} en Patrimonio.` : "mira qué ha pasado en Patrimonio."}`, `encargo:${id}`);
  }
  private async hace(q: Quien, id: string, desde: Version) {
    let v = desde; const { pensar, ramas, juez, busca } = this.deps, como = (a: Professional): Quien => ({ ...q, agente: a }), guarda = async (c: Partial<Version>) => { v = { ...v, ...c, cambiado: new Date().toISOString() }; await this.db.put(CASA, VERSIONES, v); };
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
          const p = await pensar.json(como(v.papeles.junta), `Diseñas el conjunto entero: carpetas, documentos, conocimiento, procedimientos, uniones y permisos. Forma: {"resumen":string,"carpetas":["Carpeta/Dentro"],"documentos":[{"clave":"d1","carpeta":"Carpeta/Dentro","nombre":string,"para":"qué tiene que contener"}],"conocimiento":[{"clave":"k1","clase":"${CLASES_PIEZA.join("|")}","nombre":string,"texto":string,"responsable":string,"definicion":string,"pasos":string[]}],"uniones":[{"de":"d1","clase":"${CLASES.join("|")}","a":"k1","por":string}],"permisos":[{"en":"Carpeta/Dentro","quien":"todos|${PROFESSIONALS.join("|")}","permisos":{"leer":"si|preguntar|no","editar":"si|preguntar|no"}}]}. Hasta ${DOCS} documentos. Los procedimientos son conocimiento de clase «sop» con sus «pasos». Pone permisos solo si el encargo lo pide. No escribas los documentos todavía.`, `${encargo}\n\nLo investigado:\n${fence(v.material)}${v.pegas ? `\n\nLo que hay que arreglar de la vuelta anterior:\n${fence(v.pegas)}${v.plan ? `\n\nEl plan anterior:\n${fence(JSON.stringify(v.plan))}` : ""}` : ""}`, plan);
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
    const cosas: Record<string, Escritura | null> = {}, dir = (c: string) => `nuevo:c:${c.split("/").map((x) => x.trim()).filter(Boolean).join("/")}`.slice(0, 280), nudo = (k: string) => p.documentos.some((d) => d.clave === k) ? claveDoc(k) : p.conocimiento.some((c) => c.clave === k) ? `nuevo:k:${k}` : null, pon = (k: string, nombre: string, contenido: Contenido) => { cosas[k] = { nombre, contenido }; };
    for (const c of p.carpetas) pon(dir(c), c, { que: "carpeta" });
    for (const k of p.conocimiento) pon(`nuevo:k:${k.clave}`, k.nombre, { que: "pieza", clase: k.clase, texto: k.texto, estado: "propuesta", pruebas: [], datos: { ...(k.responsable ? { responsable: k.responsable } : {}), ...(k.definicion ? { definicion: k.definicion } : {}), ...(k.pasos.length ? { pasos: k.pasos } : {}) } });
    p.uniones.forEach((u) => { const de = nudo(u.de), a = nudo(u.a); if (de && a && de !== a) pon(`nuevo:u:${u.de}-${u.clase}-${u.a}`, u.por.slice(0, 80), { que: "relacion", de, clase: u.clase, a, por: u.por, confianza: .7, pruebas: [] }); });
    for (const x of p.permisos) if (p.carpetas.some((c) => dir(c) === dir(x.en))) pon(`nuevo:p:${x.en}-${x.quien}`.slice(0, 280), `${x.quien} en ${x.en}`, { que: "permiso", en: dir(x.en), quien: x.quien, permisos: x.permisos });
    const hay = new Set(Object.keys((await this.deps.ramas.lee(q, repo, rama)).foto)); if (viejo) for (const k of hay) if (k.startsWith("nuevo:") && !cosas[k] && !p.documentos.some((d) => claveDoc(d.clave) === k)) cosas[k] = null;
    if (Object.keys(cosas).length) await this.deps.ramas.escribe(q, repo, rama, cosas, viejo ? "Rehízo el plan" : "Hizo el plan");
  }
  private async partes(q: Quien, repo: string, rama: string) { return (await this.deps.ramas.lee(q, repo, rama)).cosas.filter((c) => c.contenido).map((c) => { const x = c.contenido!; return { nombre: c.nombre, texto: x.que === "documento" ? x.texto : x.que === "pieza" ? `${x.clase}. ${x.texto} ${x.datos.definicion ?? ""} ${x.datos.responsable ? `Responsable: ${x.datos.responsable}.` : ""}\n${(x.datos.pasos ?? []).map((p, i) => `${i + 1}. ${p}`).join("\n")}` : x.que === "relacion" ? `Unión (${x.clase}): ${x.por}` : x.que === "permiso" ? `Permiso para ${x.quien}: ${JSON.stringify(x.permisos)}` : x.que }; }); }
}
const claveDoc = (k: string) => `nuevo:d:${k}`, ruta = (carpeta: string, nombre: string) => [...carpeta.split("/").map((x) => x.trim()).filter(Boolean), nombre.replaceAll("/", "-")].join("/");
