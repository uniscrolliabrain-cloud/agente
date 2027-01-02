// PATRIMONIO_OPERACIONES_V1 - la lista única de lo que se puede hacer con el patrimonio. De aquí salen las rutas de la pantalla, las herramientas de los agentes y los pasos de los procedimientos: las tres hacen lo mismo y con los mismos permisos.
import { z } from "zod";
import { AppError } from "../errors.ts";
import { PROFESSIONALS } from "../engine/agents/personas/professional-brief.ts";
import { OPERACIONES as OPS_AGENTE, type Operacion as OpAgente } from "../../../../packages/domain/src/permisos-agentes.ts";
import { CLASES } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import { aCanvas, deCanvas, errores, porProponer } from "../../../../packages/domain/src/patrimonio/mapa.ts";
import { CLASES_PIEZA, ESTADOS_PIEZA, nudoDe, parteNudo, type Contenido, type DatosPieza, type Pieza } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Busca } from "./busca.ts";
import type { Conocimiento } from "./conocimiento.ts";
import type { Cuadernos } from "./cuadernos.ts";
import type { Equipo } from "./equipo.ts";
import { sha, type Evidencia } from "./evidencia.ts";
import { esquemaMapa, FORMAS, type Expedientes } from "./expedientes.ts";
import type { Ingesta } from "./ingesta.ts";
import type { Juez } from "./juez.ts";
import type { Neo4j } from "./neo4j.ts";
import { CASA, PIEZAS, TOPE, type Nucleo, type Quien } from "./nucleo.ts";
import { TARJETAS } from "../../../../packages/domain/src/patrimonio/proyecto.ts";
import type { Proyectos } from "./proyectos.ts";
import { nombreRama, type Ramas } from "./ramas.ts";
import type { Red } from "./red.ts";
import { PROCESOS, type Proceso, type Repasos } from "./repasos.ts";
import type { Tandas } from "./tandas.ts";

export interface Piezas { nucleo: Nucleo; red: Red; evidencia: Evidencia; conocimiento: Conocimiento; cuadernos: Cuadernos; busca: Busca; repasos: Repasos; expedientes: Expedientes; ingesta: Ingesta; ramas: Ramas; juez: Juez; equipo: Equipo; tandas: Tandas; proyectos: Proyectos; neo4j?: Neo4j | undefined }
export interface Operacion { id: string; que: string; escribe: boolean; /** Solo la hace una persona en la pantalla. */ persona: boolean; /** Da varios pasos: si falla a mitad, algo puede estar hecho. */ larga: boolean; schema: z.ZodObject; run: (q: Quien, a: never) => Promise<unknown> }
// Un procedimiento pasa textos: «sí», «3» o una lista en JSON también valen.
const suelto = (v: unknown) => { if (typeof v !== "string") return v; const t = v.trim(); if (/^[[{]/.test(t)) try { return JSON.parse(t) as unknown; } catch { return v; } return v; };
const texto = (n: number) => z.string().trim().max(n), nudo = z.string().trim().max(400).refine((n) => parteNudo(n) !== null, "Esa dirección no vale"), nudos = z.preprocess((v) => { const x = suelto(v); return typeof x === "string" ? x.split(/[\n,]+/).map((y) => y.trim()).filter(Boolean) : x; }, z.array(nudo).max(2000)), si = z.preprocess((v) => v === "true" || v === "si" || v === "sí" ? true : v === "false" || v === "no" || v === "" ? false : v, z.boolean()), num = (a: number, b: number) => z.coerce.number().min(a).max(b), opc = <T extends z.ZodType>(s: T) => z.preprocess((v) => v === "" ? undefined : v, s.optional()), uuid = z.uuid(), agente = z.enum(PROFESSIONALS), repo = z.string().regex(/^[a-z0-9-]{4,120}$/), propuesta = z.string().regex(/^[a-z0-9-]{4,120}~[a-z0-9-]{4,60}$/), rama = z.string().trim().min(1).max(80), fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}(T.*)?$/);
const datos = z.preprocess(suelto, z.strictObject({ definicion: texto(3000).optional(), alias: z.array(texto(120)).max(30).optional(), sustituye: uuid.optional(), secciones: z.array(z.lazy(() => seccion)).max(200).optional(), pedido: texto(4000).optional(), responsable: texto(120).optional(), fecha: texto(40).optional(), motivo: texto(3000).optional(), alternativas: z.array(texto(600)).max(20).optional(), pasos: z.array(texto(600)).max(48).optional() }));
const seccion: z.ZodType<{ titulo: string; dice?: string | undefined; nudos: string[]; secciones?: unknown }> = z.strictObject({ titulo: texto(160).min(1), dice: texto(3000).optional(), nudos: z.array(nudo).max(2000), secciones: z.array(z.lazy(() => seccion)).max(200).optional() });
const ambito = z.discriminatedUnion("tipo", [z.strictObject({ tipo: z.literal("personal") }), z.strictObject({ tipo: z.literal("empresa") }), z.strictObject({ tipo: z.literal("departamento"), departamento: uuid }), z.strictObject({ tipo: z.literal("restringido"), personas: z.array(z.string().max(200)).max(200) })]);
const cita = z.strictObject({ nudo, cita: texto(600).min(4) }), prueba = z.object({ activo: nudo, huella: z.string().max(200), mensaje: z.string().max(200).optional(), pagina: z.number().int().positive().optional(), desdeMs: z.number().nonnegative().optional(), hastaMs: z.number().nonnegative().optional(), cita: texto(600).optional() });

