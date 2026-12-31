// Prueba el espacio de juegos entero: alta, entrada de las dos personas, qué se abre, Agntia Code aparte y qué ve quien dirige.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../apps/server/src/app.ts";
import { createAuth } from "../apps/server/src/auth.ts";
import { bindCanonicalOwner, CANONICAL_OWNER_EMAIL } from "../apps/server/src/canonical-owner.ts";
import { createStore } from "../apps/server/src/db.ts";
import { ConversationAgent } from "../apps/server/src/engine/conversation.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { abiertoEnJuego, esJuego, puertaDelJuego } from "../apps/server/src/juego.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";

const FOUNDER = { CODE_BRIDGE_URL: "http://127.0.0.1:8789", CODE_BRIDGE_TOKEN: "llave-del-fundador" };
const SUYO = { CODE_BRIDGE_URL_JUEGO: "http://127.0.0.1:8790", CODE_BRIDGE_TOKEN_JUEGO: "llave-del-juego" };

test("el puente del juego nunca es el del fundador", () => {
  assert.deepEqual(puertaDelJuego({ ...FOUNDER, ...SUYO }), { base: "http://127.0.0.1:8790", llave: "llave-del-juego", sinIa: true });
  assert.equal(puertaDelJuego(FOUNDER), "sin_puente");
  assert.equal(puertaDelJuego({ ...FOUNDER, ...SUYO, CODE_BRIDGE_URL_JUEGO: FOUNDER.CODE_BRIDGE_URL }), "sin_puente");
  assert.equal(puertaDelJuego({ ...FOUNDER, ...SUYO, CODE_BRIDGE_TOKEN_JUEGO: FOUNDER.CODE_BRIDGE_TOKEN }), "sin_puente");
  assert.equal(puertaDelJuego({ ...SUYO, CODE_BRIDGE_URL_JUEGO: "http://otro.example:8790" }), "sin_puente");
});

test("solo se abre lo de la lista", () => {
  for (const ruta of ["/api/threads", "/api/copilotkit/agent/x/run", "/api/mundos/piezas", "/api/code/health"]) assert.ok(abiertoEnJuego("GET", ruta, false), ruta);
  for (const ruta of ["/api/correo", "/api/fichas", "/api/admin/tenants", "/api/company/members", "/api/codeX", "/api/modelos/gpt/decir", "/api/nuevo"]) assert.ok(!abiertoEnJuego("GET", ruta, true), ruta);
  assert.ok(!abiertoEnJuego("DELETE", "/api/threads/uno", false));
  assert.ok(abiertoEnJuego("DELETE", "/api/threads/uno", true));
});

