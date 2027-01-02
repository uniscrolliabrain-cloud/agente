// PATRIMONIO_TODO_V1 - pruebas de evaluaciones guardadas, perspectivas libres, permisos por pieza, versiones enriquecidas, consolidar propuestas, comparar notas y espacio del agente.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { revisaVigias } from "../apps/server/src/patrimonio/vigias.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { setup } from "./helpers/espacio.ts";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

test("evaluaciones guardadas, perspectiva libre, filtros y versión enriquecida", async (t) => {
  const s = await setup(t);
  const d1 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "decision", nombre: "Renovar a Cliente Mayor", texto: "Cliente Mayor renueva el contrato en enero.", estado: "aceptada" });
  assert.equal(d1.status, 200, JSON.stringify(d1.json));
  const d1Id = (d1.json as { id: string }).id;
  const d2 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "idea", nombre: "Nota de Cliente Mayor", texto: "El cliente pide facturas mensuales.", estado: "aceptada" });
  assert.equal(d2.status, 200, JSON.stringify(d2.json));
  // La IA agrupa desde una perspectiva pedida y devuelve un nudo inventado: se cae.
  s.ai.answer = JSON.stringify({ secciones: [{ titulo: "Ingresos", dice: "Lo que entra", nudos: [`pieza:${d1Id}`, "pieza:no-existe"] }, { titulo: "Vacío", dice: "", nudos: [] }] });
  const r = await s.call(s.boss, "POST", "/api/patrimonio/hacer/reorganizar", { nombre: "Vista financiera", pedido: "Cliente Mayor", perspectiva: "director financiero" });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const wikiId = (r.json as { wiki: { id: string } }).wiki.id;
  const w0 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: wikiId });
  assert.equal(w0.status, 200, JSON.stringify(w0.json));
  const w = w0.json as { secciones: { titulo: string; cosas: { nudo: string }[] }[]; pieza: { datos: { perspectivaPedida?: string } } };
  assert.equal(w.pieza.datos.perspectivaPedida, "director financiero");
  const ingresos = w.secciones.find((x) => x.titulo === "Ingresos");
  assert.ok(ingresos, "está el apartado que pidió la IA");
  assert.deepEqual(ingresos!.cosas.map((c) => c.nudo), [`pieza:${d1Id}`], "solo el nudo que existe");
  // Un expediente con filtro de clase: solo piezas.
  const e = await s.call(s.boss, "POST", "/api/patrimonio/hacer/expediente", { nombre: "Solo piezas", pedido: "Cliente Mayor", clases: ["pieza"] });
  assert.equal(e.status, 200, JSON.stringify(e.json));
  const expId = (e.json as { id: string }).id;
  const e0 = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: expId });
  const pint = e0.json as { secciones: { cosas: { nudo: string }[] }[] };
  const todos = pint.secciones.flatMap((x) => x.cosas.map((c) => c.nudo));
  assert.ok(todos.length > 0, "entra algo");
  assert.ok(todos.every((n) => n.startsWith("pieza:")), "solo piezas tras el filtro");
  // Repasar guarda la evaluación y se puede consultar.
  const rep = await s.call(s.boss, "POST", "/api/patrimonio/hacer/repasar", { proceso: "faltan", nudo: `pieza:${wikiId}` });
  assert.equal(rep.status, 200, JSON.stringify(rep.json));
  const evalId = (rep.json as { evaluacion: string }).evaluacion;
  assert.ok(evalId);
  const evs = await s.call(s.boss, "POST", "/api/patrimonio/hacer/evaluaciones", { proceso: "faltan", nudo: `pieza:${wikiId}` });
  assert.equal(evs.status, 200, JSON.stringify(evs.json));
  const lista = (evs.json as { evaluaciones: { id: string; proceso: string }[] }).evaluaciones;
  assert.ok(lista.some((x) => x.id === evalId && x.proceso === "faltan"));
  // Pasadas las horas, el vigía rehace y además evalúa la wiki: queda guardado.
  const mirar = (ahora: number) => runInTenantScope({ tenantId: CANONICAL_TENANT_ID, actorId: "prueba" }, () => revisaVigias(s.server.patrimonio, CANONICAL_TENANT_ID, ahora, 12));
  const rv = await mirar(Date.now() + 13 * 3_600_000);
  assert.equal(rv.revisadas + rv.rehechas, 1, JSON.stringify(rv));
  const auto = await s.call(s.boss, "POST", "/api/patrimonio/hacer/evaluaciones", { proceso: "estructura", nudo: `pieza:${wikiId}` });
  assert.ok((auto.json as { evaluaciones: unknown[] }).evaluaciones.length >= 1, "el reloj guardó la evaluación");
  // Versión con criterios y evaluaciones que había.
  const foto = await s.call(s.boss, "POST", "/api/patrimonio/hacer/foto", { nombre: "Versión con criterios", sobre: `pieza:${wikiId}`, con_nota: true, criterios: ["Debe listar ingresos"] });
  assert.equal(foto.status, 200, JSON.stringify(foto.json));
  const fp = foto.json as { versionPieza?: string; criterios: string[]; evaluaciones: number };
  assert.equal(fp.criterios[0], "Debe listar ingresos");
  assert.ok(fp.evaluaciones >= 1, "lleva evaluaciones guardadas");
  assert.ok(fp.versionPieza);
  const ver = await s.call(s.boss, "POST", "/api/patrimonio/hacer/idea", { id: fp.versionPieza! });
  const vp = (ver.json as { pieza: { datos: { criterios?: string[]; evaluaciones?: string[] } } }).pieza;
  assert.deepEqual(vp.datos.criterios, ["Debe listar ingresos"]);
  assert.ok(vp.datos.evaluaciones!.includes(evalId));
});

