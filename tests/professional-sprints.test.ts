// SPRINTS_EN_GRAFO_V1 - cada profesional conoce su plan, de quién depende y a quién entrega.
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { buildDossier, renderDossier } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { SPRINTS_KIND, renderSprints } from "../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TEAM, cargarGrafo, leerSprints } from "../scripts/cargar-grafo.ts";
import { testConfig } from "./helpers/config.ts";

process.env.SPRINTS_RUNTIME = "todos"; // SPRINTS_ARCHIVADOS_V1 - aquí se prueban encendidos.

const codes = Object.values(TEAM).map((t, i) => ({ ...t, id: `T${"ABCDEFG"[i]}` }));
const marcos = codes.find((c) => c.name === "Marcos")!.id, pedro = codes.find((c) => c.name === "Pedro")!.id;
const card = (id: string, chain: string, handoff: string, sops = "`revisar-pipeline` (E); `primer-contacto` no") =>
  `## ${id} · Título\n- **Objetivo:** objetivo de ${id}.\n- **Cadena:** ${chain}\n- **SOPs nativos:** ${sops}.\n- **GAP:** falta la clave.\n- **Handoffs/UX/bitácora:** ${handoff}; LAIA lo registra.\n`;
async function campaign(root: string) {
  const census: string[] = [];
  for (const c of codes) for (const day of ["01", "02"]) {
    const dir = join(root, "agentes", c.folder, `DIA-${day}`), one = `${c.id}-${day}-1`, two = `${c.id}-${day}-2`;
    census.push(`- ${one} · 08:00–08:50 · Uno de ${c.name} ${day}`, `- ${two} · 09:00–09:50 · Dos de ${c.name} ${day}`);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, "COMPOSICION.md"), `# ${c.name}\n\n` +
      card(one, c.id === pedro && day === "01" ? "1) `llm_generate` → `WebEvidence{ref}`" : "1) lee `WebEvidence` y `FutureThing`", "a Pedro y Antonio") + "\n" +
      card(two, c.id === marcos && day === "02" ? "1) → `FutureThing{ref}`" : "1) nada", "Documentos"));
  }
  await writeFile(join(root, "CENSO-784.md"), census.join("\n"));
}

test("el plan se lee como grafo y llega a la ficha de cada uno", { timeout: 60000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), "sprints-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await campaign(root);
  const plans = await leerSprints(root), mine = plans.get("marcos")!;
  assert.equal([...plans.values()].flat().length, 28);
  assert.deepEqual(mine[0]!.needs, [], "a la misma hora aún no puede haberlo recibido");
  assert.deepEqual(mine[2]!.needs, [{ what: "WebEvidence", from: `Pedro, ${pedro}-01-1` }], "solo depende de algo anterior que alguien produce");
  assert.deepEqual(mine[2]!.handoffs, ["Pedro", "Antonio"]); assert.deepEqual(mine[2]!.sops, ["revisar-pipeline"]);

  const db = await createStore({ dataDir: join(root, "db") });
  try {
    const users = new UserService(db), tenants = new TenantService(db, testConfig({ dataDir: root }));
    const make = (n: string) => users.create({ email: `${n}@example.test`, password: "una-clave-larga-1", name: n, role: "user", authProviderId: `synthetic:${n}` });
    const owner = await make("owner"), other = await make("other");
    await tenants.addMembership(owner.id, "uno", "owner"); await tenants.addMembership(other.id, "uno", "member");
    const load = (email = "owner@example.test") => cargarGrafo(db, { tenantId: "uno", email, start: "2026-12-25", revision: "r", plans });
    await assert.rejects(load("other@example.test"), /propietaria/);
    const records = new TenantScopedStore(db, async () => "uno"), inUno = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId: "uno", actorId: owner.id }, fn);
    await load(); await load();
    assert.equal((await inUno(() => records.list(owner.id, SPRINTS_KIND))).length, 7, "repetir no duplica");
    assert.equal((await inUno(() => records.list(owner.id, "tasks"))).length, 0, "no crea trabajo del motor");

    const now = new Date(2026, 11, 26, 9);
    const dossier = await inUno(() => buildDossier(records, { get: () => undefined } as never, { tenantId: "uno", owner: owner.id }, "marcos", "s", now));
    const said = renderDossier(dossier, now, "Revisa lo que te toca hoy").flat().join("");
    assert.match(said, /WebEvidence \(Pedro/); assert.match(said, /falta la clave/); assert.match(said, /lo previsto, no lo realizado/);
  } finally { await db.close(); }
});

test("solo viaja el detalle cuando se pregunta por el plan", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "sprints-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await campaign(root);
  const plan = { start: "2026-12-25", sprints: (await leerSprints(root)).get("marcos")! };
  const say = (day: string, q: string) => renderSprints(plan, day, q)[0]!;
  assert.ok(say("2026-12-25", "¿Me ayudas con un correo?").length < 200);
  assert.match(say("2026-12-24", "¿Qué te toca?"), /Aún no ha empezado.*"jornada":1/s);
  assert.match(say("2026-12-25", "¿Y mañana?"), /"jornada":2/);
  assert.match(say("2026-12-25", "¿Qué tienes por la mañana hoy?"), /"jornada":1/);
  assert.match(say("2026-12-25", "¿Qué haces el día 2?"), /"jornada":2/);
  assert.match(say("2027-02-01", "plan"), /ya ha terminado/);
  assert.deepEqual(renderSprints(undefined, "2026-12-25", "plan"), []);
  await writeFile(join(root, "agentes", "AG01-MARCOS", "DIA-01", "COMPOSICION.md"), "# vacío\n");
  await assert.rejects(leerSprints(root), /Faltan fichas de 2/);
});
