// VERTICAL_SLICE_PROVISION_TEST_V1 - el instalador de la campana 08.
//
// Lo que se comprueba:
//   1. `plan` no escribe: ni registry ni instalacion.
//   2. A y B se instalan con seis actores (owner + dos personas por empresa).
//   3. Doble apply y reanudacion tras un fallo no duplican usuarios, no pisan
//      el createdAt del tenant ni las memorias ya sembradas.
//   4. Una clave de operacion no se puede reutilizar para otro tenant.
//   5. `check` informa el estado y deja Google como consentimiento pendiente.

import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import type { Config } from "../apps/server/src/config.ts";
import { canonical, sha256, compileActor } from "../packages/domain/src/actors/compiler.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import type { VerticalSliceBundle } from "../scripts/lib/vertical-slice-bundle.ts";
import {
  applyProvision,
  checkProvision,
  planProvision,
  readInstallation,
} from "../scripts/provision-vertical-slice.ts";
import { testConfig } from "./helpers/config.ts";

let db: Store;
let directory: string;
let config: Config;
let ownerId: string;

function makeBundle(input: {
  suffix: string;
  displayName: string;
  version?: number;
  operationKey?: string;
  templateId?: string;
  slug?: string;
}): VerticalSliceBundle {
  const { suffix } = input;
  const slug = input.slug ?? `agencia-${suffix}`;
  return {
    schema: "VERTICAL_SLICE_BUNDLE_V1",
    version: input.version ?? 1,
    template: {
      id: input.templateId ?? `tpl_${suffix}aaaaaaaaaaaaaaa`,
      slug,
      name: input.displayName,
    },
    operationKey: input.operationKey ?? `op_${suffix}bbbbbbbbbbbbbbb`,
    zone: "eu-west",
    profile: {
      displayName: input.displayName,
      offer: `Captacion de leads de ${input.displayName}`,
      tone: "Directo, sin jerga",
    },
    persons: [
      { id: `person_${suffix}_fundador`, name: "Fundador", email: `fundador@${slug}.test` },
      { id: `person_${suffix}_ops`, name: "Operaciones", email: `ops@${slug}.test` },
    ],
    memberships: [
      { personId: `person_${suffix}_fundador`, role: "owner" },
      { personId: `person_${suffix}_fundador`, role: "admin" },
      { personId: `person_${suffix}_ops`, role: "member" },
    ],
    automations: [{ id: `auto_${suffix}_prospeccion`, sopId: "prospeccion-diaria" }],
    connections: [
      { id: `conn_${suffix}_google`, provider: "google", kind: "oauth", required: true },
      { id: `conn_${suffix}_pipeline`, provider: "postgres", kind: "dataset" },
    ],
  };
}

const bundleA = makeBundle({ suffix: "a", displayName: "Agencia A" });
const bundleB = makeBundle({ suffix: "b", displayName: "Agencia B" });

function memoryCount(tenantId: string): Promise<number> {
  return db.list(`${tenantId}:${ownerId}`, "memories").then((rows) => rows.length);
}

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-provision-"));
  db = await createStore({ dataDir: join(directory, "db") });
  config = testConfig({ dataDir: directory });
  const owner = await new UserService(db).create({
    email: "dueno@agencia-a.test",
    name: "Dueno",
    password: randomBytes(24).toString("base64url"),
    role: "admin",
  });
  ownerId = owner.id;
});

