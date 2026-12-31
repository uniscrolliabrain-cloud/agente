// EXPEDIENTES_V1 - junta lo que tiene que ver con algo en apartados que se guardan: por temas, por personas, por tiempo o como mesa de trabajo. No copia nada.
import { z } from "zod";
import { AppError } from "../errors.ts";
import { NOMBRE_CLASE, nudoDe, parteNudo, type Pieza, type Seccion, type Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Mapa } from "../../../../packages/domain/src/patrimonio/mapa.ts";
import type { Busca } from "./busca.ts";
import { nudosDe, type Nucleo, type Quien } from "./nucleo.ts";
import { fence, type Pensar } from "./pensar.ts";
import type { Panorama, Red } from "./red.ts";
import type { Repasos } from "./repasos.ts";

export const FORMAS = ["dossier", "carpetas", "temas", "personas", "empresas", "tiempo", "ideas"] as const;
export type Forma = (typeof FORMAS)[number];
export class Expedientes {
  constructor(private readonly deps: { nucleo: Nucleo; red: Red; busca: Busca; repasos: Repasos; pensar: Pensar }) {}
  /** Lo que tiene que ver: lo que se diga, lo que rodea a algo, o lo que salga al buscar. */
  private async material(q: Quien, p: Panorama, x: { sobre?: string | undefined; pedido?: string | undefined; nudos?: string[] | undefined }): Promise<string[]> {
    const out = new Set((x.nudos ?? []).filter((n) => p.tarjetas.has(n))); if (x.sobre) { const e = await this.deps.red.explora(q, { nudo: x.sobre, saltos: 2, tope: 150 }, p); for (const n of e.nudos) out.add(n.nudo); } if (x.pedido) for (const h of (await this.deps.busca.busca(q, { texto: x.pedido, tope: 60 }, p)).hay) out.add(h.nudo); return [...out].filter((n) => !["capacidad", "etiqueta"].includes(p.tarjetas.get(n)!.clase));
  }
  async monta(q: Quien, x: { id?: string | undefined; nombre: string; forma?: Forma | undefined; clase?: "expediente" | "coleccion" | "mesa" | undefined; sobre?: string | undefined; pedido?: string | undefined; nudos?: string[] | undefined; pensar?: boolean | undefined }): Promise<Pieza> {
    const p = await this.deps.red.panorama(q), ns = await this.material(q, p, x), forma = x.forma ?? "dossier", ts = ns.map((n) => p.tarjetas.get(n)!); let secciones: Seccion[];
    if (forma === "tiempo") { const m = new Map<string, string[]>(); for (const t of ts.filter((y) => y.at).sort((a, b) => a.at!.localeCompare(b.at!))) { const k = t.at!.slice(0, 7); m.set(k, [...(m.get(k) ?? []), t.nudo]); } secciones = [...m].map(([titulo, nudos]) => ({ titulo, nudos })); }
    else if (forma === "dossier" || forma === "ideas") { const m = new Map<string, Tarjeta[]>(); for (const t of ts) if (forma === "dossier" || t.clase === "pieza") m.set(t.que, [...(m.get(t.que) ?? []), t]); secciones = [...m].map(([titulo, y]) => ({ titulo, nudos: y.map((t) => t.nudo) })); }
    else { interface R { nombre: string; cosas: Tarjeta[]; ramas: R[] } const v = await this.deps.red.vista(q, forma, { nudos: [...ns, ...ns.flatMap((n) => forma === "carpetas" ? this.arriba(p, n) : [])] }, p), hace = (r: R): Seccion => ({ titulo: r.nombre, nudos: r.cosas.map((t) => t.nudo), ...(r.ramas.length ? { secciones: r.ramas.map(hace) } : {}) }); secciones = ("ramas" in v ? v.ramas as R[] : []).map(hace); }
    let texto = x.pedido ?? ""; if (x.pensar && ts.length) texto = await this.deps.pensar.texto(q, "Escribes la entrada de un expediente: qué hay, qué se ha decidido, qué falta y qué no cuadra, en menos de 250 palabras.", `Sobre: ${x.nombre}. ${x.pedido ?? ""}\n\n${fence(ts.slice(0, 80).map((t) => `${t.que} «${t.nombre}»${t.estado ? ` (${t.estado})` : ""}: ${t.dice}`).join("\n").slice(0, 30_000))}`);
    return this.deps.nucleo.crea(q, { id: x.id, clase: x.clase ?? "expediente", nombre: x.nombre, texto, datos: { secciones, perspectiva: forma, ...(x.pedido ? { pedido: x.pedido } : {}) } });
  }
  private arriba(p: Panorama, n: string): string[] { const out: string[] = []; for (let a = p.archivos.get(parteNudo(n)?.id ?? "")?.access?.node.parent, i = 0; a && i < 40; i++) { out.push(`archivo:drive:${a}`); a = p.archivos.get(`drive:${a}`)?.access?.node.parent ?? null; } return out; }
  /** Pone o quita algo de un apartado. El original sigue en su sitio y puede estar en muchos a la vez. */
  async coloca(q: Quien, x: { pieza: string; nudo: string; seccion?: string | undefined; quitar?: boolean | undefined }): Promise<Pieza> {
    const y = await this.deps.nucleo.pieza(q, x.pieza); if (!["expediente", "coleccion", "mesa", "proyecto"].includes(y.clase)) throw new AppError(`Un ${NOMBRE_CLASE[y.clase].toLowerCase()} no guarda cosas dentro`, 422); if (!x.quitar && !(await this.deps.red.panorama(q, [x.nudo])).tarjetas.has(x.nudo)) throw new AppError("Eso no existe o no tienes acceso", 404);
    const ss = y.datos.secciones ?? [], fuera = (s: Seccion): Seccion => ({ ...s, nudos: s.nudos.filter((n) => n !== x.nudo), ...(s.secciones ? { secciones: s.secciones.map(fuera) } : {}) }), titulo = x.seccion || ss[0]?.titulo || "Todo"; let nuevas: Seccion[];
    if (x.quitar) nuevas = x.seccion ? ss.map((s) => s.titulo === x.seccion ? fuera(s) : s) : ss.map(fuera); else nuevas = ss.some((s) => s.titulo === titulo) ? ss.map((s) => s.titulo === titulo && !s.nudos.includes(x.nudo) ? { ...s, nudos: [...s.nudos, x.nudo] } : s) : [...ss, { titulo, nudos: [x.nudo] }]; return this.deps.nucleo.cambia(q, y.id, y.version, { datos: { secciones: nuevas } }, x.quitar ? "Sacó algo" : "Puso algo");
  }
  /** Todo lo de un trabajo en un sitio: archivos, chats, decisiones, propuestas, lo oficial, lo que falta y sus pruebas. */
  async mesa(q: Quien, id: string) {
    const y = await this.deps.nucleo.pieza(q, id), p = await this.deps.red.panorama(q), suyos = nudosDe(y.datos.secciones), puestos = new Set(suyos.filter((n) => p.tarjetas.has(n))), cerca = p.uniones.filter((r) => r.autor.clase !== "sistema" && (puestos.has(r.de) || puestos.has(r.a))), ts = [...puestos].map((n) => p.tarjetas.get(n)!), piezas = [...new Set([...puestos, ...cerca.flatMap((r) => [r.de, r.a])])].flatMap((n) => { const z = parteNudo(n); return z?.clase === "pieza" ? p.piezas.get(z.id) ?? [] : []; }), tarj = (zs: Pieza[]) => zs.map((z) => p.tarjetas.get(nudoDe("pieza", z.id))!);
    const nudos = [...puestos, nudoDe("pieza", id)]; return { pieza: y, secciones: this.deps.red.pinta(p, y.datos.secciones), archivos: ts.filter((t) => t.clase === "archivo"), chats: ts.filter((t) => t.clase === "chat"), procedimientos: ts.filter((t) => t.clase === "sop"), decisiones: tarj(piezas.filter((z) => z.clase === "decision")), propuestas: tarj(piezas.filter((z) => ["propuesta", "en_revision"].includes(z.estado))), aceptado: tarj(piezas.filter((z) => z.estado === "aceptada" && !["mesa", "mapa"].includes(z.clase))), mapas: tarj(piezas.filter((z) => z.clase === "mapa")), uniones: cerca.map((r) => ({ id: r.id, de: p.tarjetas.get(r.de), clase: r.clase, a: p.tarjetas.get(r.a), por: r.por, estado: r.estado, confianza: r.confianza, pruebas: r.pruebas })), evidencias: piezas.flatMap((z) => z.pruebas.map((w) => ({ de: z.nombre, prueba: w }))).slice(0, 200), huecos: await this.deps.repasos.descubre(q, { solo: nudos, que: ["hueco", "contradice", "sin_prueba", "obsoleto"] }, p), tiempo: ((v) => "sucesos" in v ? v.sucesos : [])(await this.deps.red.vista(q, "tiempo", { nudos }, p)) };
  }
  /** Un mapa a partir de lo que hay: cada cosa en su sitio y las uniones que ya existen. Después se cambia a mano. */
  async mapaDe(q: Quien, x: { id?: string | undefined; nombre: string; sobre?: string | undefined; pedido?: string | undefined; nudos?: string[] | undefined }): Promise<Pieza> {
    const p = await this.deps.red.panorama(q), ns = (await this.material(q, p, x)).slice(0, 80); if (!ns.length) throw new AppError("No encuentro nada con lo que hacer el mapa", 422); const pos = new Map(ns.map((n, i) => { const vuelta = i ? Math.ceil((Math.sqrt(1 + 4 * i / 3) - 1) / 2) : 0, en = i - 3 * vuelta * (vuelta - 1) - 1, a = vuelta ? en / (6 * vuelta) * Math.PI * 2 : 0; return [n, { x: Math.round(Math.cos(a) * vuelta * 260), y: Math.round(Math.sin(a) * vuelta * 170) }]; }));
    const mapa: Mapa = { nodos: ns.map((n, i) => ({ id: `n${i}`, clase: "activo", dice: n, ...pos.get(n)!, ancho: 200, alto: 80 })), lineas: p.uniones.filter((r) => pos.has(r.de) && pos.has(r.a) && r.estado !== "rechazada").slice(0, 300).map((r) => ({ id: r.id, de: `n${ns.indexOf(r.de)}`, a: `n${ns.indexOf(r.a)}`, dice: r.clase.replaceAll("_", " ") })) }; return this.deps.nucleo.crea(q, { id: x.id, clase: "mapa", nombre: x.nombre, texto: x.pedido ?? "", datos: { mapa: { ...mapa, lineas: [...new Map(mapa.lineas.map((l) => [l.id, l])).values()] } } });
  }
}
export const esquemaMapa = z.object({ nodos: z.array(z.object({ id: z.string().min(1).max(200), clase: z.enum(["nota", "activo", "enlace", "grupo"]), dice: z.string().max(10_000), x: z.number().finite().transform(Math.round), y: z.number().finite().transform(Math.round), ancho: z.number().min(10).max(4000), alto: z.number().min(10).max(4000), color: z.string().max(10).optional() })).max(1500), lineas: z.array(z.object({ id: z.string().min(1).max(200), de: z.string().max(200), a: z.string().max(200), dice: z.string().max(200).optional() })).max(1500) });
