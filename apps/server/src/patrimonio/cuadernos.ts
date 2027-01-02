// CUADERNOS_V1 - exporta conversaciones y piezas a texto presentado, convierte un chat o un trozo en proyecto y parte archivos en trozos como cuaderno (wiki).
// Lo compartido se guarda como una pieza con su texto: quien lo recibe no necesita abrir el chat original.
import { AppError } from "../errors.ts";
import type { Archivos } from "../espacio/archivos.ts";
import { llano } from "../../../../packages/domain/src/ficha-archivo.ts";
import type { Prueba } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import { NOMBRE_CLASE, NOMBRE_ESTADO, nudoDe, parteNudo, type Ambito, type Pieza, type Seccion } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Conocimiento } from "./conocimiento.ts";
import type { Evidencia } from "./evidencia.ts";
import type { Expedientes } from "./expedientes.ts";
import type { Nucleo, Quien } from "./nucleo.ts";
import { uuidDe } from "./ramas.ts";
import type { Panorama, Red } from "./red.ts";

export interface MensajeChat { id: string; quien: string; texto: string; at: string }
export interface CuadernosDeps { nucleo: Nucleo; red: Red; evidencia: Evidencia; conocimiento: Conocimiento; expedientes: Expedientes; archivos: Archivos }
const DENTRO = ["proyecto", "expediente", "mesa", "coleccion"] as const;
const ARCHIVO = "Solo se pueden exportar conversaciones y piezas del patrimonio";
const SIN_AGENTE_COMPARTIR = "Un agente guarda en lo personal. Pasarlo a la empresa lo decide la persona.";
const tituloArchivo = (t: string) => (t.trim() || "exportacion").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").slice(0, 80).trim() || "exportacion";
const desde = (a: Ambito) => a.tipo === "personal" ? "Solo tú" : a.tipo === "empresa" ? "Toda la empresa" : a.tipo === "departamento" ? "Un departamento" : "Personas elegidas";
const igual = (a: Ambito | undefined, b: Ambito | undefined) => JSON.stringify(a) === JSON.stringify(b);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Una página HTML sencilla, con estilos mínimos, para abrir un cuaderno o un chat en el navegador. */
const pagina = (titulo: string, cuerpo: string) => `<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(titulo)}</title>\n<style>body{font-family:system-ui,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#1b1b1f}h1,h2,h3{line-height:1.2}small{color:#666}</style>\n</head>\n<body>\n${cuerpo}\n</body>\n</html>\n`;
const parrafos = (t: string) => esc(t).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("\n");

/** Convierte la fecha ISO en algo que se lee en un archivo de texto. */
const cuando = (at: string) => at ? at.slice(0, 16).replace("T", " ") : "";

export class Cuadernos {
  constructor(private readonly deps: CuadernosDeps) {}

  private chatDe(nudo: string): string {
    const p = parteNudo(nudo);
    if (!p || p.clase !== "chat") throw new AppError("Eso no es una conversación", 422);
    return p.id;
  }

  /** Los mensajes de un chat, o solo los elegidos. Falla si alguno ya no está. */
  private async desdeChat(q: Quien, chat: string, ids?: readonly string[]): Promise<{ titulo: string; mensajes: MensajeChat[] }> {
    const { titulo, mensajes } = await this.deps.red.mensajes(q, chat);
    if (!ids?.length) return { titulo, mensajes };
    const porId = new Map(mensajes.map((m) => [m.id, m])), falta = ids.filter((id) => !porId.has(id));
    if (falta.length) throw new AppError(falta.length === 1 ? "Uno de los mensajes ya no está en la conversación." : "Alguno de los mensajes ya no está en la conversación.", 422);
    const pide = new Set(ids);
    return { titulo, mensajes: mensajes.filter((m) => pide.has(m.id)) };
  }

  private mdChat(titulo: string, mensajes: readonly MensajeChat[]): string {
    const l = [`# ${titulo}`, "", `Conversación de Agntia · ${mensajes.length} ${mensajes.length === 1 ? "mensaje" : "mensajes"}`, ""];
    for (const m of mensajes) l.push(`**${m.quien}**${m.at ? ` · ${cuando(m.at)}` : ""}`, "", m.texto, "");
    return `${l.join("\n").trim()}\n`;
  }

