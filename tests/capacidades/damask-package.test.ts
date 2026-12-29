import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createDamaskCapabilityPackage, installDamaskCapabilityPackage, resolveDamaskHostPortsFromEnv,
  DAMASK_PACKAGE_NAME, type DamaskFetch, type DamaskHostPorts,
} from "../../apps/server/src/engine/capabilities/damask-package.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

const WS = "ws-principal";
const USER = "usuario-api";
const TOKEN = "editor-token-synthetic-1234";
const editor = { workspaceId: WS, serviceUserId: USER, token: TOKEN, role: "editor" as const };
const viewer = { ...editor, role: "viewer" as const };
const baseCtx = { tenantId: "tenant-a", actorId: "actor-a", idempotencyKey: "claim-1", signal: new AbortController().signal };
const asset = {
  id: "asset-1", workspace_id: WS, original_filename: "contrato.pdf", mime_type: "application/pdf",
  size: 1200, width: null, height: null, tags: ["legal"], version_count: 2, variant_count: 0,
  created_at: "2026-12-29T09:00:00Z", updated_at: "2026-12-29T10:00:00Z",
};
const version = {
  id: "ver-2", version_num: 2, mime_type: "text/plain", size: 11, comment: "segunda",
  created_by: { id: USER, name: "API" }, created_at: "2026-12-29T10:00:00Z", is_current: true,
  variant_count: 0, thumbnail_url: "/api/v1/assets/asset-1/versions/ver-2/thumb",
};

function stub(options: {
  binding?: typeof editor | typeof viewer;
  me?: unknown;
  reply?: (info: { method: string; path: string; query: string; body: unknown; url: URL }) => Response | unknown;
} = {}) {
  const calls: Array<{ url: URL; method: string; init: RequestInit }> = [];
  const fetchImpl: DamaskFetch = async (url, init) => {
    calls.push({ url, method: init.method ?? "GET", init });
    if (url.pathname === "/api/v1/workspace/me")
      return new Response(JSON.stringify(options.me !== undefined ? options.me : { workspace: { id: WS }, user: { id: USER }, role: "editor" }), { status: 200 });
    const out = options.reply?.({ method: init.method ?? "GET", path: url.pathname, query: url.search, body: init.body, url });
    if (out instanceof Response) return out;
    if (out !== undefined) return new Response(JSON.stringify(out), { status: 200 });
    if (url.pathname === "/api/v1/assets" && (init.method ?? "GET") === "GET")
      return new Response(JSON.stringify({ assets: [asset], next_cursor: "sig" }), { status: 200 });
    if (url.pathname === "/api/v1/assets/asset-1" && (init.method ?? "GET") === "GET")
      return new Response(JSON.stringify(asset), { status: 200 });
    if (url.pathname === "/api/v1/assets/asset-1/versions" && (init.method ?? "GET") === "GET")
      return new Response(JSON.stringify([version]), { status: 200 });
    if (url.pathname.endsWith("/thumb"))
      return new Response(new Uint8Array([0xff, 0xd8, 0xff]), { status: 200, headers: { "Content-Type": "image/jpeg" } });
    if (url.pathname === "/api/v1/assets/asset-1/versions/ver-1/file" || url.pathname === "/api/v1/assets/asset-1/file")
      return new Response(new TextEncoder().encode("hola damask"), { status: 200, headers: { "Content-Type": "application/pdf" } });
    if (url.pathname === "/api/v1/assets" && init.method === "POST")
      return new Response(JSON.stringify({ asset: { ...asset, id: "asset-nuevo" }, version }), { status: 201 });
    if (url.pathname === "/api/v1/assets/asset-1/versions" && init.method === "POST")
      return new Response(JSON.stringify({ version, asset }), { status: 201 });
    if (url.pathname === "/api/v1/assets/asset-1/versions/ver-1/restore" && init.method === "POST")
      return new Response(JSON.stringify({ version: { ...version, id: "ver-1", version_num: 1, is_current: true }, asset }), { status: 200 });
    return new Response(JSON.stringify({ error: "not_found" }), { status: 404 });
  };
  const ports: DamaskHostPorts = { baseUrl: "https://damask.invalid", bindings: { "tenant-a": options.binding ?? editor }, fetchImpl };
  return { pkg: createDamaskCapabilityPackage(ports), calls, ports };
}

