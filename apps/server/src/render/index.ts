// Las tres entradas de Agntia Render: la pantalla, el chat de los agentes y los procedimientos. Las tres hacen lo mismo y con los mismos permisos.
//
// AGNTIA_RENDER_V1 - el agente propone cambios escritos como datos; nunca código ni órdenes para el servidor.
import { Hono, type Context } from "hono";
import { z } from "zod";
import { AppError } from "../errors.ts";
import type { ChatTool, ChatToolset } from "../engine/chat-tool.ts";
import { PROFESSIONALS, professionalOf } from "../engine/agents/personas/professional-brief.ts";
import { confirmed } from "../engine/execution/outcome.ts";
import type { ToolExecutor } from "../engine/execution/tool-executors.ts";
import { fence } from "../espacio/ia.ts";
import { human, read, type Env } from "../espacio/rutas.ts";
import type { LoHizo } from "../lo-hizo.ts";
import { agentName } from "../mail/types.ts";
import { runInTenantScope } from "../tenant-scope.ts";
import type { CapabilityContract } from "../../../../packages/domain/src/capability.ts";
import { esquemaCambios, esquemaEncargo, FORMAS, LUCES, MATERIALES, NIVELES, type Vista3D } from "../../../../packages/domain/src/render.ts";
import type { Quien, Render } from "./estudio.ts";

export { Motor } from "./motor.ts";
export { Render } from "./estudio.ts";
const nombre = z.string().trim().min(1, "Ponle un nombre").max(80), uuid = z.uuid(), pieza = z.string().regex(/^[A-Za-z0-9._:@-]{1,128}$/);

