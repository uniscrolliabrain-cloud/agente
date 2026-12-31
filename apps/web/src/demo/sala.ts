// SALA_V1 - la sala de ejemplo, solo en memoria. En una empresa real no aparece.
import type { Encargo, Explorado, Lote, Nota, Pieza, Tarjeta, Union } from "../api/sala";
import { columnaDe, COLUMNAS, completa, deTexto, esColumna, HECHO, lleva, quita } from "../../../../packages/domain/src/patrimonio/proyecto";
import { parteNudo } from "../../../../packages/domain/src/patrimonio/tipos";
import { APP } from "../workspaces/escritorio-v1/catalogo";

const ahora = () => new Date().toISOString(), yo = { id: "demo", nombre: "Tú", clase: "persona" as const };
type Pide = Record<string, unknown>;
const pieza = (id: string, clase: Pieza["clase"], nombre: string, texto: string, estado: Pieza["estado"], datos: Pieza["datos"] = {}): Pieza => ({ id, clase, nombre, texto, estado, datos, ambito: { tipo: "empresa" }, dueno: "demo", pruebas: [], autor: yo, creada: ahora(), cambiada: ahora(), version: 1 } as unknown as Pieza);
let piezas: Pieza[] = [pieza("demo-decision", "decision", "Los presupuestos caducan a los 30 días", "Así no se trabaja con precios viejos.", "aceptada", { motivo: "Los materiales cambian de precio" }), pieza("demo-idea", "idea", "Enviar una foto al acabar cada obra", "El cliente ve el resultado sin tener que pedirlo.", "propuesta"), pieza("demo-concepto", "concepto", "Visita", "", "aceptada", { definicion: "Ir a ver la obra antes de dar un precio." }), pieza("demo-mesa", "mesa", "Mesa de ejemplo", "Todo lo de un trabajo, junto.", "aceptada", { secciones: [{ titulo: "Decisiones", nudos: ["pieza:demo-decision"] }] })];
let uniones: Union[] = [{ id: "demo-union", de: "pieza:demo-idea", a: "pieza:demo-decision", clase: "habla_de", por: "Las dos tratan del cierre de una obra", estado: "propuesta", confianza: .7, pruebas: [], autor: { nombre: "Laia", clase: "agente" } }], encargos: Encargo[] = [], lotes: Lote[] = [], fotos: string[] = [], n = 0;
const NOMBRE: Record<string, string> = { idea: "Idea", decision: "Decisión", concepto: "Concepto", mesa: "Mesa de trabajo", mapa: "Mapa", expediente: "Expediente", proyecto: "Proyecto", tarea: "Tarea", incidencia: "Incidencia", pregunta: "Pregunta abierta", riesgo: "Riesgo", requisito: "Requisito" };
const cara = (p: Pieza): Tarjeta => ({ nudo: `pieza:${p.id}`, clase: "pieza", que: NOMBRE[p.clase] ?? p.clase, nombre: p.nombre, dice: p.texto, estado: p.estado, at: p.cambiada }), vivas = () => piezas.filter((p) => !p.papelera), de = (id: unknown) => { const p = piezas.find((x) => x.id === id); if (!p) throw new Error("Eso ya no está"); return p; }, por = (nudo: string) => vivas().map(cara).find((t) => t.nudo === nudo);
const cambia = (id: unknown, x: Partial<Pieza>) => { const p = { ...de(id), ...x, version: de(id).version + 1, cambiada: ahora() }; piezas = piezas.map((y) => y.id === id ? p : y); return p; }, crea = (x: Pide, clase = String(x.clase ?? "idea")) => { const p = pieza(typeof x.id === "string" ? x.id : `demo-${++n}`, clase as Pieza["clase"], String(x.nombre), String(x.texto ?? x.pedido ?? ""), (x.estado as Pieza["estado"] | undefined) ?? "aceptada", x.datos as Pieza["datos"] | undefined ?? {}); piezas = [p, ...piezas]; return p; };
const nota: Nota = { total: 8.2, criterios: [{ id: "claridad", nombre: "Claridad", nota: 8.5, seguro: .8, por: "Se entiende a la primera." }, { id: "pruebas", nombre: "Pruebas", nota: 7.8, seguro: .7, por: "Falta decir de dónde sale una cifra." }], juicio: "Nota de ejemplo.", mejorar: ["Decir de dónde sale cada cifra"], faltan: [], suspende: [], aviso: "" };

