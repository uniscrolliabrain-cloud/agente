// NEO_COMPLETO_V1 - une todo lo que hay (archivos, chats, procedimientos, tareas, fichas, personas, ideas y decisiones) en una sola red, y lo enseña como árbol, grafo o línea del tiempo.
//
// No copia nada: cada nudo es la dirección del original. Lo que esa persona o ese agente no puede ver, no sale ni se cuenta.
import { AppError } from "../errors.ts";
import type { Archivo, Archivos } from "../espacio/archivos.ts";
import type { Drive } from "../espacio/drive.ts";
import type { FichaGuardada } from "../espacio/ficha-archivo.ts";
import type { Fichas } from "../fichas.ts";
import { MODULO_IDS, MODULOS } from "../../../../packages/domain/src/fichas.ts";
import { DE_APPS } from "../../../../packages/domain/src/libro-textos.ts";
import { APPS_MODELO } from "../../../../packages/domain/src/modelos-chat.ts";
import type { AgentTask } from "../../../../packages/domain/src/agent.ts";
import type { SOP } from "../../../../packages/domain/src/sop.ts";
import { sentAt } from "../../../../packages/domain/src/agent-timeline.ts";
import { llano } from "../../../../packages/domain/src/ficha-archivo.ts";
import { alrededor, camino, type Suceso } from "../../../../packages/domain/src/patrimonio/vistas.ts";
import { idDe, type Clase, type Relacion } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import { NOMBRE_CLASE, nudoDe, parteNudo, type Pieza, type Seccion, type Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import { nudosDe, type Nucleo, type Quien } from "./nucleo.ts";
import type { Grafo } from "./grafo.ts";
import type { Neo4j } from "./neo4j.ts";

export interface Mensaje { id?: string; role?: string; content?: unknown; timestamp?: string }
export interface Conversacion { id: string; messages?: Mensaje[] }
interface Hilo { id: string; title?: string; updatedAt?: string; createdAt?: string }
export interface RedDeps { nucleo: Nucleo; drive: Drive; archivos: Archivos; fichas: () => Fichas; capacidades: () => Promise<{ id: string; name: string; description: string }[]>; neo4j?: Neo4j | undefined; /** Título y resumen de las páginas del libro que esa persona puede ver. */ paginas?: ((q: Quien, ids: string[]) => Promise<ReadonlyMap<string, { titulo: string; resumen: string }>>) | undefined; grafo?: Grafo | undefined }
/** Todo lo que se ve de una vez. Se calcula una vez por petición. */
export interface Panorama { tarjetas: Map<string, Tarjeta>; uniones: Relacion[]; archivos: Map<string, Archivo>; lee: Set<string>; fichas: Map<string, FichaGuardada>; piezas: Map<string, Pieza> }

/** Las aplicaciones que existen: las de las fichas, las de los modelos y las que explica el libro. */
export const APPS: readonly string[] = [...new Set([...Object.keys(DE_APPS), ...Object.keys(MODULOS), ...APPS_MODELO.map((a) => a.id)])];
export const esApp = (id: string) => APPS.includes(id);
const nombreApp = (id: string) => (id in MODULOS ? MODULOS[id as keyof typeof MODULOS].nombre : APPS_MODELO.find((a) => a.id === id)?.nombre) ?? `${id[0]!.toUpperCase()}${id.slice(1).replaceAll("-", " ")}`;
const SISTEMA = { id: "sistema", nombre: "Agntia", clase: "sistema" } as const;
const derivada = (de: string, clase: Clase, a: string, por: string, at: string, confirmada = true, quien = ""): Relacion => ({ id: idDe(de, clase, a), de, clase, a, por, autor: quien ? { id: quien, nombre: quien, clase: "sistema" } : SISTEMA, pruebas: [], confianza: confirmada ? 1 : .5, estado: confirmada ? "confirmada" : "propuesta", at });
export class Red {
  constructor(readonly deps: RedDeps) {}
  /** Los archivos que ve, y cuáles puede leer sin preguntar. */
  async archivosDe(q: Quien): Promise<{ todos: Archivo[]; lee: Set<string> }> {
    const { permisos } = this.deps.drive, todos = await this.deps.archivos.todos(q.owner); if (!q.agente) return { todos, lee: new Set(todos.map((a) => a.clave)) };
    const reglas = await permisos.reglas(q.owner), out: Archivo[] = [], lee = new Set<string>();
    for (const a of todos) if (await permisos.valor(q.owner, q.agente, "ver", a.sitio, reglas) === "si") { out.push(a); if (await permisos.valor(q.owner, q.agente, "leer", a.sitio, reglas) === "si") lee.add(a.clave); }
    return { todos: out, lee };
  }
  /** `cita`: apps o páginas del libro que se van a poner ahora. Las demás solo salen si algo las nombra: si no, llenarían la red. */
  async panorama(q: Quien, cita: readonly string[] = []): Promise<Panorama> {
    const { nucleo, drive } = this.deps, { db } = nucleo, person = { id: q.owner, nombre: q.nombre, dirige: q.dirige };
    const [{ todos, lee }, piezas, guardadas, fichas, hilos, chats, sops, tareas, caps, empresa, departamentos] = await Promise.all([this.archivosDe(q), nucleo.piezas(q), nucleo.relaciones(q), drive.fichas.todas(q.owner), db.list<Hilo>(q.owner, "threads", { limit: 2000 }), db.list<Conversacion>(q.owner, "conversations", { limit: 2000 }), db.list<SOP>(q.owner, "sops", { limit: 1000 }), db.list<AgentTask>(q.owner, "tasks", { limit: 500 }), this.deps.capacidades(),
      Promise.all(MODULO_IDS.map((m) => this.deps.fichas().lista(m, person).then((fs) => fs.filter((f) => !f.archivada).map((f) => ({ m, f })), () => []))).then((x) => x.flat()), nucleo.departamentos()]);
    const tarjetas = new Map<string, Tarjeta>(), uniones: Relacion[] = [...guardadas], pon = (t: Tarjeta) => { if (!tarjetas.has(t.nudo)) tarjetas.set(t.nudo, t); return t.nudo; }, valor = (clase: "persona" | "empresa" | "tema" | "etiqueta", x: string) => pon({ nudo: nudoDe(clase, llano(x)), clase, que: { persona: "Persona", empresa: "Empresa", tema: "Tema", etiqueta: "Etiqueta" }[clase], nombre: x.trim(), dice: "" });
    const suyas = new Map(fichas.map((f) => [f.id, f])), vivos = new Set(todos.map((a) => a.clave));
    for (const a of todos) {
      const f = lee.has(a.clave) ? suyas.get(a.clave) : undefined, ficha = f?.ficha ?? f?.propuesta?.ficha, n = pon({ nudo: nudoDe("archivo", a.clave), clase: "archivo", que: a.carpeta ? "Carpeta" : a.tipo === "documento" ? "Documento" : "Archivo", nombre: a.nombre, dice: ficha?.resumen ?? (lee.has(a.clave) ? a.item?.description ?? "" : ""), at: a.at, de: a.origen }), padre = a.access?.node.parent;
      if (padre && vivos.has(`drive:${padre}`)) uniones.push(derivada(n, "parte_de", nudoDe("archivo", `drive:${padre}`), "Está en esa carpeta", a.at));
      if (ficha) for (const [c, xs] of [["persona", ficha.personas], ["empresa", ficha.empresas], ["tema", ficha.temas], ["etiqueta", ficha.etiquetas]] as const) for (const x of xs) if (llano(x)) uniones.push(derivada(n, "habla_de", valor(c, x), "Sale en su ficha", f!.updatedAt, Boolean(f!.ficha), f!.ficha ? f!.autor : f!.propuesta?.autor));
    }
    for (const p of piezas) {
      const n = pon({ nudo: nudoDe("pieza", p.id), clase: "pieza", que: NOMBRE_CLASE[p.clase], nombre: p.nombre, dice: (p.datos.definicion ?? p.texto).slice(0, 300), at: p.cambiada, estado: p.estado, de: p.ambito.tipo });
      for (const x of nudosDe(p.datos.secciones)) uniones.push(derivada(x, "parte_de", n, `Está en «${p.nombre}»`, p.cambiada));
      for (const x of p.datos.mapa?.nodos ?? []) if (x.clase === "activo") uniones.push(derivada(x.dice, "parte_de", n, `Está en el mapa «${p.nombre}»`, p.cambiada));
      for (const x of new Set(p.pruebas.map((y) => y.activo))) uniones.push({ ...derivada(n, "sale_de", x, "Es de donde sale", p.creada), pruebas: p.pruebas.filter((y) => y.activo === x) });
      if (p.datos.responsable) uniones.push(derivada(n, "responsable", valor("persona", p.datos.responsable), "Es quien responde de ello", p.cambiada, p.estado === "aceptada"));
      if (p.datos.sopId) uniones.push(derivada(n, "usa", nudoDe("sop", p.datos.sopId), "Es el procedimiento que se creó", p.cambiada));
    }
    // Los chats son de la persona. Un agente llega a ellos por su herramienta de buscar, como siempre.
    const titulos = new Map(hilos.map((h) => [h.id, h]));
    for (const c of chats) { const ultimo = c.messages?.map(sentAt).filter((x): x is number => x !== null).at(-1); pon({ nudo: nudoDe("chat", c.id), clase: "chat", que: "Conversación", nombre: titulos.get(c.id)?.title || "Conversación sin título", dice: "", ...(ultimo ? { at: new Date(ultimo).toISOString() } : titulos.get(c.id)?.updatedAt ? { at: titulos.get(c.id)!.updatedAt! } : {}) }); }
    const capacidad = new Map(caps.map((c) => [c.id, c])), ponCap = (id: string) => { const c = capacidad.get(id); return pon({ nudo: nudoDe("capacidad", id), clase: "capacidad", que: "Capacidad", nombre: c?.name ?? id, dice: c?.description.slice(0, 300) ?? "" }); };
    for (const c of caps) ponCap(c.id);
    for (const s of sops) {
      const n = pon({ nudo: nudoDe("sop", s.id), clase: "sop", que: "Procedimiento", nombre: s.name, dice: s.description.slice(0, 300), ...(s.updatedAt ? { at: s.updatedAt } : {}), estado: s.active ? "encendido" : "apagado" });
      for (const paso of s.steps) { const id = paso.tool === "capability" && typeof (paso.params as { capabilityId?: unknown } | undefined)?.capabilityId === "string" ? (paso.params as { capabilityId: string }).capabilityId : paso.tool; uniones.push(derivada(n, "usa", ponCap(id), `Lo usa en «${paso.title}»`, s.updatedAt ?? "")); }
    }
    for (const t of tareas) { const n = pon({ nudo: nudoDe("tarea", t.id), clase: "tarea", que: "Trabajo", nombre: String((t as { title?: string }).title ?? t.id).slice(0, 200), dice: "", at: (t as { updatedAt?: string }).updatedAt ?? "", estado: t.status }), sop = t.state?.sopId; if (typeof sop === "string" && tarjetas.has(nudoDe("sop", sop))) uniones.push(derivada(n, "sale_de", nudoDe("sop", sop), "Lo puso en marcha ese procedimiento", (t as { createdAt?: string }).createdAt ?? "")); }
    for (const { m, f } of empresa) { const n = pon({ nudo: nudoDe("ficha", `${m}/${f.id}`), clase: "ficha", que: MODULOS[m].nombre, nombre: f.nombre, dice: "", estado: f.estado }); const nombre = llano(f.nombre); for (const c of ["empresa", "persona"] as const) if (tarjetas.has(nudoDe(c, nombre))) uniones.push(derivada(n, "habla_de", nudoDe(c, nombre), "Se llama igual", "", false)); }
    for (const d of departamentos) { const n = pon({ nudo: nudoDe("departamento", d.id), clase: "departamento", que: "Departamento", nombre: d.nombre, dice: "" }); for (const p of piezas) if (p.ambito.tipo === "departamento" && p.ambito.departamento === d.id) uniones.push(derivada(nudoDe("pieza", p.id), "parte_de", n, "Es de ese departamento", p.cambiada)); }
    const fuera = [...new Set([...cita, ...piezas.flatMap((p) => [...nudosDe(p.datos.secciones), ...(p.datos.mapa?.nodos ?? []).filter((x) => x.clase === "activo").map((x) => x.dice)]), ...guardadas.flatMap((r) => [r.de, r.a])])].flatMap((n) => { const x = parteNudo(n); return x && (x.clase === "libro" || (x.clase === "app" && esApp(x.id))) ? [{ n, ...x }] : []; });
    if (fuera.length) { const pagina = (x: { clase: string; id: string }) => x.clase === "app" ? `app/${x.id}` : x.id, hay = await this.deps.paginas?.(q, fuera.map(pagina)); for (const x of fuera) { const y = hay?.get(pagina(x)); if (x.clase === "app") pon({ nudo: x.n, clase: "app", que: "Aplicación", nombre: y?.titulo ?? nombreApp(x.id), dice: y?.resumen ?? "" }); else if (y) pon({ nudo: x.n, clase: "libro", que: "El libro", nombre: y.titulo, dice: y.resumen }); } }
    // Una unión a algo que no se ve no se enseña. Los nudos con nombre propio (persona, tema…) sí se crean al citarlos.
    for (const r of guardadas) for (const x of [r.de, r.a]) { const p = parteNudo(x); if (p && ["persona", "empresa", "tema", "etiqueta"].includes(p.clase) && !tarjetas.has(x)) valor(p.clase as "tema", p.id); }
    const vistas = new Map<string, Relacion>(); for (const r of uniones) if (tarjetas.has(r.de) && tarjetas.has(r.a) && r.de !== r.a) { const ya = vistas.get(`${r.de}|${r.clase}|${r.a}`); if (!ya || ya.autor.id === "sistema") vistas.set(`${r.de}|${r.clase}|${r.a}`, r); }
    const p: Panorama = { tarjetas, uniones: [...vistas.values()], archivos: new Map(todos.map((a) => [a.clave, a])), lee, fichas: suyas, piezas: new Map(piezas.map((p) => [p.id, p])) };
    // La copia en Neo4j se pone al día con esta vista, solo si algo ha cambiado.
    await this.deps.grafo?.alDia(q, p);
    return p;
  }
  /** Lo que el grafo une con estos nudos, a uno o dos saltos. Solo lo que esta vista ve y uniones que existen de verdad. */
  async cerca(q: Quien, nudos: readonly string[], p: Panorama): Promise<{ nudos: string[]; uniones: Relacion[] }> {
    const ne = this.deps.neo4j; if (!ne || !nudos.length) return { nudos: [], uniones: [] };
    const ids = await ne.vecinos(q.tenantId, nudos, [...p.tarjetas.keys()], 2).catch(() => []);
    const semilla = new Set(nudos), nuevos = new Set(ids.filter((n) => !semilla.has(n) && p.tarjetas.has(n)));
    if (!nuevos.size) return { nudos: [], uniones: [] };
    const toca = (a: string, b: string) => (semilla.has(a) && nuevos.has(b)) || (semilla.has(b) && nuevos.has(a)) || (nuevos.has(a) && nuevos.has(b));
    return { nudos: [...nuevos], uniones: p.uniones.filter((r) => r.estado !== "rechazada" && r.estado !== "obsoleta" && toca(r.de, r.a)) };
  }
  /** Neo desde cualquier cosa: qué es, qué tiene alrededor, de dónde sale y qué se puede hacer. */
  async explora(q: Quien, x: { nudo?: string | undefined; saltos?: number | undefined; tope?: number | undefined; clases?: Clase[] | undefined; propuestas?: boolean | undefined }, ya?: Panorama) {
    const p = ya ?? await this.panorama(q), grado = new Map<string, number>(); for (const r of p.uniones) for (const n of [r.de, r.a]) grado.set(n, (grado.get(n) ?? 0) + 1);
    const centro = x.nudo ?? [...p.tarjetas.values()].filter((t) => t.clase !== "capacidad" && t.que !== "Carpeta").sort((a, b) => (grado.get(b.nudo) ?? 0) - (grado.get(a.nudo) ?? 0))[0]?.nudo; if (!centro) return { centro: null, nudos: [], uniones: [], mas: 0, contexto: null };
    const c = p.tarjetas.get(centro); if (!c) throw new AppError("Eso no existe o no tienes acceso", 404);
    const mirar = { propuestas: x.propuestas ?? true, ...(x.clases?.length ? { clases: x.clases } : {}) }, v = alrededor(p.uniones, centro, x.saltos ?? 1, x.tope ?? 40, mirar);
    const suya = c.clase === "pieza" ? p.piezas.get(parteNudo(centro)!.id) : undefined, archivo = c.clase === "archivo" ? p.archivos.get(parteNudo(centro)!.id) : undefined;
    const puede = q.agente && archivo ? Object.fromEntries(await Promise.all((["leer", "editar", "organizar", "borradores", "relacionar"] as const).map(async (op) => [op, await this.deps.drive.permisos.valor(q.owner, q.agente!, op, archivo.sitio)]))) : { leer: "si", editar: archivo ? archivo.access?.editar ? "si" : "no" : suya ? suya.dueno === q.owner || q.dirige ? "si" : "no" : "no" };
    return { centro: c, nudos: v.nudos.map((n) => ({ ...p.tarjetas.get(n.id)!, lejos: n.lejos, uniones: grado.get(n.id) ?? 0 })), uniones: v.relaciones, mas: v.mas,
      contexto: { esta_en: p.uniones.filter((r) => r.de === centro && r.clase === "parte_de").map((r) => p.tarjetas.get(r.a)!), procedencia: suya ? { autor: suya.autor, creada: suya.creada, version: suya.version, estado: suya.estado, ambito: suya.ambito, pruebas: suya.pruebas } : archivo ? { origen: archivo.origen, cambiado: archivo.at, mio: archivo.mio, ficha: p.lee.has(archivo.clave) ? p.fichas.get(archivo.clave)?.ficha ?? null : null } : null, permisos: puede } };
  }
  /** Por dónde se llega de una cosa a otra. Neo4j lo busca más lejos; lo que diga se comprueba aquí. */
  async camino(q: Quien, de: string, a: string) {
    const p = await this.panorama(q); if (!p.tarjetas.has(de) || !p.tarjetas.has(a)) throw new AppError("Eso no existe o no tienes acceso", 404);
    const lejos = await this.deps.neo4j?.camino(q.tenantId, de, a, [...p.tarjetas.keys()]).catch(() => null), porId = new Map(p.uniones.map((r) => [`${r.de}|${r.clase}|${r.a}`, r])), suyo = lejos?.map((x) => porId.get(x));
    const pasos = suyo?.length && suyo.every(Boolean) ? suyo as Relacion[] : camino(p.uniones, de, a);
    return { unidos: pasos !== null, pasos: (pasos ?? []).map((r) => ({ de: p.tarjetas.get(r.de)!, clase: r.clase, a: p.tarjetas.get(r.a)!, por: r.por, estado: r.estado })) };
  }
  /** El mismo patrimonio como árbol de carpetas, árbol por lo que significa, o línea del tiempo. Con `nudos`, solo eso. */
  async vista(q: Quien, que: "carpetas" | "temas" | "personas" | "empresas" | "clases" | "tiempo" | "departamentos" | "proyectos", x: { nudos?: readonly string[] | undefined; hasta?: string | undefined } = {}, ya?: Panorama) {
    const p = ya ?? await this.panorama(q), solo = x.nudos ? new Set(x.nudos) : null, entra = (n: string) => (!solo || solo.has(n)) && p.tarjetas.has(n), sale = [...p.tarjetas.values()].filter((t) => entra(t.nudo) && t.clase !== "capacidad"), orden = (a: Tarjeta, b: Tarjeta) => a.nombre.localeCompare(b.nombre, "es", { numeric: true });
    interface Rama { nudo: string | null; nombre: string; cosas: Tarjeta[]; ramas: Rama[] }
    if (que === "carpetas") {
      const files = [...p.archivos.values()].filter((a) => entra(nudoDe("archivo", a.clave))), padre = (a: Archivo) => a.access?.node.parent && p.archivos.has(`drive:${a.access.node.parent}`) && entra(`archivo:drive:${a.access.node.parent}`) ? `drive:${a.access.node.parent}` : null, hijos = new Map<string | null, Archivo[]>();
      for (const a of files) hijos.set(padre(a), [...(hijos.get(padre(a)) ?? []), a]);
      const hace = (clave: string | null, nombre: string, nivel: number): Rama => { const xs = hijos.get(clave) ?? []; return { nudo: clave ? nudoDe("archivo", clave) : null, nombre, cosas: xs.filter((a) => !a.carpeta).map((a) => p.tarjetas.get(nudoDe("archivo", a.clave))!).sort(orden), ramas: nivel > 40 ? [] : xs.filter((a) => a.carpeta).map((a) => hace(a.clave, a.nombre, nivel + 1)).sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true })) }; };
      return { que, ramas: [hace(null, "Todo", 0)] };
    }
    if (que === "tiempo") {
      const sucesos: (Suceso & { nombre: string })[] = [], pon = (at: string | undefined, dice: string, sobre: string, quien = "") => { if (at && (!x.hasta || at <= x.hasta) && entra(sobre)) sucesos.push({ at, que: dice, sobre, quien, nombre: p.tarjetas.get(sobre)!.nombre }); };
      for (const a of p.archivos.values()) { const n = nudoDe("archivo", a.clave); pon(a.access?.node.createdAt ?? a.item?.createdAt, "Se guardó", n); if (a.at !== (a.access?.node.createdAt ?? a.item?.createdAt)) pon(a.at, "Cambió", n); }
      for (const y of p.piezas.values()) { const n = nudoDe("pieza", y.id); pon(y.creada, `Nació: ${NOMBRE_CLASE[y.clase].toLowerCase()}`, n, y.autor.nombre); if (y.decidio) pon(y.decidio.at, y.estado === "aceptada" ? "Se aceptó" : y.estado === "rechazada" ? "Se rechazó" : "Se decidió", n, y.decidio.quien.nombre); }
      for (const r of p.uniones) if (r.autor.clase !== "sistema") { pon(r.at, "Se propuso una unión", r.de, r.autor.nombre); if (r.decidio) pon(r.decidio.at, r.estado === "confirmada" ? "Se aceptó una unión" : "Se decidió una unión", r.de, r.decidio.quien.nombre); }
      for (const t of p.tarjetas.values()) if (t.clase === "chat" || t.clase === "tarea") pon(t.at, t.clase === "chat" ? "Se habló" : "Se trabajó", t.nudo);
      return { que, sucesos: sucesos.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 1000) };
    }
    if (que === "clases") { const m = new Map<string, Tarjeta[]>(); for (const t of sale) if (!["persona", "empresa", "tema", "etiqueta"].includes(t.clase)) m.set(t.que, [...(m.get(t.que) ?? []), t]); return { que, ramas: [...m].map(([nombre, cosas]): Rama => ({ nudo: null, nombre, cosas: cosas.sort(orden), ramas: [] })).sort((a, b) => b.cosas.length - a.cosas.length) }; }
    // Árbol lógico: dónde vive cada pieza según la empresa (empresa, departamento, personal o restringido), no según la carpeta.
    if (que === "departamentos") {
      const nombres = new Map((await this.deps.nucleo.departamentos()).map((d) => [d.id, d.nombre])), m = new Map<string, Tarjeta[]>();
      for (const y of p.piezas.values()) { const t = p.tarjetas.get(nudoDe("pieza", y.id)); if (!t || !entra(t.nudo)) continue; const k = y.ambito.tipo === "empresa" ? "Toda la empresa" : y.ambito.tipo === "personal" ? "Personal" : y.ambito.tipo === "restringido" ? "Solo algunas personas" : `Departamento: ${nombres.get(y.ambito.departamento) ?? "sin nombre"}`; m.set(k, [...(m.get(k) ?? []), t]); }
      return { que, ramas: [...m].map(([nombre, cosas]): Rama => ({ nudo: null, nombre, cosas: cosas.sort(orden), ramas: [] })).sort((a, b) => b.cosas.length - a.cosas.length || a.nombre.localeCompare(b.nombre, "es")) };
    }
    // Por proyecto: cada proyecto con lo que cuelga de él (`parte_de`), y lo que no tiene proyecto aparte.
    if (que === "proyectos") {
      const hijos = new Map<string, string[]>(); for (const r of p.uniones) if (r.clase === "parte_de" && r.estado !== "rechazada" && r.estado !== "obsoleta") hijos.set(r.a, [...(hijos.get(r.a) ?? []), r.de]);
      const suyos = (n: string) => { const out = new Set<string>(), cola = [...(hijos.get(n) ?? [])]; for (const x of cola) { if (out.has(x) || out.size >= 5000) continue; out.add(x); cola.push(...(hijos.get(x) ?? [])); } return out; };
      const ramas = [...p.piezas.values()].filter((y) => y.clase === "proyecto" && !["rechazada", "obsoleta", "archivada"].includes(y.estado)).map((y): Rama => { const n = nudoDe("pieza", y.id); return { nudo: n, nombre: y.nombre, cosas: [...suyos(n)].filter((x) => x !== n && p.tarjetas.has(x)).map((x) => p.tarjetas.get(x)!), ramas: [] }; }).filter((r) => (r.nudo !== null && entra(r.nudo)) || r.cosas.some((t) => entra(t.nudo))).sort((a, b) => b.cosas.length - a.cosas.length || a.nombre.localeCompare(b.nombre, "es"));
      const puestos = new Set(ramas.flatMap((r) => r.cosas.map((t) => t.nudo))), conProyecto = new Set(ramas.map((r) => r.nudo)), sueltos = sale.filter((t) => ["archivo", "pieza", "chat", "sop"].includes(t.clase) && t.que !== "Carpeta" && !puestos.has(t.nudo) && !conProyecto.has(t.nudo)).sort(orden);
      return { que, ramas: [...ramas, ...(sueltos.length ? [{ nudo: null, nombre: "Sin proyecto", cosas: sueltos, ramas: [] }] : [])] };
    }
    const clase = que === "temas" ? "tema" : que === "personas" ? "persona" : "empresa", m = new Map<string, Set<Tarjeta>>(), puestos = new Set<string>();
    for (const r of p.uniones) if (r.a.startsWith(`${clase}:`) && entra(r.de) && r.estado !== "rechazada" && r.estado !== "obsoleta") { m.set(r.a, (m.get(r.a) ?? new Set()).add(p.tarjetas.get(r.de)!)); puestos.add(r.de); }
    const sueltos = sale.filter((t) => ["archivo", "pieza", "chat"].includes(t.clase) && t.que !== "Carpeta" && !puestos.has(t.nudo)).sort(orden);
    return { que, ramas: [...[...m].map(([n, cosas]): Rama => ({ nudo: n, nombre: p.tarjetas.get(n)!.nombre, cosas: [...cosas].sort(orden), ramas: [] })).sort((a, b) => b.cosas.length - a.cosas.length), ...(sueltos.length ? [{ nudo: null, nombre: "Sin colocar", cosas: sueltos, ramas: [] }] : [])] };
  }
  /** Los apartados con sus tarjetas. Lo que ya no está o no puede ver se cuenta sin decir qué es. */
  pinta(p: Panorama, ss: readonly Seccion[] = []): { titulo: string; dice?: string; cosas: Tarjeta[]; faltan: number; secciones: unknown[] }[] { return ss.map((s) => { const cosas = s.nudos.flatMap((n) => p.tarjetas.get(n) ?? []); return { titulo: s.titulo, ...(s.dice ? { dice: s.dice } : {}), cosas, faltan: s.nudos.length - cosas.length, secciones: this.pinta(p, s.secciones) }; }); }
  async mensajes(q: Quien, hilo: string): Promise<{ titulo: string; mensajes: { id: string; quien: string; texto: string; at: string }[] }> {
    const [c, h] = await Promise.all([this.deps.nucleo.db.get<Conversacion>(q.owner, "conversations", hilo), this.deps.nucleo.db.get<Hilo>(q.owner, "threads", hilo)]); if (!c) throw new AppError("Esa conversación no existe o no tienes acceso", 404);
    return { titulo: h?.title || "Conversación sin título", mensajes: (c.messages ?? []).flatMap((m, i) => typeof m.content === "string" && m.content.trim() && (m.role === "user" || m.role === "assistant") ? [{ id: m.id ?? `n${i}`, quien: m.role === "user" ? q.nombre : "El agente", texto: m.content.trim(), at: ((t) => t ? new Date(t).toISOString() : m.timestamp ?? "")(sentAt(m)) }] : []) };
  }
}