test("alta, entrada, cierre y vista de quien dirige", { timeout: 60_000 }, async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "juego-")), config = testConfig({ dataDir, mode: "live", accessKey: "clave-de-prueba" });
  const before = { ...process.env };
  Object.assign(process.env, FOUNDER, { CODE_PROXY_ENABLED: "1", FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: "meta/otro", FAST_LLM_API_KEY: "prueba", ESTUDIO_IA: "1", OPENROUTER_API_KEY: "prueba" });
  delete process.env.CODE_BRIDGE_URL_JUEGO; delete process.env.CODE_BRIDGE_TOKEN_JUEGO;
  const db = await createStore({ dataDir });
  let server: Awaited<ReturnType<typeof createApp>> | undefined;
  t.after(async () => {
    for (const k of [...Object.keys(FOUNDER), ...Object.keys(SUYO), "CODE_PROXY_ENABLED", "FAST_LLM_PROVIDER", "FAST_LLM_MODEL", "FAST_LLM_API_KEY", "ESTUDIO_IA", "OPENROUTER_API_KEY"]) if (before[k] === undefined) delete process.env[k]; else process.env[k] = before[k];
    await server?.agent.stop(); await db.close(); await rm(dataDir, { recursive: true, force: true });
  });
  const users = new UserService(db), tenants = new TenantService(db, config);
  const founder = await users.create({ email: CANONICAL_OWNER_EMAIL, name: "Fundador", password: "una-clave-larga", role: "admin" });
  await bindCanonicalOwner(db, tenants, founder);
  const fundador = (await (await createAuth(db, config)).session(config.accessKey, founder.id)).token;
  const llamadas: { url: string; llave: string | null; persona: string | null }[] = [];
  const alModelo: any[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init?: RequestInit) => {
    if (String(url).startsWith("https://openrouter.ai/")) {
      alModelo.push(JSON.parse(String(init?.body)));
      const trozo = (delta: object, fin: string | null) => `data: ${JSON.stringify({ id: "1", object: "chat.completion.chunk", created: 1, model: "m", choices: [{ index: 0, delta, finish_reason: fin }] })}\n\n`;
      return new Response(trozo({ role: "assistant", content: "¡Vamos a por ese obby!" }, null) + trozo({}, "stop") + "data: [DONE]\n\n", { headers: { "content-type": "text/event-stream" } });
    }
    llamadas.push({ url: String(url), llave: new Headers(init?.headers).get("authorization"), persona: new Headers(init?.headers).get("x-persona") }); return Response.json({ ok: true });
  });
  const { app } = server = await createApp(db, config);
  const pide = async (ruta: string, token?: string, method = "GET", body?: unknown) => {
    const res = await app.request(ruta, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return { status: res.status, json: await res.json().catch(() => null) as any };
  };

  const datos = { nombre: "Juegos", dueno: { nombre: "Padre", direccion: "padre", clave: "clave-del-padre-1" }, colaborador: { nombre: "Hijo", direccion: "hijo", clave: "clave-del-hijo-1" } };
  assert.equal((await pide("/api/juego", undefined, "POST", datos)).status, 401);
  assert.equal((await pide("/api/juego", fundador, "POST", { ...datos, colaborador: datos.dueno })).status, 422);
  assert.equal((await pide("/api/juego", fundador, "POST", { ...datos, colaborador: { ...datos.colaborador, clave: "corta" } })).status, 422);
  assert.equal(await esJuego(db, "juego"), false);
  assert.deepEqual((await pide("/api/juego", fundador)).json.direcciones, []);
  const alta = await pide("/api/juego", fundador, "POST", datos);
  assert.equal(alta.status, 201, JSON.stringify(alta.json));
  assert.doesNotMatch(JSON.stringify(alta.json), /clave/);
  assert.deepEqual((await pide("/api/juego", fundador)).json.direcciones, [alta.json.dueno, alta.json.colaborador].sort());
  assert.equal((await pide("/api/juego", fundador, "POST", datos)).status, 409);
  assert.equal((await pide("/api/juego", fundador, "POST", { ...datos, dueno: { nombre: "X", direccion: "equis", clave: "clave-de-equis" }, colaborador: { nombre: "Y", direccion: "ygriega", clave: "clave-de-ygriega" } })).status, 409);

  // Cada persona entra con su dirección y su contraseña.
  const entraCon = async (direccion: string, clave: string) => {
    const entra = await pide("/api/auth/agntia/entrar", undefined, "POST", { direccion, clave });
    assert.equal(entra.status, 200); return { token: entra.json.token as string, id: entra.json.user.id as string };
  };
  const padre = await entraCon(alta.json.dueno, "clave-del-padre-1");
  let hijo = await entraCon(alta.json.colaborador, "clave-del-hijo-1");
  assert.equal((await pide("/api/auth/agntia/entrar", undefined, "POST", { direccion: alta.json.colaborador, clave: "clave-del-padre-1" })).status, 401);
  assert.equal((await tenants.findMembership(padre.id, "juego"))?.role, "owner");
  assert.equal((await tenants.findMembership(hijo.id, "juego"))?.role, "member");
  assert.equal(await tenants.findMembership(hijo.id, "agntia"), null);

  // Si la contraseña de quien colabora no entra, quien dirige le da un enlace desde Mi perfil › Mi cuenta y elige otra.
  assert.equal((await pide(`/api/cuenta/personas/${alta.json.dueno}/enlace`, hijo.token, "POST", {})).status, 403);
  const enlace = await pide(`/api/cuenta/personas/${alta.json.colaborador}/enlace`, padre.token, "POST", {});
  assert.equal(enlace.status, 200);
  const estrena = await pide("/api/auth/agntia/estrenar", undefined, "POST", { token: enlace.json.enlace.split("#estrenar=")[1], clave: "otra-clave-del-hijo" });
  assert.equal(estrena.status, 200);
  assert.equal((await pide("/api/auth/agntia/entrar", undefined, "POST", { direccion: alta.json.colaborador, clave: "clave-del-hijo-1" })).status, 401);
  assert.equal((await pide("/api/juego/casa", hijo.token)).status, 401, "el enlace cierra las sesiones de antes");
  hijo = await entraCon(alta.json.colaborador, "otra-clave-del-hijo");
  assert.equal((await pide("/api/juego/casa", hijo.token)).status, 200);

  // Cerrado en el servidor, también para quien dirige. Y no se puede saltar a Agntia.
  for (const quien of [padre, hijo]) {
    for (const ruta of ["/api/workspace", "/api/correo", "/api/fichas/clientes", "/api/admin/tenants", "/api/buscador"]) assert.equal((await pide(ruta, quien.token)).status, 403, ruta);
    assert.equal((await pide("/api/threads?tenantId=agntia", quien.token)).status, 403);
    assert.equal((await pide("/api/juego", quien.token, "POST", datos)).status, 403);
    assert.equal((await pide("/api/juego", quien.token)).status, 403);
    assert.equal((await pide("/api/mundos", quien.token)).status, 200);
  }
  assert.notEqual((await pide("/api/workspace", fundador)).status, 403);

  // Agntia Code: sin su propio puente no hay nada, y nunca se cae al del fundador.
  llamadas.length = 0;
  for (const ruta of ["/api/code/health", "/api/code/estudio"]) assert.equal((await pide(ruta, hijo.token)).status, 503, ruta);
  assert.equal(llamadas.length, 0);
  Object.assign(process.env, SUYO);
  const alPuente = async (ruta: string, token: string) => { llamadas.length = 0; const r = await pide(ruta, token); return { estado: r.status, json: r.json, url: llamadas[0]?.url, llave: llamadas[0]?.llave, persona: llamadas[0]?.persona, veces: llamadas.length }; };
  for (const ruta of ["/api/code/health", "/api/code/terminals", "/api/code/estudio"]) {
    const r = await alPuente(ruta, fundador); assert.deepEqual([r.estado, r.veces, r.llave, r.persona], [200, 1, "Bearer llave-del-fundador", null], ruta); assert.ok(r.url!.startsWith("http://127.0.0.1:8789/"));
  }
  // CODE_JUEGO_V2 - cada persona llega al puente del juego con su nombre propio, y nadie con el de otra.
  const cajaHijo = await alPuente("/api/code/health", hijo.token), cajaPadre = await alPuente("/api/code/health", padre.token);
  for (const r of [cajaHijo, cajaPadre]) { assert.deepEqual([r.estado, r.veces, r.llave], [200, 1, "Bearer llave-del-juego"]); assert.ok(r.url!.startsWith("http://127.0.0.1:8790/")); assert.match(r.persona!, /^[a-f0-9]{32}$/); }
  assert.notEqual(cajaHijo.persona, cajaPadre.persona);
  // El Estudio, el vídeo y los permisos no están; el terminal, solo para quien dirige.
  for (const quien of [hijo, padre]) for (const ruta of ["/api/code/estudio", "/api/code/video"]) { const r = await alPuente(ruta, quien.token); assert.deepEqual([r.estado, r.veces], [404, 0], ruta); }
  assert.equal((await pide("/api/code/video/media-session", padre.token, "POST", {})).status, 404);
  assert.equal((await pide("/api/code/controls", padre.token, "POST", {})).status, 404);
  const sinTerminal = await alPuente("/api/code/terminals", hijo.token); assert.deepEqual([sinTerminal.estado, sinTerminal.veces, sinTerminal.json.enabled], [200, 0, false]);
  assert.equal((await pide("/api/code/terminals", hijo.token, "POST", { target: "computer" })).status, 403);
  assert.equal((await alPuente("/api/code/terminals", padre.token)).veces, 1);
  // Sus juegos: el fundador, desde Agntia, no entra.
  assert.equal((await pide("/api/juego/juegos", hijo.token)).status, 200);
  assert.equal((await pide("/api/juego/juegos", fundador)).status, 403);

  // Los chats: quien dirige lee los de los dos; quien colabora, solo los suyos, y no los puede borrar.
  const hilo = await pide("/api/threads", hijo.token, "POST", { title: "Mi primer obby", agent: "lucas" });
  assert.equal(hilo.status, 201);
  assert.equal((await pide(`/api/threads/${hilo.json.id}`, hijo.token, "DELETE")).status, 403);
  assert.equal((await pide("/api/juego/chats", hijo.token)).status, 403);
  assert.equal((await pide("/api/juego/chats", fundador)).status, 403);
  const vista = await pide("/api/juego/chats", padre.token);
  assert.equal(vista.status, 200);
  assert.deepEqual(vista.json.personas.find((p: { id: string }) => p.id === hijo.id).chats.map((x: { title: string }) => x.title), ["Mi primer obby"]);
  assert.equal((await pide(`/api/juego/chats/${hijo.id}/${hilo.json.id}`, padre.token)).status, 200);
  assert.equal((await pide(`/api/juego/chats/${hijo.id}/${hilo.json.id}`, hijo.token)).status, 403);
  assert.equal((await pide(`/api/juego/chats/${founder.id}/x`, padre.token)).status, 404);

  // Gonzo propio aquí; en Agntia, el de siempre.
  // La casa: su chat, quién está y Maya y Gonzo, que solo cambia quien dirige.
  assert.equal((await pide("/api/juego/casa", fundador)).status, 403);
  const uno = { id: crypto.randomUUID(), texto: "¿Jugamos?" };
  assert.equal((await pide("/api/juego/casa/mensajes", padre.token, "POST", uno)).status, 201);
  assert.equal((await pide("/api/juego/casa/mensajes", padre.token, "POST", uno)).status, 201);
  assert.equal((await pide("/api/juego/casa/mensajes", hijo.token, "POST", uno)).status, 409);
  await pide("/api/juego/casa", padre.token);
  const casa = (await pide("/api/juego/casa", hijo.token)).json;
  assert.deepEqual(casa.mensajes.map((m: any) => [m.de, m.texto]), [[padre.id, "¿Jugamos?"]]);
  assert.deepEqual(casa.personas.map((p: any) => [p.nombre, p.dirige, p.enLinea]), [["Padre", true, true], ["Hijo", false, true]]);
  const nueva = { frase: "Programa contigo", como: "Eres Maya y te encantan los volcanes.", recuerdos: ["A quien ayudas le gustan los obbys"] };
  assert.equal((await pide("/api/juego/casa/agentes/maya", hijo.token)).status, 403);
  assert.equal((await pide("/api/juego/casa/agentes/maya", hijo.token, "PUT", nueva)).status, 403);
  assert.equal((await pide("/api/juego/casa/agentes/maya", padre.token, "PUT", nueva)).status, 200);
  const conMaya = await pide("/api/threads/agentes/laia/abrir", hijo.token, "POST", {});
  const maya = (await server.agent.ownAgent!("juego", hijo.id, conMaya.json.id))!.prompt, gonzo = (await server.agent.ownAgent!("juego", hijo.id, hilo.json.id))!.prompt;
  assert.match(maya, /volcanes[\s\S]*le gustan los obbys[\s\S]*manda sobre todo lo anterior[\s\S]*116 111/);
  assert.match(gonzo, /^Eres Gonzo/); assert.doesNotMatch(gonzo, /volcanes/);

  // Mi espacio: quien dirige ve lo del menor sin compartirlo y no lo cambia; al revés, no.
  const doc = async (quien: { token: string }, nombre: string) => (await pide("/api/drive/documentos", quien.token, "POST", { nombre, carpeta: null })).json.id as string;
  const delHijo = await doc(hijo, "Mi plan"), delPadre = await doc(padre, "Cosas mías");
  assert.deepEqual((await pide("/api/drive?vista=compartidos", padre.token)).json.items.map((i: any) => [i.name, i.mio, i.editar]), [["Mi plan", false, false]]);
  assert.deepEqual((await pide("/api/drive?vista=compartidos", hijo.token)).json.items, []);
  assert.equal((await pide(`/api/drive/${delHijo}/documento?de=${hijo.id}`, padre.token)).status, 200);
  assert.equal((await pide(`/api/drive/${delHijo}/documento?de=${hijo.id}`, padre.token, "PUT", { version: 1, doc: { type: "doc", content: [{ type: "paragraph" }] } })).status, 403);
  assert.equal((await pide(`/api/drive/${delPadre}/documento?de=${padre.id}`, hijo.token)).status, 404);
  const hoja = (quien: { token: string }) => pide("/api/hojas", quien.token, "POST", { id: crypto.randomUUID(), title: "Monedas", tabs: [{ id: crypto.randomUUID(), name: "Uno", cells: {} }] });
  const suHoja = (await hoja(hijo)).json.id, miHoja = (await hoja(padre)).json.id;
  assert.equal((await pide(`/api/hojas/${suHoja}`, padre.token)).status, 200);
  assert.equal((await pide(`/api/hojas/${suHoja}`, padre.token, "PATCH", { version: 1, title: "Otra" })).status, 404);
  assert.equal((await pide(`/api/hojas/${miHoja}`, hijo.token)).status, 404);

  const suyo = await server.agent.ownAgent!("juego");
  assert.match(suyo!.prompt, /Eres Gonzo[\s\S]*Luau/); assert.deepEqual(suyo!.tools, ["remember_fact"]);
  // CODE_JUEGO_V2 - con Agntia Code puesto, Gonzo entrega el encargo en vez de los scripts; sin él, sigue como antes.
  assert.match(suyo!.prompt, /Qué quiero ahora:/); assert.doesNotMatch(suyo!.prompt, /src\/server/);
  delete process.env.CODE_BRIDGE_URL_JUEGO; const sinCode = await server.agent.ownAgent!("juego"); Object.assign(process.env, SUYO);
  assert.match(sinCode!.prompt, /src\/server/); assert.doesNotMatch(sinCode!.prompt, /Qué quiero ahora:/);
  assert.equal(await server.agent.ownAgent!("agntia"), null);

  const habla = async (owner: string, tenantId: string, texto = "Investiga y prepara un obby completo con lava", id = "m1", threadId: string = hilo.json.id) => {
    alModelo.length = 0;
    const agente = new ConversationAgent({ ...config, agentBackend: "model", model: "openrouter/meta/otro" }, server!.agent, owner), eventos: any[] = [];
    await runInTenantScope({ tenantId, actorId: owner }, () => new Promise<void>((listo, mal) => agente.run({ threadId, runId: "r1", state: {}, messages: [{ id, role: "user", content: texto }], tools: [], context: [], forwardedProps: {} })
      .subscribe({ next: (e) => eventos.push(e), error: mal, complete: listo })));
    return { dicho: eventos.map((e) => e.delta ?? "").join(""), pedido: alModelo[0], fallo: eventos.find((e) => e.type === "RUN_ERROR")?.message };
  };
  const charla = await habla(hijo.id, "juego");
  assert.equal(charla.fallo, undefined); assert.match(charla.dicho, /obby/);
  const sistema = JSON.stringify(charla.pedido.messages.filter((m: { role: string }) => m.role !== "user"));
  assert.match(sistema, /Eres Gonzo/); assert.doesNotMatch(sistema, /Eres Laia|delegate_task/);
  assert.equal(charla.pedido.model, "meta/muse-ember-1.1");
  assert.deepEqual((charla.pedido.tools ?? []).map((x: any) => x.function.name).filter((n: string) => !n.startsWith("AGUI")).sort(), ["crear_imagen", "remember_fact"]);
  // CURSOS_JUEGO_V1 - con un curso abierto, al modelo le llega su pasito; a otra persona, no.
  assert.equal((await pide("/api/juego/casa/cursos", hijo.token, "PUT", { activo: 7 })).status, 200);
  assert.equal((await pide("/api/juego/casa/cursos", fundador)).status, 403);
  assert.match(JSON.stringify((await habla(hijo.id, "juego", "¿Por dónde empezamos?", "m1b")).pedido.messages), /AHORA: módulo 1 de 5, «El barrio», pasito 1 de 3/);
  assert.equal((await pide("/api/juego/casa/cursos", padre.token)).json.activo, null);
  assert.equal((await pide("/api/juego/casa/cursos", hijo.token, "PUT", { activo: null })).status, 200);
  // Ante un peligro o algo sexual la respuesta es fija, no se llama al modelo y se avisa a quien dirige una sola vez.
  for (let i = 0; i < 2; i++) { const mal = await habla(hijo.id, "juego", "me quiero morir", "m2"); assert.match(mal.dicho, /112[\s\S]*116 111/); assert.equal(alModelo.length, 0); assert.equal(mal.fallo, undefined); }
  assert.match((await habla(hijo.id, "juego", "mándame una foto desnuda", "m3")).dicho, /De eso no hablo/); assert.equal(alModelo.length, 0);
  const avisos = async (quien: { id: string }) => runInTenantScope({ tenantId: "juego", actorId: quien.id }, () => server!.agent.db.list<any>(quien.id, "notifications", { limit: 20 }));
  const suyos = (await avisos(padre)).filter((n) => /chat/.test(n.title));
  assert.equal(suyos.length, 2); assert.match(suyos.map((n) => n.body).join(" "), /Hijo ha escrito a Gonzo/); assert.doesNotMatch(JSON.stringify(suyos), /morir|desnuda/);
  assert.equal((await avisos(hijo)).filter((n) => /chat/.test(n.title)).length, 0);
  // Los avisos salen en la campana de quien dirige, llevan a su chat y se dan por leídos; quien colabora ni los ve ni los toca.
  const campana = async (quien: { token: string }) => (await pide("/api/juego/casa", quien.token)).json.avisos as any[];
  assert.deepEqual((await campana(padre)).map((a) => [a.persona, a.chat, a.leido]), [[hijo.id, hilo.json.id, false], [hijo.id, hilo.json.id, false]]);
  assert.deepEqual(await campana(hijo), []);
  const primero = (await campana(padre))[0].id;
  assert.equal((await pide(`/api/juego/casa/avisos/${primero}/leido`, hijo.token, "POST", {})).status, 403);
  assert.equal((await pide("/api/juego/casa/avisos/otro/leido", padre.token, "POST", {})).status, 404);
  for (let i = 0; i < 2; i++) assert.equal((await pide(`/api/juego/casa/avisos/${primero}/leido`, padre.token, "POST", {})).status, 200);
  assert.deepEqual((await campana(padre)).map((a) => a.leido).sort(), [false, true]);
  // A un personaje del juego: un solo aviso aunque insista, sin copiar lo dicho. Lo que dice quien dirige no le avisa a él mismo.
  for (const quien of [hijo, hijo, padre]) assert.match((await pide("/api/mundos/personaje", quien.token, "POST", { nombre: "Luna", mensaje: "quiero morirme" })).json.decir, /116 111/);
  const delMundo = (await campana(padre)).filter((a) => !a.chat);
  assert.equal(delMundo.length, 1); assert.match(delMundo[0].texto, /Hijo[\s\S]*Luna/); assert.doesNotMatch(JSON.stringify(delMundo), /morirme/);
  assert.match((await habla(hijo.id, "juego", "Explícame la reproducción sexual de las plantas", "m4")).dicho, /obby/);
  // Maya y Gonzo pueden dibujar. Los dibujos de un chat los ve su dueño y, al leer ese chat, quien dirige.
  const deMaya = await habla(hijo.id, "juego", "Dibújame un dragón", "m5", conMaya.json.id);
  assert.deepEqual((deMaya.pedido.tools ?? []).map((x: any) => x.function.name).filter((n: string) => !n.startsWith("AGUI")).sort(), ["crear_imagen", "remember_fact"]);
  await runInTenantScope({ tenantId: "juego", actorId: hijo.id }, () => server!.agent.db.put(hijo.id, "chat-creaciones", { id: "d1", threadId: hilo.json.id, messageId: "m1", person: "laia", tipo: "imagen", que: "Un dragón", estado: "fallo", error: "No ha salido.", createdAt: new Date().toISOString() }));
  assert.equal((await pide(`/api/juego/casa/dibujos/${hilo.json.id}`, hijo.token)).json.dibujos.length, 1);
  assert.equal((await pide(`/api/juego/casa/dibujos/${hilo.json.id}`, padre.token)).json.dibujos.length, 0);
  assert.equal((await pide(`/api/juego/chats/${hijo.id}/${hilo.json.id}`, padre.token)).json.dibujos[0].que, "Un dragón");
  assert.equal((await pide(`/api/juego/chats/${hijo.id}/${hilo.json.id}`, padre.token)).json.quien, "gonzo");
  const deCasa = await habla(founder.id, "agntia");
  assert.match(JSON.stringify(deCasa.pedido.messages), /Eres Laia/); assert.ok(deCasa.pedido.tools.length > 5);

  // FAMILIA_V1 - se suma otra persona al cargo, con su enlace, sin tocar lo que ya había. Mayúsculas y punto en la dirección dan igual.
  const madreNueva = { nombre: "Madre", direccion: "Madre.Prueba", familia: { dirige: true, rotulo: "Mamá" } };
  assert.equal((await pide("/api/cuenta", padre.token)).json.familia, true);
  assert.equal((await pide("/api/cuenta", fundador)).json.familia, false);
  assert.equal((await pide("/api/cuenta/personas", hijo.token, "POST", madreNueva)).status, 403);
  assert.equal((await pide("/api/cuenta/personas", padre.token, "POST", { nombre: "Madre", direccion: "madre" })).status, 422, "hay que decir quién es");
  assert.equal((await pide("/api/cuenta/personas", fundador, "POST", madreNueva)).status, 422, "en una empresa normal nadie entra dirigiendo");
  const invitada = await pide("/api/cuenta/personas", padre.token, "POST", madreNueva);
  assert.equal(invitada.status, 201, JSON.stringify(invitada.json)); assert.match(invitada.json.direccion, /^madre\.prueba@/);
  const enlaceDe = (de: string, quien: { token: string }) => pide(`/api/cuenta/personas/${encodeURIComponent(de)}/enlace`, quien.token, "POST", {});
  const otro = await enlaceDe(invitada.json.direccion, padre); assert.equal(otro.status, 200, "si pierde el enlace antes de entrar, se le da otro");
  assert.equal((await pide("/api/auth/agntia/estrenar", undefined, "POST", { token: otro.json.enlace.split("#estrenar=")[1], clave: "clave-de-la-madre-1" })).status, 200);
  const madre = await entraCon(` ${invitada.json.direccion.replace("madre.prueba", "MADRE.Prueba")} `, "clave-de-la-madre-1");
  assert.equal((await tenants.findMembership(madre.id, "juego"))?.role, "owner");
  const tres = (await pide("/api/juego/casa", madre.token)).json;
  assert.deepEqual(tres.personas.map((p: any) => [p.nombre, p.dirige, p.rotulo]).sort(), [["Hijo", false, undefined], ["Madre", true, "Mamá"], ["Padre", true, undefined]]);
  assert.deepEqual(tres.mensajes.map((m: any) => m.texto), ["¿Jugamos?"], "el chat de antes sigue ahí");
  assert.deepEqual(tres.avisos, []);
  // Quien la preparó puede haber entrado antes con la primera contraseña: al cambiarla ella, esa sesión se cierra y la vieja no vale.
  const preparando = await entraCon(invitada.json.direccion, "clave-de-la-madre-1");
  assert.deepEqual((await pide("/api/cuenta/clave", madre.token, "POST", { actual: "clave-de-la-madre-1", nueva: "solo-la-sabe-ella-2" })).json.ok, true);
  assert.equal((await pide("/api/juego/casa", preparando.token)).status, 401); assert.equal((await pide("/api/juego/casa", madre.token)).status, 200);
  assert.equal((await pide("/api/auth/agntia/entrar", undefined, "POST", { direccion: invitada.json.direccion, clave: "clave-de-la-madre-1" })).status, 401);
  await entraCon(invitada.json.direccion, "solo-la-sabe-ella-2");
  // Los dos cuidan del menor; ninguno ve ni toca lo del otro.
  assert.equal((await pide(`/api/juego/chats/${hijo.id}/${hilo.json.id}`, madre.token)).status, 200);
  assert.equal((await pide("/api/juego/casa/agentes/maya", madre.token)).status, 200);
  const deMadre = await pide("/api/threads", madre.token, "POST", { title: "Cosas de mayores", agent: "lucas" });
  assert.deepEqual((await pide("/api/juego/chats", padre.token)).json.personas.map((p: any) => p.nombre).sort(), ["Hijo", "Padre"]);
  assert.equal((await pide(`/api/juego/chats/${madre.id}/${deMadre.json.id}`, padre.token)).status, 404);
  assert.equal((await pide(`/api/juego/chats/${madre.id}/${deMadre.json.id}`, hijo.token)).status, 403);
  const delaMadre = await doc(madre, "Notas de la madre");
  assert.deepEqual((await pide("/api/drive?vista=compartidos", madre.token)).json.items.map((i: any) => i.name), ["Mi plan"]);
  assert.deepEqual((await pide("/api/drive?vista=compartidos", padre.token)).json.items.map((i: any) => i.name), ["Mi plan"]);
  assert.equal((await pide(`/api/drive/${delaMadre}/documento?de=${madre.id}`, padre.token)).status, 404);
  assert.equal((await pide(`/api/hojas/${miHoja}`, madre.token)).status, 404); assert.equal((await pide(`/api/hojas/${suHoja}`, madre.token)).status, 200);
  for (const [de, quien] of [[invitada.json.direccion, padre], [alta.json.dueno, madre]] as const) {
    assert.equal((await enlaceDe(de, quien)).status, 403);
    assert.equal((await pide(`/api/cuenta/personas/${encodeURIComponent(de)}`, quien.token, "PATCH", { activa: false })).status, 409);
  }
  assert.equal((await enlaceDe(alta.json.colaborador, madre)).status, 200, "la contraseña del menor la ayudan los dos");
  // Lo delicado del menor avisa a los dos; lo que escribe quien dirige, a nadie.
  const antes = (await campana(padre)).length;
  await habla(hijo.id, "juego", "me quiero morir", "m9");
  assert.equal((await campana(padre)).length, antes + 1); assert.equal((await campana(madre)).length, 1);
  await pide("/api/mundos/personaje", madre.token, "POST", { nombre: "Luna", mensaje: "quiero morirme" });
  assert.equal((await campana(padre)).length, antes + 1);

  // Pararlo corta a todos.
  await db.put("system", "tenant-state", { id: "juego", suspended: true });
  for (const quien of [padre, hijo, madre]) assert.equal((await pide("/api/threads", quien.token)).status, 403);
});
