// BUSCA_V1 - busca en todo a la vez por palabras y por significado, entiende «qué decidimos», «quién trabajó» o «qué lo contradice», y contesta diciendo de dónde sale.
import { llano, textoDeTarjetas } from "../../../../packages/domain/src/ficha-archivo.ts";
import { nudoDe, parteNudo, NOMBRE_ESTADO, type Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Prueba, Relacion } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import { embeddingsConfigured } from "../engine/embeddings.ts";
import type { RagService } from "../engine/rag.ts";
import { answerFrom } from "../espacio/ia.ts";
import type { Complete } from "../mail/agent.ts";
import { AppError } from "../errors.ts";
import type { Evidencia } from "./evidencia.ts";
import type { Quien } from "./nucleo.ts";
import type { Panorama, Red } from "./red.ts";

export interface Hallado extends Tarjeta { por: string; valor: number; texto: string; prueba?: Prueba }
export type Intencion = "decidido" | "quien" | "contradice" | "sabiamos" | "pendiente" | "todo";
const VACIAS = new Set("que qué cual cuál quien quién como cómo cuando cuándo donde dónde de del la el los las un una unos unas y o en con por para sobre se lo al es fue son ha han hemos nos me mi su sus este esta eso esto hay tiene tenemos".split(" ").map(llano));
export const intencion = (t: string): Intencion => { const x = llano(t); return /contradi|choca|se opone|no cuadra/.test(x) ? "contradice" : /decidi|acorda|aprob|se quedo en/.test(x) ? "decidido" : /quien|trabaj|responsable|encarg|autor/.test(x) ? "quien" : /pendiente|falta|sin contestar|por hacer/.test(x) ? "pendiente" : /sabiamos|en aquel momento|antes de/.test(x) ? "sabiamos" : "todo"; };
export class Busca {
  constructor(private readonly deps: { red: Red; evidencia: Evidencia; rag: Pick<RagService, "searchReport">; chats: (owner: string, texto: string) => Promise<{ mensajes: { id: string; texto: string }[] }>; complete: Complete; lleno: (tenantId: string) => Promise<boolean> }) {}
  async busca(q: Quien, x: { texto: string; clases?: string[] | undefined; desde?: string | undefined; hasta?: string | undefined; estado?: string | undefined; tope?: number | undefined }, ya?: Panorama): Promise<{ intencion: Intencion; hay: Hallado[]; uniones: { de: Tarjeta; clase: string; a: Tarjeta; por: string; estado: string }[]; significado: boolean }> {
    const p = ya ?? await this.deps.red.panorama(q), que = intencion(x.texto), ws = llano(x.texto).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !VACIAS.has(w)), out = new Map<string, Hallado>();
    const cabe = (t: Tarjeta) => (!x.clases?.length || x.clases.includes(t.clase)) && (!x.estado || t.estado === x.estado) && (!x.desde || (t.at ?? "") >= x.desde) && (!x.hasta || (t.at ?? "9") <= `${x.hasta}~`), mete = (nudo: string, valor: number, por: string, texto = "", prueba?: Prueba) => { const t = p.tarjetas.get(nudo); if (!t || !cabe(t)) return; const y = out.get(nudo); out.set(nudo, { ...t, por: y?.por ?? por, valor: (y?.valor ?? 0) + valor, texto: y?.texto || texto || t.dice, ...(y?.prueba ? { prueba: y.prueba } : prueba ? { prueba } : {}) }); };
    const cuenta = (t: string) => { const y = llano(t); return ws.filter((w) => y.includes(w.length > 5 ? w.slice(0, -2) : w)).length; };
    for (const t of p.tarjetas.values()) { const n = cuenta(t.nombre), d = cuenta(t.dice); if (n) mete(t.nudo, 6 * n / Math.max(1, ws.length), "Por su nombre"); if (d) mete(t.nudo, 3 * d / Math.max(1, ws.length), "Por lo que dice"); }
    for (const [clave, f] of p.fichas) if (p.lee.has(clave) && f.ficha) { const n = cuenta(textoDeTarjetas("", f.ficha)); if (n) mete(nudoDe("archivo", clave), 2 * n / Math.max(1, ws.length), "Por su ficha", f.ficha.resumen); }
    for (const y of p.piezas.values()) { const n = cuenta(`${y.texto} ${y.datos.motivo ?? ""} ${(y.datos.alias ?? []).join(" ")} ${(y.datos.alternativas ?? []).join(" ")} ${y.datos.responsable ?? ""}`); if (n) mete(nudoDe("pieza", y.id), 3 * n / Math.max(1, ws.length), "Por su texto", y.texto, y.pruebas[0]); }
    // Por significado: el buscador de siempre. Lo que devuelva se vuelve a comprobar contra lo que esta persona o este agente ve y lee.
    const { hits } = await this.deps.rag.searchReport(q.owner, x.texto, 16).catch(() => ({ hits: [] as { sourceId: string; sourceName: string; text: string }[] }));
    hits.forEach((h, i) => { const s = h.sourceId, clave = s.startsWith("propio:") ? `drive:${s.slice(7)}` : s.startsWith("ficha:") ? `empresa:${s.slice(6)}` : `empresa:${s}`; if (s.startsWith("pieza:")) mete(s, 5 - i * .2, "Por lo que significa", h.text); else if (p.lee.has(clave)) mete(nudoDe("archivo", clave), 5 - i * .2, "Por lo que pone dentro", h.text); });
    if (!q.agente) for (const m of (await this.deps.chats(q.owner, x.texto).catch(() => ({ mensajes: [] }))).mensajes) mete(nudoDe("chat", m.id), 2.5, "Se habló de ello", m.texto);
    if (que !== "todo") for (const h of out.values()) { const z = h.clase === "pieza" ? p.piezas.get(parteNudo(h.nudo)!.id) : undefined; if (que === "decidido" && z?.clase === "decision") h.valor *= z.estado === "aceptada" ? 3 : 2; if (que === "pendiente" && z && (["tarea", "pregunta"].includes(z.clase) || ["propuesta", "en_revision"].includes(z.estado))) h.valor *= 2.5; if (que === "quien" && h.clase === "persona") h.valor *= 2; }
    // Por el grafo: lo que se une a los mejores resultados. Todo se comprueba después contra esta vista.
    const cima = [...out.values()].sort((a, b) => b.valor - a.valor).slice(0, 12).map((h) => h.nudo), grafo = await this.deps.red.cerca(q, cima, p).catch(() => ({ nudos: [] as string[], uniones: [] as Relacion[] }));
    for (const n of grafo.nudos) { const t = p.tarjetas.get(n); if (t && cabe(t) && !out.has(n)) out.set(n, { ...t, por: "Por cómo se une", valor: 0.8, texto: t.dice }); }
    const hay = [...out.values()].sort((a, b) => b.valor - a.valor).slice(0, x.tope ?? 40), dentro = new Set(hay.slice(0, 12).map((h) => h.nudo)), quiere = que === "contradice" ? ["contradice", "sustituye"] : que === "quien" ? ["responsable", "habla_de"] : null;
    const vistas = new Map<string, Relacion>();
    for (const r of [...grafo.uniones, ...p.uniones.filter((r) => (dentro.has(r.de) || dentro.has(r.a)) && (quiere ? quiere.includes(r.clase) && (que !== "quien" || r.clase === "responsable" || r.a.startsWith("persona:")) : r.autor.clase !== "sistema") && r.estado !== "rechazada")]) if (p.tarjetas.has(r.de) && p.tarjetas.has(r.a)) vistas.set(`${r.de}|${r.clase}|${r.a}`, r);
    const uniones = [...vistas.values()].slice(0, 40).map((r) => ({ de: p.tarjetas.get(r.de)!, clase: r.clase, a: p.tarjetas.get(r.a)!, por: r.por, estado: r.estado }));
    // `significado` dice si se ha podido buscar por significado; si no, la app lo avisa.
    return { intencion: que, hay, uniones, significado: embeddingsConfigured() };
  }
  /** Contesta con lo que hay. Cada fuente se puede abrir en su punto exacto. */
  async pregunta(q: Quien, pregunta: string) {
    const p = await this.deps.red.panorama(q), r = await this.busca(q, { texto: pregunta, tope: 14 }, p); if (!r.hay.length) return { respuesta: "No encuentro nada sobre eso en lo que puedes ver.", fuentes: [], intencion: r.intencion, significado: r.significado }; if (await this.deps.lleno(q.tenantId)) throw new AppError("Hoy ya se ha llegado al tope de uso de la inteligencia. Mañana sigue.", 429);
    const quien = (n: string) => { const y = p.piezas.get(parteNudo(n)?.id ?? ""); return y ? ` [${NOMBRE_ESTADO[y.estado]}; lo dijo ${y.autor.nombre} el ${y.creada.slice(0, 10)}${y.decidio ? `; lo decidió ${y.decidio.quien.nombre} el ${y.decidio.at.slice(0, 10)}` : ""}${y.datos.motivo ? `; motivo: ${y.datos.motivo}` : ""}]` : ""; };
    const trozos = [...r.hay.map((h, i) => ({ n: i + 1, de: `${h.que}: ${h.nombre}${quien(h.nudo)}`, texto: (h.texto || h.nombre).slice(0, 1800) })), ...(r.uniones.length ? [{ n: r.hay.length + 1, de: "Cómo se unen entre sí", texto: r.uniones.map((u) => `«${u.de.nombre}» ${u.clase.replaceAll("_", " ")} «${u.a.nombre}» (${u.estado}): ${u.por}`).join("\n") }] : [])];
    const { respuesta, usados } = await answerFrom({ complete: this.deps.complete, tenantId: q.tenantId, ...(q.agente ? { agent: q.agente } : {}), ...(q.signal ? { signal: q.signal } : {}) }, pregunta, trozos), fuentes = [];
    for (const h of r.hay.filter((_, i) => usados.includes(i + 1))) { const cita = h.texto.split(/\n/).map((l) => l.replace(/^#+ /, "").trim()).find((l) => l.length > 20)?.slice(0, 200) ?? "", prueba = h.prueba ?? (cita ? await this.deps.evidencia.prueba(q, h.nudo, cita).catch(() => null) : null); fuentes.push({ nudo: h.nudo, que: h.que, nombre: h.nombre, dice: h.texto.slice(0, 400), ...(prueba ? { prueba } : {}) }); }
    return { respuesta, fuentes, intencion: r.intencion, significado: r.significado };
  }
}
