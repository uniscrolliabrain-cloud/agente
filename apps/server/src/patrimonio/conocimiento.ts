// CONOCIMIENTO_V1 - saca ideas, decisiones, conceptos y tareas de una conversación o de un archivo, cada una con la frase exacta de la que sale.
//
// Todo queda como propuesta. Lo que el modelo diga sin una frase que de verdad esté en el original, se tira.
import { z } from "zod";
import { AppError } from "../errors.ts";
import { llano } from "../../../../packages/domain/src/ficha-archivo.ts";
import { CLASES, type Prueba } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import { nudoDe, parteNudo, type Pieza } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Evidencia } from "./evidencia.ts";
import type { Nucleo, Quien } from "./nucleo.ts";
import { conAgente, fence, type Pensar } from "./pensar.ts";
import { uuidDe } from "./ramas.ts";
import type { Red } from "./red.ts";
import type { Archivos } from "../espacio/archivos.ts";

const SALE = ["idea", "concepto", "decision", "propuesta", "tarea", "pregunta", "riesgo", "requisito", "hecho", "proyecto"] as const;
const corto = (n: number) => z.string().trim().max(n).catch(""), sale = z.object({
  cosas: z.array(z.object({ clave: z.string().max(40), clase: z.enum(SALE), nombre: z.string().trim().min(2).max(200), texto: corto(2000), cita: z.string().trim().min(4).max(600), definicion: corto(1000), alias: z.array(z.string().max(100)).max(10).catch([]), responsable: corto(100), fecha: corto(40), motivo: corto(600), alternativas: z.array(z.string().max(300)).max(8).catch([]) }).nullable().catch(null)).max(60).transform((xs) => xs.filter((x) => x !== null)),
  uniones: z.array(z.object({ de: z.string().max(40), clase: z.enum(CLASES), a: z.string().max(40), por: z.string().trim().min(3).max(300) }).nullable().catch(null)).max(60).catch([]).transform((xs) => xs.filter((x) => x !== null)),
});
const PIDE = `Lees una conversación o un documento y sacas solo lo que merece la pena guardar para la empresa: ideas, conceptos con su definición, decisiones, propuestas, tareas, preguntas sin contestar, riesgos, requisitos, hechos y proyectos.
Forma: {"cosas":[{"clave":"c1","clase":"${SALE.join("|")}","nombre":string,"texto":string,"cita":string,"definicion":string,"alias":string[],"responsable":string,"fecha":string,"motivo":string,"alternativas":string[]}],"uniones":[{"de":"c1","clase":"${CLASES.join("|")}","a":"c2","por":string}]}.
«cita» es una frase copiada tal cual, sin cambiar ni una letra. «decision» es solo lo que alguien dijo que se hace; si solo se habló, es «idea» o «propuesta». Pon lo que se descartó en «alternativas» y el porqué en «motivo». Deja vacío lo que no se diga. Si no hay nada que guardar, devuelve listas vacías.`;
export class Conocimiento {
  constructor(private readonly deps: { nucleo: Nucleo; red: Red; evidencia: Evidencia; pensar: Pensar; archivos: Archivos }) {}
  private async partes(q: Quien, nudo: string, solo?: readonly string[]): Promise<{ nombre: string; textos: string[] }> {
    const p = parteNudo(nudo);
    if (p?.clase === "chat") {
      const { titulo, mensajes } = await this.deps.red.mensajes(q, p.id);
      if (solo?.length) {
        const pide = new Set(solo), hay = new Set(mensajes.map((m) => m.id));
        if (solo.some((id) => !hay.has(id))) throw new AppError("Uno de los mensajes ya no está en la conversación.", 422);
        return { nombre: titulo, textos: junta(mensajes.filter((m) => pide.has(m.id)).map((m) => `[${m.at.slice(0, 16)}] ${m.quien}: ${m.texto}`)) };
      }
      return { nombre: titulo, textos: junta(mensajes.map((m) => `[${m.at.slice(0, 16)}] ${m.quien}: ${m.texto}`)) };
    }
    if (p?.clase !== "archivo") throw new AppError("Solo se puede sacar conocimiento de una conversación o de un archivo", 422);
    const a = await this.deps.archivos.abre(q.owner, p.id); if (q.agente) await this.deps.nucleo.deps.permisos.exige(q.owner, q.agente, [{ op: "leer", sitio: a.sitio }]);
    const { trozos, aviso } = await this.deps.evidencia.trozos(q, a, true); if (!trozos.length) throw new AppError(aviso || "No tiene texto que se pueda leer", 422); return { nombre: a.nombre, textos: junta(trozos.map((t) => t.texto)) };
  }
  /** Repetirlo sobre lo mismo no duplica. */
  async extrae(quien: Quien, nudo: string, soloMensajes?: readonly string[]): Promise<{ propuestas: Pieza[]; uniones: number; sin_prueba: number; ya_estaban: number; sin_leer: number }> {
    const q = conAgente(quien), { nucleo, pensar, evidencia } = this.deps; await nucleo.exige(q, "relacionar"); const { nombre, textos } = await this.partes(q, nudo, soloMensajes), propuestas: Pieza[] = []; let sin = 0, ya = 0, uniones = 0; const elegidos = soloMensajes?.length ? new Set(soloMensajes) : null;
    for (const t of textos.slice(0, 12)) {
      const r = await pensar.json(q, PIDE, `Viene de «${nombre}»:\n${fence(t)}`, sale), de = new Map<string, { nudo: string; prueba: Prueba }>();
      for (const x of r.cosas) {
        const prueba = await evidencia.prueba(q, nudo, x.cita);
        // Un trozo de chat solo puede citar los mensajes elegidos: una cita de otro mensaje no vale aquí.
        if (!prueba || (elegidos && prueba.mensaje !== undefined && !elegidos.has(prueba.mensaje))) { sin++; continue; }
        const id = uuidDe(`${q.owner}|${nudo}|${x.clase}|${llano(x.nombre)}`), antes = await nucleo.pieza(q, id).catch(() => null);
        // En el vocabulario, otro nombre de algo que ya existe no crea otro concepto.
        const mismo = !antes && x.clase === "concepto" ? (await nucleo.piezas(q, { clases: ["concepto"] })).find((p) => [p.nombre, ...(p.datos.alias ?? [])].some((n) => llano(n) === llano(x.nombre))) : undefined;
        if (antes || mismo) { ya++; de.set(x.clave, { nudo: nudoDe("pieza", (antes ?? mismo)!.id), prueba }); if (mismo) { await nucleo.une(q, { de: nudoDe("pieza", mismo.id), clase: "sale_de", a: nudo, por: "También se nombra aquí", confianza: .8, pruebas: [prueba], modelo: "modelo de lenguaje" }); uniones++; } continue; }
        const datos = Object.fromEntries(Object.entries({ definicion: x.definicion, alias: x.alias, responsable: x.responsable, fecha: x.fecha, motivo: x.motivo, alternativas: x.alternativas }).filter(([, v]) => v.length)), p = await nucleo.crea(q, { id, clase: x.clase, nombre: x.nombre, texto: x.texto, pruebas: [prueba], datos });
        propuestas.push(p); de.set(x.clave, { nudo: nudoDe("pieza", p.id), prueba });
      }
      for (const u of r.uniones) { const a = de.get(u.de), b = de.get(u.a); if (a && b && a.nudo !== b.nudo) { await nucleo.une(q, { de: a.nudo, clase: u.clase, a: b.nudo, por: u.por, confianza: .6, pruebas: [a.prueba, b.prueba], modelo: "modelo de lenguaje" }); uniones++; } }
    }
    return { propuestas, uniones, sin_prueba: sin, ya_estaban: ya, sin_leer: Math.max(0, textos.length - 12) };
  }
  /** El vocabulario de la empresa: qué significa cada cosa, sus otros nombres y a cuál sustituye. */
  async vocabulario(q: Quien, texto?: string) {
    const xs = await this.deps.nucleo.piezas(q, { clases: ["concepto"], ...(texto ? { texto } : {}) }), porNombre = new Map<string, Pieza[]>(); for (const p of xs) if (p.estado !== "rechazada" && p.estado !== "obsoleta") for (const n of new Set([p.nombre, ...(p.datos.alias ?? [])].map(llano))) porNombre.set(n, [...(porNombre.get(n) ?? []), p]);
    return { conceptos: xs, chocan: [...porNombre].filter(([, ps]) => ps.length > 1).map(([nombre, ps]) => ({ nombre, piezas: ps.map((p) => ({ id: p.id, nombre: p.nombre, definicion: p.datos.definicion ?? "", ambito: p.ambito.tipo })) })) };
  }
}
/** Trozos en paquetes que caben en una lectura. */
function junta(xs: string[], max = 24_000): string[] { const out: string[] = []; let va = ""; for (const x of xs) { if (va && va.length + x.length > max) { out.push(va); va = ""; } va += (va ? "\n\n" : "") + x.slice(0, max); } if (va) out.push(va); return out; }