// PROYECTOS_V1 - un proyecto de ejemplo, con las mismas reglas que el servidor.
const nuevoProyecto = (x: Pide) => { const l = deTexto(String(x.contenido ?? "")); let ss = completa(); for (const a of l.apuntes) ss = lleva(ss, `pieza:${pieza2(a.clase, a.nombre, a.texto, a.responsable, a.sitio === HECHO).id}`, a.sitio); for (const y of l.nudos) ss = lleva(ss, y.nudo, y.sitio); return crea({ ...x, texto: x.texto ?? l.texto, datos: { secciones: ss } }, "proyecto"); };
const pieza2 = (clase: string, nombre: string, texto = "", responsable = "", hecha = false, id?: unknown) => crea({ ...(typeof id === "string" ? { id } : {}), nombre, texto, estado: hecha ? "aceptada" : "borrador", datos: responsable ? { responsable } : {} }, clase);
const tarjeta = (n: string): Tarjeta | undefined => { const x = parteNudo(n), app = x?.clase === "app" ? APP.get(x.id) : undefined; return app ? { nudo: n, clase: "app", que: "Aplicación", nombre: app.nombre, dice: "" } : x?.clase === "libro" ? { nudo: n, clase: "libro", que: "El libro", nombre: x.id, dice: "" } : x?.clase === "archivo" ? { nudo: n, clase: "archivo", que: "Carpeta", nombre: "Carpeta del proyecto", dice: "" } : por(n); };
nuevoProyecto({ id: "demo-proyecto", nombre: "Web nueva de la panadería", contenido: "Que los vecinos encarguen el pan desde el móvil y lo recojan sin esperar.\n\n## Ideas\n- Encargos fijos cada semana\n## Por hacer\n- Fotos de los panes @Carla\n- Pregunta: ¿se paga al recoger o antes?\n- Textos de la portada @Ana\n## En marcha\n- Página de encargos @Pedro\n- Fallo: el horario del domingo sale mal\n## En revisión\n- Precios de Navidad\n## Hecho\n- [x] Comprar la dirección web\n- [x] Elegir los colores\n## Decisiones\n- Se recoge en tienda, sin reparto\n## Apps\n- app:estudio\n- app:agenda\n- app:facturas\n## El libro\n- libro:app/proyectos" });