after(async () => {
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

test("plan no escribe nada y detecta la instalacion nueva", async () => {
  const plan = await planProvision(db, bundleA);
  assert.equal(plan.blocked, false);
  assert.equal(plan.fromVersion, null);
  assert.equal(plan.toVersion, 1);
  assert.ok(plan.operations.some((op) => op.id === "tenant:agencia-a" && op.action === "create"));
  assert.equal(await readInstallation(db, bundleA.operationKey), null);
  assert.equal(await db.get("system", "tenant-membership", "agencia-a"), null);
});

test("A se instala completa con tres actores y el owner resuelve a su empresa", async () => {
  const result = await applyProvision(db, config, bundleA, { owner: ownerId });
  assert.equal(result.record.status, "complete");
  assert.equal(result.record.version, 1);
  assert.equal(result.record.actors.length, 3);
  assert.deepEqual(
    result.record.actors.map((actor) => actor.role).sort(),
    ["member", "owner", "owner"],
  );
  assert.equal(result.record.steps.complete, true);

  const registry = await db.get<{ status: string; displayName: string; createdAt: string }>(
    "system",
    "tenant-membership",
    "agencia-a",
  );
  assert.equal(registry?.status, "complete");
  assert.equal(registry?.displayName, "Agencia A");
  assert.ok(registry?.createdAt);
  assert.equal(await new TenantService(db, config).tenantIdFor(ownerId), "agencia-a");
  assert.equal(await memoryCount("agencia-a"), 2);
});

test("doble apply no duplica usuarios, memorias ni mueve el createdAt", async () => {
  const first = await readInstallation(db, bundleA.operationKey);
  const registryBefore = await db.get<{ createdAt: string }>("system", "tenant-membership", "agencia-a");
  const usersAfterFirst = await db.list<{ id: string; email?: string }>("system", "users");
  const firstActors = new Map(first?.actors.map((actor) => [actor.personId, actor.userId]) ?? []);

  const again = await applyProvision(db, config, bundleA, { owner: ownerId });
  assert.equal(again.record.status, "complete");
  assert.equal(again.actorsCreated, 0);
  assert.equal(again.record.actors.length, 3);
  for (const actor of again.record.actors) {
    assert.equal(actor.userId, firstActors.get(actor.personId), `${actor.personId} cambio de usuario`);
  }

  const usersAfterSecond = await db.list<{ id: string; email?: string }>("system", "users");
  assert.equal(usersAfterSecond.length, usersAfterFirst.length);

  const registry = await db.get<{ createdAt: string }>("system", "tenant-membership", "agencia-a");
  assert.ok(registryBefore?.createdAt);
  assert.equal(registry?.createdAt, registryBefore?.createdAt);
  assert.equal(first?.completedAt !== undefined, true);
  assert.equal(await memoryCount("agencia-a"), 2);
});

test("B se instala aparte: seis actores entre las dos empresas", async () => {
  const result = await applyProvision(db, config, bundleB, { owner: ownerId });
  assert.equal(result.record.actors.length, 3);

  const installations = await db.list<{ actors: unknown[] }>("system", "vertical-slice-installations");
  const total = installations.reduce((sum, row) => sum + row.actors.length, 0);
  assert.equal(installations.length, 2);
  assert.equal(total, 6);

  // El owner solo tiene membership en A; los actores de B no ven memorias de A.
  const tenants = new TenantService(db, config);
  const bFundador = result.record.actors.find((actor) => actor.personId === "person_b_fundador");
  assert.ok(bFundador);
  assert.equal(await tenants.tenantIdFor(bFundador.userId), "agencia-b");
  assert.equal(await db.list(`agencia-b:${bFundador.userId}`, "memories").then((rows) => rows.length), 0);
  assert.ok((await memoryCount("agencia-b")) > 0);
});

test("un fallo a mitad revierte la instalación y permite reintentar sin duplicar", async () => {
  const bundleC = makeBundle({ suffix: "c", displayName: "Agencia C" });
  const usersBefore = (await db.list<{ id: string }>("system", "users")).length;

  await assert.rejects(
    () => applyProvision(db, config, bundleC, { owner: ownerId, failAt: "actors" }),
    /FALLO_INYECTADO: actors/,
  );
  assert.ok(!await readInstallation(db, bundleC.operationKey));
  assert.ok(!await db.get("system", "tenant-membership", "agencia-c"));
  assert.equal((await db.list("system", "users")).length, usersBefore);

  const report = await checkProvision(db, config, bundleC);
  assert.equal(report.ok, false);
  assert.ok(report.problems.some(problem => problem.includes("missing")));

  const retried = await applyProvision(db, config, bundleC, { owner: ownerId });
  assert.equal(retried.resumed, false);
  assert.equal(retried.record.status, "complete");
  assert.equal(retried.record.error, undefined);
  assert.equal(retried.record.actors.length, 3);
  assert.equal((await db.list("system", "users")).length, usersBefore + 2);

  const replay = await applyProvision(db, config, bundleC, { owner: ownerId });
  assert.deepEqual(replay.record.actors, retried.record.actors);
  assert.equal((await db.list("system", "users")).length, usersBefore + 2);

  const finalReport = await checkProvision(db, config, bundleC);
  assert.equal(finalReport.ok, true);
  assert.deepEqual(finalReport.pendingConsent, [{ id: "conn_c_google", provider: "google" }]);
});

test("la clave de operacion no se puede reutilizar para otro tenant", async () => {
  const impostor = makeBundle({
    suffix: "d",
    displayName: "Agencia D",
    slug: "agencia-d",
    operationKey: bundleA.operationKey,
    templateId: "tpl_dddddddddddddddd",
  });
  await assert.rejects(
    () => applyProvision(db, config, impostor, { owner: ownerId }),
    /RESERVA_CONFLICTO/,
  );
  assert.equal(await db.get("system", "tenant-membership", "agencia-d"), null);
});

test("tres tenants se pueden provisionar con owners y correos distintos; el cardinal empleado sigue pendiente", async () => {
  const tenants = new TenantService(db, config);
  const seenOwners = new Set<string>();
  const seenEmails = new Set<string>();

  for (const suffix of ["dogfood-a", "dogfood-b", "dogfood-c"]) {
    const slug = `empresa-${suffix}`;
    const ownerEmail = `owner-${suffix}@example.test`;
    const owner = await new UserService(db).create({
      email: ownerEmail,
      name: `Owner ${suffix}`,
      password: randomBytes(24).toString("base64url"),
      role: "admin",
    });
    const bundle = makeBundle({ suffix, displayName: `Empresa ${suffix}`, slug });
    const result = await applyProvision(db, config, bundle, { owner: owner.id });

    assert.equal(result.record.status, "complete");
    assert.equal(result.record.actors.length, 3);
    assert.deepEqual(result.record.actors.map((actor) => actor.role).sort(), ["member", "owner", "owner"]);
    assert.equal(result.record.actors.find((actor) => actor.personId === "owner")?.userId, owner.id);
    assert.equal(await tenants.tenantIdFor(owner.id), slug);
    assert.equal((await tenants.findMembership(owner.id, slug))?.role, "owner");
    assert.equal(seenOwners.has(owner.id), false);
    assert.equal(seenEmails.has(ownerEmail), false);
    seenOwners.add(owner.id);
    seenEmails.add(ownerEmail);
  }

  assert.equal(seenOwners.size, 3);
  assert.equal(seenEmails.size, 3);
});

test("un nombre ya reclamado por otra plantilla no se reasigna", async () => {
  const sameName = makeBundle({
    suffix: "e",
    displayName: "Agencia A",
    slug: "agencia-e",
    templateId: "tpl_eeeeeeeeeeeeeeee",
  });
  await assert.rejects(
    () => applyProvision(db, config, sameName, { owner: ownerId }),
    /NOMBRE_DUPLICADO/,
  );
  const plan = await planProvision(db, sameName);
  assert.equal(plan.blocked, true);
  assert.ok(plan.errors.some((error) => error.code === "NOMBRE_DUPLICADO"));
  assert.equal(await db.get("system", "tenant-membership", "agencia-e"), null);
});

test("la reinstalación verifica la evidencia de activación enlazada", async () => {
  const installation = await readInstallation(db, bundleA.operationKey);
  assert.ok(installation);
  const { tenantId } = installation;
  const personaId = "fractal-test";
  const instanceId = tenantId + ":" + personaId;
  const manifestDigest = "a".repeat(64);
  const identityId = "fractal-test";
  const publicationId = sha256(canonical([identityId, 1, manifestDigest, personaId]));
  const approvalId = "actor-activation:provision-test";
  const receiptId = sha256(canonical(["actor-activation", tenantId, approvalId]));
  const activation = { enabled: true, owners: [ownerId], sopIds: [] };
  const previousDigest = sha256(canonical({ enabled: false, owners: [], sopIds: [] }));
  const approvalDigest = sha256(canonical({
    purpose: "actor-activation", publicationId, manifestDigest, previousDigest, revision: 0, activation,
  }));
  await db.put("system", "persona-instances", {
    id: instanceId, tenantId, personaId, activation,
    persona: {
      id: personaId, displayName: "Fractal Test", role: "Asistente",
      personality: { tone: "Claro" },
      capabilities: { domains: ["operaciones"], scope: "Consulta interna" },
      metadata: { identityId, revision: 1, digest: manifestDigest },
    },
  });
  await db.put(tenantId, "actor-publications", {
    id: publicationId, tenantId, instanceId, manifestDigest,
    approvalId: "publication-test", approvalDigest: "b".repeat(64), authority: "none", state: "disabled",
  });
  await db.put(tenantId, "actor-professional-contexts", {
    id: personaId, tenantId, personaId, identityId, revision: 1, manifestDigest, publicationId, enabled: true,
  });
  await db.put(tenantId, "actor-activation-heads", {
    id: publicationId, revision: 1, stateDigest: sha256(canonical(activation)), receiptId,
  });
  await db.put("system", "vertical-slice-installations", { ...installation, actorPublicationIds: [publicationId] });

  await assert.rejects(applyProvision(db, config, bundleA, { owner: ownerId }), /VIVA_ACTOR_ACTIVATION_RECEIPT_DRIFT/);
  await db.put(tenantId, "actor-activation-receipts", {
    id: receiptId, tenantId, personaId, publicationId, manifestDigest, approvalId, approvalDigest,
    previousDigest, revision: 1, activation,
  });
  assert.deepEqual((await applyProvision(db, config, bundleA, { owner: ownerId })).record.actorPublicationIds, [publicationId]);
});


test("reviewed FRACTAL plan stages, publishes disabled and reinstalls without changing identity", async () => {
  const bundle = makeBundle({ suffix: "fractal", displayName: "Agencia FRACTAL sintética" });
  const tenantId = bundle.template.slug;
  const identityId = "synthetic-fractal";
  const personaId = "synthetic-fractal";
  const source = Buffer.from("synthetic pinned source");
  const blob = createHash("sha1").update("blob " + source.length + "\0").update(source).digest("hex");
  const files = new Map([
    ["identity.json", Buffer.from(JSON.stringify({ personality: { tone: "Claro" } }))],
    ["professional.json", Buffer.from(JSON.stringify({ role: "Asistente", responsibilities: [], domainRefs: [], capabilityRefs: [], sopRefs: [], skillRefs: [] }))],
  ]);
  const manifest = {
    schemaVersion: "1.0", identityId, revision: 1, family: "generic", status: "reviewed", displayName: "FRACTAL sintético", aliases: [],
    provenance: [{ path: "source/persona.json", commit: "a".repeat(40), blob }],
    components: {
      identity: { path: "identity.json", sha256: sha256(files.get("identity.json")!) },
      professional: { path: "professional.json", sha256: sha256(files.get("professional.json")!) },
    },
  };
  const request = { tenantId, identityId, personaId, revision: 1, digest: sha256(canonical(manifest)), assignments: [] };
  const read = async (path: string) => {
    const bytes = files.get(path);
    if (!bytes) throw Error("SYNTHETIC_FILE_MISSING");
    return bytes;
  };
  const readSource = async () => ({ blob, bytes: source });
  const candidate = { manifest, request, read, readSource };
  const plan = await compileActor(manifest, request, read, readSource);
  const id = sha256(canonical([identityId, request.revision, request.digest, personaId]));
  const instanceId = tenantId + ":" + personaId;
  const approvalId = "synthetic-publication-approval";
  const expectedApprovalDigest = sha256(canonical({ purpose: "actor-publication", operationKey: bundle.operationKey, plan }));
  const approvals = { [identityId]: approvalId };
  const assertApproved = async (scope: { tenantId: string; approvalId: string; digest: string }) => {
    assert.deepEqual(scope, { tenantId, approvalId, digest: expectedApprovalDigest });
  };
  // A draft with its own correctly recalculated digest is still not stageable.
  const draft = { ...manifest, status: "draft" };
  await assert.rejects(applyProvision(db, config, bundle, {
    owner: ownerId, actorCandidates: [{ ...candidate, manifest: draft, request: { ...request, digest: sha256(canonical(draft)) } }],
  }), /ACTOR_NOT_REVIEWED/);
  assert.equal(await readInstallation(db, bundle.operationKey), null);
  assert.equal(await db.get("system", "persona-instances", instanceId), null);

  const staged = await applyProvision(db, config, bundle, { owner: ownerId, actorCandidates: [candidate] });
  assert.equal(staged.record.status, "complete");
  assert.ok(await db.get(tenantId, "actor-import-plans", id));
  assert.equal(await db.get("system", "persona-instances", instanceId), null);

  await assert.rejects(applyProvision(db, config, bundle, {
    owner: ownerId, actorCandidates: [candidate], actorPublications: { approvals, assertApproved: async () => { throw Error("SYNTHETIC_DENIED"); } },
  }), /SYNTHETIC_DENIED/);
  assert.equal(await db.get(tenantId, "actor-publications", id), null);
  assert.equal(await db.get("system", "persona-instances", instanceId), null);

  const options = { owner: ownerId, actorCandidates: [candidate], actorPublications: { approvals, assertApproved } };
  const first = await applyProvision(db, config, bundle, options);
  assert.deepEqual(first.record.actorPublicationIds, [id]);
  const instance = await db.get<{ activation: unknown }>("system", "persona-instances", instanceId);
  assert.deepEqual(instance?.activation, { enabled: false, owners: [], sopIds: [] });
  const publication = await db.get<{ authority: string; state: string }>(tenantId, "actor-publications", id);
  assert.equal(publication?.authority, "none");
  assert.equal(publication?.state, "disabled");
  const repeated = await applyProvision(db, config, bundle, options);
  assert.deepEqual(repeated.record.actorPublicationIds, [id]);
  assert.deepEqual(await db.get("system", "persona-instances", instanceId), instance);
  assert.deepEqual(await db.get(tenantId, "actor-publications", id), publication);
  assert.equal(await db.get(tenantId, "actor-activation-heads", id), null);

  // An explicit successor preserves the old proof and requires a separate
  // governed deactivation receipt. Approval callbacks below are test doubles.
  const { publishActorIdentity } = await import("../scripts/lib/viva-actor-publication.ts");
  const { activatePublishedActor } = await import("../scripts/lib/viva-actor-activation.ts");
  const nextManifest = { ...manifest, revision: 2 };
  const nextRequest = { ...request, revision: 2, digest: sha256(canonical(nextManifest)) };
  const nextPlan = await compileActor(nextManifest, nextRequest, read, readSource);
  const nextId = sha256(canonical([identityId, 2, nextRequest.digest, personaId]));
  const operationKey = `actor-revision:${id}:${nextId}`;
  const nextApprovalId = "synthetic-publication-revision-2";
  const next = { manifest: nextManifest, request: nextRequest, read, readSource,
    approvalId: nextApprovalId, operationKey, replacesPublicationId: id };
  await db.put(tenantId, "actor-import-plans", { id: nextId, tenantId, operationKey, plan: nextPlan });
  const approveNext = async (scope: {tenantId:string;approvalId:string;digest:string}) => {
    assert.deepEqual(scope, { tenantId, approvalId: nextApprovalId,
      digest: sha256(canonical({ purpose: "actor-publication", operationKey, plan: nextPlan })) });
  };
  await assert.rejects(publishActorIdentity(db, next, approveNext), /ACTOR_REVISION_PREDECESSOR_PROOF/);
  assert.deepEqual(await db.get("system", "persona-instances", instanceId), instance);
  await activatePublishedActor(db, {tenantId, publicationId:id, approvalId:"synthetic-deactivation",
    enabled:false, owners:[], sopIds:[]}, {
    assertApproved: async () => {}, assertAssignments: async () => {},
  });
  const oldContext = await db.get(tenantId, "actor-professional-contexts", personaId);
  const oldHead = await db.get(tenantId, "actor-activation-heads", id);
  await assert.rejects(publishActorIdentity(db, next, async () => { throw Error("REVISION_DENIED"); }), /REVISION_DENIED/);
  await assert.rejects(publishActorIdentity(db, {...next, replacesPublicationId:"f".repeat(64)}, approveNext), /ACTOR_REVISION_OPERATION_KEY/);
  assert.equal(await db.get(tenantId, "actor-publications", nextId), null);
  const upgraded = await publishActorIdentity(db, next, approveNext);
  assert.equal(upgraded.id, nextId);
  assert.deepEqual(await db.get(tenantId, "actor-professional-context-history", id), {id, context:oldContext, successor:nextId});
  assert.deepEqual(await db.get(tenantId, "actor-publications", id), publication);
  assert.deepEqual(await db.get(tenantId, "actor-activation-heads", id), oldHead);
  assert.equal(await db.get(tenantId, "actor-activation-heads", nextId), null);
  const successor = await db.get<{activation:unknown;persona:{metadata:{revision:number}}}>("system","persona-instances",instanceId);
  assert.equal(successor?.persona.metadata.revision,2);
  assert.deepEqual(successor?.activation,{enabled:false,owners:[],sopIds:[]});
  assert.deepEqual(await publishActorIdentity(db,next,approveNext),upgraded);
});


test("G02.04: check no certifica un registro completo con diario incompleto o procedencia divergente", async () => {
  const bundle = makeBundle({ suffix: "g0204", displayName: "Empresa G0204" });
  const result = await applyProvision(db, config, bundle, { owner: ownerId });
  const record = result.record;
  assert.equal((await checkProvision(db, config, bundle)).ok, true);
  try {
    await db.put("system", "vertical-slice-installations", { ...record, steps: { ...record.steps, actors: false } });
    assert.equal((await checkProvision(db, config, bundle)).ok, false);
    await db.put("system", "vertical-slice-installations", { ...record, templateId: "tpl_foreign_g0204" });
    assert.ok((await checkProvision(db, config, bundle)).problems.some(p => p.includes("instalacion divergente")));
  } finally {
    await db.put("system", "vertical-slice-installations", record);
  }
});


test("G02.05: same version cannot silently change a newly recorded bundle", async () => {
  const bundle = makeBundle({ suffix: "g0205", displayName: "Empresa G0205" });
  const first = await applyProvision(db, config, bundle, { owner: ownerId });
  assert.match(first.record.bundleDigest ?? "", /^[a-f0-9]{64}$/);
  const replay = await applyProvision(db, config, bundle, { owner: ownerId });
  assert.equal(replay.record.bundleDigest, first.record.bundleDigest);
  await assert.rejects(() => applyProvision(db, config, { ...bundle, profile: { ...bundle.profile, offer: "Otra oferta" } }, { owner: ownerId }), /AGNTES_BUNDLE_VERSION_CONTENT_CONFLICT/);
  assert.equal((await readInstallation(db, bundle.operationKey))?.bundleDigest, first.record.bundleDigest);
});


test("G02.06: template upgrades cannot silently change installed human roles or identities", async () => {
  const bundle = makeBundle({ suffix: "g0206", displayName: "Empresa G0206" });
  const first = await applyProvision(db, config, bundle, { owner: ownerId });
  const upgraded = { ...bundle, version: 2 };
  const changedRole: VerticalSliceBundle = { ...upgraded, memberships: upgraded.memberships.map(m => m.role === "member" ? { ...m, role: "admin" } : m) };
  await assert.rejects(() => applyProvision(db, config, changedRole, { owner: ownerId }), /AGNTES_MEMBERSHIP_RECONCILIATION_REQUIRED/);
  const changedEmail = { ...upgraded, persons: upgraded.persons.map((p, i) => i === 0 ? { ...p, email: "replacement@example.test" } : p) };
  await assert.rejects(() => applyProvision(db, config, changedEmail, { owner: ownerId }), /AGNTES_MEMBERSHIP_RECONCILIATION_REQUIRED/);
  assert.deepEqual(await readInstallation(db, bundle.operationKey), first.record);
  const result = await applyProvision(db, config, upgraded, { owner: ownerId });
  assert.equal(result.record.version, 2);
  assert.deepEqual(result.record.actors, first.record.actors);
  assert.equal(result.actorsCreated, 0);
});
