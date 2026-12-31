// PROYECTOS_TEST_V1 - un proyecto se crea desde un texto y se mueve sin perder nada; hablando, un agente hace y deshace lo mismo, y lo que es de la persona espera su sí.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { test, type TestContext } from "node:test";
import { operaciones, type Piezas } from "../apps/server/src/patrimonio/operaciones.ts";
import { proyectosPreparados } from "../apps/server/src/patrimonio/preparados.ts";
import { esApp } from "../apps/server/src/patrimonio/red.ts";
import { columnaDe, COLUMNAS, completa, deTexto, lleva, quita } from "../packages/domain/src/patrimonio/proyecto.ts";
import { arrancar } from "./capacidades/harness.ts";
import { setup } from "./helpers/espacio.ts";

test("un texto pegado se convierte en tarjetas, con su columna, su detalle y quién lo lleva", () => {
  const l = deTexto("# Obra\nDe qué va.\n\n## por hacer\n- [ ] Llamar al fontanero @Marta\n  Antes del lunes\n  - y pedir precio\n- Fallo: gotea el grifo\n- [x] Comprar azulejos\n## EN REVISION\n- Presupuesto\n## Otra cosa\n- Suelta\n## Apps\n- app:agenda\n## Decisiones\n- Suelo de madera");
  assert.equal(l.texto, "De qué va."); assert.deepEqual(l.nudos, [{ sitio: "Apps", nudo: "app:agenda" }]);
  assert.deepEqual(l.apuntes.map((a) => [a.clase, a.nombre, a.sitio]), [["tarea", "Llamar al fontanero", "Por hacer"], ["incidencia", "Gotea el grifo", "Por hacer"], ["tarea", "Comprar azulejos", "Hecho"], ["tarea", "Presupuesto", "En revisión"], ["tarea", "Suelta", "Por hacer"], ["decision", "Suelo de madera", "Decisiones"]]);
  assert.equal(l.apuntes[0]!.responsable, "Marta"); assert.equal(l.apuntes[0]!.texto, "Antes del lunes\n- y pedir precio");
  assert.equal(deTexto("uno\ndos").apuntes.length, 0); assert.deepEqual(deTexto("- uno\n- dos").apuntes.map((a) => a.sitio), ["Por hacer", "Por hacer"]);
});
test("algo está en una sola columna, el orden se respeta y lo que ya había no se pierde", () => {
  let ss = completa([{ titulo: "Mío", nudos: ["pieza:x"] }, { titulo: "por hacer", nudos: ["pieza:a", "pieza:b"] }]);
  assert.deepEqual(ss.slice(0, 5).map((s) => s.titulo), [...COLUMNAS]); assert.deepEqual(ss.at(-1), { titulo: "Mío", nudos: ["pieza:x"] });
  ss = lleva(ss, "pieza:c", "Por hacer", "pieza:a"); assert.deepEqual(ss[1]!.nudos, ["pieza:c", "pieza:a", "pieza:b"]);
  ss = lleva(ss, "pieza:a", "En marcha"); assert.deepEqual(ss[1]!.nudos, ["pieza:c", "pieza:b"]); assert.equal(columnaDe(ss, "pieza:a"), "En marcha");
  ss = lleva(ss, "pieza:a", "Documentos"); assert.equal(columnaDe(ss, "pieza:a"), "En marcha"); assert.equal(columnaDe(quita(ss, "pieza:a", "En marcha"), "pieza:a"), null);
});

type Grupo = { titulo: string; cosas: { nudo: string; nombre: string; estado?: string }[] };
type Abierto = { pieza: { id: string; version: number }; columnas: Grupo[]; apartados: Grupo[] };
const de = (p: Abierto, t: string) => [...p.columnas, ...p.apartados].find((c) => c.titulo === t)!.cosas;

