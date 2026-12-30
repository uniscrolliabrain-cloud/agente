// LLAMADA_GRUPO_V1 - la llamada de la familia: retratos privados, regalo que se conecta, quién está dentro y agentes invitados.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { casaRoutes } from "../apps/server/src/juego-casa.ts";
import { abiertoEnJuego } from "../apps/server/src/juego.ts";
import { juntaAgentes, paraQuien } from "../apps/web/src/juego/grupo-reglas.ts";
import { mide } from "../apps/web/src/lib/cara-viva.ts";

const FOTO = `data:image/webp;base64,${Buffer.from("RIFF0000WEBPVP8 dibujo-de-prueba").toString("base64")}`;
const rasgos = mide([[0.62, 0.5], [0.4, 0.5], [0.43, 0.63], [0.6, 0.64], [0.52, 0.65], [0.52, 0.76]]);
const GENTE = [{ id: "padre", nombre: "Padre", dirige: true, foto: null }, { id: "madre", nombre: "Madre", dirige: true, foto: null }, { id: "hijo", nombre: "Hijo", dirige: false, foto: null }];

function casa(contesta = "¡Vamos a jugar!", conModelo = true) {
  const datos = new Map<string, any>(), pedido: any[] = [], avisos: string[] = []; let ahora = Date.now();
  const db = { get: async (o: string, k: string, id: string) => structuredClone(datos.get(`${o}/${k}/${id}`) ?? null), put: async (o: string, k: string, v: any) => { datos.set(`${o}/${k}/${v.id}`, structuredClone(v)); return v; }, list: async (o: string, k: string) => [...datos].filter(([c]) => c.startsWith(`${o}/${k}/`)).map(([, v]) => structuredClone(v)), insertIfAbsent: async () => null, compareAndSwap: async () => null };
  const app = new Hono<any>();
  app.onError((e, c) => c.json({ error: e.message }, ((e as any).statusCode ?? (e as any).status ?? 500)));
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-yo")); c.set("ctx", { tenantId: "juego", actor: { kind: "human" } }); await next(); });
  app.route("/", casaRoutes({ db: db as never, dentro: async (t) => t === "juego", personas: async () => GENTE, dibujos: async () => [], ahora: () => ahora,
    avisa: async (owner, que) => { avisos.push(`${owner}:${que.aviso}`); }, ...(conModelo ? { completa: async (x) => { pedido.push(x); return contesta; } } : {}) }) as never);
  const pide = async (yo: string, ruta: string, metodo = "GET", body?: unknown) => { const r = await app.request(ruta, { method: metodo, headers: { "x-yo": yo, "Content-Type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); return { status: r.status, json: await r.json() as any }; };
  return { pide, pedido, avisos, pasa: (ms: number) => { ahora += ms; } };
}

test("cada uno pone su cara; un regalo no se ve hasta que se conecta", async () => {
  const { pide } = casa(), ids = async (yo: string) => (await pide(yo, "/retratos")).json.retratos.map((r: any) => r.id).sort();
  assert.equal((await pide("hijo", "/retratos/hijo", "PUT", { foto: FOTO, rasgos })).status, 200);
  assert.equal((await pide("hijo", "/retratos/padre", "PUT", { foto: FOTO, rasgos })).status, 403);
  assert.equal((await pide("padre", "/retratos/otro", "PUT", { foto: FOTO, rasgos })).status, 404);
  assert.equal((await pide("padre", "/retratos/hijo", "PUT", { foto: FOTO, rasgos })).status, 409, "la que ya lleva es suya");
  assert.deepEqual((await pide("padre", "/retratos/madre", "PUT", { foto: FOTO, rasgos })).json, { id: "madre", regalo: true });
  assert.deepEqual([await ids("hijo"), await ids("padre"), await ids("madre")], [["hijo"], ["hijo", "madre"], ["hijo", "madre"]]);
  assert.deepEqual([(await pide("madre", "/")).json.regalo, (await pide("padre", "/")).json.regalo], [true, false]);
  assert.equal((await pide("madre", "/retratos/conectar", "POST", {})).status, 200);
  assert.deepEqual(await ids("hijo"), ["hijo", "madre"]);
  assert.equal((await pide("madre", "/")).json.regalo, false);
  assert.equal((await pide("padre", "/retratos/madre", "PUT", { foto: FOTO, rasgos })).status, 409);
});

test("solo entra una imagen de verdad, con medidas dentro del dibujo", async () => {
  const { pide } = casa(), pon = async (foto: string, r: unknown = rasgos) => (await pide("hijo", "/retratos/hijo", "PUT", { foto, rasgos: r })).status;
  for (const foto of ["https://otra.example/a.webp", `data:image/svg+xml;base64,${btoa("<svg/>")}`, `data:image/webp;base64,${btoa("<script>alert(1)</script>")}`, `${FOTO.slice(0, 60)}${"A".repeat(400_000)}`]) assert.equal(await pon(foto), 422);
  assert.equal(await pon(FOTO, { ...rasgos, barbilla: 4 }), 422);
});

test("se ve quién está en la llamada y se borra solo si se corta", async () => {
  const { pide, pasa } = casa();
  await pide("padre", "/?llamada=1"); assert.deepEqual((await pide("hijo", "/?llamada=0")).json.enLlamada, ["padre"]);
  pasa(26_000); assert.deepEqual((await pide("hijo", "/")).json.enLlamada, []);
  await pide("padre", "/?llamada=1"); await pide("padre", "/?llamada=0"); assert.deepEqual((await pide("hijo", "/")).json.enLlamada, []);
});

test("Maya y Gonzo contestan en grupo y el cuidado va antes que el modelo", async () => {
  const { pide, pedido, avisos } = casa(), r = await pide("hijo", "/grupo", "POST", { quien: "gonzo", dicho: "Gonzo, ¿jugamos?", antes: [{ de: "Padre", texto: "Hola a todos" }] });
  assert.deepEqual(r.json, { decir: "¡Vamos a jugar!" });
  assert.match(pedido[0].user, /Padre: Hola a todos\nHijo: Gonzo, ¿jugamos\?/); assert.match(pedido[0].system, /llamada de grupo/);
  const malo = await pide("hijo", "/grupo", "POST", { quien: "maya", dicho: "me quiero morir", antes: [] });
  assert.equal(malo.status, 200); assert.equal(pedido.length, 1, "no se pregunta al modelo"); assert.deepEqual(avisos, ["hijo:peligro"]);
  assert.equal((await pide("hijo", "/grupo", "POST", { quien: "laia", dicho: "hola", antes: [] })).status, 422);
  assert.equal((await casa("", false).pide("hijo", "/grupo", "POST", { quien: "maya", dicho: "hola", antes: [] })).status, 503);
});

test("solo contesta si le hablan a él", () => {
  assert.equal(paraQuien("Oye Gonzo, ven", ["maya", "gonzo"], null, 0), "gonzo");
  assert.equal(paraQuien("Maya, dile a Gonzo que venga", ["gonzo", "maya"], null, 0), "maya");
  assert.equal(paraQuien("Gonzo no está", ["maya"], null, 0), null, "no está en la llamada");
  assert.equal(paraQuien("papá, ¿cenamos?", ["maya"], null, 0), null);
  assert.equal(paraQuien("sí, ese", ["maya"], { quien: "maya", at: 0 }, 5000), "maya");
  assert.equal(paraQuien("sí, ese", ["maya"], { quien: "maya", at: 0 }, 60_000), null);
  assert.deepEqual(juntaAgentes({ maya: 10 }, { maya: -20, gonzo: 5 }), { maya: -20, gonzo: 5 });
  assert.deepEqual(juntaAgentes({ maya: -20 }, { maya: 10 }), { maya: -20 });
});

test("la puerta del espacio deja pasar la llamada y las medidas salen de seis toques", () => {
  for (const [m, r] of [["GET", "/api/juego/casa/retratos"], ["PUT", "/api/juego/casa/retratos/x"], ["POST", "/api/juego/casa/grupo"], ["POST", "/api/mundos/sala/FAMILIA/voz"]] as const) assert.ok(abiertoEnJuego(m, r, false), r);
  assert.ok(rasgos.ojos[0][0] < rasgos.ojos[1][0], "da igual qué ojo se toque antes"); assert.ok(rasgos.abre > 0.03 && rasgos.abre < 0.06, String(rasgos.abre));
});
