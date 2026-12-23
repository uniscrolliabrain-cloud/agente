// SPRINTS_EN_GRAFO_V1 - carga el plan de sprints (CENSO-784.md y fichas COMPOSICION.md) como grafo en la
// ficha de cada profesional: qué necesita, de quién lo recibe, a quién lo pasa y qué falta. Las citas de la
// agenda las pone `pnpm sprints:cargar`. No ejecuta sprints, no llama a ningún modelo ni toca permisos.
//
//   pnpm grafo:cargar --desde <ruta>/docs/campaigns/task-planner-20261222 --dia-1 2026-12-25 --email <owner> [--tenant agntia] [--confirmo]
//
// Sin --confirmo solo comprueba. Repetirlo sustituye el plan anterior.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Config } from "../apps/server/src/config.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import type { Professional as Everyone } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { isDay } from "../apps/server/src/engine/agents/personas/professional-days.ts";
import { editedPlans } from "../apps/server/src/engine/agents/personas/sprint-proposals.ts";
import { SPRINTS_KIND, type Sprint, type SprintPlan } from "../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";

/** Lucas trabaja sus objetivos con el fundador: no tiene plan de 14 días que cargar. */
type Professional = Exclude<Everyone, "lucas">;
export const TEAM: Record<Professional, { folder: string; code: string; name: string }> = {
  marcos: { folder: "AG01-MARCOS", code: "MARCOS", name: "Marcos" }, pedro: { folder: "AG02-PEDRO", code: "PEDRO", name: "Pedro" },
  "ana-publicista": { folder: "AG03-ANA", code: "ANA", name: "Ana" }, carla: { folder: "AG04-CARLA", code: "CARLA", name: "Carla" },
  antonio: { folder: "AG05-ANTONIO", code: "ANTONIO", name: "Antonio" }, juan: { folder: "AG06-JUAN", code: "JUAN", name: "Juan" },
  laia: { folder: "AG07-LAIA", code: "LAIA", name: "LAIA" },
};
const PEOPLE = Object.entries(TEAM) as [Professional, (typeof TEAM)[Professional]][];
type Census = Map<string, { time: string; minutes: number; title: string }>;
const minutesOf = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));

export function parseCensus(markdown: string): Census {
  const out: Census = new Map();
  for (const m of markdown.matchAll(/^- ([A-Z]+-\d{2}-\d) · (\d{2}:\d{2})–(\d{2}:\d{2}) · (.+)$/gm)) {
    if (out.has(m[1]!)) throw new Error(`El sprint ${m[1]} está repetido en el censo`);
    out.set(m[1]!, { time: m[2]!, minutes: minutesOf(m[3]!) - minutesOf(m[2]!), title: m[4]!.trim().slice(0, 160) });
  }
  return out;
}

