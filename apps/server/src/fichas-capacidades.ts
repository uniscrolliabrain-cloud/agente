// CAPACIDADES_VIVAS_V1 - las capacidades de los espacios que tienen detrás una pieza real: las fichas de la empresa.
// Las demás del catálogo describen su espacio, pero no se registran para ejecutar: nadie debe planificar lo que no existe.
// Los permisos son los de las fichas: un agente no aprueba, paga, firma, archiva ni borra.
import { createHash } from "node:crypto";
import { z } from "zod";
import { MODULOS, type ModuloId } from "../../../packages/domain/src/fichas.ts";
import type { ToolExecutor } from "./engine/execution/tool-executors.ts";
import { confirmed } from "./engine/execution/outcome.ts";
import { NAMES, professionalOf } from "./engine/agents/personas/professional-brief.ts";
import { AppError } from "./errors.ts";
import type { Fichas, Quien, QuienEs } from "./fichas.ts";
import { aviso } from "../../../packages/domain/src/fichas.ts";
import { runInTenantScope } from "./tenant-scope.ts";

type Hace = { modulo: ModuloId; hace: "leer" | "crear" | "cambiar"; estado?: string; avisos?: true; /** Si ya hay una con ese nombre, se completa. */ unica?: true };
const leer = (modulo: ModuloId, more: Partial<Hace> = {}): Hace => ({ modulo, hace: "leer", ...more }), crear = (modulo: ModuloId, more: Partial<Hace> = {}): Hace => ({ modulo, hace: "crear", ...more }),
  cambiar = (modulo: ModuloId, estado?: string): Hace => ({ modulo, hace: "cambiar", ...(estado ? { estado } : {}) });
export const EN_FICHAS: Readonly<Record<string, Hace>> = {
  "crm.upsert_lead": crear("clientes", { unica: true }), "crm.upsert_company": crear("clientes", { unica: true }), "crm.move_stage": cambiar("clientes"), "clientes.cartera": leer("clientes"), "clientes.ficha": leer("clientes"), "clientes.facturas": leer("facturas"),
  "invoice.create_draft": crear("facturas", { estado: "Borrador" }), "expense.record": crear("gastos"), "expense.list": leer("gastos"), "treasury.list_transactions": leer("tesoreria"), "payment.list": leer("cobros"),
  "purchase.request": crear("compras", { estado: "Por aprobar" }), "purchase.receive": cambiar("compras", "Recibida"), "purchase.list": leer("compras"), "purchase.read": leer("compras"),
  "ticket.create": crear("atencion"), "ticket.reopen": cambiar("atencion", "En ello"), "ticket.list": leer("atencion"), "ticket.read": leer("atencion"),
  "stock.adjust": cambiar("inventario"), "stock.list": leer("inventario"), "stock.low_alerts": leer("inventario", { avisos: true }),
  "employee.create": crear("personal", { estado: "Por entrar" }), "employee.read": leer("personal"), "objective.create": crear("objetivos"), "objective.update_kr": cambiar("objetivos"), "objective.list": leer("objetivos"), "objective.progress": leer("objetivos"),
  "post.compose": crear("redes", { estado: "Escrita" }), "post.read": leer("redes"), "brief.create": crear("diseno", { estado: "Idea" }), "design.read": leer("diseno"),
  "asset.register": crear("mantenimiento"), "asset.registry": leer("mantenimiento"), "maintenance.open": cambiar("mantenimiento", "Averiado"), "maintenance.complete": cambiar("mantenimiento", "Al día"),
  "production.plan": crear("produccion", { estado: "Por empezar" }), "production.start": cambiar("produccion", "En marcha"), "production.read": leer("produccion"),
  "sop.create": crear("procedimientos", { estado: "Borrador" }), "sop.read": leer("procedimientos"), "envelope.prepare": crear("contratos", { estado: "Borrador" }), "envelope.read": leer("contratos"), "envelope.list_pending": leer("contratos", { estado: "Enviado" }),
  "compliance.overview": leer("cumplimiento"),
};