test("permisos por pieza: la regla concreta de una pieza para un agente se cumple", async (t) => {
  const s = await setup(t);
  const c = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "idea", nombre: "Secreta", texto: "No se toca", estado: "propuesta" });
  assert.equal(c.status, 200, JSON.stringify(c.json));
  const id = (c.json as { id: string }).id;
  const regla = await s.call(s.boss, "POST", "/api/patrimonio/hacer/permiso_pieza", { pieza: id, quien: "laia", permisos: { editar: "no", papelera: "no" } });
  assert.equal(regla.status, 200, JSON.stringify(regla.json));
  assert.equal((regla.json as { reglas: unknown[] }).reglas.length, 1);
  const mala = await s.call(s.boss, "POST", "/api/patrimonio/hacer/permiso_pieza", { pieza: id, quien: "laia", permisos: { no_existe: "no" } });
  assert.equal(mala.status, 422);
  // Mesa para probar «organizar».
  const mesa = await s.call(s.boss, "POST", "/api/patrimonio/hacer/expediente", { nombre: "Mesa de permisos", clase: "mesa" });
  assert.equal(mesa.status, 200, JSON.stringify(mesa.json));
  const mesaId = (mesa.json as { id: string }).id;
  const org = await s.call(s.boss, "POST", "/api/patrimonio/hacer/permiso_pieza", { pieza: mesaId, quien: "laia", permisos: { organizar: "no" } });
  assert.equal(org.status, 200, JSON.stringify(org.json));
  const q = (agente: "laia" | "marcos") => ({ owner: s.boss.id, tenantId: CANONICAL_TENANT_ID, nombre: "Alfonso", dirige: true, agente });
  const en = <T>(f: () => Promise<T>) => runInTenantScope({ tenantId: CANONICAL_TENANT_ID, actorId: s.boss.id }, f);
  const niega = (f: () => Promise<unknown>, texto: RegExp) => assert.rejects(en(f), (e: unknown) => (e as { status?: number; message?: string }).status === 403 && texto.test((e as { message?: string }).message ?? ""));
  await niega(() => s.server.patrimonio.piezas.nucleo.cambia(q("laia"), id, null, { texto: "cambio" }), /No tienes permiso para cambiar/);
  await niega(() => s.server.patrimonio.piezas.nucleo.papelera(q("laia"), id), /No tienes permiso para tirar/);
  await niega(() => s.server.patrimonio.piezas.expedientes.coloca(q("laia"), { pieza: mesaId, nudo: `pieza:${id}`, seccion: "Todo" }), /No tienes permiso para mover/);
  // Otro agente sin regla sí puede.
  const deMarcos = await en(() => s.server.patrimonio.piezas.nucleo.cambia(q("marcos"), id, null, { texto: "cambio de marcos" }));
  assert.equal(deMarcos.version, 2);
  const coloca = await en(() => s.server.patrimonio.piezas.expedientes.coloca(q("marcos"), { pieza: mesaId, nudo: `pieza:${id}`, seccion: "Todo" }));
  assert.ok(coloca.datos.secciones!.some((x) => x.nudos.includes(`pieza:${id}`)));
});

