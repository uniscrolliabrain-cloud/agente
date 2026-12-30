// Pruebas de la vida en el juego: necesidades, dinero, trabajo, ayuda, sueños y el bolsillo de los habitantes, en las reglas y en el servidor.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { worldRoutes } from "../apps/server/src/worlds.ts";
import { type AccionVida, ACTIVIDADES, alDiaIa, aplica, bienestar, brio, CLUBS, COSAS, cuentaIaNueva, consejos, ECONOMIA_IA, impide, NECESIDADES, precioEn, precioVenta, SITIOS_VIDA, SUENOS, VECINOS_CIUDAD, type Vida, vidaNueva } from "../packages/domain/src/vida.ts";

const T0 = Date.parse("2026-12-30T10:00:00Z"), nueva = () => vidaNueva("vida", "yo", T0);
/** Juega varias acciones seguidas, con el reloj parado salvo que se diga. */
const juega = (v: Vida, ...l: (AccionVida | number)[]) => { let t = v.visto; for (const a of l) { if (typeof a === "number") { t += a; continue; } v = aplica(v, a, t).vida; } return v; };
const haz = (que: string, sitio = ACTIVIDADES[que]!.en[0]!): (AccionVida | number)[] => [{ tipo: "empezar", que, sitio }, ACTIVIDADES[que]!.segundos * 1000, { tipo: "acabar", pulso: 0.5 }];

