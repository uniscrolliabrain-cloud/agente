// RECETAS_PRIMERAS_V1 - deja a cada profesional sus primeras recetas: las guarda y se las asigna por la activación con recibo de siempre.
//
//   DATABASE_URL=… pnpm exec tsx scripts/cargar-recetas.ts --tenant <empresa> --email <dueño>              (solo enseña el plan)
//   … --confirmo                                                                                           (lo hace)
//
// Con --ids una,otra se cargan solo esas del catálogo. Repetirlo no cambia nada. No borra ni reescribe una receta que ya exista. Volver atrás: --quitar --confirmo las desactiva y las desasigna.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { createScopedActorActivationService } from "../apps/server/src/engine/agents/personas/activation.ts";
import { governedId, NAMES, PROFESSIONALS } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { UserService } from "../apps/server/src/users.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { agencySops } from "../clientes/agntia/sops.ts";
import { sopSchema, type SOP } from "../packages/domain/src/sop.ts";

/** Las que hacen su paso principal con lo que ya hay instalado. Ninguna arranca sola: solo cuando alguien la pide. */
export const PRIMERAS = ["briefing-del-dia", "preparar-reunion", "resumir-reunion", "follow-up-3-dias", "calcular-presupuesto", "preparar-factura", "recordar-pago-vencido", "revisar-gastos", "informe-de-avance", "guion-video-corto", "agendar-discovery-call"];

export async function cargarRecetas(db: Store, tenantId: string, email: string, options: { confirmo?: boolean; quitar?: boolean; ids?: readonly string[] } = {}, say: (line: string) => void = console.log) {
  const ids = new Set(options.ids ?? PRIMERAS), team = JSON.parse(readFileSync(resolve(import.meta.dirname, "../clientes/agntia/team.json"), "utf8")) as { personas: { id: string; sopIds: string[] }[] };
  const user = await new UserService(db).getByEmail(email); if (!user) throw Error("No existe ese usuario");
  const scoped = new TenantScopedStore(db, async () => tenantId), inside = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId, actorId: user.id }, fn);
  const recipes = agencySops.filter((s) => ids.has(s.id)).map((s) => {
    // De quién es lo dice la activación del profesional, no la receta.
    const { assignedTo: _who, ...recipe } = sopSchema.parse(s); return recipe as SOP;
  });
  if (recipes.length !== ids.size) throw Error("Hay una receta que no está en el catálogo");
  if (recipes.some((s) => s.trigger.type !== "api" && s.trigger.type !== "manual")) throw Error("Solo se cargan recetas que arrancan cuando alguien las pide");
  const changes: string[] = [];
  for (const recipe of recipes) {
    const kept = await inside(() => scoped.get<SOP>(user.id, "sops", recipe.id));
    if (options.quitar ? !kept?.active : kept?.active) continue;
    changes.push(`${options.quitar ? "Desactivar" : "Guardar"} «${recipe.name}»`);
    if (options.confirmo) await inside(async () => { await scoped.put(user.id, "sops", { ...(kept ?? recipe), active: !options.quitar, updatedAt: new Date().toISOString() }); });
  }
  // La activación comprueba que cada paso esté en lo permitido a la empresa.
  const tools = [...new Set(recipes.flatMap((s) => s.steps.map((p) => p.tool as string)))];
  const bundle = await db.get<{ id: "active"; tenantId: string; version: number; capabilityIds: string[] }>(tenantId, "capability-bundles", "active"), missing = tools.filter((x) => !bundle?.capabilityIds.includes(x));
  if (missing.length && !options.quitar) {
    if (process.env.TENANT_CAPABILITY_BUNDLES === "published") throw Error("En esta instalación lo permitido se cambia publicando una revisión aprobada");
    changes.push(`Permitir a la empresa: ${missing.join(", ")}`);
    if (options.confirmo) {
      const next = { id: "active" as const, tenantId, version: (bundle?.version ?? 0) + 1, capabilityIds: [...(bundle?.capabilityIds ?? []), ...missing] };
      await db.transaction(async (tx) => {
        const saved = bundle ? await tx.compareAndSwap(tenantId, "capability-bundles", "active", { version: bundle.version }, next) : await tx.insertIfAbsent(tenantId, "capability-bundles", next);
        if (!saved || !await tx.insertIfAbsent(tenantId, "capability-bundle-revisions", { ...next, id: String(next.version), actorId: user.id, createdAt: new Date().toISOString() })) throw Error("Lo permitido ha cambiado mientras tanto. Vuelve a intentarlo.");
      });
    }
  }
  for (const person of PROFESSIONALS) {
    const own = team.personas.find((p) => p.id === person)?.sopIds.filter((id) => ids.has(id)) ?? [], personaId = governedId(person);
    const instance = await db.get<{ activation: { enabled: boolean; owners: string[]; sopIds: string[] } }>("system", "persona-instances", `${tenantId}:${personaId}`);
    if (!own.length || !instance?.activation.enabled) continue;
    const before = instance.activation.sopIds, after = (options.quitar ? before.filter((id) => !own.includes(id)) : [...new Set([...before, ...own])]).sort();
    if (after.length === before.length) continue;
    changes.push(`${NAMES[person]}: ${options.quitar ? "sin" : "con"} ${own.join(", ")}`);
    if (!options.confirmo) continue;
    const context = await db.get<{ publicationId: string }>(tenantId, "actor-professional-contexts", personaId); if (!context) throw Error(`Falta la ficha publicada de ${NAMES[person]}`);
    // Cada receta es de quien la tiene guardada: hoy, solo del dueño. Si alguien más usa a este agente, no se le asigna a ciegas.
    if (!options.quitar) for (const other of instance.activation.owners) if (other !== user.id)
      for (const recipe of recipes.filter((r) => own.includes(r.id))) await runInTenantScope({ tenantId, actorId: other }, () => scoped.insertIfAbsent(other, "sops", recipe));
    await inside(async () => {
      const service = createScopedActorActivationService(db), input = { publicationId: context.publicationId, approvalId: `actor-activation:recetas-${randomUUID()}`, enabled: true, owners: instance.activation.owners, sopIds: after };
      const request = await service.request(input, "Primeras recetas de cada profesional");
      await service.decide({ owner: user.id, approvalId: input.approvalId, digest: (request.payload as { digest: string }).digest, decision: "approve" });
      await service.activate(input);
    });
  }
  for (const line of changes) say(`${options.confirmo ? "✓" : "·"} ${line}`);
  say(changes.length ? (options.confirmo ? "Listo. Se verá al reiniciar el servidor." : "Esto es solo el plan: no se ha cambiado nada.") : "Ya estaba todo así.");
  return changes;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const value = (name: string) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
  const ids = value("--ids")?.split(",").map((x) => x.trim()).filter(Boolean), tenant = value("--tenant"), email = value("--email"), url = process.env.DATABASE_URL?.trim();
  if (!tenant || !email || !url) throw Error("Falta --tenant, --email o DATABASE_URL");
  const db = await createStore({ databaseUrl: url });
  try { await cargarRecetas(db, tenant, email, { confirmo: process.argv.includes("--confirmo"), quitar: process.argv.includes("--quitar"), ...(ids?.length ? { ids } : {}) }); } finally { await db.close(); }
}