test("encargo con mapa, consolidar versiones, comparar criterios y espacio del agente", async (t) => {
  const s = await setup(t);
  const base = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "idea", nombre: "Base existente", texto: "Lo que ya sabíamos.", estado: "aceptada" });
  assert.equal(base.status, 200, JSON.stringify(base.json));
  const nudoBase = `pieza:${(base.json as { id: string }).id}`;
  let planes = 0, docs = 0;
  Object.defineProperty(s.ai, "answer", {
    configurable: true,
    get: () => {
      const sys = s.ai.asked.at(-1)?.system ?? "";
      if (sys.includes("Investigas para el equipo")) return "Lo que hay guardado: una idea base.";
      if (sys.includes("Diseñas el conjunto")) {
        planes++;
        const doc = planes === 1 ? { clave: "d1", carpeta: "Guia", nombre: "Guia A", para: "Primera guía" } : { clave: "d1", carpeta: "Guia", nombre: "Guia B", para: "Segunda guía" };
        return JSON.stringify({ resumen: `Plan ${planes}`, carpetas: ["Guia"], documentos: [doc], conocimiento: [{ clave: "k1", clase: "concepto", nombre: planes === 1 ? "Concepto A" : "Concepto B", texto: "Texto", responsable: "", definicion: "Definición", pasos: [] }], uniones: [{ de: "d1", clase: "parte_de", a: "k1", por: "Va con el concepto" }, { de: "d1", clase: "sale_de", a: nudoBase, por: "Sale de lo que ya había" }], mapas: [{ clave: "m1", nombre: "Mapa del conjunto", para: "Lo que hay" }], permisos: [] });
      }
      if (sys.includes("Escribes un documento")) { docs++; return `# Documento\n\nContenido número ${docs}.`; }
      if (sys.includes("Revisas lo que ha hecho")) return JSON.stringify({ vale: true, pegas: [] });
      return "ok";
    },
  });
  const enc = await s.call(s.boss, "POST", "/api/patrimonio/hacer/encargar", { pedido: "Prepara una guía completa", forma: "enfoques", agentes: ["laia", "marcos"], enfoques: ["desde finanzas", "desde operaciones"], vueltas: 0, minima: 0, nudos: [nudoBase] });
  assert.equal(enc.status, 200, JSON.stringify(enc.json));
  const id = (enc.json as { id: string }).id, repo = (enc.json as { repo: string }).repo;
  let estado = "";
  for (let i = 0; i < 150; i++) {
    const r = await s.call(s.boss, "POST", "/api/patrimonio/hacer/encargo", { id });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    const e = r.json as { estado: string; versiones: { id: string; rama: string; fase: string; propuesta: string; enfoque: string; tiene: { mapas: string[] } }[] };
    estado = e.estado;
    if (estado !== "trabajando") {
      assert.equal(estado, "lista", JSON.stringify(e));
      const vs = e.versiones;
      assert.equal(vs.length, 2);
      assert.ok(vs.every((v) => v.fase === "lista" && v.propuesta), JSON.stringify(vs));
      assert.ok(vs.every((v) => v.tiene.mapas.includes("Mapa del conjunto")));
      assert.deepEqual(vs.map((v) => v.enfoque).sort(), ["desde finanzas", "desde operaciones"], "enfoques propios");
      // La rama de cada agente lleva el mapa y la unión con lo que ya existía.
      for (const v of vs) {
        const leida = await s.call(s.boss, "POST", "/api/patrimonio/hacer/rama_leer", { repo, rama: v.rama });
        assert.equal(leida.status, 200, JSON.stringify(leida.json));
        const cosas = (leida.json as { cosas: { clave: string; contenido: { que: string; clase?: string; a?: string } | null }[] }).cosas;
        assert.ok(cosas.some((c) => c.contenido?.que === "pieza" && c.contenido.clase === "mapa"), "la rama trae el mapa");
        assert.ok(cosas.some((c) => c.contenido?.que === "relacion" && c.contenido.a === nudoBase), "la rama usa la pieza existente");
      }
      const comp = await s.call(s.boss, "POST", "/api/patrimonio/hacer/comparar_propuestas", { id });
      assert.equal(comp.status, 200, JSON.stringify(comp.json));
      const cmp = comp.json as { sin_jev: boolean; versiones: unknown[]; dimensiones: { id: string; notas: { nota: number | null }[]; gana: string[] }[]; ganadora: string | null; aviso: string };
      assert.equal(cmp.sin_jev, true);
      assert.equal(cmp.versiones.length, 2);
      assert.equal(cmp.dimensiones.length, 12);
      assert.ok(cmp.dimensiones.every((d) => d.notas.length === 2 && d.gana.length === 0));
      assert.equal(cmp.ganadora, null);
      assert.match(cmp.aviso, /JEV/);
      // Juntar lo de las dos versiones en una propuesta nueva.
      const con = await s.call(s.boss, "POST", "/api/patrimonio/hacer/consolidar", { id, versiones: [vs[0]!.id, vs[1]!.id], nombre: "Juntada" });
      assert.equal(con.status, 200, JSON.stringify(con.json));
      const prop = (con.json as { propuesta: string; cosas: number; rama: string }).propuesta;
      assert.ok(prop && (con.json as { cosas: number }).cosas >= 4, JSON.stringify(con.json));
      const vist = await s.call(s.boss, "POST", "/api/patrimonio/hacer/propuesta", { id: prop });
      assert.equal(vist.status, 200, JSON.stringify(vist.json));
      const rutas = (vist.json as { archivos: { ruta: string; clase: string }[] }).archivos;
      const todo = rutas.map((x) => `${x.clase}:${x.ruta}`).join(" | ");
      assert.match(todo, /Guia A/);
      assert.match(todo, /Guia B/);
      assert.match(todo, /Concepto A/);
      assert.match(todo, /Concepto B/);
      assert.match(todo, /Mapa del conjunto/);
      // El espacio de trabajo de Laia reúne lo que ha hecho.
      const esp = await s.call(s.boss, "POST", "/api/patrimonio/hacer/agente_espacio", { agente: "laia" });
      assert.equal(esp.status, 200, JSON.stringify(esp.json));
      const espacio = esp.json as { encargos: { encargo: string; propuesta: string; rama: string }[]; guardado: boolean; objetivo: string; resultados: { version: string }[] };
      assert.ok(espacio.encargos.some((x) => x.encargo === id && x.propuesta && x.rama === "version-laia"), JSON.stringify(espacio));
      assert.equal(espacio.guardado, true, "el espacio del agente se guarda aparte");
      assert.match(espacio.objetivo, /guía completa/);
      assert.ok(espacio.resultados.some((x) => x.version === vs[0]!.id), "apunta lo que ha terminado");
      break;
    }
    await espera(25);
  }
  assert.equal(estado, "lista", "el encargo terminó");
});