test("los datos cuadran: todo lo que se nombra existe y todo sueño se puede cumplir", () => {
  for (const [id, a] of Object.entries(ACTIVIDADES)) { for (const s of a.en) assert.ok(SITIOS_VIDA[s], `${id}: ${s}`); for (const c of [...(a.pide ?? []), ...Object.keys(a.gasta ?? {}), ...Object.keys(a.da ?? {})]) assert.ok(COSAS[c], `${id}: ${c}`); }
  for (const [id, c] of Object.entries(COSAS)) for (const s of c.en) assert.ok(SITIOS_VIDA[s], `${id}: ${s}`);
  const hechos = new Set([...Object.keys(ACTIVIDADES), "cosechar", "reciclar", "plantar", "comer", "beber"]);
  for (const [id, s] of Object.entries(SUENOS)) for (const p of s.pasos) { if (p.pide.tipo === "hecho") assert.ok(hechos.has(p.pide.que), `${id}: ${p.pide.que}`); if (p.pide.tipo === "tener") assert.ok(COSAS[p.pide.que]!.en.length, `${id}: ${p.pide.que} se tiene que poder comprar`); if (p.pide.tipo === "club") assert.ok(CLUBS[p.pide.que]); }
  for (const q of Object.values(VECINOS_CIUDAD)) for (const p of q.pasos) { if (p.trae) assert.ok(COSAS[p.trae]); if (p.haz) assert.ok(ACTIVIDADES[p.haz]); }
  for (const c of Object.values(CLUBS)) assert.ok(ACTIVIDADES[c.actividad]!.en.includes(c.en), c.nombre);
});
test("las necesidades bajan jugando y no con el juego cerrado; nadie se muere ni se queda parado", () => {
  const v = nueva(), minuto = aplica(v, { tipo: "late" }, T0 + 30_000).vida; assert.ok(minuto.necesidades.agua < 80 && minuto.necesidades.agua > 78);
  const vuelve = aplica(v, { tipo: "late" }, T0 + 30 * 86_400_000).vida; assert.ok(vuelve.necesidades.agua > 78, "un mes fuera cuenta como un rato");
  let mal = v; for (let i = 0; i < 400; i++) mal = aplica(mal, { tipo: "late" }, mal.visto + 45_000).vida; for (const n of NECESIDADES) assert.equal(mal.necesidades[n], 0);
  assert.ok(brio(mal) >= 0.7); assert.equal(consejos(mal).length, 7); assert.equal(bienestar(mal), 0); assert.match(impide(mal, "camarero")!, /cuídate/); assert.equal(impide(mal, "fuente"), null, "beber siempre se puede");
  assert.equal(v.necesidades.agua, 80, "la vida de antes no se toca");
});
test("comprar cuesta, no se puede deber y comprar para vender no fabrica dinero", () => {
  const r = aplica(nueva(), { tipo: "comprar", cosa: "helado", sitio: "heladeria" }, T0); assert.equal(r.vida.dinero, 985); assert.deepEqual(r.apuntes, [{ cuanto: -15, porque: "Helado · Heladería Escarcha" }]);
  assert.throws(() => aplica(nueva(), { tipo: "comprar", cosa: "helado", sitio: "taller" }, T0), /no venden/); assert.throws(() => aplica(nueva(), { tipo: "comprar", cosa: "barca", sitio: "bazar" }, T0), /No te llega/);
  assert.throws(() => aplica(nueva(), { tipo: "comprar", cosa: "constructor", sitio: "bazar" }, T0), /no existe/); assert.throws(() => aplica(nueva(), { tipo: "usar", cosa: "manzana" }, T0), /No tienes/);
  for (const c of Object.keys(COSAS)) for (const s of COSAS[c]!.en) if (c !== "bici-rota") assert.ok(precioVenta(c) < precioEn(c, s), `${c} en ${s}`);
});
test("un trabajo lleva su tiempo, se paga una vez y tiene tope al día", () => {
  const v = aplica(nueva(), { tipo: "empezar", que: "camarero", sitio: "cafeteria" }, T0).vida; assert.throws(() => aplica(v, { tipo: "acabar", pulso: 1 }, T0 + 5000), /Todavía/);
  const r = aplica(v, { tipo: "acabar", pulso: 1 }, T0 + 16_000); assert.equal(r.vida.dinero, 1066); assert.throws(() => aplica(r.vida, { tipo: "acabar", pulso: 1 }, T0 + 40_000), /No estabas/);
  const cuatro = juega(nueva(), ...haz("camarero"), ...haz("camarero"), ...haz("camarero"), ...haz("camarero")); assert.match(impide(cuatro, "camarero")!, /Mañana/); assert.equal(impide(aplica(cuatro, { tipo: "late" }, T0 + 86_400_000).vida, "camarero"), null, "al día siguiente se puede otra vez");
});
test("plantar, cosechar, cocinar, comer y volver a la tierra: el círculo se cierra", () => {
  let v = juega(nueva(), { tipo: "comprar", cosa: "semillas", sitio: "mercado" }, { tipo: "comprar", cosa: "arroz", sitio: "mercado" }, { tipo: "plantar", sitio: "huerto" }); assert.throws(() => aplica(v, { tipo: "cosechar", sitio: "huerto" }, T0 + 60_000), /creciendo/);
  v = juega(v, 4 * 60_000, { tipo: "cosechar", sitio: "huerto" }); assert.equal(v.cosas.verdura, 2); v = juega(v, ...haz("cocinar"), { tipo: "usar", cosa: "guiso" }); assert.equal(v.residuos.organico, 1); assert.equal(v.cosas.guiso, undefined);
  v = juega(v, { tipo: "comprar", cosa: "manzana", sitio: "mercado" }, { tipo: "usar", cosa: "manzana" }, { tipo: "reciclar", sitio: "punto-limpio" }); assert.equal(v.cosas.compost, 1); assert.equal(v.residuos.organico, 0);
  const sucio = juega(v, { tipo: "comprar", cosa: "helado", sitio: "heladeria" }, { tipo: "usar", cosa: "helado" }); assert.ok(aplica(sucio, { tipo: "tirar" }, sucio.visto).limpieza < 0);
});
test("acompañar a alguien lleva su tiempo y le cambia la vida; el corazón no se compra", () => {
  let v = juega(nueva(), { tipo: "ayudar", a: "rosa" }); assert.equal(v.corazon, 4); assert.throws(() => aplica(v, { tipo: "ayudar", a: "rosa" }, v.visto), /necesita un rato/);
  v = juega(v, 200_000, { tipo: "comprar", cosa: "manta", sitio: "bazar" }, { tipo: "ayudar", a: "rosa" }); assert.equal(v.cosas.manta, undefined); assert.throws(() => aplica(v, { tipo: "ayudar", a: "rosa" }, v.visto + 200_000), /servir en la mesa/i);
  v = juega(v, 200_000, ...haz("servir-mesa"), { tipo: "ayudar", a: "rosa" }, 200_000, { tipo: "comprar", cosa: "manzana", sitio: "mercado" }); const fin = aplica(v, { tipo: "ayudar", a: "rosa" }, v.visto); assert.match(fin.logro!, /Rosa ha salido adelante/); assert.throws(() => aplica(fin.vida, { tipo: "ayudar", a: "rosa" }, fin.vida.visto + 1e6), /ya le va bien/);
});
test("un sueño avanza solo al cumplir sus pasos y paga su premio una vez", () => {
  let v = juega(nueva(), { tipo: "sueno", que: "musico", meta: "Cantar en el auditorio" }, { tipo: "comprar", cosa: "guitarra", sitio: "segunda-vuelta" }); assert.equal(v.sueno?.paso, 1); assert.equal(v.dinero, 1000 - 90 + 30);
  v = juega(v, ...Array.from({ length: 5 }, () => [...haz("tocar"), { tipo: "comprar", cosa: "menu", sitio: "comedor" } as const, { tipo: "usar", cosa: "menu" } as const]).flat(), { tipo: "club", que: "musica", entra: true }, ...haz("concierto"), ...haz("concierto"));
  assert.deepEqual(v.suenosCumplidos, ["musico"]); assert.equal(v.sueno, null); assert.throws(() => aplica(v, { tipo: "sueno", que: "musico", meta: "" }, v.visto), /ya lo has cumplido/);
});
test("los habitantes cobran y gastan solos, siempre igual y sin quedarse a deber", () => {
  for (const quien of Object.keys(ECONOMIA_IA)) {
    let paso = cuentaIaNueva(quien, T0); for (let d = 0; d < 40; d++) { paso = alDiaIa(paso, quien, T0 + d * 86_400_000); assert.ok(paso.dinero >= 0, quien); }
    const degolpe = alDiaIa(cuentaIaNueva(quien, T0), quien, T0 + 39 * 86_400_000); assert.equal(degolpe.dinero, paso.dinero, `${quien}: da igual mirarlo cada día o al mes`); assert.ok(paso.conseguido.length >= 1, `${quien} consigue algo en 40 días`); assert.equal(alDiaIa(paso, quien, T0 + 39 * 86_400_000), paso, "el mismo día no cobra dos veces");
  }
});