/** Lo mismo que hace el servidor, en pequeño y sin gastar. */
export function demoSala(que: string, x: Pide): unknown {
  const secciones = (p: Pieza) => (p.datos.secciones ?? []).map((s) => ({ titulo: s.titulo, cosas: s.nudos.map(por).filter((t): t is Tarjeta => Boolean(t)), faltan: 0, secciones: [] }));
  switch (que) {
    case "explorar": { const centro = (typeof x.nudo === "string" ? por(x.nudo) : vivas().map(cara)[0]) ?? null, us = uniones.filter((u) => u.de === centro?.nudo || u.a === centro?.nudo); return { centro, nudos: us.map((u) => por(u.de === centro?.nudo ? u.a : u.de)).filter((t): t is Tarjeta => Boolean(t)).map((t) => ({ ...t, lejos: 1, uniones: 1 })), uniones: us, mas: 0, contexto: null } satisfies Explorado; }
    case "vista": return x.que === "tiempo" ? { que: "tiempo", sucesos: vivas().map((p) => ({ at: p.creada, que: "Se guardó", sobre: `pieza:${p.id}`, quien: "Tú", nombre: p.nombre })) } : { que: x.que, ramas: [...new Set(vivas().map((p) => cara(p).que))].map((q) => ({ nudo: null, nombre: q, ramas: [], cosas: vivas().map(cara).filter((t) => t.que === q) })) };
    case "buscar": return { hay: vivas().map(cara).filter((t) => `${t.nombre} ${t.dice}`.toLowerCase().includes(String(x.texto).toLowerCase())).map((t) => ({ ...t, por: "por palabras", texto: t.dice })) };
    case "preguntar": return { respuesta: "En la demo no contesta la IA. En tu empresa, aquí sale la respuesta y de dónde sale cada cosa.", fuentes: vivas().slice(0, 2).map((p) => ({ nudo: `pieza:${p.id}`, que: cara(p).que, nombre: p.nombre, dice: p.texto })), intencion: "ejemplo" };
    case "ideas": case "sabiamos": { const tiene = (k: string, v: string) => !Array.isArray(x[k]) || (x[k] as string[]).includes(v); return { piezas: piezas.filter((p) => Boolean(p.papelera) === Boolean(x.papelera) && tiene("clases", p.clase) && tiene("estados", p.estado)) }; }
    case "idea": { const p = de(x.id); return { pieza: p, secciones: secciones(p), mia: true, puede: true }; }
    case "historia": return { versiones: [{ version: 1, at: ahora(), quien: yo, que: "Se guardó" }] };
    case "vocabulario": return { conceptos: vivas().filter((p) => p.clase === "concepto"), chocan: [] };
    case "uniones": return { uniones: uniones.filter((u) => por(u.de) && por(u.a)).map((u) => ({ ...u, desde: por(u.de), hasta: por(u.a) })) };
    case "departamentos": return { departamentos: [] };
    case "crear": return crea(x);
    case "cambiar": return cambia(x.id, { ...(x.nombre ? { nombre: String(x.nombre) } : {}), ...(x.texto !== undefined ? { texto: String(x.texto) } : {}), datos: { ...de(x.id).datos, ...(x.datos as object | undefined) } });
    case "estado": return cambia(x.id, { estado: x.estado as Pieza["estado"] });
    case "quien_lo_ve": return cambia(x.id, { ambito: x.ambito as Pieza["ambito"] });
    case "papelera": return cambia(x.id, { papelera: ahora() } as Partial<Pieza>);
    case "recuperar": return cambia(x.id, { papelera: undefined } as unknown as Partial<Pieza>);
    case "borrar": piezas = piezas.filter((p) => p.id !== x.id); return { borrada: true };
    case "unir": uniones = [{ id: `demo-union-${++n}`, de: String(x.de), a: String(x.a), clase: x.clase as Union["clase"], por: String(x.por), estado: x.confirmada ? "confirmada" : "propuesta", confianza: 1, pruebas: [], autor: { nombre: "Tú", clase: "persona" } }, ...uniones]; return uniones[0];
    case "decidir_union": uniones = uniones.map((u) => u.id === x.id ? { ...u, estado: x.estado as Union["estado"] } : u); return uniones.find((u) => u.id === x.id);
    case "expediente": return crea({ ...x, datos: { secciones: [{ titulo: "Lo que hay", nudos: vivas().slice(0, 5).map((p) => `pieza:${p.id}`) }] } }, String(x.clase ?? "expediente"));
    case "proyectos": return { preparados: [], antiguos: [], proyectos: vivas().filter((p) => p.clase === "proyecto").map((p) => { const de = (c: string) => p.datos.secciones?.find((y) => y.titulo === c)?.nudos.filter(por) ?? [], sigue = de("En marcha")[0] ?? de("Por hacer")[0]; return { id: p.id, nombre: p.nombre, texto: p.texto, estado: p.estado, ambito: p.ambito, total: COLUMNAS.slice(1).reduce((t, c) => t + de(c).length, 0), hechas: de(HECHO).length, en_marcha: de("En marcha").length, toca: sigue ? por(sigue)?.nombre ?? "" : "", creada: p.creada, cambiada: p.cambiada }; }) };
    case "proyecto": { const p = de(x.id), ss = completa(p.datos.secciones).map((y) => { const cosas = y.nudos.flatMap((nudo) => { const t = tarjeta(nudo), z = piezas.find((w) => `pieza:${w.id}` === nudo); return t ? [{ ...t, ...(z ? { que_es: z.clase, responsable: z.datos.responsable, fecha: z.datos.fecha } : {}) }] : []; }); return { titulo: y.titulo, cosas, faltan: y.nudos.length - cosas.length }; }); return { pieza: p, puede: true, columnas: ss.filter((y) => esColumna(y.titulo)), apartados: ss.filter((y) => !esColumna(y.titulo)), ultimo: [{ at: p.cambiada, que: "Cambió", sobre: `pieza:${p.id}`, quien: "Tú", nombre: p.nombre }] }; }
    case "proyecto_nuevo": return nuevoProyecto(x);
    case "proyecto_apuntar": { const y = pieza2(String(x.clase ?? "tarea"), String(x.nombre), String(x.texto ?? ""), String(x.responsable ?? ""), x.columna === HECHO, x.id), p = de(x.proyecto); if (x.fecha) cambia(y.id, { datos: { ...y.datos, fecha: String(x.fecha) } }); cambia(p.id, { datos: { ...p.datos, secciones: lleva(p.datos.secciones ?? [], `pieza:${y.id}`, String(x.columna ?? "Por hacer")) } }); return y; }
    case "proyecto_mover": { const p = de(x.proyecto), nudo = String(x.nudo), antes = columnaDe(p.datos.secciones, nudo), z = piezas.find((w) => `pieza:${w.id}` === nudo); if (z && antes !== x.a && (x.a === HECHO || antes === HECHO)) cambia(z.id, { estado: x.a === HECHO ? "aceptada" : "borrador" }); return cambia(p.id, { datos: { ...p.datos, secciones: lleva(p.datos.secciones ?? [], nudo, String(x.a), x.antes ? String(x.antes) : null) } }); }
    case "proyecto_terminar": return cambia(x.id, { estado: x.abrir ? "aceptada" : "archivada" });
    case "proyecto_deshacer": throw new Error("En la demostración no se deshace.");
    case "proyecto_quien": return cambia(x.id, { ambito: x.ambito as Pieza["ambito"] });
    case "colocar": { if (de(x.pieza).clase === "proyecto") { const p = de(x.pieza), ss = p.datos.secciones ?? []; return cambia(p.id, { datos: { ...p.datos, secciones: x.quitar ? quita(ss, String(x.nudo), x.seccion ? String(x.seccion) : undefined) : lleva(ss, String(x.nudo), String(x.seccion ?? "Documentos")) } }); }
      const p = de(x.pieza), [primera, ...otras] = p.datos.secciones ?? []; return cambia(p.id, { datos: { ...p.datos, secciones: [{ titulo: primera?.titulo ?? "Lo que hay", nudos: [...new Set([...primera?.nudos ?? [], String(x.nudo)])] }, ...otras] } }); }
    case "mesa": { const p = de(x.id), cosas = secciones(p).flatMap((s) => s.cosas); return { pieza: p, secciones: secciones(p), archivos: [], chats: [], procedimientos: [], decisiones: cosas.filter((t) => t.que === "Decisión"), propuestas: cosas.filter((t) => t.estado === "propuesta"), aceptado: cosas.filter((t) => t.estado === "aceptada"), mapas: [], uniones: [], evidencias: [], huecos: [], tiempo: [] }; }
    case "mapa_hacer": return crea({ ...x, datos: { mapa: { nodos: vivas().slice(0, 5).map((p, i) => ({ id: `n${i}`, clase: "activo", dice: `pieza:${p.id}`, x: i % 2 * 240, y: i * 110, ancho: 200, alto: 80 })), lineas: [] } } }, "mapa");
    case "mapa_guardar": return x.id ? cambia(x.id, { nombre: String(x.nombre), datos: { mapa: x.mapa } as Pieza["datos"] }) : crea({ nombre: x.nombre, datos: { mapa: x.mapa } }, "mapa");
    case "mapa_uniones": return { por_proponer: [] };
    case "mapa_sacar": return { nombre: "mapa.canvas", texto: JSON.stringify({ nodes: [], edges: [] }) };
    case "descubrir": return { hallazgos: [{ id: "demo", que: "sin_prueba", dice: "Esta idea no dice de dónde sale.", nudos: ["pieza:demo-idea"], nombres: ["Enviar una foto al acabar cada obra"], grave: false }] };
    case "repasar": return { proceso: x.proceso, nombre: "Repaso de ejemplo", mirado: vivas().length, bien: true, hallazgos: [], nota: x.proceso === "estructura" ? nota : null, lineas: [], at: ahora() };
    case "sacar_conocimiento": return { propuestas: [], ya_estaban: 0, sin_prueba: 0 };
    case "encargos": return { encargos: encargos.map(({ id, pedido, estado }) => ({ id, pedido, estado, at: ahora() })) };
    case "encargar": { const e: Encargo = { id: String(x.id), pedido: String(x.pedido), forma: x.forma as Encargo["forma"], estado: "lista", aviso: "Es un ejemplo: nadie ha trabajado ni se ha gastado nada.", elegida: null, mejores: ["laia"], versiones: ["laia", "marcos", "carla"].map((a, i) => ({ id: a, agente: a, nombre: ["Laia", "Marcos", "Carla"][i]!, enfoque: ["Prudente", "Atrevido", "Muy visual"][i]!, fase: "lista", vuelta: 0, resumen: "Versión de ejemplo.", tiene: { documentos: ["Plan de ejemplo"], conocimiento: [], carpetas: [] }, nota: { ...nota, total: 8.2 - i * .4 }, propuesta: "demo-propuesta", fallo: "" })) }; encargos = [e, ...encargos]; return e; }
    case "encargo": { const e = encargos.find((y) => y.id === x.id); if (!e) throw new Error("Ese encargo ya no está"); return e; }
    case "elegir": encargos = encargos.map((e) => e.id === x.id ? { ...e, estado: "elegida", elegida: String(x.version) } : e); return { propuesta: "demo-propuesta" };
    case "lotes": return { lotes };
    case "meter_archivos": { const l: Lote = { id: `demo-lote-${++n}`, nombre: String(x.nombre), estado: "para_revisar", aviso: "Es un ejemplo: no se ha leído nada.", total: 0, hechos: 0, repetidos: 0, conflictos: 0, fallos: 0, fichas: 0, propuestas: 0, archivos: [] }; lotes = [l, ...lotes]; return l; }
    case "lote": return lotes.find((l) => l.id === x.id);
    case "ramas": return { ramas: [], propuestas: [], conjuntos: fotos.length ? [{ id: "demo-foto", nombre: "Todo el patrimonio", ramas: ["principal"], versiones: fotos, cambiado: ahora() }] : [] };
    case "foto": fotos = [String(x.nombre), ...fotos]; return { nombre: x.nombre };
    case "rama_historial": return { cambios: fotos.map((f) => ({ id: f, mensaje: `Versión ${f}`, autor: yo, at: ahora() })) };
    case "grafo": return { puesto: false, vive: false, di: "Todo funciona con PostgreSQL. Neo4j no está puesto." };
    case "comparar": return { cambios: [] };
    default: throw new Error("Esto no está en la demo");
  }
}
