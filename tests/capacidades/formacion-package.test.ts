// Paquete C8 nativo agntia-formacion: manifiesto, ejecucion pura, limites de
// entrada, instalador y paridad de archivos con el repo hijo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  createFormacionCapabilityPackage, installFormacionCapabilityPackage,
  FORMACION_CATALOG_DIGEST, FORMACION_CATALOG_VERSION, FORMACION_PACKAGE_NAME,
} from "../../apps/server/src/engine/capabilities/formacion-package.ts";
import {
  createFormacionPackage, FORM_CAPABILITY_IDS, FORM_CONTRACTS, FORM_PACKAGE,
} from "../../apps/server/src/engine/capabilities/formacion-core.ts";
import { FORMACION_FICHAS } from "../../apps/server/src/engine/capabilities/formacion-catalog.generated.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

// Los dos archivos compartidos con agntia-formacion deben ser identicos en
// ambos repos; las dos pruebas llevan los mismos SHA-256.
const FORMACION_CORE_SHA256 = "95c7eaa2d80e7bd40b1c8eaf4f0aa18d06b9173f560367605f3c50d9aa6f9fb7";
const FORMACION_CATALOG_SHA256 = "067b795799f7e541dc385ca107a3e65823d999055127e492693692e73fc36b83";
const FORMACION_MANIFEST_SHA256 = "7049133aef98a2deca5f1ce38fa50691aff734f86f81265f9dd736cd9f716d94";
const FORMACION_CATALOG_DIGEST_ESPERADO = "4b23ae0a19a1676176bf596b6ca5ff7133c832f99a1df409679a6fca004bdd79";

const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const flags = {
  published: false, uploaded: false, sent: false, certificates_issued: false,
  persisted: false, external_side_effects: false,
};
const ctx = { tenantId: "tenant-a", actorId: "actor-a", idempotencyKey: "formacion-1", signal: new AbortController().signal };
const pkg = createFormacionCapabilityPackage();

async function ejecutar(id: string, input: unknown, contexto: unknown = ctx): Promise<Record<string, unknown>> {
  const result = await pkg.executors[id]!(input, contexto as never);
  const output = result.output as {
    capability_id: string; status: string; result: Record<string, unknown>; flags: Record<string, boolean>; notice: string;
  };
  assert.equal(output.capability_id, id);
  assert.equal(output.status, "ok");
  assert.deepEqual(output.flags, flags);
  assert.match(output.notice, /no publica/);
  return output.result;
}

test("manifiesto de 11 capacidades coherente con agntia-formacion", () => {
  const core = readFileSync(new URL("../../apps/server/src/engine/capabilities/formacion-core.ts", import.meta.url));
  const catalog = readFileSync(new URL("../../apps/server/src/engine/capabilities/formacion-catalog.generated.ts", import.meta.url));
  assert.equal(sha256(core), FORMACION_CORE_SHA256);
  assert.equal(sha256(catalog), FORMACION_CATALOG_SHA256);
  assert.equal(FORMACION_CATALOG_VERSION, "1.0.0");
  assert.equal(FORMACION_CATALOG_DIGEST, FORMACION_CATALOG_DIGEST_ESPERADO);
  assert.equal(FORMACION_CATALOG_DIGEST, digest(FORMACION_FICHAS));
  assert.equal(FORMACION_FICHAS.length, 167);
  assert.equal(FORMACION_PACKAGE_NAME, "agntia-formacion");
  assert.equal(pkg.manifest.packageName, "agntia-formacion");
  assert.equal(pkg.manifest.version, "1.0.0");
  assert.equal(pkg.manifest.origin, "agntia-formacion");
  assert.equal(pkg.manifest.contractVersion, 1);
  assert.equal(pkg.manifest.capabilities.length, 11);
  assert.equal(digest(pkg.manifest), FORMACION_MANIFEST_SHA256);
  assert.deepEqual(pkg.manifest.capabilities.map((c) => c.id), [...FORM_CAPABILITY_IDS]);
  assert.deepEqual(pkg.manifest.capabilities.map((c) => c.id), Object.keys(pkg.executors));
  assert.deepEqual(Object.keys(pkg.executors).sort(), [...FORM_CAPABILITY_IDS].sort());
  for (const cap of pkg.manifest.capabilities) {
    assert.equal(cap.kind, "tool");
    assert.equal(cap.requiresApproval, false);
    assert.equal(cap.idempotency, "idempotent");
    assert.equal(cap.risk, "low");
    assert.equal(cap.sideEffects.length, 1);
    assert.equal(cap.sideEffects[0]!.kind, "read");
    assert.equal(cap.sideEffects[0]!.target, "agntia-formacion");
    assert.ok(cap.tags.includes("formacion"));
  }
  assert.deepEqual(FORM_PACKAGE, {
    packageName: "agntia-formacion", version: "1.0.0", contractVersion: 1, origin: "agntia-formacion",
  });
  assert.equal(FORM_CONTRACTS.length, 11);
});