const uploadInput = { assetId: "asset-1", filename: "nota.txt", mimeType: "text/plain", content_base64: Buffer.from("hola damask").toString("base64"), comment: "segunda" };
const formFile = (body: unknown) => (body as FormData).get("file") as File;

test("manifiesto de 9 capacidades: 6 leen y 3 escriben", () => {
  const { pkg } = stub();
  assert.equal(DAMASK_PACKAGE_NAME, "agntia-damask");
  assert.equal(pkg.manifest.packageName, "agntia-damask");
  assert.equal(pkg.manifest.version, "1.1.0");
  assert.equal(pkg.manifest.origin, "agntia-damask");
  assert.equal(pkg.manifest.contractVersion, 1);
  assert.deepEqual(pkg.manifest.capabilities.map(c => c.id), Object.keys(pkg.executors));
  assert.equal(pkg.manifest.capabilities.length, 9);
  const writes = pkg.manifest.capabilities.filter(c => c.sideEffects.some(e => e.kind === "write"));
  assert.deepEqual(writes.map(c => c.id), ["damask.version.upload", "damask.version.restore", "damask.asset.create"]);
  assert.ok(writes.every(c => c.actionType === "Write" && c.risk === "medium"));
  assert.ok(pkg.manifest.capabilities.filter(c => !writes.includes(c)).every(c => c.actionType === "Read"));
  assert.ok(pkg.manifest.capabilities.every(c => c.kind === "tool" && c.requiresApproval === false && c.family === "DOCUMENTS"));
});

test("lista archivos con la consulta y la credencial del vinculo", async () => {
  const { pkg, calls } = stub();
  const result = await pkg.executors["damask.asset.list"]!( { limit: 10, q: "contrato", tags: ["legal", "2026"], projectId: "proj-1" }, baseCtx);
  assert.equal(calls.length, 2);
  assert.equal(calls[0]!.url.pathname, "/api/v1/workspace/me");
  assert.match(calls[1]!.url.pathname, /^\/api\/v1\/assets$/);
  assert.equal(calls[1]!.url.search, "?limit=10&q=contrato&project_id=proj-1&tags=legal%2C2026");
  assert.equal((calls[1]!.init.headers as Record<string, string>).Authorization, "Bearer " + TOKEN);
  assert.equal(calls[1]!.init.redirect, "error");
  assert.ok(calls[1]!.init.signal instanceof AbortSignal);
  const out = (result as { output: { workspace_id: string; assets: unknown[]; next_cursor: string | null } }).output;
  assert.equal(out.workspace_id, WS);
  assert.equal(out.next_cursor, "sig");
  assert.deepEqual(out.assets, [{
    id: "asset-1", workspace_id: WS, original_filename: "contrato.pdf", mime_type: "application/pdf",
    size: 1200, width: null, height: null, tags: ["legal"], version_count: 2, variant_count: 0,
    created_at: "2026-12-29T09:00:00Z", updated_at: "2026-12-29T10:00:00Z",
  }]);
});