test("se crea, se mueve, se da por hecho y repetir la orden no duplica", async (t) => {
  const s = await setup(t), { boss, eva, out } = s, haz = async (q: { id: string }, op: string, x: object) => s.call(q, "POST", `/api/patrimonio/hacer/${op}`, x), bien = async <T>(op: string, x: object, q = boss) => { const r = await haz(q, op, x); assert.equal(r.status, 200, `${op}: ${JSON.stringify(r.json)}`); return r.json as T; };
  const id = randomUUID(), orden = { id, nombre: "Web", contenido: "Para vender pan.\n\n- Fotos\n- Textos\n- [x] Dominio\n\n## Apps\n- app:agenda\n- app:no-existe" };
  await bien("proyecto_nuevo", orden); await bien("proyecto_nuevo", orden);
  let p = await bien<Abierto>("proyecto", { id }); assert.deepEqual(de(p, "Por hacer").map((c) => c.nombre), ["Fotos", "Textos"]); assert.equal(de(p, "Hecho")[0]!.estado, "aceptada"); assert.deepEqual(de(p, "Apps").map((c) => c.nudo), ["app:agenda"]);
  const fotos = de(p, "Por hacer")[0]!.nudo, textos = de(p, "Por hacer")[1]!.nudo;
  await bien("proyecto_mover", { proyecto: id, nudo: textos, a: "Por hacer", antes: fotos }); await bien("proyecto_mover", { proyecto: id, nudo: fotos, a: "Hecho" });
  p = await bien<Abierto>("proyecto", { id }); assert.deepEqual(de(p, "Por hacer").map((c) => c.nudo), [textos]); assert.equal(de(p, "Hecho").find((c) => c.nudo === fotos)!.estado, "aceptada");
  await bien("proyecto_mover", { proyecto: id, nudo: fotos, a: "En marcha" }); p = await bien<Abierto>("proyecto", { id }); assert.equal(de(p, "En marcha")[0]!.estado, "borrador");
  // Varias a la vez: ninguna se pierde.
  await Promise.all(["A", "B", "C"].map((nombre) => bien("proyecto_apuntar", { proyecto: id, nombre }))); p = await bien<Abierto>("proyecto", { id }); assert.deepEqual(de(p, "Por hacer").map((c) => c.nombre).sort(), ["A", "B", "C", "Textos"]);
  // Colocar vale igual que mover, y sacar no borra.
  await bien("colocar", { pieza: id, nudo: textos, seccion: "En marcha" }); await bien("colocar", { pieza: id, nudo: textos, seccion: "En marcha", quitar: true }); p = await bien<Abierto>("proyecto", { id }); assert.ok(!JSON.stringify(p.columnas).includes(textos)); await bien("idea", { id: textos.slice(6) });
  await bien("colocar", { pieza: id, nudo: "app:facturas" }); assert.deepEqual(de(await bien<Abierto>("proyecto", { id }), "Apps").map((c) => c.nudo), ["app:agenda", "app:facturas"]);
  // La lista cuenta sin las ideas; lo personal no lo ve nadie más, y al pasarlo a la empresa se ven también sus tareas.
  const lista = await bien<{ proyectos: { id: string; total: number; hechas: number; en_marcha: number; toca: string }[] }>("proyectos", {}), mio = lista.proyectos.find((x) => x.id === id)!; assert.deepEqual([mio.total, mio.hechas, mio.en_marcha, mio.toca], [5, 1, 1, "Fotos"]);
  assert.equal((await haz(eva, "proyecto", { id })).status, 404); assert.equal((await haz(out, "proyecto", { id })).status, 404);
  await bien("proyecto_quien", { id, ambito: { tipo: "empresa" } }); const visto = await bien<Abierto>("proyecto", { id }, eva); assert.equal(de(visto, "En marcha")[0]!.nombre, "Fotos"); assert.equal((await haz(eva, "proyecto_mover", { proyecto: id, nudo: fotos, a: "Hecho" })).status, 403); assert.equal((await haz(out, "proyecto", { id })).status, 404);
  assert.equal((await haz(eva, "proyecto_nuevo", { nombre: "De todos", ambito: { tipo: "empresa" } })).status, 403);
});
test("AgntiaPro viene preparado: se pone una vez, solo quien dirige, y todo lo que nombra existe", async (t) => {
  const s = await setup(t), { boss, eva, out } = s, haz = (q: { id: string }, op: string, x: object = {}) => s.call(q, "POST", `/api/patrimonio/hacer/${op}`, x), listos = async (q: { id: string }) => (await haz(q, "proyectos")).json.preparados as { clave: string; nombre: string; tarjetas: number }[];
  const antes = await listos(boss); assert.deepEqual(antes.map((x) => x.nombre), ["AgntiaPro"]); assert.ok(antes[0]!.tarjetas > 30); assert.deepEqual(await listos(eva), []); assert.deepEqual(await listos(out), []);
  assert.equal((await haz(eva, "proyecto_preparado", { clave: "agntiapro" })).status, 403); assert.equal((await haz(out, "proyecto_preparado", { clave: "agntiapro" })).status, 404);
  const r = await haz(boss, "proyecto_preparado", { clave: "agntiapro" }); assert.equal(r.status, 200, JSON.stringify(r.json)); assert.deepEqual(await listos(boss), []);
  const p = (await haz(boss, "proyecto", { id: r.json.id })).json as Abierto; assert.equal(de(p, "Hecho").length, 0); assert.ok(de(p, "Por hacer").length > 20); assert.ok(de(p, "Decisiones").length > 3); assert.ok(de(p, "Apps").length > 3);
  const [x] = await proyectosPreparados("agntia", ["clientes"]), l = deTexto(x!.texto); assert.equal(new Set(l.apuntes.map((a) => a.nombre)).size, l.apuntes.length, "sin tareas repetidas");
  for (const { nudo } of l.nudos) { if (nudo.startsWith("app:")) assert.ok(esApp(nudo.slice(4)), nudo); else assert.ok(existsSync(nudo.replace("libro:doc/", "")), nudo); }
});
test("un agente apunta y mueve, pero lo que da por hecho queda en revisión", async (t) => {
  const h = await arrancar(); t.after(() => h.cerrar()); const ctx = { tenantId: "empresa-a", owner: h.ownerId, actorId: h.ownerId, roleId: "laia" } as never, usa = async (op: string, x: object) => (await h.server.agent.toolExecutors.get(`patrimonio.${op}`)!.run(ctx, `patrimonio.${op}`, x as never, undefined, undefined) as { value: { id: string; estado: string } }).value;
  const id = randomUUID(), tarea = randomUUID(); await usa("proyecto_nuevo", { id, nombre: "Del agente", contenido: "- [x] Ya está" }); await usa("proyecto_apuntar", { id: tarea, proyecto: id, nombre: "Probar" }); await usa("proyecto_mover", { proyecto: id, nudo: `pieza:${tarea}`, a: "Hecho" });
  const p = await (await h.pedir("a", "/api/patrimonio/hacer/proyecto", { method: "POST", body: { id } })).json() as Abierto; assert.equal(de(p, "Hecho").length, 0); assert.deepEqual(de(p, "En revisión").map((c) => c.nombre), ["Ya está", "Probar"]);
  // Un procedimiento puede llamarlas, pero lo que es de la persona tampoco lo hace sin su sí.
  const hay = new Set((await h.server.agent.capabilities.list()).map((c) => c.id)); for (const op of ["proyecto_nuevo", "proyecto_apuntar", "proyecto_mover", "proyecto_deshacer", "proyecto_terminar", "proyecto_quien", "proyecto_traer"]) assert.ok(hay.has(`patrimonio.${op}`), op);
  await assert.rejects(usa("proyecto_quien", { id, ambito: { tipo: "empresa" } }), /toque «Sí»/); await assert.rejects(usa("proyecto_terminar", { id }), /toque «Sí»/); assert.equal(h.server.agent.toolExecutors.get("patrimonio.borrar"), undefined);
});

