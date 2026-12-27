import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createGestoriaCapabilityPackage, installGestoriaCapabilityPackage, resolveGestoriaHostPortsFromEnv,
  GESTORIA_CATALOG_DIGEST, GESTORIA_PACKAGE_NAME, type GestoriaFetch, type GestoriaHostPorts,
} from "../../apps/server/src/engine/capabilities/gestoria-package.ts";
import { GESTORIA_CAPABILITIES } from "../../apps/server/src/engine/capabilities/gestoria-catalog.generated.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

const COMPANY = "a".repeat(32);
const TOKEN = "viewer-token-synthetic-1234";
const binding = { companyId: COMPANY, serviceActorId: "viewer-a", token: TOKEN };
const flags = { official_filing: false, invoice_issuance: false, journal_posting: false, firmado: false, external_side_effects: false, persisted: false };
const baseCtx = { tenantId: "tenant-a", actorId: "actor-a", idempotencyKey: "claim-1", signal: new AbortController().signal };

function stub({ actor = { id: "viewer-a", role: "viewer", companies: [COMPANY] }, status = 200, reply }: {
  actor?: unknown; status?: number;
  reply?: (info: { id: string; body: Record<string, unknown> }) => unknown;
} = {}) {
  const calls: Array<{ url: URL; init: RequestInit }> = [];
  const fetchImpl: GestoriaFetch = async (url, init) => {
    calls.push({ url, init });
    if (url.pathname === "/api/status")
      return new Response(JSON.stringify({ actor }), { status });
    const id = decodeURIComponent(url.pathname.split("/").at(-2) ?? "");
    const body = JSON.parse(String(init.body ?? "{}"));
    return new Response(JSON.stringify(reply ? reply({ id, body }) : {
      company_id: COMPANY, capability_id: id, catalog_version: "1.0.0", status: "ok",
      result: { echo: body }, flags, notice: "prueba",
    }), { status });
  };
  const ports: GestoriaHostPorts = { baseUrl: "https://gestoria.invalid", bindings: { "tenant-a": binding }, fetchImpl };
  return { pkg: createGestoriaCapabilityPackage(ports), calls, ports };
}

test("manifiesto de 167 capacidades coherente con gestoria", () => {
  const { pkg } = stub();
  assert.equal(GESTORIA_CAPABILITIES.length, 167);
  assert.equal(GESTORIA_CATALOG_DIGEST.length, 64);
  assert.equal(GESTORIA_PACKAGE_NAME, "agntia-gestoria");
  assert.equal(pkg.manifest.packageName, "agntia-gestoria");
  assert.equal(pkg.manifest.version, "1.0.0");
  assert.equal(pkg.manifest.origin, "agntia-gestoria");
  assert.equal(pkg.manifest.contractVersion, 1);
  assert.equal(pkg.manifest.capabilities.length, 167);
  assert.deepEqual(pkg.manifest.capabilities.map(c => c.id), Object.keys(pkg.executors));
  assert.deepEqual(pkg.manifest.capabilities.map(c => c.id).sort(), Object.keys(pkg.executors).sort());
  assert.ok(pkg.manifest.capabilities.every(c => c.kind === "tool" && c.requiresApproval === false && c.idempotency === "idempotent"));
  assert.ok(pkg.manifest.capabilities.every(c => c.sideEffects.length === 1 && c.sideEffects[0].kind === "read" && c.sideEffects[0].target === "agntia-gestoria"));
  const verifactu = pkg.manifest.capabilities.filter(c => c.tags.includes("verifactu"));
  assert.equal(verifactu.length, 18);
  assert.ok(verifactu.every(c => c.risk === "high"));
  const odoo = pkg.manifest.capabilities.filter(c => c.tags.includes("requires_odoo"));
  assert.equal(odoo.length, 63);
  assert.ok(odoo.every(c => c.preconditions.length === 1));
});

test("ejecuta contra gestoria scoped con verificacion de credencial y respuesta", async () => {
  const { pkg, calls } = stub();
  const result = await pkg.executors["gestoria.verifactu.huella_alta"]!({ nif_emisor: "89890001K" }, baseCtx);
  assert.deepEqual(result, { output: {
    company_id: COMPANY, capability_id: "gestoria.verifactu.huella_alta", catalog_version: "1.0.0",
    status: "ok", result: { echo: { nif_emisor: "89890001K" } }, flags, notice: "prueba",
  } });
  assert.equal(calls.length, 2);
  assert.equal(calls[0]!.url.pathname, "/api/status");
  assert.equal(calls[0]!.init.method, "GET");
  assert.equal(calls[1]!.url.pathname, `/api/companies/${COMPANY}/capabilities/gestoria.verifactu.huella_alta/run`);
  assert.equal(calls[1]!.init.method, "POST");
  assert.equal(calls[1]!.init.redirect, "error");
  assert.equal(calls[1]!.init.body, JSON.stringify({ nif_emisor: "89890001K" }));
  assert.equal((calls[1]!.init.headers as Record<string, string>).Authorization, "Bearer " + TOKEN);
  assert.equal((calls[1]!.init.headers as Record<string, string>)["Content-Type"], "application/json");
  assert.ok(calls[0]!.init.signal instanceof AbortSignal);
});