// ---------------------------------------------------------------- 1. la pantalla
export function renderRoutes(r: Render) {
  const app = new Hono<Env>(); app.use("*", human);
  const quien = async (c: Context<Env>): Promise<Quien> => { const owner = c.get("owner"), { tenantId } = c.get("ctx"), who = await r.deps.quienEs()(owner, tenantId); if (!who) throw new AppError("No tienes acceso", 403); return { owner, tenantId, nombre: who.nombre, dirige: who.dirige }; };
  const id = (c: Context<Env>) => uuid.parse(c.req.param("id")), p = (c: Context<Env>) => pieza.parse(c.req.param("pieza")), version = z.number().int().min(1);
  app.get("/", async (c) => c.json(await r.portada(await quien(c))));
  app.get("/permisos", async (c) => c.json(await r.permisos(await quien(c))));
  app.put("/permisos/agente", async (c) => { const i = await read(c, z.strictObject({ agente: z.enum(PROFESSIONALS), nivel: z.enum(NIVELES) })); return c.json(await r.ponAgente(await quien(c), i.agente, i.nivel)); });
  app.put("/permisos/persona", async (c) => { const i = await read(c, z.strictObject({ id: z.string().min(1).max(200), entra: z.boolean() })); return c.json(await r.ponPersona(await quien(c), i.id, i.entra)); });
  app.post("/", async (c) => { const i = await read(c, z.strictObject({ nombre })); return c.json(await r.nuevo(await quien(c), i.nombre), 201); });
  app.get("/:id", async (c) => c.json(await r.lee(await quien(c), id(c))));
  app.patch("/:id", async (c) => { const i = await read(c, z.strictObject({ nombre: nombre.optional(), empresa: z.boolean().optional() })); return c.json(await r.ajusta(await quien(c), id(c), i)); });
  app.delete("/:id", async (c) => c.json(await r.borra(await quien(c), id(c))));
  app.post("/:id/cambios", async (c) => { const i = await read(c, z.strictObject({ version, cambios: esquemaCambios })); return c.json(await r.edita(await quien(c), id(c), i.cambios, i.version)); });
  app.post("/:id/deshacer", async (c) => { const i = await read(c, z.strictObject({ version })); return c.json(await r.deshace(await quien(c), id(c), i.version)); });
  app.post("/:id/piezas", async (c) => { const q = await quien(c), que = id(c); await r.crea(q, que); return c.json(await r.lee(q, que), 201); });
  app.post("/:id/encargos", async (c) => { const q = await quien(c), que = id(c); await r.crea(q, que, await read(c, esquemaEncargo)); return c.json(await r.lee(q, que), 201); });
  app.post("/:id/piezas/:pieza/parar", async (c) => c.json(await r.para(await quien(c), id(c), p(c))));
  app.post("/:id/piezas/:pieza/aprobar", async (c) => c.json(await r.aprueba(await quien(c), id(c), p(c))));
  app.get("/:id/piezas/:pieza/:cual{glb|blend|foto}", async (c) => {
    const a = await r.archivo(await quien(c), id(c), p(c), c.req.param("cual") as "glb" | "blend" | "foto");
    return new Response(a.bytes as Uint8Array<ArrayBuffer>, { headers: { "content-type": a.mime, "content-length": String(a.bytes.length), "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(a.nombre)}`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
  });
  return app;
}

// ---------------------------------------------------------------- 2. el chat
const paraAgente = (v: Vista3D) => ({ proyecto: v.id, nombre: v.nombre, version: v.version, escena: v.escena, piezas: v.piezas.slice(-5).map((x) => ({ pieza: x.n, estado: x.estado, ...(x.de ? { sale_de: x.pide ?? "una foto" } : {}), hecha_con_la_version: x.version, ...(x.falla ? { falla: x.falla } : {}), ...(x.aprobada ? { aprobada: true } : {}) })) });
const COMO = `cambios es una lista en orden: {hacer:"poner",id?,nombre?,forma:${FORMAS.join("|")},pos?,giro?,medida?,color?,material?:${MATERIALES.join("|")},rugoso?,metal?,luz?,bisel?,texto?}, {hacer:"cambiar",id,…lo que cambia}, {hacer:"copiar",id,veces,paso:[x,y,z],giro?}, {hacer:"quitar",id}, {hacer:"ambiente",luz?:${LUCES.join("|")},fondo?}, {hacer:"camara",giro?,alto?,lejos?}. Metros, Y es arriba, giros en grados. pos es el centro del objeto: algo de 2 m de alto apoyado en el suelo va a y=1. color como #7a4a2b; rugoso, metal y bisel de 0 a 1; luz hace que brille.`;
export async function renderToolset(r: Render, scope: { tenantId: string; actorId: string }, owner: string, signal: AbortSignal, personaId = "agntia-laia", did: LoHizo = async () => {}): Promise<ChatToolset | null> {
  const agente = professionalOf(personaId); if (!agente || scope.actorId !== owner) return null;
  const who = await r.deps.quienEs()(owner, scope.tenantId); if (!who) return null;
  const q: Quien = { owner, tenantId: scope.tenantId, nombre: who.nombre, dirige: who.dirige, agente };
  // A quien no puede entrar no se le nombra siquiera.
  if (!await runInTenantScope(scope, () => r.entra(q))) return null;
  const nivel = await runInTenantScope(scope, () => r.nivel(owner, agente));
  if (nivel === "nada") return { tools: [], instructions: `\nAGNTIA RENDER es el estudio 3D de la app. No tienes permiso para usarlo. Si te piden algo en 3D, di que te lo pueden dar en Agntia Render › Permisos.` };
  const tool = <T extends z.ZodObject>(name: string, description: string, parameters: T, run: (a: z.output<T>) => Promise<unknown>): ChatTool => ({ name, description, parameters, execute: async (raw) => {
    signal.throwIfAborted(); const a = parameters.safeParse(raw); if (!a.success) return { error: `Datos no válidos: ${a.error.issues.slice(0, 6).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}` };
    try { return await runInTenantScope(scope, () => run(a.data)); } catch (e) { signal.throwIfAborted(); return { error: e instanceof AppError ? e.message : "No se pudo completar." }; }
  } });
  const proyecto = uuid.describe("Identificador que da render_ver"), apunta = (que: string, id: string) => did({ app: "Agntia Render", agente: agentName(agente), que, id });
  return {
    tools: [
      tool("render_ver", "Mira los proyectos del estudio 3D o abre uno con su escena y cómo van sus piezas. Sin proyecto, la lista.", z.object({ proyecto: proyecto.optional() }), async (i) => fence(JSON.stringify(i.proyecto ? paraAgente(await r.lee(q, i.proyecto)) : { proyectos: await r.fichas(q) }))),
      ...(nivel === "crear" ? [
        tool("render_editar", `Crea o cambia una escena 3D. Sin proyecto y con nombre, hace uno nuevo. ${COMO}`, z.object({ proyecto: proyecto.optional(), nombre: nombre.optional(), cambios: esquemaCambios }), async (i) => {
          if (!i.proyecto && !i.nombre) throw new AppError("Di qué proyecto o ponle nombre al nuevo.", 422);
          const id = i.proyecto ?? (await r.nuevo(q, i.nombre!)).id;
          let v: Vista3D; try { v = await r.edita(q, id, i.cambios); } catch (e) { if (!i.proyecto && e instanceof AppError) throw new AppError(`${e.message} El proyecto nuevo está vacío, con id ${id}: sigue en ese.`, e.status); throw e; }
          await apunta(`${i.proyecto ? "cambió" : "creó"} la escena 3D «${v.nombre}»`, id); return paraAgente(v);
        }),
        tool("render_crear", "Hace la pieza 3D de verdad en Blender con la escena como está: un GLB, el archivo de Blender y una foto, que se guardan en el Drive de la persona. Tarda menos de cinco minutos y no cuesta dinero. No esperes a que acabe: la persona recibe un aviso.", z.object({ proyecto }), async (i) => { const x = await r.crea(q, i.proyecto); await apunta(`mandó hacer la pieza 3D ${x.n}`, i.proyecto); return { empezada: true, pieza: x.n, dile: "Se está haciendo. Le llegará un aviso cuando esté, y la aprueba en Agntia Render." }; }),
        tool("render_pedir", "Un modelo pequeño de este servidor hace una pieza 3D entera a partir de una descripción. Tarda de 10 a 20 minutos y no cuesta dinero. Úsala solo si la persona pide que la haga el modelo; si no, móntala tú con render_editar, que sale mejor y se puede cambiar. Sin proyecto y con nombre, hace uno nuevo.", z.object({ proyecto: proyecto.optional(), nombre: nombre.optional(), pide: z.string().trim().min(3).max(500).describe("Un solo objeto, con su forma, sus partes, sus colores y su material") }), async (i) => {
          if (!i.proyecto && !i.nombre) throw new AppError("Di qué proyecto o ponle nombre al nuevo.", 422);
          const id = i.proyecto ?? (await r.nuevo(q, i.nombre!)).id, x = await r.crea(q, id, { pide: i.pide }); await apunta(`pidió al modelo la pieza 3D ${x.n}`, id); return { empezada: true, proyecto: id, pieza: x.n, dile: "La está haciendo el modelo del servidor y tarda un rato. Le llegará un aviso." };
        }),
      ] : []),
    ],
    instructions: `\nAGNTIA RENDER es el estudio 3D de la app. ${nivel === "crear" ? "Si te piden crear o cambiar algo en 3D, hazlo tú con render_editar: descompón el objeto en formas sencillas, con medidas reales, nombres claros y un material para cada parte. Mira antes la escena si ya existe. Manda hacer la pieza con render_crear solo cuando la persona la quiera acabada." : "Puedes mirar los proyectos, no cambiarlos: si te piden crear, di que te suban el permiso en Agntia Render › Permisos."} Aprobar una pieza, borrar proyectos y cambiar permisos lo hace la persona. No digas que una pieza está hecha hasta que render_ver ponga «lista».`,
  };
}

// ---------------------------------------------------------------- 3. los procedimientos
const nada = (message: string): never => { throw Object.assign(Error(message), { outcome: "rejected_before_dispatch" }); };
const contrato = (id: string, name: string, description: string, escribe: boolean): CapabilityContract => ({ id, version: "1.0.0", name, description, kind: "tool", inputs: {}, outputs: {}, preconditions: [], sideEffects: [{ kind: escribe ? "write" : "read", target: "render", reversible: true }], permissions: [], risk: "low", cost: {}, idempotency: escribe ? "at-most-once" : "idempotent", retryable: false, compensatable: false, requiresApproval: false, tags: ["render", "3d"], actionType: escribe ? "Write" : "Read", family: "DOCUMENTS" });
const LISTA = { ver: ["Mirar el estudio 3D", "Lista los proyectos 3D o abre uno. Entrada: proyecto?.", false], editar: ["Crear o cambiar una escena 3D", `Entrada: proyecto? o nombre, cambios. ${COMO}`, true], crear: ["Hacer una pieza 3D en Blender", "Manda hacer la pieza con la escena como está. Entrada: proyecto.", true], pedir: ["Pedir una pieza 3D con palabras", "Un modelo de este servidor hace la pieza a partir de una descripción. Tarda de 10 a 20 minutos. Entrada: proyecto? o nombre, pide.", true] } as const;
/** Un procedimiento las usa en nombre del agente que lo lleva y con el permiso que ese agente tenga. */
export function capacidadesDeRender(r: () => Render, did: (owner: string) => LoHizo): { contrato: CapabilityContract; ejecuta: ToolExecutor }[] {
  return (Object.keys(LISTA) as (keyof typeof LISTA)[]).map((k) => ({ contrato: contrato(`render.${k}`, LISTA[k][0], LISTA[k][1].slice(0, 2000), LISTA[k][2]), ejecuta: { run: async (ctx, _id, raw, _key, signal) => {
    const set = ctx.roleId ? await renderToolset(r(), { tenantId: ctx.tenantId, actorId: ctx.owner }, ctx.owner, signal ?? AbortSignal.timeout(60_000), ctx.roleId, did(ctx.owner)) : null, t = set?.tools.find((x) => x.name === `render_${k}`) ?? nada("RENDER_SIN_PERMISO");
    const cambios = typeof raw.cambios === "string" ? (() => { try { return JSON.parse(raw.cambios) as unknown; } catch { return raw.cambios; } })() : raw.cambios;
    const x = await t.execute(Object.fromEntries(Object.entries({ ...raw, ...(cambios === undefined ? {} : { cambios }) }).filter(([, v]) => v !== ""))) as { error?: string } | string;
    if (typeof x === "object" && x.error) { if (x.error === "No se pudo completar.") throw Error("RENDER_RESULTADO_INCIERTO"); nada(x.error); }
    return LISTA[k][2] ? confirmed(x as Record<string, unknown>) : { texto: x };
  } } satisfies ToolExecutor }));
}