// ---- hablando con los agentes, con las herramientas de su chat
type R = Record<string, unknown> & { error?: string; hecho?: string };
type Vista = { id: string; nombre: string; terminado: boolean; lo_ve: string; tablero: { sitio: string; cosas: { nudo: string; nombre: string; lleva?: string }[] }[] };
const AGENTES = ["agntia-laia", "marcos", "pedro", "antonio", "juan", "carla", "ana-publicista", "lucas"];
async function empresa(t: TestContext) {
  const h = await arrancar(); t.after(() => h.cerrar());
  const abre = async (agente: string) => { const sets = await h.server.agent.companyTools!({ tenantId: "empresa-a", actorId: h.ownerId } as never, h.ownerId, AbortSignal.timeout(100_000), agente), todas = sets.flatMap((x) => x.tools), set = sets.find((x) => x.tools.some((y) => y.name === "patrimonio_hacer"))!;
    const usa = (n: string) => async <T = R>(operacion: string, datos: object = {}): Promise<T> => { const r = await todas.find((x) => x.name === n)!.execute({ operacion, datos } as never) as unknown; if (typeof r !== "string") return r as T; return JSON.parse(r.slice(r.indexOf("{"), r.lastIndexOf("}") + 1)) as T; };
    return { hacer: usa("patrimonio_hacer"), ver: usa("patrimonio_ver"), dice: set.instructions }; };
  const pide = async (ruta: string, body?: object) => { const r = await h.pedir("a", ruta, body ? { method: "POST", body } : {}); assert.equal(r.status, 200, `${ruta}: ${await r.clone().text()}`); return await r.json() as Record<string, unknown>; };
  const pedidos = async () => (await pide("/api/archivos/permisos")).pedidos as { id: string; op: string; que: string; clave: string }[];
  const contesta = async (vale: boolean) => { const [p] = await pedidos(); assert.ok(p, "hay una petición"); await pide(`/api/archivos/permisos/pedidos/${p.id}`, { vale }); return p; };
  return { h, abre, pantalla: (op: string, x: object = {}) => pide(`/api/patrimonio/hacer/${op}`, x), pedidos, contesta };
}
const en = (v: Vista, sitio: string) => v.tablero.find((s) => s.sitio === sitio)!.cosas, nombres = (v: Vista, sitio: string) => en(v, sitio).map((c) => c.nombre);

