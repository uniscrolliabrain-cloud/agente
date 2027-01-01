// LUAU_ACADEMIA_V1 - el currículo, el mapa, la corrección, el XP, la racha, las insignias y el chat de Gonzo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { agenteDelChat, casaRoutes } from "../apps/server/src/juego-casa.ts";
import { COMPETENCIAS, EJERCICIOS, INSIGNIAS, LECCIONES, MUNDOS, ejercicioPublico, evalua } from "../apps/server/src/juego-academia-datos.ts";
import { academiaAbierta } from "../apps/server/src/juego-academia.ts";
import type { Ejercicio } from "../apps/server/src/juego-academia-tipos.ts";

const GENTE = [{ id: "padre", nombre: "Ana Pérez", dirige: true, foto: null }, { id: "hijo", nombre: "Leo", dirige: false, foto: null }, { id: "madre", nombre: "Marta", dirige: true, foto: null }];
function casa(reloj = { t: Date.parse("2026-12-31T10:00:00Z") }) {
  const datos = new Map<string, any>();
  const db: any = { get: async (o: string, k: string, id: string) => structuredClone(datos.get(`${o}/${k}/${id}`) ?? null), put: async (o: string, k: string, v: any) => { datos.set(`${o}/${k}/${v.id}`, structuredClone(v)); return v; }, list: async () => [], insertIfAbsent: async () => null, compareAndSwap: async () => null };
  const app = new Hono<any>();
  app.onError((e, c) => c.json({ error: e.message }, ((e as any).statusCode ?? (e as any).status ?? 500)));
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-yo")); c.set("ctx", { tenantId: c.req.header("x-en") ?? "juego", actor: { kind: "human" } }); await next(); });
  app.route("/", casaRoutes({ db, dentro: async (t) => t === "juego", personas: async () => GENTE, dibujos: async () => [], ahora: () => reloj.t }) as never);
  const pide = async (yo: string, ruta: string, metodo: "GET" | "POST" | "PUT" = "GET", body?: unknown, en = "juego") => {
    const r = await app.request(ruta, { method: metodo, headers: { "x-yo": yo, "x-en": en, "Content-Type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return { status: r.status, json: await r.json() as any };
  };
  return { db, pide, reloj };
}
const buena = (e: Ejercicio): unknown => {
  if (e.tipo === "parejas") return e.parejas;
  if (e.tipo === "ordenar" || e.tipo === "lineas") return e.respuesta;
  if (e.tipo === "escribir") return Array.isArray(e.respuesta) ? e.respuesta[0] : e.respuesta;
  return e.respuesta;
};

test("el currículo está entero, sin respuestas filtradas y con todos los nodos que se enseñan", () => {
  assert.deepEqual(MUNDOS.map((m) => m.n), Array.from({ length: 14 }, (_, i) => i));
  const jugables = MUNDOS.filter((m) => !m.pronto);
  assert.deepEqual(jugables.map((m) => m.id), ["m0", "m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11", "m12", "m13"]);
  assert.equal(jugables.flatMap((m) => m.lecciones).length, 72);
  assert.equal(new Set(MUNDOS.flatMap((m) => [...m.lecciones, ...(m.reto ? [m.reto] : [])]).flatMap((l) => l.ejercicios.map((e) => e.id))).size, EJERCICIOS.size);
  assert.ok(EJERCICIOS.size >= 60);
  for (const m of MUNDOS) {
    assert.ok(m.titulo && m.lema && m.color);
    if (m.pronto) { assert.equal(m.lecciones.length, 0); continue; }
    assert.ok(m.lecciones.length >= 3 && m.reto, m.id);
    for (const l of [...m.lecciones, m.reto!]) {
      assert.ok(l.titulo && l.objetivo && l.guion && l.ejercicios.length >= 2, l.id);
      for (const e of l.ejercicios) {
        assert.ok(COMPETENCIAS[e.competencia], `${e.id}: competencia`);
        assert.ok(e.pregunta && e.explicacion && e.correcto && e.incorrecto, e.id);
        assert.ok(e.pistas.length >= 1 && e.pistas.length <= 3, `${e.id}: pistas`);
        const pub = ejercicioPublico(e) as unknown as Record<string, unknown>;
        assert.equal(pub.respuesta, undefined, `${e.id}: no se filtra la respuesta`);
        assert.equal(pub.explicacion, undefined, `${e.id}: no se filtra la explicación`);
        if (["opcion", "verdad", "predecir", "huecos"].includes(e.tipo)) {
          assert.ok(Array.isArray(e.opciones) && e.opciones.length >= 2, e.id);
          assert.ok(e.opciones!.includes(e.respuesta as string), `${e.id}: la respuesta está entre las opciones`);
        } else if (e.tipo === "parejas") {
          assert.ok(e.parejas && e.parejas.length >= 2, e.id);
          assert.equal(new Set(e.parejas!.map(([, b]) => b)).size, e.parejas!.length, `${e.id}: parejas sin repetir`);
        } else if (e.tipo === "ordenar" || e.tipo === "lineas") {
          assert.ok(Array.isArray(e.piezas) && Array.isArray(e.respuesta), e.id);
          assert.deepEqual([...e.piezas!].sort(), [...(e.respuesta as string[])].sort(), `${e.id}: mismas piezas`);
        } else if (e.tipo === "escribir") {
          assert.ok(Array.isArray(e.respuesta) && e.respuesta.length >= 1, e.id);
          assert.ok(evalua(e, e.respuesta[0]), `${e.id}: se corrige su propia respuesta`);
        }
      }
    }
  }
  assert.doesNotMatch(JSON.stringify(MUNDOS), /\bSol\b|\{quien\}/);
  assert.equal(new Set(INSIGNIAS.map((i) => i.id)).size, INSIGNIAS.length);
  assert.equal(LECCIONES.size, jugables.flatMap((m) => [...m.lecciones, ...(m.reto ? [m.reto] : [])]).length);
});

test("corrige sin ejecutar código: espacios, comillas simples y respuestas raras", () => {
  const e = EJERCICIOS.get("m1-l6-e3")!;
  assert.equal(evalua(e, 'print("Hola")'), true);
  assert.equal(evalua(e, " print( 'Hola' ) "), true);
  assert.equal(evalua(e, 'print("Adiós")'), false);
  assert.equal(evalua(e, "print(\"Hola\") print(\"Hola\")"), false);
  const orden = EJERCICIOS.get("m1-l6-e1")!, par = EJERCICIOS.get("m0-l3-e2")!;
  assert.equal(evalua(orden, ["print", "(", "\"Hola\"", ")"]), true);
  assert.equal(evalua(orden, ["\"Hola\"", "(", "print", ")"]), false);
  assert.equal(evalua(par, par.parejas), true);
  assert.equal(evalua(par, [...par.parejas!].reverse()), true);
  assert.equal(evalua(par, par.parejas!.map(([a]) => [a, "otra"])), false);
  assert.equal(evalua(par, "no soy una lista"), false);
  assert.equal(evalua(EJERCICIOS.get("m1-l3-e1")!, "x".repeat(600)), false);
});

test("cada persona lleva su camino: bloques, respuestas, XP sin duplicar y dominio aparte", async () => {
  const { pide, db } = casa();
  const inicial = (await pide("hijo", "/academia")).json;
  assert.equal(inicial.xp, 0); assert.equal(inicial.racha, 0); assert.equal(inicial.sesion, null);
  assert.equal(inicial.mundos.length, 14); assert.equal(inicial.siguiente.id, "m0-l1");
  assert.equal(inicial.mundos[0].nodos.find((n: any) => n.id === "m0-l1").estado, "ahora");
  assert.equal(inicial.mundos[0].nodos.find((n: any) => n.id === "m0-l2").estado, "bloqueado");
  assert.equal(inicial.mundos[0].nodos.find((n: any) => n.id === "repaso:m0").estado, "bloqueado");
  assert.equal((await pide("hijo", "/academia/abrir", "POST", { nodo: "m0-l2" })).status, 409, "lo bloqueado no se abre");
  assert.equal((await pide("hijo", "/academia/abrir", "POST", { nodo: "nada" })).status, 404);
  assert.equal((await pide("hijo", "/academia/abrir", "POST", { nodo: "m0-l1", otro: 1 })).status, 422);
  assert.equal((await pide("hijo", "/academia", "GET", undefined, "agntia")).status, 403);

  const abierta = await pide("hijo", "/academia/abrir", "POST", { nodo: "m0-l1" });
  assert.equal(abierta.status, 200);
  assert.equal(abierta.json.sesion.ejercicio.id, "m0-l1-e1");
  assert.equal(abierta.json.sesion.ejercicio.respuesta, undefined);
  assert.match(abierta.json.sesion.guion, /Bienvenido al taller/);
  // Reabrir la misma lección conserva el punto exacto.
  assert.equal((await pide("hijo", "/academia/abrir", "POST", { nodo: "m0-l1" })).json.sesion.ejercicio.id, "m0-l1-e1");

  const e1 = EJERCICIOS.get("m0-l1-e1")!;
  assert.equal((await pide("hijo", "/academia/responder", "POST", { ejercicio: "otro", respuesta: buena(e1) })).status, 409);
  const mal = await pide("hijo", "/academia/responder", "POST", { ejercicio: e1.id, respuesta: "Un dibujo que el ordenador mira.", pista: 0 });
  assert.equal(mal.json.correcto, false); assert.equal(mal.json.xpGanado, 0); assert.equal(mal.json.vista.sesion.ejercicio.id, "m0-l1-e1");
  assert.equal(mal.json.vista.competencias.find((c: any) => c.id === "code.instrucciones").estado, "introducida");
  // Un fallo no quita progreso ni bloquea: se reintenta.
  const bien = await pide("hijo", "/academia/responder", "POST", { ejercicio: e1.id, respuesta: buena(e1), pista: 1 });
  assert.equal(bien.json.correcto, true); assert.equal(bien.json.xpGanado, 5);
  assert.equal(bien.json.vista.sesion.ejercicio.id, "m0-l1-e2");
  assert.equal(bien.json.vista.competencias.find((c: any) => c.id === "code.instrucciones").estado, "practicando");
  // La pista usada baja la evidencia sin quitar el XP de participación.
  const ev = (await db.get("juego-casa", "academia", "hijo")) as any;
  assert.equal(ev.competencias["code.instrucciones"].sinPista, 0);

  let xp = 5;
  for (const id of ["m0-l1-e2", "m0-l1-e3"]) {
    const e = EJERCICIOS.get(id)!, r = await pide("hijo", "/academia/responder", "POST", { ejercicio: id, respuesta: buena(e), pista: 0 });
    assert.equal(r.json.correcto, true, id); xp += r.json.xpGanado;
    assert.equal(r.json.xpGanado, id === "m0-l1-e3" ? 20 : 5);
    if (id === "m0-l1-e3") { assert.ok(r.json.fin); assert.equal(r.json.fin.tipo, "leccion"); assert.equal(r.json.fin.xpGanado, 30); assert.equal(r.json.fin.errores, 1); assert.equal(r.json.vista.sesion, null); assert.deepEqual(r.json.nuevasInsignias.map((i: any) => i.id), ["primer-paso"]); }
  }
  assert.equal(xp, 30);
  const tras = (await pide("hijo", "/academia")).json;
  assert.equal(tras.xp, 30); assert.equal(tras.racha, 1); assert.equal(tras.mundos[0].nodos.find((n: any) => n.id === "m0-l2").estado, "ahora");
  assert.equal(tras.insignias.find((i: any) => i.id === "primer-paso").ganada, true);
  assert.equal(tras.insignias.find((i: any) => i.id === "sin-pistas").ganada, false);

  // Repetir la lección no da XP otra vez por los mismos ejercicios ni por acabarla.
  await pide("hijo", "/academia/abrir", "POST", { nodo: "m0-l1" });
  for (const id of ["m0-l1-e1", "m0-l1-e2", "m0-l1-e3"]) {
    const e = EJERCICIOS.get(id)!, r = await pide("hijo", "/academia/responder", "POST", { ejercicio: id, respuesta: buena(e) });
    assert.equal(r.json.xpGanado, 0, id); assert.equal(r.json.fin?.xpGanado ?? 0, 0, id);
  }
  assert.equal((await pide("hijo", "/academia")).json.xp, 30);

  // Otra persona no hereda nada.
  const otra = (await pide("madre", "/academia")).json;
  assert.equal(otra.xp, 0); assert.equal(otra.sesion, null); assert.equal(otra.siguiente.id, "m0-l1");
});

test("Gonzo recibe la clase abierta y los límites siguen al final", async () => {
  const { db, pide } = casa();
  const sin = (await agenteDelChat(db, "hijo")).prompt;
  assert.match(sin, /CÓMO TRABAJÁIS/); assert.doesNotMatch(sin, /LUAU ACADEMY/);
  assert.equal((await pide("hijo", "/academia/abrir", "POST", { nodo: "m0-l1" })).status, 200);
  const con = (await agenteDelChat(db, "hijo")).prompt;
  assert.match(con, /LUAU ACADEMY/); assert.match(con, /Mundo 0/); assert.match(con, /¿Qué es programar\?/); assert.match(con, /¿Qué es un programa\?/);
  assert.ok(con.lastIndexOf("LÍMITES") > con.indexOf("LUAU ACADEMY"));
  assert.doesNotMatch(con, /CÓMO TRABAJÁIS/);
  assert.match((await academiaAbierta(db, "hijo"))?.tarjeta ?? "", /Ahora está en el ejercicio 1 de 3/);
  assert.equal(await academiaAbierta(db, "madre"), undefined, "a otra persona no le llega");
  assert.equal(await agenteDelChat(db, "madre").then((x) => x.prompt).then((p) => /LUAU ACADEMY/.test(p)), false);
  // Abrir un curso de Gonzo cierra la clase abierta.
  await pide("hijo", "/cursos", "PUT", { activo: 7 });
  assert.equal((await agenteDelChat(db, "hijo")).prompt.includes("LUAU ACADEMY"), false);
  assert.equal((await agenteDelChat(db, "hijo")).prompt.includes("ESTÁS DANDO UN CURSO"), true);
});

test("el repaso sale de lo hecho, prioriza lo flojo y no marca lecciones", async () => {
  const { pide } = casa();
  const contesta = async (id: string) => { const e = EJERCICIOS.get(id)!; return (await pide("hijo", "/academia/responder", "POST", { ejercicio: id, respuesta: buena(e), pista: 0 })).json; };
  for (const leccion of ["m0-l1", "m0-l2"]) {
    assert.equal((await pide("hijo", "/academia/abrir", "POST", { nodo: leccion })).status, 200);
    const l = LECCIONES.get(leccion)!;
    for (const e of l.ejercicios) assert.equal((await contesta(e.id)).correcto, true, e.id);
  }
  const v = (await pide("hijo", "/academia")).json;
  assert.equal(v.mundos[0].nodos.find((n: any) => n.id === "repaso:m0").estado, "disponible");
  let r = await pide("hijo", "/academia/abrir", "POST", { nodo: "repaso:m0" });
  assert.equal(r.json.sesion.tipo, "repaso"); assert.equal(r.json.sesion.total, 3);
  const ids: string[] = [];
  for (let i = 0; i < 3; i++) {
    const id = r.json.sesion.ejercicio.id; ids.push(id);
    const res = await contesta(id);
    assert.equal(res.correcto, true, id);
    if (res.fin) { assert.equal(res.fin.tipo, "repaso"); assert.equal(res.fin.xpGanado, 10, "solo el bonus de repaso: los ejercicios ya estaban resueltos"); assert.equal(res.vista.sesion, null); break; }
    r = { status: 200, json: res.vista };
  }
  assert.equal(new Set(ids).size, 3, "tres ejercicios distintos");
  const despues = (await pide("hijo", "/academia")).json;
  assert.equal(despues.mundos[0].nodos.find((n: any) => n.id === "repaso:m0").estado, "hecho");
  assert.equal(despues.mundos[0].nodos.find((n: any) => n.id === "m0-l1").estado, "hecho");
  assert.equal(despues.mundos[0].nodos.find((n: any) => n.id === "m0-l3").estado, "ahora");
});

test("racha: suma días seguidos, se cuida sin castigar y se guarda la mejor", async () => {
  const { pide, reloj } = casa({ t: Date.parse("2026-12-29T10:00:00Z") });
  const contesta = async (id: string) => { const e = EJERCICIOS.get(id)!; return (await pide("hijo", "/academia/responder", "POST", { ejercicio: id, respuesta: buena(e) })).json; };
  await pide("hijo", "/academia/abrir", "POST", { nodo: "m0-l1" });
  assert.equal((await contesta("m0-l1-e1")).vista.racha, 1);
  reloj.t += 86_400_000;
  assert.equal((await contesta("m0-l1-e2")).vista.racha, 2);
  reloj.t += 86_400_000;
  assert.equal((await contesta("m0-l1-e3")).vista.racha, 3);
  assert.equal((await pide("hijo", "/academia")).json.insignias.find((i: any) => i.id === "racha-3").ganada, true);
  // Un día sin practicar no borra el curso ni las lecciones; la racha activa se queda en 0 y al volver empieza de 1.
  reloj.t += 3 * 86_400_000;
  const floja = (await pide("hijo", "/academia")).json;
  assert.equal(floja.racha, 0); assert.equal(floja.mejorRacha, 3); assert.equal(floja.mundos[0].nodos.find((n: any) => n.id === "m0-l1").estado, "hecho");
  await pide("hijo", "/academia/abrir", "POST", { nodo: "m0-l2" });
  assert.equal((await contesta("m0-l2-e1")).vista.racha, 1);
});

test("la respuesta buena no está siempre en el mismo sitio", () => {
  const sitios = [0, 0, 0];
  for (const e of EJERCICIOS.values()) {
    if (!e.opciones || e.tipo === "verdad") continue;
    const vistas = (ejercicioPublico(e) as { opciones: string[] }).opciones, buenas = [e.respuesta].flat() as string[];
    assert.deepEqual([...vistas].sort(), [...e.opciones].sort(), e.id);
    sitios[vistas.findIndex((o) => buenas.includes(o))]! += 1;
  }
  const total = sitios.reduce((a, b) => a + b, 0);
  for (const n of sitios) assert.ok(n > total * 0.2 && n < total * 0.47, `sitios: ${sitios.join(", ")}`);
});

test("los Mundos 4 a 13 están completos y el Mundo 4 se abre al acabar hasta el Mundo 3", async () => {
  const { pide } = casa();
  const contesta = async (id: string) => { const e = EJERCICIOS.get(id)!; return (await pide("hijo", "/academia/responder", "POST", { ejercicio: id, respuesta: buena(e), pista: 0 })).json; };
  for (const m of MUNDOS.slice(0, 4)) for (const l of m.lecciones) {
    assert.equal((await pide("hijo", "/academia/abrir", "POST", { nodo: l.id })).status, 200, l.id);
    for (let i = 0; i < l.ejercicios.length; i++) {
      const id = (await pide("hijo", "/academia")).json.sesion.ejercicio.id;
      assert.equal((await contesta(id)).correcto, true, id);
    }
  }
  const v = (await pide("hijo", "/academia")).json;
  assert.equal(v.mundos[4].nodos[0].id, "m4-l1");
  assert.equal(v.mundos[4].nodos[0].estado, "ahora", "el Mundo 4 ya está abierto");
  assert.equal(v.mundos[5].nodos[0].estado, "bloqueado", "el Mundo 5 espera al 4");
  const abre = await pide("hijo", "/academia/abrir", "POST", { nodo: "m4-l1" });
  assert.equal(abre.status, 200);
  assert.equal(abre.json.sesion.ejercicio.id, "m4-l1-e1");
  assert.ok(abre.json.sesion.guion.length > 0);
  assert.equal(abre.json.sesion.ejercicio.respuesta, undefined, "sigue sin filtrarse la respuesta");
});

test("acabar los mundos abre el siguiente y da las insignias que tocan", async () => {
  const { pide } = casa();
  const contesta = async (id: string) => { const e = EJERCICIOS.get(id)!; return (await pide("hijo", "/academia/responder", "POST", { ejercicio: id, respuesta: buena(e), pista: 0 })).json; };
  const cursa = async (nodo: string) => {
    const r = await pide("hijo", "/academia/abrir", "POST", { nodo });
    assert.equal(r.status, 200, nodo);
    for (let i = 0; i < 20; i++) {
      const id = (await pide("hijo", "/academia")).json.sesion?.ejercicio.id;
      if (!id) break;
      const res = await contesta(id);
      assert.equal(res.correcto, true, id);
      if (res.fin) return res.fin;
    }
    throw new Error(`no acabó ${nodo}`);
  };
  for (const l of ["m0-l1", "m0-l2", "m0-l3", "m0-l4"]) await cursa(l);
  let v = (await pide("hijo", "/academia")).json;
  assert.equal(v.mundos[1].nodos[0].estado, "ahora", "el Mundo 1 ya está abierto");
  assert.equal(v.mundos[5].nodos[0].estado, "bloqueado", "los mundos que faltan no se abren solos");
  await cursa("m0-reto");
  v = (await pide("hijo", "/academia")).json;
  assert.equal(v.insignias.find((i: any) => i.id === "mundo-0").ganada, true);
  assert.equal(v.insignias.find((i: any) => i.id === "sin-pistas").ganada, true);
  // El Mundo 1 practica print en tres formatos: al acabarlo se domina y sale la insignia.
  await cursa("m1-l1");
  const fin = await cursa("m1-l2");
  assert.ok(fin);
  v = (await pide("hijo", "/academia")).json;
  assert.equal(v.insignias.find((i: any) => i.id === "print-maestro").ganada, true);
  assert.equal(v.competencias.find((c: any) => c.id === "luau.print").estado, "dominada");
});