  private mdPieza(y: Pieza, p: Panorama): string {
    const l = [`# ${y.nombre}`, "", `${NOMBRE_CLASE[y.clase]} · ${NOMBRE_ESTADO[y.estado]} · ${desde(y.ambito)}`, ""];
    if (y.datos.definicion) l.push(`**Definición:** ${y.datos.definicion}`, "");
    if (y.texto) l.push(y.texto, "");
    if (y.datos.motivo) l.push(`**Por qué:** ${y.datos.motivo}`, "");
    if (y.datos.alternativas?.length) l.push(`**Se descartó:** ${y.datos.alternativas.join("; ")}`, "");
    if (y.datos.responsable) l.push(`**Quién responde:** ${y.datos.responsable}`, "");
    if (y.datos.pasos?.length) l.push(...y.datos.pasos.map((x, i) => `${i + 1}. ${x}`), "");
    const secciones = (ss: readonly Seccion[], nivel: number) => {
      for (const s of ss) {
        l.push(`${"#".repeat(Math.min(6, nivel))} ${s.titulo}`, "");
        if (s.dice) l.push(s.dice, "");
        if (s.nudos.length) { for (const n of s.nudos) { const t = p.tarjetas.get(n); l.push(`- ${t ? `${t.que}: ${t.nombre}` : "Algo que ya no está o no puedes ver"}`); } l.push(""); }
        secciones(s.secciones ?? [], nivel + 1);
      }
    };
    secciones(y.datos.secciones ?? [], 2);
    if (y.pruebas.length) {
      l.push("## De dónde sale", "");
      for (const w of y.pruebas) { const t = p.tarjetas.get(w.activo); l.push(`- ${t?.nombre ?? "Original"}${w.cita ? `: «${w.cita}»` : w.pagina ? ` (página ${w.pagina})` : ""}`); }
      l.push("");
    }
    return `${l.join("\n").trim()}\n`;
  }

  /** Lee los mensajes de una conversación para poder elegir un trozo. */
  async mensajes(q: Quien, nudo: string) {
    const chat = this.chatDe(nudo), { titulo, mensajes } = await this.deps.red.mensajes(q, chat);
    return { chat: nudoDe("chat", chat), titulo, mensajes };
  }

  private htmlChat(titulo: string, mensajes: readonly MensajeChat[]): string {
    const cuerpo = [`<h1>${esc(titulo)}</h1>`, `<p><small>Conversación de Agntia · ${mensajes.length} ${mensajes.length === 1 ? "mensaje" : "mensajes"}</small></p>`, ...mensajes.flatMap((m) => [`<p><strong>${esc(m.quien)}</strong>${m.at ? ` <small>· ${esc(cuando(m.at))}</small>` : ""}</p>`, parrafos(m.texto)])].join("\n");
    return pagina(titulo, cuerpo);
  }

  private htmlPieza(y: Pieza, p: Panorama): string {
    const partes: string[] = [`<h1>${esc(y.nombre)}</h1>`, `<p><small>${NOMBRE_CLASE[y.clase]} · ${NOMBRE_ESTADO[y.estado]} · ${desde(y.ambito)}</small></p>`];
    if (y.datos.definicion) partes.push(`<p><strong>Definición:</strong> ${esc(y.datos.definicion)}</p>`);
    if (y.texto) partes.push(parrafos(y.texto));
    if (y.datos.motivo) partes.push(`<p><strong>Por qué:</strong> ${esc(y.datos.motivo)}</p>`);
    if (y.datos.alternativas?.length) partes.push(`<p><strong>Se descartó:</strong> ${esc(y.datos.alternativas.join("; "))}</p>`);
    if (y.datos.responsable) partes.push(`<p><strong>Quién responde:</strong> ${esc(y.datos.responsable)}</p>`);
    if (y.datos.pasos?.length) partes.push(`<ol>${y.datos.pasos.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`);
    const secciones = (ss: readonly Seccion[], nivel: number) => {
      for (const s of ss) {
        const h = Math.min(6, nivel); partes.push(`<h${h}>${esc(s.titulo)}</h${h}>`);
        if (s.dice) partes.push(parrafos(s.dice));
        if (s.nudos.length) partes.push(`<ul>${s.nudos.map((n) => { const t = p.tarjetas.get(n); return `<li>${t ? `${esc(t.que)}: ${esc(t.nombre)}` : "Algo que ya no está o no puedes ver"}</li>`; }).join("")}</ul>`);
        secciones(s.secciones ?? [], nivel + 1);
      }
    };
    secciones(y.datos.secciones ?? [], 2);
    if (y.pruebas.length) partes.push("<h2>De dónde sale</h2>", `<ul>${y.pruebas.map((w) => { const t = p.tarjetas.get(w.activo); return `<li>${esc(t?.nombre ?? "Original")}${w.cita ? `: «${esc(w.cita)}»` : w.pagina ? ` (página ${w.pagina})` : ""}</li>`; }).join("")}</ul>`);
    return pagina(y.nombre, partes.join("\n"));
  }