test("ejecuta las 167 capacidades por el mismo camino", async () => {
  const { pkg, calls } = stub();
  for (const cap of pkg.manifest.capabilities)
    await pkg.executors[cap.id]!({ filtro: 1 }, baseCtx);
  assert.equal(calls.length, 334);
  assert.equal(calls.filter(c => c.init.method === "POST").length, 167);
});

test("sin vinculacion por tenant falla cerrado antes de red", async () => {
  const { pkg, calls } = stub();
  await assert.rejects(pkg.executors["gestoria.fiscal.calendario"]!({}, { ...baseCtx, tenantId: "tenant-b" }), /COMPANY_BINDING_REQUIRED/);
  assert.equal(calls.length, 0);
});

test("rechaza entradas invalidas, claves peligrosas, tamanio y contexto", async () => {
  const { pkg, calls } = stub();
  const exec = pkg.executors["gestoria.fiscal.calendario"]!;
  await assert.rejects(exec([], baseCtx), /INVALID_INPUT/);
  await assert.rejects(exec(null, baseCtx), /INVALID_INPUT/);
  await assert.rejects(exec(JSON.parse('{"__proto__":{"x":1}}'), baseCtx), /INVALID_INPUT/);
  await assert.rejects(exec({ constructor: 1 }, baseCtx), /INVALID_INPUT/);
  await assert.rejects(exec({ texto: "x".repeat(100 * 1024) }, baseCtx), /INPUT_TOO_LARGE/);
  await assert.rejects(exec({}, { ...baseCtx, idempotencyKey: " " }), /INVALID_CONTEXT/);
  await assert.rejects(exec({}, { ...baseCtx, tenantId: "" }), /INVALID_CONTEXT/);
  const aborted = new AbortController(); aborted.abort();
  await assert.rejects(exec({}, { ...baseCtx, signal: aborted.signal }));
  assert.equal(calls.length, 0);
});

test("rechaza credenciales que no sean viewer de una sola empresa", async () => {
  for (const actor of [
    { id: "viewer-a", role: "owner", companies: [COMPANY] },
    { id: "viewer-a", role: "viewer", companies: ["*"] },
    { id: "viewer-b", role: "viewer", companies: [COMPANY] },
    { id: "viewer-a", role: "viewer", companies: [COMPANY, "b".repeat(32)] },
    null,
  ]) {
    const { pkg, calls } = stub({ actor });
    await assert.rejects(pkg.executors["gestoria.fiscal.calendario"]!({}, baseCtx), /CREDENTIAL_SCOPE_DENIED/);
    assert.equal(calls.length, 1);
  }
});

test("rechaza respuestas de otra empresa, otra capacidad o con efectos", async () => {
  for (const reply of [
    ({ id }: { id: string }) => ({ company_id: "b".repeat(32), capability_id: id, status: "ok", result: {}, flags }),
    ({ id }: { id: string }) => ({ company_id: COMPANY, capability_id: "otra.cosa", status: "ok", result: {}, flags }),
    ({ id }: { id: string }) => ({ company_id: COMPANY, capability_id: id, status: "ok", result: null, flags }),
    ({ id }: { id: string }) => ({ company_id: COMPANY, capability_id: id, status: "ok", result: {}, flags: { ...flags, persisted: true } }),
    ({ id }: { id: string }) => ({ company_id: COMPANY, capability_id: id, status: "ok", result: {}, flags: null }),
  ]) {
    const { pkg } = stub({ reply });
    await assert.rejects(pkg.executors["gestoria.fiscal.calendario"]!({}, baseCtx), /RESPONSE_SCOPE_DENIED|EFFECT_DENIED/);
  }
  for (const status of [503, 424, 404, 401]) {
    const { pkg } = stub({ status });
    await assert.rejects(pkg.executors["odoo.sale.order.list"]!({}, baseCtx), new RegExp("HTTP_" + status));
  }
});

test("los errores no exponen el token", async () => {
  const { pkg } = stub({ status: 503 });
  await assert.rejects(pkg.executors["gestoria.fiscal.calendario"]!({}, baseCtx), err => {
    assert.ok(!String(err).includes(TOKEN));
    return true;
  });
  const wrong = stub({ actor: { id: "otro", role: "viewer", companies: [COMPANY] } });
  await assert.rejects(wrong.pkg.executors["gestoria.fiscal.calendario"]!({}, baseCtx), err => {
    assert.ok(!String(err).includes(TOKEN));
    return true;
  });
});