test("lee ficha, versiones y miniatura del archivo", async () => {
  const { pkg, calls } = stub();
  const got = await pkg.executors["damask.asset.get"]!({ assetId: "asset-1" }, baseCtx) as { output: { asset: { id: string } } };
  assert.equal(got.output.asset.id, "asset-1");
  const versions = await pkg.executors["damask.version.list"]!({ assetId: "asset-1" }, baseCtx) as { output: { asset_id: string; versions: Array<{ id: string; thumbnail_available: boolean }> } };
  assert.equal(versions.output.asset_id, "asset-1");
  const { thumbnail_url: _thumbnailUrl, ...versionWithoutUrl } = version;
  assert.deepEqual(versions.output.versions, [{ ...versionWithoutUrl, thumbnail_available: true }]);
  const thumb = await pkg.executors["damask.thumbnail.get"]!({ assetId: "asset-1", versionId: "ver-2" }, baseCtx) as { output: { content_type: string; base64: string; size: number } };
  assert.equal(thumb.output.content_type, "image/jpeg");
  assert.equal(thumb.output.base64, Buffer.from([0xff, 0xd8, 0xff]).toString("base64"));
  assert.equal(thumb.output.size, 3);
  assert.ok(calls.some(c => c.url.pathname === "/api/v1/assets/asset-1/versions/ver-2/thumb"));
});

test("la credencial y las respuestas deben ser del espacio de trabajo vinculado", async () => {
  for (const me of [
    { workspace: { id: "otro" }, user: { id: USER }, role: "editor" },
    { workspace: { id: WS }, user: { id: "otro" }, role: "editor" },
    { workspace: { id: WS }, user: { id: USER }, role: "superadmin" },
    null,
  ]) {
    const { pkg, calls } = stub({ me });
    await assert.rejects(pkg.executors["damask.asset.list"]!({}, baseCtx), /DAMASK_CREDENTIAL_SCOPE_DENIED/);
    assert.equal(calls.length, 1);
  }
  const { pkg } = stub({ reply: () => ({ ...asset, workspace_id: "otro" }) });
  await assert.rejects(pkg.executors["damask.asset.get"]!({ assetId: "asset-1" }, baseCtx), /DAMASK_RESPONSE_SCOPE_DENIED/);
});

test("escribe una version nueva por multipart y confirma el efecto", async () => {
  const { pkg, calls } = stub();
  const result = await pkg.executors["damask.version.upload"]!(uploadInput, baseCtx) as {
    output: { asset: { id: string; workspace_id: string }; version: { id: string } }; outcome?: string; externalRef?: string;
  };
  assert.equal(result.outcome, "confirmed");
  assert.equal(result.externalRef, "ver-2");
  assert.equal(result.output.asset.workspace_id, WS);
  const post = calls.find(c => c.method === "POST")!;
  assert.equal(post.url.pathname, "/api/v1/assets/asset-1/versions");
  assert.ok(post.init.body instanceof FormData);
  const form = post.init.body as FormData;
  const file = form.get("file") as File;
  assert.equal(file.name, "nota.txt");
  assert.equal(file.type, "text/plain");
  assert.equal(await file.text(), "hola damask");
  assert.equal(form.get("comment"), "segunda");
  assert.equal((post.init.headers as Record<string, string>).Authorization, "Bearer " + TOKEN);
  assert.equal((post.init.headers as Record<string, string>)["Content-Type"], undefined);
});

test("un vinculo viewer no escribe y falla cerrado sin red", async () => {
  for (const id of ["damask.version.upload", "damask.version.restore", "damask.asset.create"]) {
    const { pkg, calls } = stub({ binding: viewer });
    const input = id === "damask.version.upload" ? uploadInput
      : id === "damask.asset.create" ? { filename: "nota.txt", content_base64: uploadInput.content_base64 }
      : { assetId: "asset-1", versionId: "ver-1" };
    await assert.rejects(pkg.executors[id]!(input, baseCtx), /DAMASK_WRITE_ROLE_REQUIRED/);
    assert.equal(calls.length, 0);
  }
});