export function operaciones(p: Piezas): Operacion[] {
  const out: Operacion[] = [], op = <T extends z.ZodRawShape>(id: string, que: string, forma: T, run: (q: Quien, a: z.output<z.ZodObject<T>>) => Promise<unknown>, x: Partial<Pick<Operacion, "escribe" | "persona" | "larga">> = {}) => { out.push({ id, que, escribe: false, persona: false, larga: false, ...x, schema: z.strictObject(forma) as unknown as z.ZodObject, run: run as Operacion["run"] }); }, W = { escribe: true } as const, P = { escribe: true, persona: true } as const, L = { escribe: true, larga: true } as const;
  /** Las citas se buscan en el original. Si una no está, no se guarda nada. */
  const pruebas = async (q: Quien, xs: { nudo: string; cita: string }[] = []) => Promise.all(xs.map(async (x) => { const y = await p.evidencia.prueba(q, x.nudo, x.cita); if (!y) throw new AppError(`No encuentro «${x.cita.slice(0, 80)}» en ese sitio. No se ha guardado nada.`, 422); return y; }));
  const limpia = (d: z.output<typeof datos> | undefined) => d as DatosPieza | undefined;

  /** Un agente mueve el tablero de un proyecto con sus operaciones, que respetan lo que es de la persona. Por aquí se lo saltaría. */
  const tablero = (q: Quien, clase: string, d: { secciones?: unknown } | undefined) => { if (q.agente && clase === "proyecto" && d?.secciones) throw new AppError("El tablero de un proyecto se cambia con proyecto_nuevo, proyecto_apuntar y proyecto_mover. No se ha hecho nada.", 422); };

  // ---- mirar
  op("explorar", "Neo: qué es algo, qué tiene alrededor, de dónde sale y quién puede tocarlo", { nudo: opc(nudo), saltos: opc(num(1, 3)), tope: opc(num(5, 200)), clases: opc(z.array(z.enum(CLASES))), propuestas: opc(si) }, (q, a) => p.red.explora(q, a));
  op("camino", "Cómo se llega de una cosa a otra", { de: nudo, a: nudo }, (q, a) => p.red.camino(q, a.de, a.a));
  op("vista", "Lo mismo como carpetas, temas, personas, empresas, clases, departamentos, proyectos o línea del tiempo", { que: z.enum(["carpetas", "temas", "personas", "empresas", "clases", "tiempo", "departamentos", "proyectos"]), nudos: opc(nudos), hasta: opc(fecha) }, (q, a) => p.red.vista(q, a.que, a));
  op("buscar", "Busca en archivos, ideas, decisiones, chats y procedimientos", { texto: texto(1000).min(2), clases: opc(z.array(z.string().max(30))), desde: opc(fecha), hasta: opc(fecha), estado: opc(z.string().max(30)), tope: opc(num(1, 100)) }, (q, a) => p.busca.busca(q, a));
  op("preguntar", "Contesta con lo guardado y dice de dónde sale", { pregunta: texto(1000).min(2) }, (q, a) => p.busca.pregunta(q, a.pregunta));
  op("evidencia", "Abre el punto exacto del que sale algo", { prueba }, (q, a) => p.evidencia.abre(q, a.prueba as Parameters<Evidencia["abre"]>[1]));
  op("escuchar", "Lee un escaneo o escucha un audio o un vídeo, con sus páginas y minutos", { archivo: nudo }, async (q, a) => { const y = await p.red.deps.archivos.abre(q.owner, parteNudo(a.archivo)!.id); if (q.agente) await p.nucleo.deps.permisos.exige(q.owner, q.agente, [{ op: "leer", sitio: y.sitio }]); return p.evidencia.trozos(q, y, true); });
  op("ideas", "Lista ideas, decisiones, conceptos, tareas, mapas y expedientes", { clases: opc(z.preprocess((v) => { const x = suelto(v); return typeof x === "string" ? x.split(",").map((y) => y.trim()) : x; }, z.array(z.enum(CLASES_PIEZA)))), estados: opc(z.array(z.enum(ESTADOS_PIEZA))), texto: opc(texto(300)), papelera: opc(si) }, async (q, a) => ({ piezas: await p.nucleo.piezas(q, a) }));
  op("idea", "Una idea, decisión, mapa o expediente, entero", { id: uuid }, async (q, a) => { const y = await p.nucleo.pieza(q, a.id); return { pieza: y, secciones: y.datos.secciones ? p.red.pinta(await p.red.panorama(q), y.datos.secciones) : [], mia: y.dueno === q.owner, puede: !q.agente && (y.dueno === q.owner || q.dirige) }; });
  op("historia", "Todos los cambios de una idea o una unión", { ref: z.string().regex(/^(pieza|relacion):.{1,200}$/) }, async (q, a) => ({ versiones: await p.nucleo.historia(q, a.ref) }));
  op("sabiamos", "Qué se sabía un día", { fecha }, (q, a) => p.nucleo.sabiamos(q, a.fecha.length === 10 ? `${a.fecha}T23:59:59.999Z` : a.fecha));
  op("vocabulario", "Qué significa cada palabra en la empresa y cuáles chocan", { texto: opc(texto(200)) }, (q, a) => p.conocimiento.vocabulario(q, a.texto));
  op("uniones", "Las uniones guardadas y su estado", { estado: opc(z.enum(["propuesta", "en_revision", "confirmada", "rechazada", "obsoleta"])) }, async (q, a) => { const m = (await p.red.panorama(q)).tarjetas; return { uniones: (await p.nucleo.relaciones(q)).filter((r) => (!a.estado || r.estado === a.estado) && m.has(r.de) && m.has(r.a)).map((r) => ({ ...r, desde: m.get(r.de), hasta: m.get(r.a) })) }; });
  op("departamentos", "Los departamentos y quién está en ellos", {}, async () => ({ departamentos: await p.nucleo.departamentos() }));
  op("mesa", "Todo lo de un trabajo junto: archivos, chats, decisiones, propuestas, huecos, lo que Neo propone unir y pruebas", { id: uuid }, (q, a) => p.expedientes.mesa(q, a.id));
  op("descubrir", "Lo que se parece, se repite, se contradice, está viejo o falta (también procedimientos sin pasos). Solo propone", { nudos: opc(nudos), pensar: opc(si) }, async (q, a) => { await p.nucleo.exige(q, "evaluar"); return { hallazgos: await p.repasos.descubre(q, { solo: a.nudos, pensar: a.pensar }) }; });
  op("repasar", `Un repaso: ${Object.keys(PROCESOS).join(", ")}. Cada repaso queda guardado`, { proceso: z.enum(Object.keys(PROCESOS) as [Proceso, ...Proceso[]]), nudo: opc(nudo), propuesta: opc(propuesta), repo: opc(repo), a: opc(rama), b: opc(rama), pensar: opc(si) }, (q, a) => p.repasos.repasa(q, a));
  op("evaluaciones", "Las evaluaciones guardadas de los repasos, la última primero", { proceso: opc(z.enum(Object.keys(PROCESOS) as [Proceso, ...Proceso[]])), nudo: opc(nudo), tope: opc(num(1, 100)) }, async (q, a) => ({ evaluaciones: await p.repasos.lista(q, a) }));
  op("puntuar", "JEV pone nota en doce criterios y se explica por qué", { nudo: opc(nudo), texto: opc(texto(60_000)), pedido: opc(texto(4000)) }, async (q, a) => { if (a.nudo) return (await p.repasos.repasa(q, { proceso: "estructura", nudo: a.nudo })).nota; if (!a.texto) throw new AppError("Di qué hay que puntuar", 422); await p.nucleo.exige(q, "evaluar"); return p.juez.nota(q, [{ nombre: "Texto", texto: a.texto }], a.pedido ?? ""); });

  // ---- registrar, cambiar, mover y borrar
  op("crear", "Guarda una idea, decisión, concepto, tarea, proyecto o propuesta. Con citas, se comprueba que están", { id: opc(uuid), clase: z.enum(CLASES_PIEZA), nombre: texto(300).min(1), texto: opc(texto(50_000)), datos: opc(datos), estado: opc(z.enum(ESTADOS_PIEZA)), ambito: opc(z.preprocess(suelto, ambito)), citas: opc(z.preprocess(suelto, z.array(cita).max(20))) }, async (q, a) => { tablero(q, a.clase, a.datos); return p.nucleo.crea(q, { ...a, datos: limpia(a.datos), pruebas: await pruebas(q, a.citas) }); }, W);
  op("cambiar", "Cambia una idea o decisión. Lo anterior queda en su historia", { id: uuid, version: opc(num(1, 1e9)), nombre: opc(texto(300).min(1)), texto: opc(texto(50_000)), clase: opc(z.enum(CLASES_PIEZA)), datos: opc(datos), citas: opc(z.preprocess(suelto, z.array(cita).max(20))) }, async (q, { id, version, citas, datos: d, ...a }) => { const antes = await p.nucleo.pieza(q, id); if (a.clase === "proyecto" && antes.clase !== "proyecto") tablero(q, a.clase, antes.datos); tablero(q, antes.clase, d); return p.nucleo.cambia(q, id, version ?? null, { ...Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined)), ...(d ? { datos: limpia(d)! } : {}), ...(citas ? { pruebas: [...antes.pruebas, ...await pruebas(q, citas)] } : {}) }); }, W);
  op("estado", "Acepta, rechaza, pone en revisión o archiva. Un agente solo la manda a revisión", { id: uuid, estado: z.enum(ESTADOS_PIEZA) }, (q, a) => p.nucleo.estado(q, a.id, a.estado), W);
  op("quien_lo_ve", "Pasa algo a personal, departamento, empresa o personas concretas", { id: uuid, ambito }, (q, a) => p.nucleo.ambito(q, a.id, a.ambito), P);
  op("papelera", "Manda una idea a la papelera", { id: uuid }, (q, a) => p.nucleo.papelera(q, a.id), W);
  op("permiso_pieza", "Deja a un agente ver, cambiar, mover, tirar o repasar una pieza concreta de patrimonio", { pieza: uuid, quien: z.enum(["todos", ...PROFESSIONALS]), permisos: z.preprocess(suelto, z.record(z.string().max(30), z.enum(["si", "preguntar", "no"]))), hasta: opc(fecha) }, async (q, a) => {
    const y = await p.nucleo.pieza(q, a.pieza), malas = Object.keys(a.permisos).filter((k) => !(OPS_AGENTE as readonly string[]).includes(k)); if (malas.length) throw new AppError(`Esa operación no existe: ${malas[0]}`, 422);
    const reglas = await p.nucleo.deps.permisos.pone(q.owner, p.nucleo.sitio(y).clave, a.quien, a.permisos as Partial<Record<OpAgente, "si" | "preguntar" | "no">>, a.hasta ?? null);
    return { pieza: y.id, reglas: reglas.filter((r) => r.en === p.nucleo.sitio(y).clave) };
  }, P);
  op("recuperar", "La saca de la papelera", { id: uuid }, (q, a) => p.nucleo.papelera(q, a.id, false), W);
  op("borrar", "La borra para siempre", { id: uuid }, (q, a) => p.nucleo.borra(q, a.id), P);
  op("departamento", "Crea o cambia un departamento", { id: opc(uuid), nombre: texto(100).min(1), personas: z.array(z.string().max(200)).max(500) }, (q, a) => p.nucleo.guardaDepartamento(q, a), P);
  op("unir", "Propone que dos cosas se unen, por qué y con qué prueba", { de: nudo, clase: z.enum(CLASES), a: nudo, por: texto(400).min(3), confianza: opc(num(0, 1)), citas: opc(z.preprocess(suelto, z.array(cita).max(20))), ambito: opc(z.preprocess(suelto, ambito)), confirmada: opc(si) }, async (q, a) => { const m = (await p.red.panorama(q, [a.de, a.a])).tarjetas, nueva = (n: string) => ["persona", "empresa", "tema", "etiqueta"].includes(parteNudo(n)!.clase); for (const n of [a.de, a.a]) if (!m.has(n) && !nueva(n)) throw new AppError("Una de las dos no existe o no tienes acceso", 404); return p.nucleo.une(q, { ...a, pruebas: await pruebas(q, a.citas) }); }, W);
  op("decidir_union", "Acepta, rechaza o da por vieja una unión", { id: z.string().max(100), estado: z.enum(["en_revision", "confirmada", "rechazada", "obsoleta"]) }, (q, a) => p.nucleo.decide(q, a.id, a.estado), W);
  op("sacar_conocimiento", "Saca ideas y decisiones de un chat o un archivo, con la frase exacta", { nudo }, (q, a) => p.conocimiento.extrae(q, a.nudo), L);

  // ---- conversaciones y documentos hechos trozos
  op("chat_ver", "Lee los mensajes de una conversación con su número, para elegir un trozo", { chat: nudo }, (q, a) => p.cuadernos.mensajes(q, a.chat));
  op("exportar", "Saca una conversación (entera o un trozo) o una pieza a un archivo de texto presentado", { nudo, mensajes: opc(z.preprocess(suelto, z.array(z.string().max(200)).max(1000))), formato: opc(z.enum(["md", "json", "html"])) }, (q, a) => p.cuadernos.exportar(q, a));
  op("chat_a_proyecto", "Convierte una conversación o un trozo en un proyecto, saca lo importante con citas y lo comparte con un departamento o personas", { chat: nudo, proyecto: opc(uuid), nombre: opc(texto(200).min(1)), mensajes: opc(z.preprocess(suelto, z.array(z.string().max(200)).max(1000))), ambito: opc(z.preprocess(suelto, ambito)), sacar: opc(si) }, (q, a) => p.cuadernos.aProyecto(q, a), L);
  op("cuaderno", "Parte un archivo o PDF en trozos y lo guarda como cuaderno en apartados, para verlo como wiki", { archivo: nudo, nombre: opc(texto(200).min(1)), ambito: opc(z.preprocess(suelto, ambito)), escuchar: opc(si) }, (q, a) => p.cuadernos.cuaderno(q, a), L);
  op("reorganizar", "Reorganiza lo que hay sobre un cliente, un líder, un proyecto o un proceso como wiki en apartados y como mapa, sin copiar nada. Con «perspectiva» los apartados son los de ese punto de vista; con «clases» o «estados» solo entra lo que cumpla. Repetirlo lo pone al día; el reloj lo revisa y lo evalúa solo", { id: opc(uuid), nombre: texto(200).min(1), sobre: opc(nudo), forma: opc(z.enum(FORMAS)), pedido: opc(texto(2000)), nudos: opc(nudos), perspectiva: opc(texto(300)), clases: opc(z.array(z.string().max(30)).max(20)), estados: opc(z.array(z.string().max(30)).max(20)), ambito: opc(z.preprocess(suelto, ambito)), como: opc(z.enum(["wiki", "mapa", "ambos"])), pensar: opc(si) }, (q, a) => p.expedientes.reorganiza(q, a), L);

  // ---- muchos archivos
  op("lotes", "Los archivos metidos de golpe y cómo van", {}, async (q) => ({ lotes: await p.ingesta.lista(q) }));
  op("lote", "Cómo va un lote de archivos", { id: uuid }, (q, a) => p.ingesta.mira(q, a.id));
  op("meter_archivos", "Lee de golpe una carpeta: repetidos, conflictos, fichas y conocimiento por revisar", { id: opc(uuid), nombre: opc(texto(160)), carpeta: opc(z.string().max(120)), archivos: opc(z.array(z.string().max(120)).max(3000)), profundo: opc(si) }, (q, a) => p.ingesta.empieza(q, { ...a, ...(a.carpeta ? { carpeta: a.carpeta.replace(/^archivo:/, "") } : {}), ...(a.archivos ? { archivos: a.archivos.map((x) => x.replace(/^archivo:/, "")) } : {}) }), L);
  op("lote_parar", "Para un lote. Lo hecho se queda", { id: uuid }, (q, a) => p.ingesta.para(q, a.id), W);
  op("lote_seguir", "Sigue un lote por donde iba", { id: uuid, fallos: opc(si) }, (q, a) => p.ingesta.sigue(q, a.id, a.fallos), L);

  // ---- proyectos
  op("proyectos", "Los proyectos, cuánto llevan y qué toca ahora", {}, (q) => p.proyectos.lista(q));
  op("proyecto", "Un proyecto entero: su tablero, documentos, decisiones, apps y lo último que ha pasado", { id: uuid }, (q, a) => p.proyectos.abre(q, a.id));
  op("proyecto_nuevo", "Crea un proyecto con su tablero. En contenido vale una lista pegada: «## Por hacer», «- [ ] tarea»", { id: opc(uuid), nombre: texto(200).min(1), texto: opc(texto(20_000)), contenido: opc(texto(200_000)), ambito: opc(z.preprocess(suelto, ambito)) }, (q, a) => p.proyectos.nuevo(q, a), L);
  op("proyecto_apuntar", "Apunta una tarea, fallo, idea, pregunta o decisión en un proyecto", { id: opc(uuid), proyecto: uuid, nombre: texto(300).min(1), clase: opc(z.enum([...TARJETAS, "decision"])), texto: opc(texto(20_000)), responsable: opc(texto(120)), fecha: opc(texto(40)), columna: opc(texto(160)) }, (q, a) => p.proyectos.apunta(q, a), W);
  op("proyecto_mover", "Lleva algo a otra columna o apartado de un proyecto, delante de otra cosa o al final. Vale cualquier dirección, también app:agenda o libro:…. Dar algo por hecho es de la persona: se queda en revisión", { proyecto: uuid, nudo, a: texto(160).min(1), antes: opc(nudo) }, (q, a) => p.proyectos.mueve(q, a), W);
  op("proyecto_deshacer", "Deshace el último cambio del tablero, el nombre o el texto de un proyecto. Repetido, va más atrás. Con rehacer, lo vuelve a poner", { id: uuid, rehacer: opc(si) }, (q, a) => p.proyectos.deshaz(q, a.id, Boolean(a.rehacer)), W);
  op("proyecto_terminar", "Da un proyecto por terminado o, con abrir, lo vuelve a abrir. A un agente le hace falta el sí de la persona", { id: uuid, abrir: opc(si) }, (q, a) => p.proyectos.termina(q, a.id, Boolean(a.abrir)), W);
  op("proyecto_quien", "Pasa un proyecto y lo suyo a personal, departamento, empresa o personas concretas. A un agente le hace falta el sí de la persona", { id: uuid, ambito: z.preprocess(suelto, ambito) }, (q, a) => p.proyectos.ambito(q, a.id, a.ambito), L);
  op("proyecto_preparado", "Pone un proyecto que ya venía preparado para esta empresa. A un agente le hace falta el sí de la persona", { clave: z.string().regex(/^[a-z0-9-]{1,60}$/) }, (q, a) => p.proyectos.pon(q, a.clave), L);
  op("proyecto_traer", "Trae un proyecto de la versión anterior de la app, con sus pasos como tareas. El antiguo no se toca", { id: z.string().min(1).max(200) }, (q, a) => p.proyectos.trae(q, a.id), L);

  // ---- expedientes, mesas y mapas
  op("expediente", "Junta en apartados lo que tiene que ver con algo y lo guarda. Con «perspectiva», los apartados siguen ese punto de vista; con «clases» o «estados», solo entra lo que cumpla", { id: opc(uuid), nombre: texto(200).min(1), forma: opc(z.enum(FORMAS)), clase: opc(z.enum(["expediente", "coleccion", "mesa"])), sobre: opc(nudo), pedido: opc(texto(2000)), nudos: opc(nudos), perspectiva: opc(texto(300)), clases: opc(z.array(z.string().max(30)).max(20)), estados: opc(z.array(z.string().max(30)).max(20)), pensar: opc(si) }, (q, a) => p.expedientes.monta(q, a), W);
  op("colocar", "Pone o quita algo de un expediente, mesa o colección, sin copiarlo", { pieza: uuid, nudo, seccion: opc(texto(160)), quitar: opc(si) }, async (q, a) => (await p.nucleo.pieza(q, a.pieza)).clase === "proyecto" ? p.proyectos.mueve(q, { proyecto: a.pieza, nudo: a.nudo, a: a.seccion, quitar: a.quitar }) : p.expedientes.coloca(q, a), W);
  op("mapa_hacer", "Hace un mapa con lo que hay sobre algo", { id: opc(uuid), nombre: texto(200).min(1), sobre: opc(nudo), pedido: opc(texto(1000)), nudos: opc(nudos) }, (q, a) => p.expedientes.mapaDe(q, a), W);
  op("mapa_guardar", "Guarda los cambios de un mapa, o uno nuevo", { id: opc(uuid), version: opc(num(1, 1e9)), nombre: texto(200).min(1), mapa: z.preprocess(suelto, esquemaMapa) }, async (q, a) => { const m = (await p.red.panorama(q)).tarjetas, mapa = a.mapa as NonNullable<DatosPieza["mapa"]>, vieja = a.id && a.version ? await p.nucleo.pieza(q, a.id) : null, ya = new Set(vieja?.datos.mapa?.nodos.map((n) => n.dice)), mal = errores(mapa, (n) => m.has(n) || ya.has(n)); if (mal.length) throw new AppError(mal[0]!, 422); return vieja ? p.nucleo.cambia(q, vieja.id, a.version!, { nombre: a.nombre, datos: { mapa } }, "Cambió el mapa") : p.nucleo.crea(q, { id: a.id, clase: "mapa", nombre: a.nombre, datos: { mapa } }); }, W);
  op("mapa_sacar", "El mapa en un formato que abren otros programas", { id: uuid }, async (q, a) => { const y = await p.nucleo.pieza(q, a.id); if (!y.datos.mapa) throw new AppError("Eso no es un mapa", 422); return { nombre: `${y.nombre}.canvas`, texto: aCanvas(y.datos.mapa) }; });
  op("mapa_traer", "Trae un mapa de otro programa", { nombre: texto(200).min(1), texto: z.string().max(2_000_000) }, async (q, a) => { let r: ReturnType<typeof deCanvas>; try { r = deCanvas(a.texto); } catch (e) { throw new AppError(e instanceof Error ? e.message : "Ese archivo no es un mapa", 422); } const m = (await p.red.panorama(q)).tarjetas, nodos = r.mapa.nodos.filter((n) => n.clase !== "activo" || m.has(n.dice)), ids = new Set(nodos.map((n) => n.id)); return { pieza: await p.nucleo.crea(q, { clase: "mapa", nombre: a.nombre, datos: { mapa: { nodos, lineas: r.mapa.lineas.filter((l) => ids.has(l.de) && ids.has(l.a)) } } }), saltado: r.saltado + r.mapa.nodos.length - nodos.length }; }, W);
  op("mapa_uniones", "Las líneas del mapa que todavía no son uniones de verdad", { id: uuid }, async (q, a) => { const y = await p.nucleo.pieza(q, a.id); return { por_proponer: y.datos.mapa ? porProponer(y.datos.mapa, (await p.red.panorama(q)).uniones) : [] }; });

  // ---- ramas, propuestas y fotos
  op("ramas", "Los borradores abiertos y las propuestas", {}, async (q) => ({ ...await p.ramas.portada(q), conjuntos: (await p.ramas.lista(q)).map((g) => ({ id: g.id, nombre: g.nombre, ramas: Object.keys(g.ramas), versiones: Object.keys(g.publicadas), cambiado: g.cambiado })) }));
  op("rama_leer", "Lo que hay en una rama o en una versión", { repo, rama: opc(rama) }, async (q, a) => { const r = await p.ramas.lee(q, a.repo, a.rama); return { cabeza: r.cambio.id, cosas: r.cosas.map((c) => c.contenido?.que === "documento" ? { ...c, contenido: { que: c.contenido.que, texto: c.contenido.texto } } : c) }; });
  op("rama_historial", "Los cambios de una rama, con autor y fecha", { repo, rama: opc(rama) }, async (q, a) => ({ cambios: await p.ramas.historial(q, a.repo, a.rama) }));
  op("comparar", "Qué cambia entre dos ramas o versiones", { repo, a: rama, b: rama }, async (q, a) => ({ cambios: await p.ramas.compara(q, a.repo, a.a, a.b) }));
  op("propuesta", "Una propuesta: qué cambia, qué choca y qué falta", { id: propuesta }, (q, a) => p.ramas.vista(q, a.id));
  op("borrador", "Abre un conjunto para trabajar en ramas con esas cosas", { id: opc(repo), nombre: texto(160).min(1), nudos: opc(nudos) }, async (q, a) => { const g = await p.ramas.crea(q, a); return { repo: g.id, nombre: g.nombre }; }, W);
  op("rama_abrir", "Abre una rama", { repo, nombre: nombreRama, desde: opc(rama) }, async (q, a) => { const g = await p.ramas.abre(q, a.repo, a.nombre, a.desde); return { repo: g.id, rama: a.nombre, cabeza: g.ramas[a.nombre] }; }, W);
  op("rama_escribir", "Escribe un documento en una rama. El original no cambia. Clave nueva: nuevo:nombre", { repo, rama, clave: z.string().regex(/^(nuevo|archivo|pieza):.{1,280}$/), nombre: texto(400).min(1), texto: opc(texto(200_000)), quitar: opc(si), mensaje: opc(texto(300)), cabeza: opc(z.string().max(100)) }, async (q, a) => { const c = a.quitar ? null : a.clave.startsWith("pieza:") ? await p.ramas.vivo(q, a.clave) : { nombre: a.nombre, contenido: { que: "documento", texto: a.texto ?? "" } as Contenido }; if (!a.quitar && !c) throw new AppError("Eso no existe o no tienes acceso", 404); const v = c?.contenido.que === "pieza" ? { nombre: a.nombre, contenido: { ...c.contenido, texto: a.texto ?? c.contenido.texto } } : c; return p.ramas.escribe(q, a.repo, a.rama, { [a.clave]: v }, a.mensaje || (a.quitar ? `Quitó «${a.nombre}»` : `Cambió «${a.nombre}»`), a.cabeza); }, W);
  op("rama_volver", "Vuelve una rama a como estaba", { repo, rama, a: z.string().max(100) }, async (q, a) => { const g = await p.ramas.vuelve(q, a.repo, a.rama, a.a); return { cabeza: g.ramas[a.rama] }; }, W);
  op("rama_borrar", "Quita una rama. Sus cambios siguen en el historial", { repo, rama }, (q, a) => p.ramas.borraRama(q, a.repo, a.rama), W);
  op("proponer", "Propone unir una rama. La decide la persona", { repo, rama, titulo: texto(160).min(1) }, async (q, a) => ({ propuesta: await p.ramas.propon(q, a.repo, a.rama, a.titulo) }), W);
  op("opinar", "Opina sobre una propuesta", { id: propuesta, vale: si, nota: texto(2000).min(1) }, (q, a) => p.ramas.opina(q, a.id, a.vale, a.nota), W);
  op("publicar", "Une una propuesta que la persona ya ha aprobado", { id: propuesta }, (q, a) => p.ramas.publicaAprobada(q, a.id), L);
  op("resolver", "Elige qué queda donde dos cambios chocan", { id: propuesta, elige: z.record(z.string().max(300), z.enum(["nuestra", "suya"])) }, (q, a) => p.ramas.resuelve(q, a.id, a.elige), P);
  op("descartar", "Rechaza una propuesta", { id: propuesta }, (q, a) => p.ramas.descarta(q, a.id), P);
  op("foto", "Guarda una versión enriquecida: documentos, ideas, uniones, procedimientos, criterios de aceptación, evaluaciones que había y nota", { nombre: nombreRama, sobre: opc(nudo), nudos: opc(nudos), con_nota: opc(si), criterios: opc(z.preprocess(suelto, z.array(texto(300)).max(30))) }, async (q, a) => {
    const m = await p.red.panorama(q), ns = a.nudos ?? p.repasos.dentro(m, a.sobre), dentro = new Set(ns), ref = ns.filter((n) => /^(archivo|pieza|sop):/.test(n)), uniones = (await p.nucleo.relaciones(q)).filter((r) => dentro.has(r.de) && dentro.has(r.a)).map((r) => `relacion:${r.id}`), nota = a.con_nota ? (await p.repasos.repasa(q, { proceso: "estructura", ...(a.sobre ? { nudo: a.sobre } : {}) })).nota : null;
    const criterios = a.criterios ?? [], guardadas = (await p.repasos.lista(q, { tope: 100 })).filter((e) => (Boolean(e.nudo) && (dentro.has(e.nudo!) || e.nudo === a.sobre)) || e.hallazgos.some((h) => h.nudos.some((n) => dentro.has(n)))).slice(0, 20).map((e) => e.id);
    const partes = [...(nota ? [`Nota: ${nota.total ?? "sin nota"}. ${nota.juicio} ${nota.aviso}`.trim(), ...nota.criterios.map((c) => `${c.nombre}: ${c.nota ?? "sin nota"}. ${c.por}`)] : []), ...(criterios.length ? [`Criterios de aceptación: ${criterios.join("; ")}`] : []), ...(guardadas.length ? [`Evaluaciones guardadas: ${guardadas.join(", ")}`] : [])];
    const ficha = partes.length ? await p.nucleo.crea(q, { clase: "version", nombre: a.nombre, estado: "borrador", texto: partes.join("\n"), datos: { secciones: [{ titulo: "Lo que había", nudos: ref.slice(0, 2000) }], ...(criterios.length ? { criterios } : {}), ...(guardadas.length ? { evaluaciones: guardadas } : {}) } }) : null;
    return { ...await p.ramas.foto(q, `foto-${sha(`${q.owner}|${a.sobre ?? "todo"}`).slice(0, 24)}`, a.nombre, [...ref, ...uniones, ...(ficha ? [nudoDe("pieza", ficha.id)] : [])]), cosas: ref.length + uniones.length, nota, criterios, evaluaciones: guardadas.length, ...(ficha ? { versionPieza: ficha.id } : {}) };
  }, L);

  // ---- el equipo
  op("encargar", "Una frase pone a varios agentes a hacer un conjunto entero, cada uno en su rama. Forma «equipo»: uno investiga, otros escriben, otro revisa y otro junta. Con «enfoques» se le da a cada agente el enfoque que quieras", { id: opc(uuid), pedido: texto(6000).min(5), forma: opc(z.enum(["enfoques", "equipo"])), agentes: opc(z.preprocess((v) => { const x = suelto(v); return typeof x === "string" ? x.split(",").map((y) => y.trim()) : x; }, z.array(agente).min(1).max(8))), enfoques: opc(z.preprocess(suelto, z.array(texto(300).min(3)).min(1).max(8))), papeles: opc(z.preprocess(suelto, z.strictObject({ investiga: agente.optional(), escribe: z.array(agente).min(1).max(6).optional(), revisa: agente.optional(), junta: agente.optional() }))), minima: opc(num(0, 10)), vueltas: opc(num(0, 3)), nudos: opc(nudos) }, (q, a) => p.equipo.encarga(q, a as Parameters<Equipo["encarga"]>[1]), L);
  op("encargos", "Los encargos del equipo", {}, async (q) => ({ encargos: await p.equipo.lista(q) }));
  op("encargo", "Cómo va un encargo, sus versiones, sus notas y las tres mejores", { id: uuid }, (q, a) => p.equipo.mira(q, a.id));
  op("encargo_parar", "Para un encargo. Lo hecho se queda", { id: uuid }, (q, a) => p.equipo.para(q, a.id), W);
  op("elegir", "Elige una versión del encargo y abre su propuesta", { id: uuid, version: z.string().max(120) }, (q, a) => p.equipo.elige(q, a.id, a.version), P);
  op("consolidar", "Junta en una propuesta lo que elijas de varias versiones de un encargo", { id: uuid, versiones: z.preprocess(suelto, z.array(z.string().max(120)).min(1).max(8)), nombre: opc(texto(120).min(1)) }, (q, a) => p.equipo.consolida(q, { id: a.id, versiones: a.versiones, ...(a.nombre ? { titulo: a.nombre } : {}) }), P);
  op("comparar_propuestas", "Compara las versiones de un encargo criterio por criterio y dice cuál gana en cada uno", { id: uuid, versiones: opc(z.preprocess(suelto, z.array(z.string().max(120)).max(8))) }, (q, a) => p.equipo.compara(q, { id: a.id, ...(a.versiones ? { versiones: a.versiones } : {}) }));
  op("agente_espacio", "El espacio de trabajo de un agente: lo que ha hecho en los encargos, sus notas, propuestas y permisos", { agente }, (q, a) => p.equipo.espacio(q, a.agente));
  op("programar_encargo", "Programa un encargo para que se repita solo cada cierto número de horas. Solo lo hace una persona", { id: opc(uuid), pedido: texto(6000).min(5), forma: opc(z.enum(["enfoques", "equipo"])), agentes: opc(z.preprocess((v) => { const x = suelto(v); return typeof x === "string" ? x.split(",").map((y) => y.trim()) : x; }, z.array(agente).min(1).max(8))), enfoques: opc(z.preprocess(suelto, z.array(texto(300).min(3)).min(1).max(8))), nudos: opc(nudos), minima: opc(num(0, 10)), vueltas: opc(num(0, 3)), cada_horas: num(1, 720) }, (q, a) => p.equipo.programa(q, a), P);
  op("programaciones", "Los encargos programados y cuándo toca el siguiente", {}, async (q) => ({ programaciones: await p.equipo.programaciones(q) }));
  op("parar_programacion", "Para un encargo programado", { id: uuid }, (q, a) => p.equipo.paraPrograma(q, a.id), P);
  op("versiones", "Las versiones que han hecho los agentes de un documento", { archivo: z.string().max(120) }, (q, a) => p.tandas.lee(q, a.archivo.replace(/^archivo:/, "")).then((tanda) => ({ tanda })));
  op("pedir_versiones", "Pide a varios agentes su versión de un documento, cada uno en su rama", { archivo: z.string().max(120), agentes: z.preprocess((v) => { const x = suelto(v); return typeof x === "string" ? x.split(",").map((y) => y.trim()) : x; }, z.array(agente).min(1).max(8)) }, (q, a) => p.tandas.pide(q, a.archivo.replace(/^archivo:/, ""), a.agentes), L);

  // ---- Neo4j
  op("grafo", "Si la copia en Neo4j responde", {}, async () => ({ puesto: Boolean(p.neo4j), vive: p.neo4j ? await p.neo4j.vive() : false, di: p.neo4j ? "PostgreSQL manda. Neo4j es una copia para buscar caminos largos." : "Todo funciona con PostgreSQL. Neo4j no está puesto." }));
  op("grafo_rehacer", "Vuelve a hacer la copia en Neo4j con lo que ves", {}, async (q) => {
    if (!p.neo4j) throw new AppError("Neo4j no está puesto", 409);
    const m = await p.red.panorama(q), todas = await p.nucleo.db.list<Pieza>(CASA, PIEZAS, { limit: TOPE });
    // Lo personal de otra persona no entra en esta vista: se queda en la copia como está.
    const conserva = todas.filter((x) => !x.papelera && !m.tarjetas.has(nudoDe("pieza", x.id))).map((x) => nudoDe("pieza", x.id));
    try { return await p.neo4j.rehace(q.tenantId, [...m.tarjetas.values()].map(({ nudo: n, clase, nombre }) => ({ nudo: n, clase, nombre })), m.uniones, conserva); }
    catch { throw new AppError("Neo4j no ha contestado. Lo guardado está a salvo en PostgreSQL.", 503); }
  }, { ...P, larga: true });
  return out;
}
/** Lo de otra persona se enseña sin la frase de la que sale: esa la ve quien puede abrir el original. */
export function sinCitasAjenas(owner: string, v: unknown): unknown {
  if (Array.isArray(v)) return v.map((x) => sinCitasAjenas(owner, x)); if (!v || typeof v !== "object") return v; const o = v as Record<string, unknown>, ajena = typeof o.dueno === "string" && o.dueno !== owner && Array.isArray(o.pruebas);
  return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, ajena && k === "pruebas" ? (x as { cita?: string }[]).map(({ cita: _, ...y }) => y) : sinCitasAjenas(owner, x)]));
}
export const firma = (o: Operacion) => `${o.id}(${Object.entries(o.schema.shape as Record<string, z.ZodType>).map(([k, s]) => s.safeParse(undefined).success ? `${k}?` : k).join(", ")}): ${o.que}`;