const servidor = async () => {
  let t = T0; const db = await createStore(), app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-who") ?? "padre"); c.set("ctx", { tenantId: c.req.header("x-company") ?? "agntia" }); await next(); });
  app.route("/", worldRoutes({ db, ahora: () => t })); app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 422) as 422));
  const pide = async (path: string, who = "padre", company = "agntia") => { const r = await app.request(path, { headers: { "x-who": who, "x-company": company } }); return { status: r.status, data: await r.json() as Record<string, never> }; };
  let n = 0; const hace = async (accion: unknown, who = "padre", clave = `clave-${String(++n).padStart(6, "0")}`) => { const r = await app.request("/vida", { method: "POST", headers: { "Content-Type": "application/json", "x-who": who }, body: JSON.stringify({ clave, accion }) }); return { status: r.status, data: await r.json() as { vida: Vida; error?: string; limpieza: number } }; };
  return { db, pide, hace, pasa: (ms: number) => { t += ms; } };
};
test("en el servidor cada uno tiene su dinero, se apunta todo y repetir una petición no cobra dos veces", async () => {
  const { db, pide, hace } = await servidor();
  try {
    const v = (await pide("/vida")).data as unknown as { vida: Vida & { claves?: unknown; owner?: unknown } }; assert.equal(v.vida.dinero, 1000); assert.equal(v.vida.claves, undefined); assert.equal(v.vida.owner, undefined);
    const compra = { tipo: "comprar", cosa: "helado", sitio: "heladeria" }; assert.equal((await hace(compra, "padre", "misma-clave")).data.vida.dinero, 985); assert.equal((await hace(compra, "padre", "misma-clave")).data.vida.dinero, 985, "misma clave, mismo resultado"); assert.equal((await hace(compra)).data.vida.dinero, 970);
    assert.equal(((await pide("/vida", "hijo")).data as unknown as { vida: Vida }).vida.dinero, 1000, "el hijo tiene el suyo"); assert.equal(((await pide("/vida", "padre", "otra")).data as unknown as { vida: Vida }).vida.dinero, 1000, "otra empresa, otra vida");
    const cuentas = (await pide("/vida/cuentas")).data as unknown as { apuntes: { cuanto: number; saldo: number }[] }; assert.deepEqual(cuentas.apuntes.map((a) => [a.cuanto, a.saldo]), [[-15, 970], [-15, 985]]); assert.deepEqual(((await pide("/vida/cuentas", "hijo")).data as unknown as { apuntes: unknown[] }).apuntes, []);
    const mal = await hace({ tipo: "comprar", cosa: "barca", sitio: "bazar" }); assert.equal(mal.status, 409); assert.match(mal.data.error!, /No te llega/); assert.equal((await hace({ tipo: "comprar", cosa: "helado", sitio: "heladeria", dinero: 5 })).status, 422, "no se cuela nada más"); assert.equal((await hace({ tipo: "regalar", cuanto: 9999 })).status, 422);
  } finally { await db.close(); }
});
test("veinte compras a la vez cobran veinte veces, ni una más ni una menos", async () => {
  const { db, pide, hace } = await servidor();
  try {
    await pide("/vida"); const r = await Promise.all(Array.from({ length: 20 }, () => hace({ tipo: "comprar", cosa: "manzana", sitio: "mercado" }))), bien = r.filter((q) => q.status === 200).length; assert.ok(bien >= 1); assert.ok(r.every((q) => q.status === 200 || q.status === 409));
    const v = (await pide("/vida")).data as unknown as { vida: Vida }; assert.equal(v.vida.cosas.manzana, bien); assert.equal(v.vida.dinero, 1000 - 4 * bien);
  } finally { await db.close(); }
});
test("el reloj es el del servidor, la limpieza es de todos y los habitantes tienen su bolsillo", async () => {
  const { db, pide, hace, pasa } = await servidor();
  try {
    await hace({ tipo: "empezar", que: "recoger-basura", sitio: "parque" }); assert.equal((await hace({ tipo: "acabar", pulso: 1 })).status, 409); pasa(10_000); const r = await hace({ tipo: "acabar", pulso: 1 }); assert.equal(r.data.limpieza, 74); assert.equal(r.data.vida.corazon, 2);
    assert.equal(((await pide("/vida", "hijo")).data as unknown as { limpieza: number }).limpieza, 74, "el hijo ve la ciudad igual de limpia");
    const uno = (await pide("/vida/habitantes")).data as unknown as { habitantes: { quien: string; dinero: number; dicho: string }[] }, dos = (await pide("/vida/habitantes")).data; assert.equal(uno.habitantes.length, 13); assert.deepEqual(uno, dos, "mirar no cambia nada"); assert.match(uno.habitantes[0]!.dicho, /Ahorras para/);
  } finally { await db.close(); }
});