test("restaura una version anterior sin borrar nada", async () => {
  const { pkg, calls } = stub();
  const result = await pkg.executors["damask.version.restore"]!({ assetId: "asset-1", versionId: "ver-1" }, baseCtx) as {
    output: { version: { id: string; version_num: number; is_current: boolean } }; outcome?: string; externalRef?: string;
  };
  assert.equal(result.outcome, "confirmed");
  assert.equal(result.externalRef, "ver-1");
  assert.equal(result.output.version.is_current, true);
  const post = calls.find(c => c.method === "POST")!;
  assert.equal(post.url.pathname, "/api/v1/assets/asset-1/versions/ver-1/restore");
  assert.equal(post.init.body, undefined);
});

test("da de alta un archivo nuevo y descarga una version concreta", async () => {
  const { pkg, calls } = stub();
  const created = await pkg.executors["damask.asset.create"]!({
    filename: "contrato.pdf", mimeType: "application/pdf", content_base64: Buffer.from("hola damask").toString("base64"), comment: "Drive",
  }, baseCtx) as { output: { asset: { id: string; workspace_id: string } }; outcome?: string; externalRef?: string };
  assert.equal(created.outcome, "confirmed");
  assert.equal(created.externalRef, "asset-nuevo");
  assert.equal(created.output.asset.workspace_id, WS);
  const post = calls.find(c => c.method === "POST")!;
  assert.equal(post.url.pathname, "/api/v1/assets");
  assert.equal(formFile(post.init.body as FormData).name, "contrato.pdf");
  const file = await pkg.executors["damask.version.file"]!({ assetId: "asset-1", versionId: "ver-1" }, baseCtx) as { output: { base64: string; size: number; content_type: string } };
  assert.equal(Buffer.from(file.output.base64, "base64").toString(), "hola damask");
  assert.equal(file.output.content_type, "application/pdf");
  assert.ok(calls.some(c => c.url.pathname === "/api/v1/assets/asset-1/versions/ver-1/file"));
});

test("la lectura de escaneos exige lector y solo acepta imagen o PDF", async () => {
  const { pkg, calls } = stub();
  await assert.rejects(pkg.executors["damask.asset.text"]!({ assetId: "asset-1" }, baseCtx), /DAMASK_SCAN_READER_REQUIRED/);
  assert.equal(calls.length, 2);
  const seen: string[] = [];
  const withScan = stub();
  const ports = { ...withScan.ports, scan: { read: async (_t: string, _b: Uint8Array, mime: string) => { seen.push(mime); return { text: "texto leido", model: "gemini-2.5-flash" }; } } };
  const { createDamaskCapabilityPackage } = await import("../../apps/server/src/engine/capabilities/damask-package.ts");
  const scanPkg = createDamaskCapabilityPackage(ports);
  const read = await scanPkg.executors["damask.asset.text"]!({ assetId: "asset-1" }, baseCtx) as { output: { text: string; model: string; mime_type: string } };
  assert.equal(read.output.text, "texto leido");
  assert.equal(read.output.mime_type, "application/pdf");
  assert.deepEqual(seen, ["application/pdf"]);
});

