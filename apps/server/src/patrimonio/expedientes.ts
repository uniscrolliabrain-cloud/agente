// EXPEDIENTES_V1 - junta lo que tiene que ver con algo en apartados que se guardan: por temas, por personas, por tiempo o como mesa de trabajo. No copia nada; lo reorganizado se pone al día cuando entra algo nuevo.
import { z } from "zod";
import { AppError } from "../errors.ts";
import { llano } from "../../../../packages/domain/src/ficha-archivo.ts";
import { NOMBRE_CLASE, nudoDe, parteNudo, type Ambito, type Pieza, type Seccion, type Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Mapa } from "../../../../packages/domain/src/patrimonio/mapa.ts";
import { uuidDe } from "./ramas.ts";
import { sha } from "./evidencia.ts";
import type { Busca } from "./busca.ts";
import { CASA, PIEZAS, nudosDe, type Nucleo, type Quien } from "./nucleo.ts";
import { fence, type Pensar } from "./pensar.ts";
import type { Panorama, Red } from "./red.ts";
import type { Repasos } from "./repasos.ts";

export const FORMAS = ["dossier", "carpetas", "temas", "personas", "empresas", "tiempo", "ideas"] as const;
export type Forma = (typeof FORMAS)[number];
/** Un vigía recuerda una wiki o un mapa reorganizado: con qué se hizo, cuándo se revisó y cómo quedó lo automático. */
export const VIGIAS = "patrimonio-vigias";
export interface Vigia {
  id: string; owner: string; nombre: string; sobre?: string; pedido?: string; nudos?: string[]; forma: Forma; como: "wiki" | "mapa" | "ambos"; pensar?: boolean; ambito?: Ambito; perspectiva?: string; clases?: string[]; estados?: string[];
  wikiId?: string; mapaId?: string; autoWiki?: Seccion[]; huella: string; at: string;
}
const igualAmbito = (a: Ambito, b: Ambito) => JSON.stringify(a) === JSON.stringify(b);
/** Texto con las claves en orden: así dos cosas iguales se comparan aunque la base devuelva las claves en otro orden. */
const estable = (v: unknown): string => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b))) : x);
/** Quita de unos apartados lo que ya no toca; si un apartado se queda sin nada, desaparece. */
const filtra = (ss: readonly Seccion[], fuera: (n: string) => boolean): Seccion[] =>
  ss.map((s) => ({ ...s, nudos: s.nudos.filter((n) => !fuera(n)), ...(s.secciones ? { secciones: filtra(s.secciones, fuera) } : {}) }))
    .filter((s) => s.nudos.length || (s.secciones?.length ?? 0) || Boolean(s.dice));
const nombreMapa = (nombre: string) => `Mapa de ${nombre}`.slice(0, 200);
/** La vista sin mapas ni wikis reorganizadas: no son material de otra wiki ni sirven de puente entre cosas. */
const sinGeneradas = (p: Panorama): Panorama => {
  const fuera = new Set([...p.piezas.values()].filter((y) => y.clase === "mapa" || y.datos.generado).map((y) => nudoDe("pieza", y.id)));
  if (!fuera.size) return p;
  return { ...p, tarjetas: new Map([...p.tarjetas].filter(([n]) => !fuera.has(n))), uniones: p.uniones.filter((r) => !fuera.has(r.de) && !fuera.has(r.a)), piezas: new Map([...p.piezas].filter(([id]) => !fuera.has(nudoDe("pieza", id)))) };
};

