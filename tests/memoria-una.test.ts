// Lo que se recuerda se guarda y se busca en el mismo sitio, y cada empresa ve solo lo suyo.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { rolePrompt } from "../apps/server/src/engine/context/role-prompt.ts";
import { arrancar, EMPRESAS, type Arnes, type Empresa } from "./capacidades/harness.ts";

const modelo = (async (url: string) => String(url).endsWith("/api/chat")
  ? new Response(JSON.stringify({ message: { content: "Me lo apunto en el cuaderno." }, done: true }))
  : new Response("{}")) as typeof fetch;
// Este fichero verifica el comportamiento legado de memoria; clean-room se prueba aparte.
process.env.ELIA_CLEAN_ROOM = "0";
let h: Arnes;
before(async () => { h = await arrancar({ app: { eliaFetch: modelo } }); });
after(() => h.cerrar());
const en = <T>(empresa: Empresa, fn: () => Promise<T>) => runInTenantScope({ tenantId: EMPRESAS[empresa], actorId: h.ownerId }, fn);

test("Elia encuentra después lo que le contaron", async () => {
  await h.json("a", "/api/elia", { method: "POST", body: { texto: "Mi perro se llama Bruno" } });
  const suyos = await h.json<{ recuerdos: { texto: string }[] }>("a", "/api/elia/recuerdos");
  assert.match(suyos.recuerdos.map((r) => r.texto).join(" "), /Bruno/);
  assert.deepEqual((await h.json<{ recuerdos: unknown[] }>("b", "/api/elia/recuerdos")).recuerdos, []);
});

test("el contexto de un rol lleva sus memorias y las de la empresa, sin cruzar empresas", async () => {
  await h.json("a", "/api/agent/roles", { method: "POST", body: { id: "ventas", name: "Ventas", objetivo: "Cerrar pedidos", sops: [], active: true, tone: "warm", memories: [{ kind: "dominio", text: "Los pedidos salen los martes" }] } });
  const { agent } = h.server;
  await en("a", () => agent.memory.remember(h.ownerId, "El almacén de pedidos cierra a las seis", { source: "Ensayo" }));
  const contexto = await en("a", () => agent.context!.assemble(h.ownerId, { roleId: "ventas", query: "pedidos almacén" }));
  assert.equal(contexto.role.name, "Ventas");
  assert.match(JSON.stringify(contexto), /salen los martes/);
  assert.match(JSON.stringify(contexto), /cierra a las seis/);
  await assert.rejects(en("b", () => agent.context!.assemble(h.ownerId, { roleId: "ventas", query: "pedidos" })), /Role not found/);
});

test("hay un solo servicio de memoria", () => {
  assert.equal((h.server.agent.context as unknown as { memory: unknown }).memory, h.server.agent.memory);
});

test("el contexto se suma al rol: ni pierde el tono y las recetas ni repite las memorias", () => {
  const rol = { name: "Ventas", objetivo: "Cerrar pedidos", sops: ["presupuesto"], tone: "warm" as const, memories: [{ kind: "dominio", text: "Salen los martes" }] };
  assert.match(rolePrompt(rol), /Tutea.*presupuesto[\s\S]*Salen los martes/);
  const con = rolePrompt(rol, "CONTEXTO");
  assert.match(con, /Tutea.*presupuesto[\s\S]*CONTEXTO/);
  assert.doesNotMatch(con, /martes/);
});