const clean = (text: string, max: number) => {
  const t = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
};
/** `ref`s son nombres de documentos citados; solo se convierten en dependencia si otro sprint los produce. */
export type Draft = Sprint & { refs: string[] };
export function parseSprints(markdown: string, census: Census): Draft[] {
  return markdown.replace(/\r\n/g, "\n").split(/^## (?=[A-Z]+-\d{2}-\d\b)/m).slice(1).map((block) => {
    const id = /^[A-Z]+-\d{2}-\d/.exec(block)![0], known = census.get(id);
    if (!known) throw new Error(`El sprint ${id} no está en el censo`);
    const part = (name: string) => new RegExp(`^- \\*\\*${name}:\\*\\*\\s*(.+)$`, "m").exec(block)?.[1] ?? "";
    const chain = part("Cadena"), handoff = part("Handoffs/UX/bitácora").split(";")[0]!;
    const produces = [...new Set([...chain.matchAll(/→\s*`([A-Z][A-Za-z]+)\{/g)].map((m) => m[1]!))];
    const objective = clean(part("Objetivo"), 240);
    if (!objective || !chain) throw new Error(`La ficha de ${id} está incompleta`);
    return { id, day: Number(id.split("-")[1]), ...known, objective, produces, needs: [],
      refs: [...new Set([...chain.matchAll(/`([A-Z][a-z]+(?:[A-Z][A-Za-z]*)+)`/g)].map((m) => m[1]!))].filter((r) => !produces.includes(r)),
      sops: [...new Set(part("SOPs nativos").split(";").flatMap((s) => {
        const m = /`([a-z]+(?:-[a-z]+)+)`/.exec(s);
        return m && !/\bno\b/i.test(s.slice(m.index + m[0].length)) && !/\bno se\b/i.test(s) ? [m[1]!] : [];
      }))].slice(0, 6),
      handoffs: [...PEOPLE.map(([, t]) => t.name), "Alfonso"].filter((name) => new RegExp(`(?<!\\p{L})${name}(?!\\p{L})`, "iu").test(handoff)),
      missing: clean(part("GAP"), 220) };
  });
}

/** Une cada documento citado con el último sprint anterior que lo produce. Nada apunta hacia delante. */
export function linkSprints(plans: Map<Professional, Draft[]>): Map<Professional, Sprint[]> {
  const order = (s: Sprint) => s.day * 1440 + minutesOf(s.time);
  const producers = new Map<string, { at: number; id: string; name: string; person: Professional }[]>();
  for (const [person, sprints] of plans) for (const s of sprints) for (const what of s.produces)
    producers.set(what, [...(producers.get(what) ?? []), { at: order(s), id: s.id, name: TEAM[person].name, person }]);
  return new Map([...plans].map(([person, sprints]) => [person, sprints.map(({ refs, ...s }) => ({ ...s,
    needs: refs.flatMap((what) => {
      const before = (producers.get(what) ?? []).filter((p) => p.at < order(s)).sort((a, b) => b.at - a.at)[0];
      return before ? [{ what, from: before.person === person ? `tuyo, ${before.id}` : `${before.name}, ${before.id}` }] : [];
    }).slice(0, 8) })).sort((a, b) => order(a) - order(b))]));
}

/** Todo o nada: el censo y las fichas tienen que decir lo mismo. */
export async function leerSprints(folder: string): Promise<Map<Professional, Sprint[]>> {
  const census = parseCensus(await readFile(join(folder, "CENSO-784.md"), "utf8"));
  const days = [...new Set([...census.keys()].map((id) => id.split("-")[1]!))].sort();
  const plans = new Map<Professional, Draft[]>(), seen = new Set<string>();
  for (const [person, { folder: dir }] of PEOPLE) {
    const texts = await Promise.all(days.map((d) => readFile(join(folder, "agentes", dir, `DIA-${d}`, "COMPOSICION.md"), "utf8")));
    const sprints = texts.flatMap((text) => parseSprints(text, census));
    for (const s of sprints) { if (seen.has(s.id)) throw new Error(`El sprint ${s.id} está repetido`); seen.add(s.id); }
    plans.set(person, sprints);
  }
  const lost = [...census.keys()].filter((id) => !seen.has(id));
  if (!seen.size || lost.length) throw new Error(`Faltan fichas de ${lost.length} sprints: ${lost.slice(0, 5).join(", ")}`);
  return linkSprints(plans);
}

export async function cargarGrafo(db: Store, input: { tenantId: string; email: string; start: string; revision: string; plans: Map<Professional, Sprint[]> }): Promise<void> {
  if (!isDay(input.start)) throw new Error("El día 1 tiene que ser una fecha con formato 2026-12-25");
  const user = await new UserService(db).getByEmail(input.email.trim().toLowerCase());
  if (!user?.active || (await new TenantService(db, {} as Config).findMembership(user.id, input.tenantId))?.role !== "owner") throw new Error("Esa cuenta no es propietaria de la empresa");
  const records = new TenantScopedStore(db, async () => input.tenantId), importedAt = new Date().toISOString();
  await runInTenantScope({ tenantId: input.tenantId, actorId: user.id }, () => records.transaction(async (tx) => {
    const edited = await editedPlans(tx, user.id);
    for (const [person, sprints] of input.plans)
      // Lo que la persona guardó desde el chat manda sobre las fichas.
      if (!edited.has(person)) await tx.put(user.id, SPRINTS_KIND, { id: person, start: input.start, revision: input.revision, importedAt, sprints } satisfies SprintPlan);
  }));
}

async function main() {
  const flag = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? undefined : process.argv[i + 1]; };
  const need = (name: string) => { const v = flag(name); if (!v || v.startsWith("--")) throw new Error(`Falta --${name}`); return v; };
  const folder = need("desde"), start = need("dia-1");
  if (!isDay(start)) throw new Error("El día 1 tiene que ser una fecha con formato 2026-12-25");
  const plans = await leerSprints(folder);
  for (const [person, sprints] of plans)
    console.log(`${TEAM[person].name}: ${sprints.length} sprints · ${sprints.reduce((n, s) => n + s.needs.filter((x) => !x.from.startsWith("tuyo")).length, 0)} entregas que espera de otros`);
  if (!process.argv.includes("--confirmo")) { console.log("Todo correcto. No he guardado nada: añade --confirmo para cargarlo."); return; }
  if (!process.env.DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) throw new Error("Falta DATABASE_URL");
  let revision = "sin-revision";
  try { revision = execFileSync("git", ["-C", folder, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { /* carpeta sin git */ }
  const db = await createStore({ databaseUrl });
  try { await cargarGrafo(db, { tenantId: flag("tenant") ?? "agntia", email: need("email"), start, revision, plans }); }
  finally { await db.close(); }
  console.log(`Cargado. La jornada 1 es el ${start}. Cada profesional lo tendrá presente en unos segundos.`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "No se han podido cargar"); process.exitCode = 1; });
