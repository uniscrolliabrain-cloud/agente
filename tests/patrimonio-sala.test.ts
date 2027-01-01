// PATRIMONIO_SALA_TEST_V1 - pruebas de lo delicado de Patrimonio: quién ve cada cosa, unir una rama si se corta a mitad, topes de gasto, seguir tras un reinicio y que un agente no pueda aceptar ni borrar para siempre.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { Nucleo, type Quien } from "../apps/server/src/patrimonio/nucleo.ts";
import { Faenas } from "../apps/server/src/patrimonio/pensar.ts";
import { Ramas } from "../apps/server/src/patrimonio/ramas.ts";
import { arrancar } from "./capacidades/harness.ts";
import { setup } from "./helpers/espacio.ts";

test("quién ve cada cosa: lo personal no sale, el departamento llega a quien está y la empresa de fuera no lo ve", async (t) => {
  const s = await setup(t), { boss, eva, tom, out } = s;
  const crear = async (quien: { id: string }, body: Record<string, unknown>) => { const r = await s.call(quien, "POST", "/api/patrimonio/hacer/crear", body); assert.equal(r.status, 200, JSON.stringify(r.json)); return r.json as { id: string; nombre: string }; };
  const personal = await crear(boss, { clase: "idea", nombre: "Secreto de dirección", texto: "Solo lo sabe el jefe" });
  const empresa = await crear(boss, { clase: "decision", nombre: "Decisión pública", texto: "Para toda la empresa", ambito: { tipo: "empresa" } });
  const deEva = await crear(eva, { clase: "idea", nombre: "Idea de Eva", texto: "Suya y de nadie más" });
  const dep = await s.call(boss, "POST", "/api/patrimonio/hacer/departamento", { nombre: "Ventas", personas: [eva.id] });
  assert.equal(dep.status, 200, JSON.stringify(dep.json));
  const delDep = await crear(boss, { clase: "idea", nombre: "Plan de ventas", texto: "Solo Ventas", ambito: { tipo: "departamento", departamento: (dep.json as { id: string }).id } });

  // Lo personal de otra persona ni se abre ni se nombra al buscar.
  const abrir = await s.call(eva, "POST", "/api/patrimonio/hacer/idea", { id: personal.id });
  assert.equal(abrir.status, 404);
  const buscar = await s.call(eva, "POST", "/api/patrimonio/hacer/buscar", { texto: "Secreto dirección" });
  assert.equal(buscar.status, 200);
  assert.equal((buscar.json as { hay: { nombre: string }[] }).hay.some((h) => h.nombre === "Secreto de dirección"), false);
  assert.equal(typeof (buscar.json as { significado?: unknown }).significado, "boolean", "la app sabe si se busca por significado");
  const listaEva = await s.call(eva, "POST", "/api/patrimonio/hacer/ideas", {});
  const nombresEva = (listaEva.json as { piezas: { nombre: string }[] }).piezas.map((p) => p.nombre);
  assert.ok(nombresEva.includes("Decisión pública"));
  assert.ok(!nombresEva.includes("Secreto de dirección"));
  const evaAbreDep = await s.call(eva, "POST", "/api/patrimonio/hacer/idea", { id: delDep.id });
  assert.equal(evaAbreDep.status, 200);
  const tomAbreDep = await s.call(tom, "POST", "/api/patrimonio/hacer/idea", { id: delDep.id });
  assert.equal(tomAbreDep.status, 404);
  // Lo personal de Eva tampoco lo ve quien dirige.
  const jefeAbreEva = await s.call(boss, "POST", "/api/patrimonio/hacer/idea", { id: deEva.id });
  assert.equal(jefeAbreEva.status, 404);
  // Otra empresa no ve nada de esta.
  const fuera = await s.call(out, "POST", "/api/patrimonio/hacer/idea", { id: empresa.id });
  assert.equal(fuera.status, 404);
});