  /** Exporta una conversación (entera o un trozo) o una pieza a Markdown, JSON o una página HTML. */
  async exportar(q: Quien, x: { nudo: string; mensajes?: string[] | undefined; formato?: "md" | "json" | "html" | undefined }) {
    const pz = parteNudo(x.nudo); if (!pz) throw new AppError("Esa dirección no vale", 422);
    const formato = x.formato ?? "md";
    if (pz.clase === "chat") {
      const { titulo, mensajes } = await this.desdeChat(q, pz.id, x.mensajes);
      if (!mensajes.length) throw new AppError("Esa conversación no tiene mensajes que se puedan exportar", 422);
      const nombre = tituloArchivo(titulo);
      if (formato === "json") return { nombre: `${nombre}.json`, texto: JSON.stringify({ titulo, mensajes }, null, 2), mensajes: mensajes.length };
      if (formato === "html") return { nombre: `${nombre}.html`, texto: this.htmlChat(titulo, mensajes), mensajes: mensajes.length };
      return { nombre: `${nombre}.md`, texto: this.mdChat(titulo, mensajes), mensajes: mensajes.length };
    }
    if (pz.clase === "pieza") {
      const y = await this.deps.nucleo.pieza(q, pz.id), p = await this.deps.red.panorama(q), nombre = tituloArchivo(y.nombre);
      if (formato === "json") return { nombre: `${nombre}.json`, texto: JSON.stringify({ pieza: y, ...(y.datos.secciones ? { secciones: this.deps.red.pinta(p, y.datos.secciones) } : {}) }, null, 2), mensajes: 0 };
      if (formato === "html") return { nombre: `${nombre}.html`, texto: this.htmlPieza(y, p), mensajes: 0 };
      return { nombre: `${nombre}.md`, texto: this.mdPieza(y, p), mensajes: 0 };
    }
    throw new AppError(ARCHIVO, 422);
  }

  /** Convierte una conversación o un trozo en un proyecto, saca lo importante con citas y lo comparte con quien se diga. */
  async aProyecto(q: Quien, x: { chat: string; proyecto?: string | undefined; nombre?: string | undefined; mensajes?: string[] | undefined; ambito?: Ambito | undefined; sacar?: boolean | undefined }) {
    const chat = this.chatDe(x.chat); if (q.agente && x.ambito && x.ambito.tipo !== "personal") throw new AppError(SIN_AGENTE_COMPARTIR, 403);
    const { titulo, mensajes } = await this.desdeChat(q, chat, x.mensajes);
    if (!mensajes.length) throw new AppError("Esa conversación no tiene mensajes que se puedan usar", 422);
    const trozo = Boolean(x.mensajes?.length), compartir = Boolean(x.ambito && x.ambito.tipo !== "personal");

    let proyecto: Pieza;
    if (x.proyecto) {
      proyecto = await this.deps.nucleo.pieza(q, x.proyecto);
      if (!(DENTRO as readonly string[]).includes(proyecto.clase)) throw new AppError("Eso no guarda cosas dentro", 422);
    } else {
      const nombre = (x.nombre?.trim() || `Proyecto: ${titulo}`).slice(0, 300);
      proyecto = await this.deps.nucleo.crea(q, { id: uuidDe(`${q.owner}|cuaderno-proyecto|${llano(nombre)}`), clase: "proyecto", nombre, ...(x.ambito ? { ambito: x.ambito } : {}) });
    }
    if (x.ambito && !q.agente && !igual(proyecto.ambito, x.ambito)) proyecto = await this.deps.nucleo.ambito(q, proyecto.id, x.ambito);

    const puestos: string[] = [];
    const guardar = async (nudo: string, seccion: string) => { await this.deps.expedientes.coloca(q, { pieza: proyecto.id, nudo, seccion }); puestos.push(nudo); };

    let trozoPieza: Pieza | undefined;
    if (!trozo && !compartir) await guardar(nudoDe("chat", chat), "Conversación");
    else {
      // Al compartir se guarda el texto: quien lo recibe no puede abrir un chat ajeno. Y un trozo lleva solo lo elegido.
      const pruebas: Prueba[] = [];
      for (const m of mensajes) {
        const cita = m.texto.trim().slice(0, 400);
        if (cita.length >= 4) { const pr = await this.deps.evidencia.prueba(q, nudoDe("chat", chat), cita); if (pr) pruebas.push(pr); }
      }
      const texto = mensajes.map((m) => `[${cuando(m.at)}] ${m.quien}: ${m.texto}`).join("\n\n");
      const id = uuidDe(`${q.owner}|chat-trozo|${chat}|${mensajes.map((m) => m.id).join(",")}`);
      const nombre = (trozo ? `Trozo de «${titulo}»` : `«${titulo}» (conversación)`).slice(0, 300);
      trozoPieza = await this.deps.nucleo.crea(q, { id, clase: "hecho", nombre, texto, estado: "aceptada", pruebas, ...(x.ambito ? { ambito: x.ambito } : {}) });
      if (x.ambito && !q.agente && !igual(trozoPieza.ambito, x.ambito)) trozoPieza = await this.deps.nucleo.ambito(q, trozoPieza.id, x.ambito);
      await guardar(nudoDe("pieza", trozoPieza.id), trozo ? "Trozo de conversación" : "Conversación");
    }

    let propuestas: Pieza[] = [], yaEstaban = 0, sinPrueba = 0;
    if (x.sacar) {
      const r = await this.deps.conocimiento.extrae(q, nudoDe("chat", chat), mensajes.map((m) => m.id));
      propuestas = r.propuestas; yaEstaban = r.ya_estaban; sinPrueba = r.sin_prueba;
      for (const p of propuestas) {
        let puesta = p;
        if (x.ambito && !q.agente && !igual(puesta.ambito, x.ambito)) puesta = await this.deps.nucleo.ambito(q, puesta.id, x.ambito);
        await guardar(nudoDe("pieza", puesta.id), "Lo importante");
      }
    }
    return {
      proyecto: { id: proyecto.id, nombre: proyecto.nombre, version: proyecto.version },
      chat: nudoDe("chat", chat),
      ...(trozoPieza ? { trozo: { id: trozoPieza.id, nombre: trozoPieza.nombre } } : {}),
      propuestas: propuestas.map((p) => ({ id: p.id, nombre: p.nombre, clase: p.clase })),
      ya_estaban: yaEstaban, sin_prueba: sinPrueba, puestos,
    };
  }