test("encargo programado: se lanza solo a su hora y se puede parar", async (t) => {
  const s = await setup(t);
  const p = await s.call(s.boss, "POST", "/api/patrimonio/hacer/programar_encargo", { pedido: "Revisión programada del patrimonio", agentes: ["laia"], vueltas: 0, minima: 0, cada_horas: 24 });
  assert.equal(p.status, 200, JSON.stringify(p.json));
  const prog = p.json as { id: string; activa: boolean; proxima: string };
  assert.equal(prog.activa, true);
  assert.ok(Date.parse(prog.proxima) > Date.now());
  const mirar = (ahora: number) => runInTenantScope({ tenantId: CANONICAL_TENANT_ID, actorId: "prueba" }, () => revisaVigias(s.server.patrimonio, CANONICAL_TENANT_ID, ahora, 12));
  const antes = await mirar(Date.now() + 1000);
  assert.equal(antes.programados, 0, JSON.stringify(antes));
  // Llegada su hora, se lanza el encargo y se apunta la próxima.
  const ahora = Date.now() + 25 * 3_600_000;
  const r = await mirar(ahora);
  assert.equal(r.programados, 1, JSON.stringify(r));
  const enc = await s.call(s.boss, "POST", "/api/patrimonio/hacer/encargos", {});
  assert.equal(enc.status, 200, JSON.stringify(enc.json));
  assert.ok((enc.json as { encargos: { pedido: string }[] }).encargos.some((e) => e.pedido === "Revisión programada del patrimonio"));
  const list = await s.call(s.boss, "POST", "/api/patrimonio/hacer/programaciones", {});
  const p2 = (list.json as { programaciones: { id: string; ultimo?: string; proxima: string }[] }).programaciones.find((x) => x.id === prog.id)!;
  assert.ok(p2.ultimo, "apunta el encargo lanzado");
  assert.ok(Date.parse(p2.proxima) > ahora, "la siguiente queda en el futuro");
  // Parada: ya no se lanza más.
  const par = await s.call(s.boss, "POST", "/api/patrimonio/hacer/parar_programacion", { id: prog.id });
  assert.equal(par.status, 200, JSON.stringify(par.json));
  const r2 = await mirar(Date.now() + 80 * 3_600_000);
  assert.equal(r2.programados, 0, JSON.stringify(r2));
});