test("ejecuta las 11 capacidades por el contrato y sin efectos", async () => {
  const vistas = new Set<string>();
  const correr = async (id: string, input: unknown) => {
    vistas.add(id);
    return ejecutar(id, input);
  };
  const listado = await correr("formacion.ficha.listar", { area: "fiscal", limite: 5 });
  assert.equal(listado.total, 21);
  assert.equal(listado.devueltas, 5);
  const ficha = await correr("formacion.ficha.obtener", { id: "G-001" });
  assert.equal((ficha.ficha as Record<string, unknown>).titulo, "Ficha resumida de cliente");
  const revision = await correr("formacion.ficha.validar", { id: "O-001" });
  assert.equal(revision.valida, true);
  const borrador = await correr("formacion.guion.borrador", { ficha: "G-001" });
  assert.equal(borrador.borrador, true);
  const guion = borrador.guion as Record<string, unknown>;
  const valido = await correr("formacion.guion.validar", { ficha: "G-001", guion });
  assert.equal(valido.valida, true);
  assert.equal(valido.total_s, 41);
  const plan = await correr("formacion.editor.plan", { guion });
  assert.equal(plan.schema, "reel-editor-payload/1");
  assert.equal((plan.settings as Record<string, unknown>).format, "vertical");
  assert.equal((plan.plan_parcial as { overlays: unknown[] }).overlays.length, 6);
  const objetivo = await correr("formacion.objetivo.proponer", { ficha: "G-001" });
  assert.match(String(objetivo.objetivo_general), /Ficha resumida de cliente/);
  const pistas = await correr("formacion.pistas.dar", { ficha: "G-001", nivel: 2 });
  assert.equal((pistas.pistas as unknown[]).length, 2);
  const rubrica = await correr("formacion.rubrica.proponer", { ficha: "G-001" });
  assert.equal((rubrica.criterios as unknown[]).length, 6);
  const licencias = await correr("formacion.licencias.revisar", {
    medios: [{ tipo: "stock", licencia: "CC0" }, { tipo: "stock", licencia: "CC BY-NC 4.0" }],
  });
  assert.equal(licencias.aptos, 1);
  assert.equal(licencias.rechazados, 1);
  const temario = await correr("formacion.curso.temario", { incluir_odoo: false });
  assert.equal(temario.total_fichas, 90);
  assert.deepEqual([...vistas].sort(), [...FORM_CAPABILITY_IDS].sort());
});