test("configuracion confiable: entorno y validacion", () => {
  assert.equal(resolveGestoriaHostPortsFromEnv({}), undefined);
  assert.deepEqual(resolveGestoriaHostPortsFromEnv({
    GESTORIA_URL: "http://127.0.0.1:8010/",
    GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": binding }),
  }), { baseUrl: "http://127.0.0.1:8010/", bindings: { "tenant-a": binding } });
  for (const env of [
    { GESTORIA_URL: "http://gestoria.example", GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": binding }) },
    { GESTORIA_URL: "https://user:pass@gestoria.example", GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": binding }) },
    { GESTORIA_URL: "https://gestoria.example/api", GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": binding }) },
    { GESTORIA_URL: "https://gestoria.example", GESTORIA_CAPABILITY_BINDINGS_JSON: "{" },
    { GESTORIA_URL: "https://gestoria.example", GESTORIA_CAPABILITY_BINDINGS_JSON: "{}" },
    { GESTORIA_URL: "https://gestoria.example" },
    { GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": binding }) },
    { GESTORIA_URL: "https://gestoria.example", GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "*": binding }) },
    { GESTORIA_URL: "https://gestoria.example", GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": { ...binding, companyId: "nope" } }) },
    { GESTORIA_URL: "https://gestoria.example", GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": { ...binding, token: "corto" } }) },
    { GESTORIA_URL: "https://gestoria.example", GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": { ...binding, tenantId: "x" } }) },
  ]) assert.throws(() => resolveGestoriaHostPortsFromEnv(env), /GESTORIA_HOST_CONFIG_INVALID/);
});

test("instalador nativo acepta su pin y registra las 167 capacidades", async () => {
  const { pkg, ports } = stub();
  const pin = {
    packageName: "agntia-gestoria", version: "1.0.0", origin: "agntia-gestoria",
    manifestDigest: digest(pkg.manifest),
  };
  const registry = new CapabilityRegistry();
  const executors = new Map();
  const ids = await installGestoriaCapabilityPackage({ registry, executors }, pin, ports);
  assert.equal(ids.length, 167);
  assert.equal(executors.size, 167);
  assert.equal((await registry.list()).length, 167);
  assert.ok(executors.has("gestoria.verifactu.registro_alta"));
  assert.ok(executors.has("odoo.sale.order.list"));
  await assert.rejects(installGestoriaCapabilityPackage({ registry, executors }, pin, ports), /PACKAGE_EXECUTOR_COLLISION/);
  const fresh = () => ({ registry: new CapabilityRegistry(), executors: new Map() });
  await assert.rejects(installGestoriaCapabilityPackage(fresh(), { ...pin, version: "9.9.9" }, ports), /PIN_IDENTITY_MISMATCH/);
  await assert.rejects(installGestoriaCapabilityPackage(fresh(), { ...pin, origin: "otro" }, ports), /PIN_IDENTITY_MISMATCH/);
  await assert.rejects(installGestoriaCapabilityPackage(fresh(), { ...pin, artifactDigest: "c".repeat(64) }, ports), /NATIVE_ARTIFACT_UNSUPPORTED/);
  await assert.rejects(installGestoriaCapabilityPackage(fresh(), { ...pin, manifestDigest: "c".repeat(64) }, ports), /PACKAGE_DIGEST_MISMATCH/);
  const previousUrl = process.env.GESTORIA_URL;
  const previousBindings = process.env.GESTORIA_CAPABILITY_BINDINGS_JSON;
  delete process.env.GESTORIA_URL;
  delete process.env.GESTORIA_CAPABILITY_BINDINGS_JSON;
  try {
    await assert.rejects(installGestoriaCapabilityPackage(fresh(), pin), /TRUSTED_HOST_PORTS_REQUIRED/);
    process.env.GESTORIA_URL = "https://gestoria.invalid";
    process.env.GESTORIA_CAPABILITY_BINDINGS_JSON = JSON.stringify({ "tenant-a": binding });
    const target = fresh();
    const installed = await installGestoriaCapabilityPackage(target, pin);
    assert.equal(installed.length, 167);
  } finally {
    if (previousUrl === undefined) delete process.env.GESTORIA_URL; else process.env.GESTORIA_URL = previousUrl;
    if (previousBindings === undefined) delete process.env.GESTORIA_CAPABILITY_BINDINGS_JSON;
    else process.env.GESTORIA_CAPABILITY_BINDINGS_JSON = previousBindings;
  }
});