test("rechaza entradas invalidas, claves peligrosas, tamanio y contexto", async () => {
  const { pkg, calls } = stub();
  const exec = pkg.executors["damask.asset.get"]!;
  await assert.rejects(exec([], baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(exec(null, baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(exec(JSON.parse('{"__proto__":{"x":1}}'), baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(exec({ assetId: "../otro" }, baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(exec({ assetId: "asset 1" }, baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(exec({ assetId: "asset-1", extra: "x".repeat(100 * 1024) }, baseCtx), /DAMASK_INPUT_TOO_LARGE/);
  await assert.rejects(exec({ assetId: "asset-1" }, { ...baseCtx, idempotencyKey: " " }), /DAMASK_INVALID_CONTEXT/);
  await assert.rejects(exec({ assetId: "asset-1" }, { ...baseCtx, tenantId: "" }), /DAMASK_INVALID_CONTEXT/);
  const aborted = new AbortController(); aborted.abort();
  await assert.rejects(exec({ assetId: "asset-1" }, { ...baseCtx, signal: aborted.signal }));
  const up = pkg.executors["damask.version.upload"]!;
  await assert.rejects(up({ ...uploadInput, filename: "a/b.txt" }, baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(up({ ...uploadInput, content_base64: "no es base64!" }, baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(up({ ...uploadInput, comment: "x".repeat(501) }, baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(up({ ...uploadInput, content_base64: Buffer.alloc(9 * 1024 * 1024).toString("base64") }, baseCtx), /DAMASK_INPUT_TOO_LARGE/);
  await assert.rejects(pkg.executors["damask.asset.list"]!({ limit: 51 }, baseCtx), /DAMASK_INVALID_INPUT/);
  await assert.rejects(pkg.executors["damask.asset.list"]!({}, { ...baseCtx, tenantId: "tenant-b" }), /DAMASK_WORKSPACE_BINDING_REQUIRED/);
  assert.equal(calls.length, 0);
});

test("rechaza miniatura que no es imagen y errores sin token", async () => {
  const notImage = stub({ reply: () => new Response("texto", { status: 200, headers: { "Content-Type": "text/html" } }) });
  await assert.rejects(notImage.pkg.executors["damask.thumbnail.get"]!({ assetId: "asset-1" }, baseCtx), /DAMASK_RESPONSE_INVALID/);
  const down = stub({ reply: ({ path }) => path === "/api/v1/workspace/me" ? undefined : new Response("{}", { status: 503 }) });
  await assert.rejects(down.pkg.executors["damask.asset.get"]!({ assetId: "asset-1" }, baseCtx), err => {
    assert.match(String(err), /DAMASK_HTTP_503/);
    assert.ok(!String(err).includes(TOKEN));
    return true;
  });
  const wrong = stub({ me: { workspace: { id: "otro" }, user: { id: USER }, role: "editor" } });
  await assert.rejects(wrong.pkg.executors["damask.asset.get"]!({ assetId: "asset-1" }, baseCtx), err => {
    assert.ok(!String(err).includes(TOKEN));
    return true;
  });
  const uploadDown = stub({ reply: ({ path, method }) => method === "POST" && path.endsWith("/versions") ? new Response("{}", { status: 409 }) : undefined });
  await assert.rejects(uploadDown.pkg.executors["damask.version.upload"]!(uploadInput, baseCtx), /DAMASK_HTTP_409/);
});

test("configuracion confiable: entorno y validacion", () => {
  assert.equal(resolveDamaskHostPortsFromEnv({}), undefined);
  assert.deepEqual(resolveDamaskHostPortsFromEnv({
    DAMASK_URL: "http://127.0.0.1:8010/",
    DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": editor }),
  }), { baseUrl: "http://127.0.0.1:8010/", bindings: { "tenant-a": editor } });
  for (const env of [
    { DAMASK_URL: "http://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": editor }) },
    { DAMASK_URL: "https://user:pass@damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": editor }) },
    { DAMASK_URL: "https://damask.example/api", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": editor }) },
    { DAMASK_URL: "https://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: "{" },
    { DAMASK_URL: "https://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: "{}" },
    { DAMASK_URL: "https://damask.example" },
    { DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": editor }) },
    { DAMASK_URL: "https://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "*": editor }) },
    { DAMASK_URL: "https://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": { ...editor, role: "owner" } }) },
    { DAMASK_URL: "https://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": { ...editor, role: undefined } }) },
    { DAMASK_URL: "https://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": { ...editor, workspaceId: "../x" } }) },
    { DAMASK_URL: "https://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": { ...editor, token: "corto" } }) },
    { DAMASK_URL: "https://damask.example", DAMASK_CAPABILITY_BINDINGS_JSON: JSON.stringify({ "tenant-a": { ...editor, tenantId: "x" } }) },
  ]) assert.throws(() => resolveDamaskHostPortsFromEnv(env), /DAMASK_HOST_CONFIG_INVALID/);
});

test("instalador nativo acepta su pin y registra las 9 capacidades", async () => {
  const { pkg, ports } = stub();
  const pin = { packageName: "agntia-damask", version: "1.1.0", origin: "agntia-damask", manifestDigest: digest(pkg.manifest) };
  const registry = new CapabilityRegistry();
  const executors = new Map();
  const ids = await installDamaskCapabilityPackage({ registry, executors }, pin, ports);
  assert.deepEqual(ids, [
    "damask.asset.create", "damask.asset.get", "damask.asset.list", "damask.asset.text",
    "damask.thumbnail.get", "damask.version.file", "damask.version.list",
    "damask.version.restore", "damask.version.upload",
  ]);
  assert.equal(executors.size, 9);
  assert.equal((await registry.list()).length, 9);
  await assert.rejects(installDamaskCapabilityPackage({ registry, executors }, pin, ports), /PACKAGE_EXECUTOR_COLLISION/);
  const fresh = () => ({ registry: new CapabilityRegistry(), executors: new Map() });
  await assert.rejects(installDamaskCapabilityPackage(fresh(), { ...pin, version: "9.9.9" }, ports), /DAMASK_PIN_IDENTITY_MISMATCH/);
  await assert.rejects(installDamaskCapabilityPackage(fresh(), { ...pin, origin: "otro" }, ports), /DAMASK_PIN_IDENTITY_MISMATCH/);
  await assert.rejects(installDamaskCapabilityPackage(fresh(), { ...pin, artifactDigest: "c".repeat(64) }, ports), /DAMASK_NATIVE_ARTIFACT_UNSUPPORTED/);
  await assert.rejects(installDamaskCapabilityPackage(fresh(), { ...pin, manifestDigest: "c".repeat(64) }, ports), /PACKAGE_DIGEST_MISMATCH/);
  const previousUrl = process.env.DAMASK_URL;
  const previousBindings = process.env.DAMASK_CAPABILITY_BINDINGS_JSON;
  delete process.env.DAMASK_URL;
  delete process.env.DAMASK_CAPABILITY_BINDINGS_JSON;
  try {
    await assert.rejects(installDamaskCapabilityPackage(fresh(), pin), /DAMASK_TRUSTED_HOST_PORTS_REQUIRED/);
    process.env.DAMASK_URL = "https://damask.invalid";
    process.env.DAMASK_CAPABILITY_BINDINGS_JSON = JSON.stringify({ "tenant-a": editor });
    const installed = await installDamaskCapabilityPackage(fresh(), pin);
    assert.equal(installed.length, 9);
  } finally {
    if (previousUrl === undefined) delete process.env.DAMASK_URL; else process.env.DAMASK_URL = previousUrl;
    if (previousBindings === undefined) delete process.env.DAMASK_CAPABILITY_BINDINGS_JSON;
    else process.env.DAMASK_CAPABILITY_BINDINGS_JSON = previousBindings;
  }
});

test("el instalador registrado reconoce agntia-damask", async () => {
  const { buildCapabilityInstallations } = await import("../../apps/server/src/capability-installations.ts");
  const { pkg } = stub();
  const pin = { packageName: "agntia-damask", version: "1.1.0", origin: "agntia-damask", manifestDigest: digest(pkg.manifest) };
  const [installation] = buildCapabilityInstallations(JSON.stringify([pin]));
  assert.equal(installation?.packageName, "agntia-damask");
  const { ports } = stub();
  const installed = await installation!.install({ registry: new CapabilityRegistry(), executors: new Map(), damask: ports });
  assert.equal(installed.length, 9);
  const [bad] = buildCapabilityInstallations(JSON.stringify([{ ...pin, manifestDigest: "c".repeat(64) }]));
  await assert.rejects(bad!.install({ registry: new CapabilityRegistry(), executors: new Map(), damask: ports }), /PACKAGE_DIGEST_MISMATCH/);
});