  /** Parte un archivo (PDF, documento, audio o vídeo) en trozos y lo guarda como cuaderno en apartados. */
  async cuaderno(q: Quien, x: { archivo: string; nombre?: string | undefined; ambito?: Ambito | undefined; escuchar?: boolean | undefined }) {
    const pz = parteNudo(x.archivo); if (!pz || pz.clase !== "archivo") throw new AppError("Eso no es un archivo", 422);
    if (q.agente && x.ambito && x.ambito.tipo !== "personal") throw new AppError(SIN_AGENTE_COMPARTIR, 403);
    const a = await this.deps.archivos.abre(q.owner, pz.id);
    if (q.agente) await this.deps.nucleo.deps.permisos.exige(q.owner, q.agente, [{ op: "leer", sitio: a.sitio }]);
    if (a.carpeta) throw new AppError("Eso es una carpeta, no un archivo", 422);
    const { huella, trozos, aviso } = await this.deps.evidencia.trozos(q, a, x.escuchar ?? false);
    if (!trozos.length) throw new AppError(aviso || "No tiene texto que se pueda leer", 422);
    const nombre = (x.nombre?.trim() || `Cuaderno de «${a.nombre}»`).slice(0, 200);
    const secciones: Seccion[] = [
      { titulo: "Original", nudos: [nudoDe("archivo", a.clave)] },
      ...trozos.slice(0, 200).map((t, i) => ({
        titulo: t.pagina !== undefined ? `Página ${t.pagina}` : t.desdeMs !== undefined ? `Minuto ${Math.floor(t.desdeMs / 60000)}:${String(Math.floor((t.desdeMs % 60000) / 1000)).padStart(2, "0")}` : `Apartado ${i + 1}`,
        dice: t.texto.slice(0, 3000),
        nudos: [],
      })),
    ];
    const pieza = await this.deps.nucleo.crea(q, {
      id: uuidDe(`${q.owner}|cuaderno|${a.clave}|${huella}|${llano(nombre)}`),
      clase: "expediente", nombre, texto: aviso, datos: { secciones, perspectiva: "cuaderno" },
      ...(x.ambito ? { ambito: x.ambito } : {}),
    });
    return { cuaderno: { id: pieza.id, nombre: pieza.nombre, version: pieza.version }, trozos: trozos.length, guardados: secciones.length - 1, aviso, archivo: nudoDe("archivo", a.clave) };
  }
}
