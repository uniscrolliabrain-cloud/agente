// HISTORIA_POR_DIAS_V1 - cada profesional vive su jornada como deseo, no como recuerdo.
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { STORY_KIND, buildDossier, renderDossier } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { DAYS_KIND, askedStoryDay, parseStoryDay, storyDayOn } from "../apps/server/src/engine/agents/personas/professional-days.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";
import { FOLDERS, cargarHistorias, leerHistorias } from "../scripts/cargar-historias.ts";
import { testConfig } from "./helpers/config.ts";

const chapter = (name: string, day: number) => `# ${name} — Día ${day}: Título ${name} ${day}\n\nProyección profesional abierta; no registro de hechos. [Empresa](../x.md).\n\nQuiero ${name.toLowerCase()}-${day} con [Ana](../a.md).\n\nSegundo párrafo ${day}.\n`;

test("jornadas: se leen limpias y el calendario solo cuenta laborables", () => {
  assert.deepEqual(parseStoryDay(chapter("Marcos", 3)), { day: 3, title: "Título Marcos 3", text: "Quiero marcos-3 con Ana.\n\nSegundo párrafo 3." });
  assert.throws(() => parseStoryDay("# Otra cosa\n\nTexto"));
  const at = (d: string) => storyDayOn("2027-01-04", d);
  assert.deepEqual([at("2027-01-01"), at("2027-01-04"), at("2027-01-08"), at("2027-01-09"), at("2027-01-11")],
    [{ day: 0, resting: false }, { day: 1, resting: false }, { day: 5, resting: false }, { day: 5, resting: true }, { day: 6, resting: false }]);
  assert.deepEqual(["¿Qué querías el día 5?", "el dia siete", "el día 5 de enero", "buen día Marcos", "el día 99"].map(askedStoryDay), [5, 7, null, null, null]);
});

test("se cargan enteras, cada uno vive la suya y nada se cuenta como ocurrido", { timeout: 60000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), "historias-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const name of Object.values(FOLDERS)) {
    await mkdir(join(root, name));
    for (let d = 1; d <= 3; d++) await writeFile(join(root, name, `DIA-0${d}.md`), chapter(name.slice(3), d));
  }
  const stories = await leerHistorias(root), db = await createStore({ dataDir: join(root, "db") });
  try {
    const users = new UserService(db), tenants = new TenantService(db, testConfig({ dataDir: root }));
    const make = (n: string) => users.create({ email: `${n}@example.test`, password: "una-clave-larga-1", name: n, role: "user", authProviderId: `synthetic:${n}` });
    const owner = await make("owner"), other = await make("other");
    await tenants.addMembership(owner.id, "uno", "owner"); await tenants.addMembership(other.id, "dos", "owner");
    const load = (email: string, tenantId: string, start = "2027-01-04") => cargarHistorias(db, { tenantId, email, start, revision: "r", stories });
    await assert.rejects(load("other@example.test", "uno"), /propietaria/);
    await assert.rejects(load("owner@example.test", "uno", "2027-01-03"), /lunes a viernes/);
    const records = new TenantScopedStore(db, async (id) => (id === owner.id ? "uno" : "dos"));
    const inUno = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId: "uno", actorId: owner.id }, fn);
    await inUno(() => records.put(owner.id, STORY_KIND, { id: "marcos", draft: "Suya", validated: "Suya", validatedAt: null, version: 2, updatedAt: "" }));
    await load("owner@example.test", "uno"); await load("owner@example.test", "uno");
    const now = new Date(2027, 0, 5, 9);
    const dossier = await inUno(() => buildDossier(records, { get: () => undefined } as never, { tenantId: "uno", owner: owner.id }, "marcos", "s", now));
    assert.equal(dossier.story, "Suya", "su historia validada no se toca");
    const versions = renderDossier(dossier, now).at(-1)!, [full, , short] = versions as [string, string, string];
    assert.match(full, /Hoy es la jornada 2 de 3/); assert.match(full, /Quiero marcos-2/); assert.match(full, /"Pedro":"Título PEDRO 2"/);
    assert.match(full, /3\. Título MARCOS 3/); assert.doesNotMatch(full, /Quiero (marcos-[13]|pedro)/);
    for (const v of versions.slice(0, 2)) assert.match(v, /No es un recuerdo/);
    assert.match(short, /no un hecho ocurrido/); assert.ok(short.length < 900);
    const asked = renderDossier(dossier, now, "¿Qué quieres el día 3?").at(-1)!;
    assert.match(asked[0]!, /Quiero marcos-3/); assert.match(asked[2]!, /Quiero marcos-3/);
    assert.match(renderDossier(dossier, new Date(2026, 11, 22)).at(-1)![0]!, /Todavía no ha empezado/);
    assert.match(renderDossier(dossier, new Date(2027, 1, 1)).at(-1)![0]!, /ya han terminado/);
    assert.equal(await runInTenantScope({ tenantId: "dos", actorId: other.id }, () => records.get(other.id, DAYS_KIND, "marcos")) ?? null, null, "otra empresa no las ve");
    assert.deepEqual(renderDossier({ ...dossier, story: "", days: undefined, start: undefined }, now), [], "sin jornadas no cambia nada");
    await rm(join(root, FOLDERS.pedro, "DIA-02.md"));
    await assert.rejects(leerHistorias(root), /03-PEDRO le falta/);
  } finally { await db.close(); }
});