test("un agente no puede aceptar ni borrar para siempre: solo proponer y mandar a revisión", async (t) => {
  const h = await arrancar(); t.after(() => h.cerrar());
  const q = (body: Record<string, unknown>) => h.server.app.request("/api/patrimonio/hacer/crear", { method: "POST", headers: { Authorization: `Bearer ${h.tokens.a}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const r = await q({ clase: "idea", nombre: "Idea de la persona", texto: "para revisar" });
  assert.equal(r.status, 200, await r.clone().text());
  const idea = await r.json() as { id: string; estado: string };
  const ctx = { tenantId: "empresa-a", owner: h.ownerId, actorId: h.ownerId, roleId: "laia" } as never;
  const estado = h.server.agent.toolExecutors.get("patrimonio.estado");
  assert.ok(estado, "la capacidad de cambiar estado está registrada");
  // Aceptar es de la persona.
  await assert.rejects(() => estado.run(ctx, "patrimonio.estado", { id: idea.id, estado: "aceptada" }, undefined, undefined), /persona/i);
  // Mandar a revisión sí lo puede hacer un agente.
  const revision = await estado.run(ctx, "patrimonio.estado", { id: idea.id, estado: "en_revision" }, undefined, undefined) as { outcome: string; value: { estado: string } };
  assert.equal(revision.outcome, "confirmed");
  assert.equal(revision.value.estado, "en_revision");
  // Borrar para siempre no existe como capacidad de agente.
  assert.equal(h.server.agent.toolExecutors.get("patrimonio.borrar"), undefined);
  const capacidades = await h.server.agent.capabilities.list();
  assert.equal(capacidades.some((c) => c.id === "patrimonio.borrar"), false);
  // Lo que crea un agente nace como propuesta personal, aunque pida aceptada o de la empresa.
  const crear = h.server.agent.toolExecutors.get("patrimonio.crear");
  assert.ok(crear);
  const id = randomUUID();
  const hecha = await crear.run(ctx, "patrimonio.crear", { id, clase: "idea", nombre: "Propuesta de un agente", estado: "aceptada" }, undefined, undefined) as { outcome: string; value: { estado: string; ambito: { tipo: string } } };
  assert.equal(hecha.outcome, "confirmed");
  assert.equal(hecha.value.estado, "propuesta");
  assert.equal(hecha.value.ambito.tipo, "personal");
  await assert.rejects(() => crear.run(ctx, "patrimonio.crear", { id: randomUUID(), clase: "idea", nombre: "De la empresa", ambito: { tipo: "empresa" } }, undefined, undefined), /personal/i);
  // La persona sí puede aceptar, mandar a la papelera y borrar para siempre.
  const post = async (op: string, body: Record<string, unknown>) => h.pedir("a", `/api/patrimonio/hacer/${op}`, { method: "POST", body });
  const acepta = await post("estado", { id: idea.id, estado: "aceptada" });
  assert.equal(acepta.status, 200);
  const papelera = await post("papelera", { id: idea.id });
  assert.equal(papelera.status, 200);
  const borra = await post("borrar", { id: idea.id });
  assert.equal(borra.status, 200, await borra.clone().text());
  const yaNo = await post("idea", { id: idea.id });
  assert.equal(yaNo.status, 404);
});

test("unir una rama y que se corte a mitad: queda sin confirmar, no repite lo hecho y al volver termina", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "patrimonio-ramas-"));
  const db = await createStore({ dataDir: join(dataDir, "db") });
  t.after(async () => { await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const nucleo = new Nucleo({ db, permisos: {} as never, cerrados: async () => new Set<string>() });
  const docs: { id: string; nombre: string; doc: unknown }[] = [];
  let fallaUnaVez = "Dos", intentos = 0;
  const drive = {
    nodes: async () => [],
    createFolder: async () => { throw new Error("crear carpeta no toca en esta prueba"); },
    patch: async () => ({}),
    createDoc: async (_owner: string, nombre: string, _carpeta: string | null, doc: unknown) => {
      intentos++;
      if (nombre === fallaUnaVez) { fallaUnaVez = ""; throw new Error("Se cortó a mitad"); }
      const id = `doc-${docs.length + 1}`; docs.push({ id, nombre, doc }); return { id };
    },
    doc: async (access: { node: { id: string } }) => ({ doc: docs.find((d) => d.id === access.node.id)!.doc }),
  } as never;
  const archivos = {
    abre: async (_owner: string, clave: string) => {
      const id = clave.replace(/^drive:/, ""), encontrado = docs.find((d) => d.id === id);
      if (!encontrado) throw new Error("no existe ese archivo en la prueba");
      return { id, nombre: encontrado.nombre, clave, carpeta: false, tipo: "documento", acceso: encontrado.doc, access: { owner: "u1", node: { id, kind: "documento", blob: id, parent: null } }, sitio: { clave: "todo", nombre: "el patrimonio", cadena: ["todo"] } };
    },
  } as never;
  const ramas = new Ramas(nucleo, drive, archivos);
  const q: Quien = { owner: "u1", tenantId: "empresa-a", nombre: "Ana", dirige: true };
  const repo = (await ramas.crea(q, { nombre: "Conjunto de prueba" })).id;
  await ramas.abre(q, repo, "cambio");
  await ramas.escribe(q, repo, "cambio", {
    "nuevo:d:1": { nombre: "Uno", contenido: { que: "documento", texto: "Contenido uno" } },
    "nuevo:d:2": { nombre: "Dos", contenido: { que: "documento", texto: "Contenido dos" } },
  }, "Dos documentos nuevos");
  const propuesta = await ramas.propon(q, repo, "cambio", "Unir los dos documentos");
  const antes = await ramas.vista(q, propuesta);
  assert.equal(antes.estado, "esperando");
  // La primera vez se corta con el segundo documento.
  const corte = await ramas.decide(q, propuesta, { decision: "aprobar", revision: antes.revision });
  assert.equal(corte.estado, "incierta");
  assert.equal(corte.fallos.length, 1);
  assert.equal(corte.hechos, 1);
  assert.deepEqual(docs.map((d) => d.nombre), ["Uno"]);
  // Al volver a aprobar no se repite el primero y se termina el segundo.
  const trasCorte = await ramas.vista(q, propuesta);
  assert.equal(trasCorte.estado, "incierta");
  const fin = await ramas.decide(q, propuesta, { decision: "aprobar", revision: trasCorte.revision });
  assert.equal(fin.estado, "fusionada");
  assert.equal(fin.fallos.length, 0);
  assert.equal(fin.hechos, 2);
  assert.deepEqual(docs.map((d) => d.nombre), ["Uno", "Dos"]);
  assert.equal(intentos, 3, "Dos se intenta dos veces; Uno solo se crea una vez");
  // Una persona aprueba; un agente no puede decidir la propuesta.
  assert.equal(fin.puede.aprobar, false);
});

test("seguir tras un reinicio: el turno caducado se vuelve a tomar y uno vivo no se pisa", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "patrimonio-faenas-"));
  const db = await createStore({ dataDir: join(dataDir, "db") });
  t.after(async () => { await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const q: Quien = { owner: "u1", tenantId: "empresa-a", nombre: "Ana", dirige: true };
  const espera = async (cond: () => boolean, ms = 3000) => { const fin = Date.now() + ms; while (!cond() && Date.now() < fin) await new Promise((r) => setTimeout(r, 20)); assert.ok(cond(), "la faena termina a tiempo"); };
  // Un trabajo corre y al acabar suelta el turno.
  const primera = new Faenas(db); let hecha = false;
  await primera.lanza(q, "trabajo-1", new Date(Date.now() + 60_000).toISOString(), async () => { hecha = true; });
  await espera(() => hecha);
  for (let i = 0; i < 100 && await db.get("patrimonio", "patrimonio-turnos", "trabajo-1") !== null; i++) await new Promise((r) => setTimeout(r, 20));
  assert.equal(await db.get("patrimonio", "patrimonio-turnos", "trabajo-1"), null);
  // Simula un reinicio con un turno caducado de otro proceso: la instancia nueva lo toma y sigue.
  await db.put("patrimonio", "patrimonio-turnos", { id: "trabajo-2", hasta: new Date(Date.now() - 1000).toISOString(), quien: "proceso-anterior" });
  const segunda = new Faenas(db); let reanudada = false;
  await segunda.lanza(q, "trabajo-2", new Date(Date.now() + 60_000).toISOString(), async () => { reanudada = true; });
  await espera(() => reanudada);
  // Un turno vivo de otro proceso no se le quita.
  const vive = { id: "trabajo-3", hasta: new Date(Date.now() + 60_000).toISOString(), quien: "otro-proceso" };
  await db.put("patrimonio", "patrimonio-turnos", vive);
  const tercera = new Faenas(db); let robada = false;
  await tercera.lanza(q, "trabajo-3", new Date(Date.now() + 60_000).toISOString(), async () => { robada = true; });
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(robada, false, "no trabaja dos veces el mismo turno");
  assert.deepEqual(await db.get("patrimonio", "patrimonio-turnos", "trabajo-3"), vive);
});

test("topes de gasto: al llegar al tope del día no se encarga ni se pregunta; JEV sin clave da «sin nota», nunca cero", async (t) => {
  const h = await arrancar(); t.after(() => h.cerrar());
  const post = async (op: string, body: Record<string, unknown>) => h.pedir("a", `/api/patrimonio/hacer/${op}`, { method: "POST", body });
  // Sin clave de JEV: la nota es null y se dice por qué; nunca un cero ni un aprobado.
  const claves = ["JEV_API_KEY", "JEV_OPENROUTER_API_KEY", "OPENROUTER_API_KEY", "JEV_TENANTS", "JEV_CALLS_PER_DAY", "TOPE_TOKENS_DIA"];
  const antes = Object.fromEntries(claves.map((k) => [k, process.env[k]]));
  t.after(() => { for (const k of claves) { if (antes[k] === undefined) delete process.env[k]; else process.env[k] = antes[k]; } });
  for (const k of ["JEV_API_KEY", "JEV_OPENROUTER_API_KEY", "OPENROUTER_API_KEY", "JEV_TENANTS"]) delete process.env[k];
  const sinJev = await post("puntuar", { texto: "Decisión de ejemplo con su motivo." });
  assert.equal(sinJev.status, 200, await sinJev.clone().text());
  const nota = (await sinJev.json()) as { total: number | null; criterios: { nota: number | null }[]; aviso: string };
  assert.equal(nota.total, null);
  assert.equal(nota.criterios.length, 12);
  assert.ok(nota.criterios.every((c) => c.nota === null));
  assert.match(nota.aviso, /JEV no está encendido/i);
  // Con JEV encendido pero con la cuenta del día agotada, tampoco hay nota.
  process.env.JEV_API_KEY = "clave-de-prueba";
  process.env.JEV_TENANTS = "empresa-a";
  process.env.JEV_CALLS_PER_DAY = "1";
  const dia = new Date().toISOString().slice(0, 10);
  await h.db.put("empresa-a:patrimonio", "patrimonio-cuentas", { id: `jev-${dia}`, n: 1 });
  const gastado = await post("puntuar", { texto: "Otra decisión que puntuar." });
  assert.equal(gastado.status, 200, await gastado.clone().text());
  const nota2 = (await gastado.json()) as { total: number | null; aviso: string };
  assert.equal(nota2.total, null);
  assert.match(nota2.aviso, /todas las notas/i);
  // Tope de tokens del día: no se lanza un encargo que gasta inteligencia.
  process.env.TOPE_TOKENS_DIA = "1";
  await h.db.put("empresa-a:observation", "observation-provider-usage", { id: randomUUID(), tenantId: "empresa-a", lane: "fast", persona: null, correlation: null, at: new Date().toISOString(), outcome: "returned", provider: "prueba", model: "prueba", inputTokens: 5, outputTokens: 0 });
  const encargo = await post("encargar", { pedido: "Haz un plan completo con varios enfoques", agentes: ["laia"] });
  assert.equal(encargo.status, 429, await encargo.clone().text());
  assert.match(((await encargo.json()) as { error: string }).error, /tope de uso/i);
});
