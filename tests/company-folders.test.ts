// COMPANY_FOLDERS_V1 - las tres empresas del fundador (agntia, agntia-sevende,
// agntia-iadev) se instalan desde su carpeta de clientes/. Este test fija lo que
// cada carpeta tiene que cumplir para que bootstrap:agency la acepte y para que
// ninguna SOP pueda actuar hacia fuera sin aprobacion.

import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { WorkspaceGenerator } from "../apps/server/src/engine/workspace/generator.ts";
import { humansSchema, loadCompanyFolder } from "../scripts/bootstrap-agency.ts";
import { bootstrapAgency } from "../scripts/lib/agency-bootstrap.ts";
import { readFile } from "node:fs/promises";
import {
  cognitionComponentSchema,
  identityComponentSchema,
  professionalComponentSchema,
} from "../packages/domain/src/actors/manifest.ts";
import { testConfig } from "./helpers/config.ts";

const COMPANIES: readonly string[] = ["agntia"];
// Herramientas del despliegue de fase 1. Ninguna envia, publica ni cobra:
// prepare_* deja una propuesta pendiente de aprobacion humana.
const PHASE1_TOOLS = new Set([
  "recall_memory",
  "llm_generate",
  "save_artifact",
  "prepare_email",
  "prepare_event",
  "query_business",
  "read_web",
  "calculate",
  "capability",
  "sprint_context",
  "sprint_model",
  "sprint_check",
  "sprint_save",
]);

for (const slug of COMPANIES) {
  test(`${slug}: la carpeta valida, con su equipo profesional y SOPs solo de preparacion`, async () => {
    const company = await loadCompanyFolder(`clientes/${slug}/agency.json`);
    assert.equal(company.profile.tenantId, slug);
    assert.equal(company.personas.length, slug === "agntia" ? 7 : 5);
    if (slug === "agntia") {
      const ana = company.personas.find(p => p.persona.id === "ana-publicista");
      assert.ok(ana);
      assert.ok(ana.sopIds.length > 0, "ana-publicista tiene recetas asignadas");
      assert.equal(ana.persona.capabilities.crossTenant, false);
      const carla = company.personas.find(p => p.persona.id === "carla");
      assert.ok(carla && carla.sopIds.length > 0, "carla esta en el equipo con sus recetas");
    }

    const assigned = new Set(company.team.personas.flatMap((persona) => persona.sopIds));
    for (const sop of company.sops) {
      assert.ok(assigned.has(sop.id), `${slug}/${sop.id} no lo prepara ningun profesional`);
      for (const step of sop.steps) {
        assert.ok(PHASE1_TOOLS.has(step.tool), `${slug}/${sop.id}/${step.id} usa ${step.tool}`);
        assert.ok(sop.allowedTools.includes(step.tool), `${slug}/${sop.id}/${step.id} fuera de allowedTools`);
        if (step.tool === "query_business") {
          // DOGFOODING_TENANT_SCOPED_QUERY_V1: "postgres" no filtra por empresa.
          assert.equal((step.params as { source?: string }).source, "csv", `${slug}/${sop.id}/${step.id}`);
        }
      }
    }
    const ids = company.sops.map((sop) => sop.id);
    assert.equal(new Set(ids).size, ids.length, `${slug}: SOPs repetidas`);
  });
}

for (const slug of COMPANIES) {
  test(`${slug}: cada profesional tiene sus componentes de actor y sus SOPs reales`, async () => {
    const company = await loadCompanyFolder(`clientes/${slug}/agency.json`);
    for (const { persona, sopIds } of company.personas) {
      const read = async (name: string) =>
        JSON.parse(await readFile(`clientes/${slug}/personas/${persona.id}/actor/${name}.json`, "utf8"));
      identityComponentSchema.parse(await read("identity"));
      const professional = professionalComponentSchema.parse(await read("professional"));
      assert.deepEqual(professional.sopRefs, sopIds, `${slug}/${persona.id}: sopRefs distintos de team.json`);
      const cognition = cognitionComponentSchema.parse(await read("cognition"));
      assert.equal(cognition.authority, "none");
    }
  });
}

test("los humanos se declaran fuera del repo con un unico owner", () => {
  assert.equal(humansSchema.safeParse([{ email: "a@b.test", name: "A", role: "admin" }]).success, false);
  assert.equal(
    humansSchema.safeParse([
      { email: "a@b.test", name: "A", role: "owner" },
      { email: "A@b.test", name: "B", role: "member" },
    ]).success,
    false,
    "los emails repetidos se comparan en minusculas",
  );
  assert.equal(
    humansSchema.safeParse([
      { email: "a@b.test", name: "A", role: "owner" },
      { email: "a@b.test", name: "B", role: "member" },
    ]).success,
    false,
  );
});

test("un segundo tenant sintetico conserva aislamiento y propietario", async () => {
  const directory = await mkdtemp(join(tmpdir(), "company-folders-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const config = testConfig({ dataDir: directory });
  try {
    const users = new UserService(db);
    const owner = await users.create({ email: "owner@sevende.test", name: "Owner", password: "x".repeat(16) });
    const founder = await users.create({ email: "founder@agntia.test", name: "Founder", password: "x".repeat(16) });
    const tenants = new TenantService(db, config);
    await tenants.addMembership(founder.id, "agntia", "owner");
    await tenants.setMembership(founder.id, "agntia");

    const company = await loadCompanyFolder("clientes/agntia/agency.json");
    const profile = { ...company.profile, tenantId: "agntia-sevende" };
    await bootstrapAgency(db, config, owner.id, profile, {
      sops: company.sops,
      personas: company.personas,
      ownerEmail: owner.email,
      members: [{ userId: founder.id, role: "admin" }],
    });

    const registry = await db.get<{ adminUserId?: string; adminEmail?: string }>(
      "system",
      "tenant-membership",
      "agntia-sevende",
    );
    assert.equal(registry?.adminUserId, owner.id);
    assert.equal(registry?.adminEmail, "owner@sevende.test");

    assert.equal((await tenants.findMembership(founder.id, "agntia-sevende"))?.role, "admin");
    // El founder ya tenia empresa por defecto: no se le cambia.
    const primary = await db.get<{ tenantId: string }>(founder.id, "tenant-membership", "default");
    assert.equal(primary?.tenantId, "agntia");

    const spec = await new WorkspaceGenerator(db).generateForTenant("agntia-sevende");
    const sections = spec?.sections.map((section) => section.entityType) ?? [];
    for (const entity of (profile.businessSchema?.entities ?? []).map(e => e.type)) {
      assert.ok(sections.includes(entity), `el workspace no muestra ${entity}`);
    }

    const instances = await db.list<{ id: string; activation: { owners: string[]; sopIds: string[] } }>(
      "system",
      "persona-instances",
    );
    const mine = instances.filter((instance) => instance.id.startsWith("agntia-sevende:"));
    assert.equal(mine.length, company.personas.length);
    assert.ok(mine.every((instance) => instance.activation.owners.includes(owner.id)));

    // Un tenant con owner registrado no cambia de manos al reinstalar.
    await assert.rejects(
      bootstrapAgency(db, config, founder.id, profile, { sops: company.sops }),
      /TENANT_OWNER_CONFLICT/,
    );
  } finally {
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});

 test("las empresas retiradas no se cargan", async () => {
  for (const slug of ["agntia-sevende", "agntia-iadev", "maitreya"]) await assert.rejects(loadCompanyFolder(`clientes/${slug}/agency.json`), /COMPANY_PROFILE_RETIRED/);
});