/** Lo que cambia del contrato del catálogo: qué hace de verdad y qué hay que darle. */
export function contratoEnFichas(id: string) {
  const at = EN_FICHAS[id];
  if (!at) return undefined;
  const { nombre, estados } = MODULOS[at.modulo], estado = at.estado || at.avisos ? "" : `, estado? (${estados.join(" | ")})`;
  return at.hace === "leer"
    ? { description: `Busca en ${nombre}${at.avisos ? ", solo lo que avisa de algo" : ""}. Entrada: texto?, id?${estado}.`, sideEffects: [{ kind: "read" as const, target: `fichas:${at.modulo}`, reversible: true }], idempotency: "idempotent" as const }
    : { description: at.hace === "crear" ? `Crea una ficha en ${nombre}. Entrada: nombre, datos?${estado}.` : `Cambia una ficha de ${nombre}. Entrada: id, datos?${estado}.`,
      sideEffects: [{ kind: "write" as const, target: `fichas:${at.modulo}`, reversible: true }], idempotency: "at-most-once" as const };
}

const datos = z.record(z.string().max(60), z.union([z.string().max(5000), z.number(), z.null()])).default({}), nombre = z.string().trim().min(1).max(160), estado = z.string().max(40).optional();
const LEER = z.strictObject({ texto: z.string().max(200).optional(), id: z.uuid().optional(), estado }), CREAR = z.strictObject({ nombre, datos, estado }), CAMBIAR = z.strictObject({ id: z.uuid(), nombre: nombre.optional(), datos, estado });
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
/** La misma orden da siempre la misma ficha: repetirla no crea otra. */
const uuidOf = (seed: string) => { const h = createHash("sha256").update(seed).digest("hex"); return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const nada = (message: string): never => { throw Object.assign(Error(message), { outcome: "rejected_before_dispatch" }); };

export function ejecutoresDeFichas(fichas: () => Fichas, quienEs: () => QuienEs): Map<string, ToolExecutor> {
  return new Map(Object.entries(EN_FICHAS).map(([id, at]): [string, ToolExecutor] => [id, { run: async (ctx, _id, raw, key, signal) => runInTenantScope({ tenantId: ctx.tenantId, actorId: ctx.owner }, async () => {
    signal?.throwIfAborted();
    const person = await quienEs()(ctx.owner, ctx.tenantId) ?? nada("FICHAS_SIN_ACCESO"), who = ctx.roleId ? professionalOf(ctx.roleId) : undefined;
    const q: Quien = { ...person, agente: who ? NAMES[who] : "Un agente" }, store = fichas(), m = at.modulo;
    const parse = <T>(schema: z.ZodType<T>): T => { const r = schema.safeParse(raw); return r.success ? r.data : nada("ADAPTER_INPUT_INVALID"); };
    try {
      if (at.hace === "leer") {
        const a = parse(LEER), words = plain(a.texto ?? "").split(/\s+/).filter(Boolean), want = at.estado ?? a.estado;
        const found = (await store.lista(m, q)).filter((f) => !f.archivada && (!a.id || f.id === a.id) && (!want || f.estado === want) && (!at.avisos || aviso(m, f)) && words.every((w) => plain([f.nombre, f.estado, ...Object.values(f.datos)].join(" ")).includes(w)));
        return { hay: found.length, fichas: found.slice(0, 50).map((f) => { const why = aviso(m, f); return { id: f.id, nombre: f.nombre, estado: f.estado, datos: f.datos, ...(why ? { aviso: why } : {}) }; }) };
      }
      const say = (f: { id: string; nombre: string; estado: string }) => confirmed({ id: f.id, nombre: f.nombre, estado: f.estado, modulo: m });
      if (at.hace === "crear") {
        const a = parse(CREAR), to = at.estado ?? a.estado, same = at.unica ? (await store.lista(m, q)).find((f) => !f.archivada && plain(f.nombre) === plain(a.nombre)) : undefined;
        if (same) return say(await store.cambia(m, same.id, same.version, { datos: a.datos, ...(to ? { estado: to } : {}) }, q));
        return say((await store.crea(m, uuidOf(key?.key ?? nada("CLAIM_KEY_REQUIRED")), { nombre: a.nombre, datos: a.datos, ...(to ? { estado: to } : {}) }, q)).ficha);
      }
      const a = parse(CAMBIAR), now = await store.una(m, a.id, q), to = at.estado ?? a.estado;
      return say(await store.cambia(m, a.id, now.version, { ...(a.nombre ? { nombre: a.nombre } : {}), datos: a.datos, ...(to ? { estado: to } : {}) }, q));
    } catch (error) { if (error instanceof AppError) nada(error.message); throw error; } // Las fichas rechazan antes de escribir.
  }) }]));
}