test("rechaza entradas invalidas, claves peligrosas, tamanio y contexto", async () => {
  const rechaza = (id: string, input: unknown, codigo: RegExp, contexto: unknown = ctx) =>
    assert.rejects(pkg.executors[id]!(input, contexto as never), codigo);
  await rechaza("formacion.ficha.listar", [], /FORMACION_INVALID_INPUT/);
  await rechaza("formacion.ficha.listar", null, /FORMACION_INVALID_INPUT/);
  await rechaza("formacion.ficha.listar", JSON.parse('{"__proto__":{"x":1}}'), /FORMACION_INVALID_INPUT/);
  await rechaza("formacion.ficha.listar", { constructor: 1 }, /FORMACION_INVALID_INPUT/);
  await rechaza("formacion.ficha.listar", { area: "otra" }, /FORMACION_INVALID_INPUT/);
  await rechaza("formacion.ficha.listar", { limite: 999 }, /FORMACION_INVALID_INPUT/);
  await rechaza("formacion.ficha.listar", { q: "x".repeat(100 * 1024) }, /FORMACION_INPUT_TOO_LARGE/);
  await rechaza("formacion.ficha.obtener", { id: "G-999" }, /FORMACION_FICHA_NOT_FOUND/);
  await rechaza("formacion.editor.plan", { guion: { schema: "otro" } }, /FORMACION_GUION_INVALIDO/);
  await rechaza("formacion.licencias.revisar", { medios: [] }, /FORMACION_INVALID_INPUT/);
  await rechaza("formacion.ficha.listar", {}, /FORMACION_INVALID_CONTEXT/, { ...ctx, idempotencyKey: " " });
  await rechaza("formacion.ficha.listar", {}, /FORMACION_INVALID_CONTEXT/, { ...ctx, tenantId: "" });
  const abortado = new AbortController();
  abortado.abort();
  await assert.rejects(pkg.executors["formacion.ficha.listar"]!({}, { ...ctx, signal: abortado.signal }));
});

test("composicion pura, determinista y sin mutar el catalogo", async () => {
  const a = createFormacionPackage(FORMACION_FICHAS);
  const b = createFormacionPackage(FORMACION_FICHAS);
  assert.deepEqual(a.manifest, b.manifest);
  assert.equal(digest(a.manifest), digest(b.manifest));
  (a.manifest.capabilities[0] as Record<string, unknown>).name = "Cambiado";
  assert.notEqual((a.manifest.capabilities[0] as Record<string, unknown>).name, (b.manifest.capabilities[0] as Record<string, unknown>).name);
  const primera = await ejecutar("formacion.ficha.obtener", { id: "G-001" });
  (primera.ficha as Record<string, unknown>).titulo = "Cambiado";
  const segunda = await ejecutar("formacion.ficha.obtener", { id: "G-001" });
  assert.equal((segunda.ficha as Record<string, unknown>).titulo, "Ficha resumida de cliente");
});

test("instalador nativo acepta su pin, sin artifactDigest, y registra las 11 capacidades", async () => {
  const pin = {
    packageName: "agntia-formacion", version: "1.0.0", origin: "agntia-formacion",
    manifestDigest: digest(pkg.manifest),
  };
  assert.equal(pin.manifestDigest, FORMACION_MANIFEST_SHA256);
  const registry = new CapabilityRegistry();
  const executors = new Map();
  const ids = await installFormacionCapabilityPackage({ registry, executors }, pin);
  assert.equal(ids.length, 11);
  assert.equal(executors.size, 11);
  assert.equal((await registry.list()).length, 11);
  assert.ok(executors.has("formacion.guion.validar"));
  assert.ok(executors.has("formacion.editor.plan"));
  await assert.rejects(installFormacionCapabilityPackage({ registry, executors }, pin), /PACKAGE_EXECUTOR_COLLISION/);
  const fresh = () => ({ registry: new CapabilityRegistry(), executors: new Map() });
  await assert.rejects(installFormacionCapabilityPackage(fresh(), { ...pin, packageName: "otro" }), /PIN_IDENTITY_MISMATCH/);
  await assert.rejects(installFormacionCapabilityPackage(fresh(), { ...pin, version: "9.9.9" }), /PIN_IDENTITY_MISMATCH/);
  await assert.rejects(installFormacionCapabilityPackage(fresh(), { ...pin, origin: "otro" }), /PIN_IDENTITY_MISMATCH/);
  await assert.rejects(installFormacionCapabilityPackage(fresh(), { ...pin, artifactDigest: "c".repeat(64) }), /NATIVE_ARTIFACT_UNSUPPORTED/);
  await assert.rejects(installFormacionCapabilityPackage(fresh(), { ...pin, manifestDigest: "c".repeat(64) }), /PACKAGE_DIGEST_MISMATCH/);
});