test("ninguna orden de proyectos queda fuera del alcance de un agente", () => {
  const suyas = operaciones({} as Piezas).filter((o) => o.id.startsWith("proyecto")); assert.ok(suyas.length >= 10); assert.deepEqual(suyas.filter((o) => o.persona).map((o) => o.id), []);
});
test("cualquiera de los ocho crea, apunta, mueve, ordena, pone, saca, cambia, tira y recupera", async (t) => {
  // Uno hace el recorrido entero. Los otros siete usan las mismas órdenes: basta con ver que las tienen y que responden.
  const e = await empresa(t);
  for (const quien of AGENTES.slice(1)) { const a = await e.abre(quien), id = randomUUID(); assert.match(a.dice, /proyecto_deshacer/); assert.equal((await a.hacer("proyecto_nuevo", { id, nombre: `De ${quien}`, contenido: "- Uno" })).error, undefined, quien); await a.hacer("cambiar", { id, nombre: "Otro" }); assert.match((await a.hacer("proyecto_deshacer", { id })).hecho!, /Deshecho/, quien); }
  for (const quien of AGENTES.slice(0, 1)) {
    const a = await e.abre(quien), id = randomUUID(), mira = () => a.ver<Vista>("proyecto", { id }); assert.match(a.dice, /proyecto_deshacer/);
    assert.equal((await a.hacer("proyecto_nuevo", { id, nombre: `De ${quien}`, contenido: "- Uno\n- Dos" })).error, undefined, quien);
    await a.hacer("proyecto_apuntar", { proyecto: id, nombre: "Tres", responsable: "Marta", fecha: "2027-01-10" }); let v = await mira(); assert.deepEqual(nombres(v, "Por hacer"), ["Uno", "Dos", "Tres"]); assert.equal(en(v, "Por hacer")[2]!.lleva, "Marta");
    const [uno, dos, tres] = en(v, "Por hacer").map((c) => c.nudo);
    await a.hacer("proyecto_mover", { proyecto: id, nudo: tres, a: "por hacer", antes: uno }); await a.hacer("proyecto_mover", { proyecto: id, nudo: dos, a: "En marcha" }); await a.hacer("proyecto_mover", { proyecto: id, nudo: "app:agenda", a: "Apps" });
    v = await mira(); assert.deepEqual(nombres(v, "Por hacer"), ["Tres", "Uno"]); assert.deepEqual(nombres(v, "En marcha"), ["Dos"]); assert.equal(en(v, "Apps").length, 1);
    await a.hacer("colocar", { pieza: id, nudo: uno, quitar: true }); await a.hacer("cambiar", { id: tres!.slice(6), nombre: "Tres bis" }); await a.hacer("cambiar", { id, nombre: "Otro nombre" }); v = await mira(); assert.deepEqual([v.nombre, nombres(v, "Por hacer")], ["Otro nombre", ["Tres bis"]]);
    await a.hacer("papelera", { id }); assert.ok(!(await a.ver<{ proyectos: { id: string }[] }>("proyectos")).proyectos.some((p) => p.id === id)); await a.hacer("recuperar", { id }); assert.ok((await a.ver<{ proyectos: { id: string }[] }>("proyectos")).proyectos.some((p) => p.id === id));
    assert.match((await a.hacer("proyecto_mover", { proyecto: id, nudo: "app:contabilidad", a: "Apps" })).error!, /Hay estas: .*agenda/);
  }
});
test("se deshace y se rehace paso a paso, sin borrar historia, y un cambio nuevo cierra lo deshecho", async (t) => {
  const e = await empresa(t), a = await e.abre("agntia-laia"), id = randomUUID(), mira = () => a.ver<Vista>("proyecto", { id }), des = (rehacer = false) => a.hacer("proyecto_deshacer", { id, rehacer });
  await a.hacer("proyecto_nuevo", { id, nombre: "P", contenido: "- Uno" }); assert.match((await des()).error!, /nada más que deshacer/); const [uno] = en(await mira(), "Por hacer").map((c) => c.nudo);
  await a.hacer("proyecto_mover", { proyecto: id, nudo: uno, a: "En marcha" }); await a.hacer("cambiar", { id, nombre: "Q" }); const dos = randomUUID(); await a.hacer("proyecto_apuntar", { id: dos, proyecto: id, nombre: "Dos" });
  assert.match((await des()).hecho!, /Deshecho: Apuntó «Dos»/); assert.deepEqual(nombres(await mira(), "Por hacer"), []); assert.ok(((await e.pantalla("idea", { id: dos })).pieza as { papelera?: string }).papelera, "lo apuntado va a la papelera, no se pierde");
  await des(); assert.equal((await mira()).nombre, "P"); await des(); assert.deepEqual(nombres(await mira(), "Por hacer"), ["Uno"]); assert.match((await des()).error!, /nada más/);
  await des(true); assert.deepEqual(nombres(await mira(), "En marcha"), ["Uno"]); await des(true); assert.equal((await mira()).nombre, "Q"); assert.match((await des(true)).hecho!, /Vuelto a poner: Apuntó «Dos»/); assert.deepEqual(nombres(await mira(), "Por hacer"), ["Dos"]); assert.match((await des(true)).error!, /nada que rehacer/);
  await des(); await a.hacer("cambiar", { id, nombre: "R" }); assert.match((await des(true)).error!, /nada que rehacer/); assert.ok(((await e.pantalla("historia", { ref: `pieza:${id}` })).versiones as unknown[]).length > 8);
  await des(); assert.equal((await mira()).nombre, "Q");
});
test("dar por hecho es de la persona, sin atajos, y sacarlo de ahí pide su sí", async (t) => {
  const e = await empresa(t), a = await e.abre("marcos"), id = randomUUID(), mira = () => a.ver<Vista>("proyecto", { id }); await a.hacer("proyecto_nuevo", { id, nombre: "P", contenido: "- Uno" }); const nudo = en(await mira(), "Por hacer")[0]!.nudo, mueve = (a_: string) => a.hacer("proyecto_mover", { proyecto: id, nudo, a: a_ });
  assert.match((await mueve("Hecho")).hecho!, /NO en «Hecho»/); assert.deepEqual(nombres(await mira(), "En revisión"), ["Uno"]);
  const seccion = [{ titulo: "Hecho", nudos: [nudo] }]; assert.match((await a.hacer("cambiar", { id, datos: { secciones: seccion } })).error!, /No se ha hecho nada/); assert.match((await a.hacer("crear", { clase: "proyecto", nombre: "X", datos: { secciones: seccion } })).error!, /No se ha hecho nada/);
  const otro = randomUUID(); await a.hacer("crear", { id: otro, clase: "expediente", nombre: "X", datos: { secciones: seccion } }); assert.match((await a.hacer("cambiar", { id: otro, clase: "proyecto" })).error!, /No se ha hecho nada/);
  assert.deepEqual(nombres(await mira(), "Hecho"), []); await e.pantalla("proyecto_mover", { proyecto: id, nudo, a: "Hecho" });
  // Ni moviendo, ni sacando, ni deshaciendo.
  for (const r of [await mueve("En marcha"), await a.hacer("colocar", { pieza: id, nudo, quitar: true }), await a.hacer("proyecto_deshacer", { id })]) assert.match(r.error!, /toque «Sí».*No se ha hecho nada/); assert.deepEqual(nombres(await mira(), "Hecho"), ["Uno"]); assert.equal((await e.pedidos()).length, 3);
  const [primero] = (await e.pedidos()).filter((p) => p.que.startsWith("sacar «Uno» de Hecho")).reverse(); assert.ok(primero); await e.h.pedir("a", `/api/archivos/permisos/pedidos/${primero.id}`, { method: "POST", body: { vale: true } });
  assert.match((await mueve("En marcha")).hecho!, /En marcha/); assert.equal(((await e.pantalla("idea", { id: nudo.slice(6) })).pieza as { estado: string }).estado, "borrador");
  // El sí era para una vez y para eso.
  await e.pantalla("proyecto_mover", { proyecto: id, nudo, a: "Hecho" }); assert.match((await mueve("En marcha")).error!, /toque «Sí»/);
});
test("terminar y quién lo ve: sin sí no pasa nada, con sí pasa una vez, con no se queda en no, y un agente no usa el sí de otro", async (t) => {
  const e = await empresa(t), a = await e.abre("agntia-laia"), b = await e.abre("pedro"), id = randomUUID(), mira = () => a.ver<Vista>("proyecto", { id }); await a.hacer("proyecto_nuevo", { id, nombre: "P", contenido: "- Uno" });
  assert.match((await a.hacer("proyecto_terminar", { id })).error!, /dar por terminado «P»/); assert.equal((await mira()).terminado, false); const p = await e.contesta(true); assert.deepEqual([p.op, p.clave], ["persona", `pieza:${id}`]);
  assert.match((await b.hacer("proyecto_terminar", { id })).error!, /toque «Sí»/); assert.equal((await a.hacer("proyecto_terminar", { id })).estado, "archivada"); await e.contesta(false); assert.match((await b.hacer("proyecto_terminar", { id, abrir: true })).error!, /toque «Sí»/); await e.contesta(false); assert.match((await b.hacer("proyecto_terminar", { id, abrir: true })).error!, /Ha dicho que no/); assert.equal((await mira()).terminado, true);
  await e.pantalla("proyecto_terminar", { id, abrir: true });
  // El sí vale para lo que ponía: no sirve para otro alcance.
  assert.match((await a.hacer("proyecto_quien", { id, ambito: { tipo: "empresa" } })).error!, /las vea toda la empresa/); await e.contesta(true); assert.match((await a.hacer("proyecto_quien", { id, ambito: { tipo: "restringido", personas: ["otra"] } })).error!, /toque «Sí»/); assert.equal((await mira()).lo_ve, "personal");
  await a.hacer("proyecto_quien", { id, ambito: { tipo: "empresa" } }); const v = await mira(); assert.equal(v.lo_ve, "empresa"); assert.equal(((await e.pantalla("idea", { id: en(v, "Por hacer")[0]!.nudo.slice(6) })).pieza as { ambito: { tipo: string } }).ambito.tipo, "empresa");
});
test("si la persona le quita el permiso a un agente, no apunta ni mueve; a los demás no les afecta", async (t) => {
  const e = await empresa(t), a = await e.abre("carla"), b = await e.abre("juan"), id = randomUUID(); await a.hacer("proyecto_nuevo", { id, nombre: "P", contenido: "- Uno" }); const nudo = en(await a.ver<Vista>("proyecto", { id }), "Por hacer")[0]!.nudo, regla = (relacionar: string) => e.h.pedir("a", "/api/archivos/permisos", { method: "PUT", body: { en: "todo", quien: "carla", permisos: { relacionar } } });
  assert.equal((await regla("no")).status, 200); for (const [op, x] of [["proyecto_apuntar", { proyecto: id, nombre: "Dos" }], ["proyecto_mover", { proyecto: id, nudo, a: "En marcha" }], ["proyecto_deshacer", { id }], ["proyecto_terminar", { id }], ["proyecto_nuevo", { nombre: "Z" }]] as const) assert.match((await a.hacer(op, x)).error!, /No tienes permiso/, op);
  assert.equal((await b.hacer("proyecto_mover", { proyecto: id, nudo, a: "En marcha" })).error, undefined); await regla("preguntar"); assert.match((await a.hacer("proyecto_mover", { proyecto: id, nudo, a: "Por hacer" })).error!, /Necesitas su permiso/);
});
test("un agente trae uno de la versión anterior una sola vez, aunque luego se tire", async (t) => {
  const e = await empresa(t), a = await e.abre("juan"), viejo = (await (await e.h.pedir("a", "/api/projects", { method: "POST", body: { name: "Antiguo", description: "De antes" } })).json() as { id: string }).id;
  const lista = async () => (await a.ver<{ antiguos: { id: string }[] }>("proyectos")).antiguos.map((x) => x.id); assert.deepEqual(await lista(), [viejo]); assert.equal((await a.hacer("proyecto_traer", { id: viejo })).nombre, "Antiguo"); assert.deepEqual(await lista(), []); await a.hacer("papelera", { id: viejo }); assert.deepEqual(await lista(), []);
});