test("vistas lógicas, procedimientos sin pasos, propuestas de Neo en la mesa y modelo en las uniones", async (t) => {
  const s = await setup(t);
  // Un departamento y una idea suya.
  const dep = await s.call(s.boss, "POST", "/api/patrimonio/hacer/departamento", { nombre: "Ventas", personas: [s.eva.id] });
  assert.equal(dep.status, 200, JSON.stringify(dep.json));
  const depId = (dep.json as { id: string }).id;
  const ideaVentas = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "idea", nombre: "Idea de Ventas", texto: "Solo para Ventas.", ambito: { tipo: "departamento", departamento: depId }, estado: "aceptada" });
  assert.equal(ideaVentas.status, 200, JSON.stringify(ideaVentas.json));
  const ventasId = (ideaVentas.json as { id: string }).id;
  // Un proyecto con una idea dentro y otra idea con el mismo nombre que esa.
  const proy = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "proyecto", nombre: "Proyecto Norte", texto: "Lo del norte.", estado: "aceptada" });
  assert.equal(proy.status, 200, JSON.stringify(proy.json));
  const proyId = (proy.json as { id: string }).id;
  const dentro = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "idea", nombre: "Primera tarea del norte", texto: "Facturación mensual del cliente.", estado: "aceptada" });
  assert.equal(dentro.status, 200, JSON.stringify(dentro.json));
  const dentroId = (dentro.json as { id: string }).id;
  const puesta = await s.call(s.boss, "POST", "/api/patrimonio/hacer/colocar", { pieza: proyId, nudo: `pieza:${dentroId}`, seccion: "Ideas" });
  assert.equal(puesta.status, 200, JSON.stringify(puesta.json));
  const copia = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "idea", nombre: "Primera tarea del norte", texto: "Otra igual.", estado: "aceptada" });
  assert.equal(copia.status, 200, JSON.stringify(copia.json));
  const copiaId = (copia.json as { id: string }).id;
  // Un procedimiento sin pasos.
  const sop = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "sop", nombre: "Procedimiento a medias", texto: "Falta el cómo.", estado: "aceptada" });
  assert.equal(sop.status, 200, JSON.stringify(sop.json));
  const sopId = (sop.json as { id: string }).id;
  // Vistas lógicas: por departamento y por proyecto.
  const vd = await s.call(s.boss, "POST", "/api/patrimonio/hacer/vista", { que: "departamentos" });
  assert.equal(vd.status, 200, JSON.stringify(vd.json));
  const ramasD = (vd.json as { ramas: { nombre: string; cosas: { nudo: string }[] }[] }).ramas;
  assert.ok(ramasD.find((r) => r.nombre === "Departamento: Ventas")?.cosas.some((x) => x.nudo === `pieza:${ventasId}`), JSON.stringify(ramasD.map((r) => r.nombre)));
  const vp = await s.call(s.boss, "POST", "/api/patrimonio/hacer/vista", { que: "proyectos" });
  assert.equal(vp.status, 200, JSON.stringify(vp.json));
  const ramasP = (vp.json as { ramas: { nombre: string; cosas: { nudo: string }[] }[] }).ramas;
  assert.ok(ramasP.find((r) => r.nombre === "Proyecto Norte")?.cosas.some((x) => x.nudo === `pieza:${dentroId}`), JSON.stringify(ramasP.map((r) => r.nombre)));
  // Procedimiento sin pasos como hueco.
  const desc = await s.call(s.boss, "POST", "/api/patrimonio/hacer/descubrir", {});
  assert.equal(desc.status, 200, JSON.stringify(desc.json));
  const hallazgos = (desc.json as { hallazgos: { que: string; dice: string; nudos: string[] }[] }).hallazgos;
  assert.ok(hallazgos.some((h) => h.que === "hueco" && h.dice === "Procedimiento sin pasos" && h.nudos.includes(`pieza:${sopId}`)), JSON.stringify(hallazgos.filter((h) => h.que === "hueco")));
  // Mesa: lo que Neo propone unir o juntar, sin tocar nada.
  const mesa = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "mesa", nombre: "Mesa del norte", estado: "aceptada" });
  assert.equal(mesa.status, 200, JSON.stringify(mesa.json));
  const mesaId = (mesa.json as { id: string }).id;
  await s.call(s.boss, "POST", "/api/patrimonio/hacer/colocar", { pieza: mesaId, nudo: `pieza:${dentroId}`, seccion: "Todo" });
  const m = await s.call(s.boss, "POST", "/api/patrimonio/hacer/mesa", { id: mesaId });
  assert.equal(m.status, 200, JSON.stringify(m.json));
  const propuestas = (m.json as { propuestas_neo: { que: string; nudos: string[] }[] }).propuestas_neo;
  assert.ok(propuestas.some((h) => h.que === "repetido" && h.nudos.includes(`pieza:${dentroId}`) && h.nudos.includes(`pieza:${copiaId}`)), JSON.stringify(propuestas));
  // Una unión de la IA dice qué la propuso.
  const concepto = await s.call(s.boss, "POST", "/api/patrimonio/hacer/crear", { clase: "concepto", nombre: "Facturación", texto: "Lo que se cobra.", estado: "aceptada", datos: { definicion: "Lo que se cobra." } });
  assert.equal(concepto.status, 200, JSON.stringify(concepto.json));
  const chat = await s.call(s.boss, "POST", "/api/threads", { title: "Facturas" });
  const chatId = (chat.json as { id: string }).id;
  const puesto = await s.call(s.boss, "PUT", `/api/threads/${chatId}`, { messages: [{ id: "m1", role: "user", content: "La facturación se hace cada mes." }] });
  assert.equal(puesto.status, 200, JSON.stringify(puesto.json));
  s.ai.answer = JSON.stringify({ cosas: [{ clave: "c1", clase: "concepto", nombre: "facturación", texto: "Cada mes.", cita: "La facturación se hace cada mes.", definicion: "", alias: [], responsable: "", fecha: "", motivo: "", alternativas: [] }], uniones: [] });
  const sacado = await s.call(s.boss, "POST", "/api/patrimonio/hacer/sacar_conocimiento", { nudo: `chat:${chatId}` });
  assert.equal(sacado.status, 200, JSON.stringify(sacado.json));
  const uniones = await s.call(s.boss, "POST", "/api/patrimonio/hacer/uniones", {});
  assert.equal(uniones.status, 200, JSON.stringify(uniones.json));
  const u = (uniones.json as { uniones: { a: string; clase: string; modelo?: string }[] }).uniones.find((x) => x.a === `chat:${chatId}` && x.clase === "sale_de");
  assert.equal(u?.modelo, "modelo de lenguaje");
});