export class Expedientes {
  constructor(private readonly deps: { nucleo: Nucleo; red: Red; busca: Busca; repasos: Repasos; pensar: Pensar }) {}
  /** Lo que tiene que ver: lo que se diga, lo que rodea a algo, o lo que salga al buscar. */
  private async material(q: Quien, p: Panorama, x: { sobre?: string | undefined; pedido?: string | undefined; nudos?: string[] | undefined; clases?: readonly string[] | undefined; estados?: readonly string[] | undefined }, evita: readonly string[] = []): Promise<string[]> {
    const out = new Set((x.nudos ?? []).filter((n) => p.tarjetas.has(n))); if (x.sobre) { const e = await this.deps.red.explora(q, { nudo: x.sobre, saltos: 2, tope: 150 }, p); for (const n of e.nudos) out.add(n.nudo); } if (x.pedido) for (const h of (await this.deps.busca.busca(q, { texto: x.pedido, tope: 60 }, p)).hay) out.add(h.nudo);
    const no = new Set(evita), clases = x.clases?.length ? new Set(x.clases) : null, estados = x.estados?.length ? new Set(x.estados) : null;
    return [...out].filter((n) => { const t = p.tarjetas.get(n)!; if (no.has(n) || ["capacidad", "etiqueta"].includes(t.clase)) return false; if (clases && !clases.has(t.clase) && !clases.has(t.que)) return false; if (estados && !estados.has(t.estado ?? "")) return false; const z = parteNudo(n), y = z?.clase === "pieza" ? p.piezas.get(z.id) : undefined; return !(y && (y.clase === "mapa" || y.datos.generado)); });
  }
  /** Apartados y texto de una wiki, a partir de lo que hay. Con `perspectiva`, los apartados los agrupa la IA según ese punto de vista. */
  private async compone(q: Quien, p: Panorama, x: { nombre: string; forma?: Forma | undefined; sobre?: string | undefined; pedido?: string | undefined; nudos?: string[] | undefined; pensar?: boolean | undefined; perspectiva?: string | undefined; clases?: readonly string[] | undefined; estados?: readonly string[] | undefined }, evita: readonly string[] = []): Promise<{ ns: string[]; secciones: Seccion[]; texto: string }> {
    const ns = await this.material(q, p, x, evita), forma = x.forma ?? "dossier", ts = ns.map((n) => p.tarjetas.get(n)!); let secciones: Seccion[] = [];
    if (x.perspectiva) {
      const validos = new Set(ns), r = await this.deps.pensar.json(q, "Ordenas lo que hay según la perspectiva que pide la persona. Inventa solo los títulos de los apartados. Cada cosa va con su dirección exacta, tal como te la dan; no inventes direcciones ni las repitas. Forma: {\"secciones\":[{\"titulo\":string,\"dice\":string,\"nudos\":[string]}]}.", `Perspectiva: ${x.perspectiva}\nSobre: ${x.nombre}${x.pedido ? `\nPedido: ${x.pedido}` : ""}\n\nLo que hay (dirección | qué es | nombre | estado | resumen):\n${fence(ts.slice(0, 300).map((t) => `${t.nudo} | ${t.que} | ${t.nombre}${t.estado ? ` (${t.estado})` : ""} | ${t.dice}`).join("\n").slice(0, 40_000))}`, z.object({ secciones: z.array(z.object({ titulo: z.string().trim().min(1).max(160), dice: z.string().trim().max(3000).catch(""), nudos: z.array(z.string().max(400)).max(2000).catch([]) })).max(30).catch([]) }).catch({ secciones: [] }));
      const hechas: Seccion[] = r.secciones.map((s) => ({ titulo: s.titulo, ...(s.dice ? { dice: s.dice } : {}), nudos: [...new Set(s.nudos.filter((n) => validos.has(n)))] })).filter((s) => s.nudos.length || Boolean(s.dice));
      if (hechas.length) secciones = hechas;
    }
    if (!secciones.length) {
      if (forma === "tiempo") { const m = new Map<string, string[]>(); for (const t of ts.filter((y) => y.at).sort((a, b) => a.at!.localeCompare(b.at!))) { const k = t.at!.slice(0, 7); m.set(k, [...(m.get(k) ?? []), t.nudo]); } secciones = [...m].map(([titulo, nudos]) => ({ titulo, nudos })); }
      else if (forma === "dossier" || forma === "ideas") { const m = new Map<string, Tarjeta[]>(); for (const t of ts) if (forma === "dossier" || t.clase === "pieza") m.set(t.que, [...(m.get(t.que) ?? []), t]); secciones = [...m].map(([titulo, y]) => ({ titulo, nudos: y.map((t) => t.nudo) })); }
      else { interface R { nombre: string; cosas: Tarjeta[]; ramas: R[] } const v = await this.deps.red.vista(q, forma, { nudos: [...ns, ...ns.flatMap((n) => forma === "carpetas" ? this.arriba(p, n) : [])] }, p), hace = (r: R): Seccion => ({ titulo: r.nombre, nudos: r.cosas.map((t) => t.nudo), ...(r.ramas.length ? { secciones: r.ramas.map(hace) } : {}) }); secciones = ("ramas" in v ? v.ramas as R[] : []).map(hace); }
    }
    // Si no hay pedido ni resumen escrito, el texto dice qué hay dentro: así la wiki se encuentra al buscar.
    const resumen = secciones.map((s) => { const nombres = s.nudos.flatMap((n) => { const t = p.tarjetas.get(n); return t ? [t.nombre] : []; }).slice(0, 40).join(", "); return nombres ? `${s.titulo}: ${nombres}` : ""; }).filter(Boolean).join("\n").slice(0, 4000);
    let texto = x.pedido ?? resumen;
    if (x.pensar && ts.length) texto = await this.deps.pensar.texto(q, "Escribes la entrada de un expediente: qué hay, qué se ha decidido, qué falta y qué no cuadra, en menos de 250 palabras.", `Sobre: ${x.nombre}. ${x.pedido ?? ""}\n\n${fence(ts.slice(0, 80).map((t) => `${t.que} «${t.nombre}»${t.estado ? ` (${t.estado})` : ""}: ${t.dice}`).join("\n").slice(0, 30_000))}`);
    return { ns, secciones, texto };
  }
  async monta(q: Quien, x: { id?: string | undefined; nombre: string; forma?: Forma | undefined; clase?: "expediente" | "coleccion" | "mesa" | undefined; sobre?: string | undefined; pedido?: string | undefined; nudos?: string[] | undefined; pensar?: boolean | undefined; perspectiva?: string | undefined; clases?: string[] | undefined; estados?: string[] | undefined }): Promise<Pieza> {
    const p = sinGeneradas(await this.deps.red.panorama(q)), { secciones, texto } = await this.compone(q, p, x), forma = x.forma ?? "dossier";
    return this.deps.nucleo.crea(q, { id: x.id, clase: x.clase ?? "expediente", nombre: x.nombre, texto, datos: { secciones, perspectiva: forma, ...(x.perspectiva ? { perspectivaPedida: x.perspectiva } : {}), ...(x.pedido ? { pedido: x.pedido } : {}) } });
  }
  private arriba(p: Panorama, n: string): string[] { const out: string[] = []; for (let a = p.archivos.get(parteNudo(n)?.id ?? "")?.access?.node.parent, i = 0; a && i < 40; i++) { out.push(`archivo:drive:${a}`); a = p.archivos.get(`drive:${a}`)?.access?.node.parent ?? null; } return out; }
  /** Pone o quita algo de un apartado. El original sigue en su sitio y puede estar en muchos a la vez. */
  async coloca(q: Quien, x: { pieza: string; nudo: string; seccion?: string | undefined; quitar?: boolean | undefined }): Promise<Pieza> {
    const y = await this.deps.nucleo.pieza(q, x.pieza); if (!["expediente", "coleccion", "mesa", "proyecto"].includes(y.clase)) throw new AppError(`Un ${NOMBRE_CLASE[y.clase].toLowerCase()} no guarda cosas dentro`, 422); await this.deps.nucleo.exige(q, "organizar", [this.deps.nucleo.sitio(y)]); if (!x.quitar && !(await this.deps.red.panorama(q, [x.nudo])).tarjetas.has(x.nudo)) throw new AppError("Eso no existe o no tienes acceso", 404);
    const ss = y.datos.secciones ?? [], fuera = (s: Seccion): Seccion => ({ ...s, nudos: s.nudos.filter((n) => n !== x.nudo), ...(s.secciones ? { secciones: s.secciones.map(fuera) } : {}) }), titulo = x.seccion || ss[0]?.titulo || "Todo"; let nuevas: Seccion[];
    if (x.quitar) nuevas = x.seccion ? ss.map((s) => s.titulo === x.seccion ? fuera(s) : s) : ss.map(fuera); else nuevas = ss.some((s) => s.titulo === titulo) ? ss.map((s) => s.titulo === titulo && !s.nudos.includes(x.nudo) ? { ...s, nudos: [...s.nudos, x.nudo] } : s) : [...ss, { titulo, nudos: [x.nudo] }]; return this.deps.nucleo.cambia(q, y.id, y.version, { datos: { secciones: nuevas } }, x.quitar ? "Sacó algo" : "Puso algo");
  }
  /** Todo lo de un trabajo en un sitio: archivos, chats, decisiones, propuestas, lo oficial, lo que falta y sus pruebas. */
  async mesa(q: Quien, id: string) {
    const y = await this.deps.nucleo.pieza(q, id), p = await this.deps.red.panorama(q), suyos = nudosDe(y.datos.secciones), puestos = new Set(suyos.filter((n) => p.tarjetas.has(n))), cerca = p.uniones.filter((r) => r.autor.clase !== "sistema" && (puestos.has(r.de) || puestos.has(r.a))), ts = [...puestos].map((n) => p.tarjetas.get(n)!), piezas = [...new Set([...puestos, ...cerca.flatMap((r) => [r.de, r.a])])].flatMap((n) => { const z = parteNudo(n); return z?.clase === "pieza" ? p.piezas.get(z.id) ?? [] : []; }), tarj = (zs: Pieza[]) => zs.map((z) => p.tarjetas.get(nudoDe("pieza", z.id))!);
    const nudos = [...puestos, nudoDe("pieza", id)]; return { pieza: y, secciones: this.deps.red.pinta(p, y.datos.secciones), archivos: ts.filter((t) => t.clase === "archivo"), chats: ts.filter((t) => t.clase === "chat"), procedimientos: ts.filter((t) => t.clase === "sop"), decisiones: tarj(piezas.filter((z) => z.clase === "decision")), propuestas: tarj(piezas.filter((z) => ["propuesta", "en_revision"].includes(z.estado))), aceptado: tarj(piezas.filter((z) => z.estado === "aceptada" && !["mesa", "mapa"].includes(z.clase))), mapas: tarj(piezas.filter((z) => z.clase === "mapa")), uniones: cerca.map((r) => ({ id: r.id, de: p.tarjetas.get(r.de), clase: r.clase, a: p.tarjetas.get(r.a), por: r.por, estado: r.estado, confianza: r.confianza, pruebas: r.pruebas })), evidencias: piezas.flatMap((z) => z.pruebas.map((w) => ({ de: z.nombre, prueba: w }))).slice(0, 200), huecos: await this.deps.repasos.descubre(q, { solo: nudos, que: ["hueco", "contradice", "sin_prueba", "obsoleto"] }, p), propuestas_neo: await this.deps.repasos.descubre(q, { solo: nudos, que: ["parecido", "repetido"] }, p), tiempo: ((v) => "sucesos" in v ? v.sucesos : [])(await this.deps.red.vista(q, "tiempo", { nudos }, p)) };
  }
  /** Junta lo automático nuevo con lo que alguien puso o quitó a mano en la wiki. */
  private junta(previas: readonly Seccion[], nuevas: Seccion[], actuales: readonly Seccion[], fuera: (n: string) => boolean): Seccion[] {
    if (!actuales.length) return nuevas;
    const auto = new Set(nudosDe(previas)), hoy = new Set(nudosDe(actuales)), quitados = new Set([...auto].filter((n) => !hoy.has(n)));
    const limpias = quitados.size ? filtra(nuevas, (n) => quitados.has(n)) : nuevas;
    if (!previas.length) return limpias;
    const manual = new Map<string, string[]>();
    const recorre = (ss: readonly Seccion[]) => { for (const s of ss) { const puso = s.nudos.filter((n) => !auto.has(n) && !fuera(n)); if (puso.length) manual.set(s.titulo, [...(manual.get(s.titulo) ?? []), ...puso]); if (s.secciones) recorre(s.secciones); } };
    recorre(actuales);
    if (!manual.size) return limpias;
    const out = limpias.map((s) => { const extra = (manual.get(s.titulo) ?? []).filter((n) => !s.nudos.includes(n)); return extra.length ? { ...s, nudos: [...s.nudos, ...extra] } : s; });
    for (const [titulo, nudos] of manual) if (!limpias.some((s) => s.titulo === titulo)) out.push({ titulo, nudos: [...new Set(nudos)] });
    return out;
  }
  /** Reorganiza lo que hay sobre un cliente, un líder, un proyecto o un proceso como wiki en apartados y como mapa. Los dos apuntan a los mismos nudos: no se copia nada. Repetirlo lo pone al día y deja un vigía. */
  async reorganiza(q: Quien, x: { id?: string | undefined; nombre: string; sobre?: string | undefined; forma?: Forma | undefined; pedido?: string | undefined; nudos?: string[] | undefined; ambito?: Ambito | undefined; como?: "wiki" | "mapa" | "ambos" | undefined; pensar?: boolean | undefined; perspectiva?: string | undefined; clases?: string[] | undefined; estados?: string[] | undefined; /** Solo para el reloj: la fecha del repaso. */ fecha?: string | undefined }) {
    if (q.agente && x.ambito && x.ambito.tipo !== "personal") throw new AppError("Un agente guarda en lo personal. Pasarlo a la empresa lo decide la persona.", 403);
    // Se comprueba que esta persona puede compartirlo antes de crear o tocar nada.
    if (x.ambito) await this.deps.nucleo.compruebaAmbito(q, x.ambito);
    const p = sinGeneradas(await this.deps.red.panorama(q)), forma = x.forma ?? "dossier", como = x.como ?? "ambos";
    const llave = `${q.owner}|reorganizar|${forma}|${x.sobre ?? ""}|${llano(x.nombre)}`, idV = uuidDe(llave);
    const db = this.deps.nucleo.db, vieja = await db.get<Vigia>(CASA, VIGIAS, idV).catch(() => null);
    const wikiId = x.id ?? uuidDe(`${llave}|wiki`), mapaId = uuidDe(`${llave}|mapa`);
    const { ns, secciones, texto } = await this.compone(q, p, { nombre: x.nombre, forma, sobre: x.sobre, pedido: x.pedido, nudos: x.nudos, pensar: x.pensar, perspectiva: x.perspectiva, clases: x.clases, estados: x.estados }, [nudoDe("pieza", wikiId), nudoDe("pieza", mapaId)]);
    if (!ns.length) throw new AppError("No encuentro nada que reorganizar", 422);
    let wiki: Pieza | null = null, mapa: Pieza | null = null, rehecha = false;
    const ambito = x.ambito, pon = async (y: Pieza) => ambito && !q.agente && !igualAmbito(y.ambito, ambito) ? this.deps.nucleo.ambito(q, y.id, ambito) : y;
    if (como !== "wiki") {
      const hay = await this.deps.nucleo.pieza(q, mapaId).catch(() => null), nombre = nombreMapa(x.nombre), mtxt = x.pedido ?? this.resumenMapa(p, ns);
      if (hay && !hay.papelera) {
        const m = this.armaMapa(p, ns, hay.datos.mapa);
        if (estable(m) !== estable(hay.datos.mapa) || hay.nombre !== nombre || hay.texto !== mtxt) { mapa = await this.deps.nucleo.cambia(q, hay.id, null, { nombre, texto: mtxt, datos: { mapa: m, generado: true } }, "Se rehízo el mapa con lo nuevo"); rehecha = true; } else mapa = hay;
        mapa = await pon(mapa);
      } else if (!hay) { mapa = await pon(await this.deps.nucleo.crea(q, { id: mapaId, clase: "mapa", nombre, texto: mtxt, datos: { mapa: this.armaMapa(p, ns), generado: true }, ...(ambito ? { ambito } : {}) })); rehecha = true; }
    }
    if (como !== "mapa") {
      const hay = await this.deps.nucleo.pieza(q, wikiId).catch(() => null), conMapa: Seccion[] = mapa ? [{ titulo: "Mapa", nudos: [nudoDe("pieza", mapa.id)] }] : [];
      if (hay && !hay.papelera) {
        const antes = (hay.datos.secciones ?? []).filter((s) => s.titulo !== "Mapa"), auto = (vieja?.autoWiki ?? []).filter((s) => s.titulo !== "Mapa");
        const idsMapa = [...new Set([...(mapa ? [mapa.id] : []), ...(hay.datos.secciones ?? []).flatMap((s) => s.titulo === "Mapa" ? s.nudos : []).flatMap((n) => parteNudo(n)?.clase === "pieza" ? [parteNudo(n)!.id] : [])])];
        const base = this.junta(auto, secciones, antes, (n) => n.startsWith("pieza:") && idsMapa.includes(n.slice(6)));
        const finales: Seccion[] = [...base, ...(mapa ? conMapa : (hay.datos.secciones ?? []).filter((s) => s.titulo === "Mapa"))];
        const iguales = estable(finales) === estable(hay.datos.secciones ?? []) && hay.texto === texto && hay.nombre === x.nombre;
        if (!iguales) { wiki = await this.deps.nucleo.cambia(q, hay.id, null, { nombre: x.nombre, texto, datos: { secciones: finales, perspectiva: forma, generado: true, ...(x.perspectiva ? { perspectivaPedida: x.perspectiva } : {}), ...(x.pedido ? { pedido: x.pedido } : {}) } }, "Se rehízo la wiki con lo nuevo"); rehecha = true; } else wiki = hay;
        wiki = await pon(wiki);
      } else if (!hay) {
        const finales: Seccion[] = [...secciones, ...conMapa];
        wiki = await pon(await this.deps.nucleo.crea(q, { id: wikiId, clase: "expediente", nombre: x.nombre, texto, datos: { secciones: finales, perspectiva: forma, generado: true, ...(x.perspectiva ? { perspectivaPedida: x.perspectiva } : {}), ...(x.pedido ? { pedido: x.pedido } : {}) }, ...(ambito ? { ambito } : {}) }));
        rehecha = true;
      }
    }
    // El vigía solo lo deja una persona: el reloj trabaja con sus permisos y mira si entró algo nuevo.
    if (!q.agente && (wiki || mapa)) {
      const vigia: Vigia = { id: idV, owner: q.owner, nombre: x.nombre, ...(x.sobre ? { sobre: x.sobre } : {}), ...(x.pedido ? { pedido: x.pedido } : {}), ...(x.nudos?.length ? { nudos: [...x.nudos] } : {}), forma, como, ...(x.pensar ? { pensar: true } : {}), ...(x.perspectiva ? { perspectiva: x.perspectiva } : {}), ...(x.clases?.length ? { clases: [...x.clases] } : {}), ...(x.estados?.length ? { estados: [...x.estados] } : {}), ...(ambito ? { ambito } : {}), ...(wiki ? { wikiId: wiki.id } : {}), ...(mapa ? { mapaId: mapa.id } : {}), autoWiki: secciones, huella: this.huella(p, ns), at: x.fecha ?? this.deps.nucleo.iso() };
      await db.put(CASA, VIGIAS, vigia).catch(() => undefined);
    }
    const puestos = wiki ? [...new Set(nudosDe(wiki.datos.secciones))] : [...new Set((mapa?.datos.mapa?.nodos ?? []).flatMap((n) => n.clase === "activo" ? [n.dice] : []))];
    return { wiki: wiki ? { id: wiki.id, nombre: wiki.nombre, version: wiki.version } : null, mapa: mapa ? { id: mapa.id, nombre: mapa.nombre, version: mapa.version } : null, forma, perspectiva: wiki?.datos.perspectiva ?? "mapa", ...(x.perspectiva ? { perspectivaPedida: x.perspectiva } : {}), nudos: puestos.length, rehecha };
  }
  private resumenMapa(p: Panorama, ns: readonly string[]): string { return ns.slice(0, 80).flatMap((n) => { const t = p.tarjetas.get(n); return t ? [t.nombre] : []; }).join(", ").slice(0, 2000); }
  /** Coloca los nudos en espiral; si ya estaban en el mapa, respeta dónde los puso la persona y sus notas. */
  private armaMapa(p: Panorama, todos: readonly string[], prev?: Mapa | undefined): Mapa {
    const ns = todos.slice(0, 80), antes = new Map((prev?.nodos ?? []).map((n) => [n.dice, n])), extras = (prev?.nodos ?? []).filter((n) => n.clase !== "activo"), ocupados = new Set(extras.map((n) => n.id));
    for (const n of ns) { const ya = antes.get(n); if (ya?.clase === "activo") ocupados.add(ya.id); }
    const nodos: Mapa["nodos"] = ns.map((n, i) => {
      const ya = antes.get(n), claro = ya?.clase === "activo" ? ya : null, vuelta = i ? Math.ceil((Math.sqrt(1 + 4 * i / 3) - 1) / 2) : 0, en = i - 3 * vuelta * (vuelta - 1) - 1, a = vuelta ? en / (6 * vuelta) * Math.PI * 2 : 0;
      let id: string; if (claro) id = claro.id; else { id = `n${i}`; while (ocupados.has(id)) id += "_"; ocupados.add(id); }
      return { id, clase: "activo", dice: n, x: claro?.x ?? Math.round(Math.cos(a) * vuelta * 260), y: claro?.y ?? Math.round(Math.sin(a) * vuelta * 170), ancho: claro?.ancho ?? 200, alto: claro?.alto ?? 80, ...(claro?.color ? { color: claro.color } : {}) };
    });
    const idDe = new Map(nodos.map((n) => [n.dice, n.id])), validos = new Set([...nodos.map((n) => n.id), ...extras.map((n) => n.id)]), lineas = new Map<string, Mapa["lineas"][number]>();
    for (const l of prev?.lineas ?? []) if (validos.has(l.de) && validos.has(l.a)) lineas.set(l.id, l);
    for (const r of p.uniones) { const de = idDe.get(r.de), a = idDe.get(r.a); if (!de || !a || de === a || r.estado === "rechazada") continue; if (!lineas.has(r.id)) lineas.set(r.id, { id: r.id, de, a, dice: r.clase.replaceAll("_", " ") }); }
    return { nodos: [...nodos, ...extras], lineas: [...lineas.values()].slice(0, 1500) };
  }
  /** Un mapa a partir de lo que hay: cada cosa en su sitio y las uniones que ya existen. Después se cambia a mano. */
  async mapaDe(q: Quien, x: { id?: string | undefined; nombre: string; sobre?: string | undefined; pedido?: string | undefined; nudos?: string[] | undefined }): Promise<Pieza> {
    const p = sinGeneradas(await this.deps.red.panorama(q)), ns = (await this.material(q, p, x)).slice(0, 80); if (!ns.length) throw new AppError("No encuentro nada con lo que hacer el mapa", 422);
    return this.deps.nucleo.crea(q, { id: x.id, clase: "mapa", nombre: x.nombre, texto: x.pedido ?? this.resumenMapa(p, ns), datos: { mapa: this.armaMapa(p, ns) } });
  }
  /** Una huella de lo que entra en la wiki: cambia cuando aparece o cambia algo que tiene que ver. */
  private huella(p: Panorama, ns: readonly string[]): string {
    const dentro = new Set(ns), cosas = [...ns].sort().map((n) => { const t = p.tarjetas.get(n); return [n, t?.nombre ?? "", t?.dice ?? "", t?.at ?? "", t?.estado ?? ""]; });
    const unes = p.uniones.filter((r) => dentro.has(r.de) && dentro.has(r.a) && r.estado !== "rechazada").map((r) => `${r.id}:${r.estado}`).sort();
    return sha(JSON.stringify([cosas, unes])).slice(0, 32);
  }
  /** Mira un vigía: si entró algo nuevo o toca el repaso, rehace la wiki y el mapa. */
  async vigila(q: Quien, v: Vigia, ahora = Date.now(), cadaHoras = 12): Promise<"rehecha" | "vista" | "quieta" | "parada"> {
    const db = this.deps.nucleo.db, ids = [v.wikiId, v.mapaId].filter((x): x is string => Boolean(x));
    if (!ids.length) return "quieta";
    const piezas = await Promise.all(ids.map((id) => this.deps.nucleo.pieza(q, id).catch(() => null)));
    if (piezas.some((x) => !x)) { await db.remove(CASA, VIGIAS, v.id).catch(() => undefined); return "parada"; }
    if (piezas.some((x) => Boolean(x!.papelera))) return "quieta";
    const p = sinGeneradas(await this.deps.red.panorama(q)), ns = await this.material(q, p, v, ids.map((id) => nudoDe("pieza", id)));
    if (!ns.length) return "quieta";
    const toca = Date.parse(v.at) + cadaHoras * 3_600_000 <= ahora;
    if (!toca && this.huella(p, ns) === v.huella) return "quieta";
    const r = await this.reorganiza(q, { nombre: v.nombre, forma: v.forma, como: v.como, ...(v.sobre ? { sobre: v.sobre } : {}), ...(v.pedido ? { pedido: v.pedido } : {}), ...(v.nudos ? { nudos: v.nudos } : {}), ...(v.pensar ? { pensar: true } : {}), ...(v.perspectiva ? { perspectiva: v.perspectiva } : {}), ...(v.clases?.length ? { clases: v.clases } : {}), ...(v.estados?.length ? { estados: v.estados } : {}), ...(v.ambito ? { ambito: v.ambito } : {}), ...(v.wikiId ? { id: v.wikiId } : {}), fecha: new Date(ahora).toISOString() });
    // Pasado el repaso, también se evalúa la wiki y se guarda, aunque no haya cambiado.
    if (toca && v.wikiId) { try { await this.deps.repasos.repasa(q, { proceso: "estructura", nudo: nudoDe("pieza", v.wikiId) }); } catch { /* El vigía sigue aunque el repaso no salga. */ } }
    return r.rehecha ? "rehecha" : "vista";
  }
}
export const esquemaMapa = z.object({ nodos: z.array(z.object({ id: z.string().min(1).max(200), clase: z.enum(["nota", "activo", "enlace", "grupo"]), dice: z.string().max(10_000), x: z.number().finite().transform(Math.round), y: z.number().finite().transform(Math.round), ancho: z.number().min(10).max(4000), alto: z.number().min(10).max(4000), color: z.string().max(10).optional() })).max(1500), lineas: z.array(z.object({ id: z.string().min(1).max(200), de: z.string().max(200), a: z.string().max(200), dice: z.string().max(200).optional() })).max(1500) });
