// CAPACIDADES_ESPACIOS_V1 (A01, C1): preservar las superficies de lectura
// reales y la subida de archivos sin llamadas a proveedores externos.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { arrancar, EMPRESAS, type Arnes } from "./harness.ts";

let h: Arnes;
before(async () => { h = await arrancar(); });
after(async () => { if (h) await h.cerrar(); });

type Documento = { id: string; name: string; mimeType: string; size: number };
type Pagina = { tenantId: string; items: Documento[]; nextCursor: unknown };
test("documentos.subir + documentos.listar: multipart real, metadatos acotados, bytes y aislamiento", async () => {
  // PNG de 1x1; los archivos de imagen no disparan embeddings.
  const bytes = new Uint8Array(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf2sAAAAASUVORK5CYII=", "base64"));
  const form = new FormData();
  form.set("file", new File([bytes], "capacidad-a.png", { type: "image/png" }));
  const uploaded = await h.server.app.request("/api/files", {
    method: "POST", headers: { Authorization: `Bearer ${h.tokens.a}` }, body: form,
  });
  assert.equal(uploaded.status, 201, await uploaded.clone().text());
  const file = (await uploaded.json()) as Documento;
  assert.equal(file.name, "capacidad-a.png");
  assert.equal(file.mimeType, "image/png");
  const a = await h.pedir("a", "/api/documents");
  assert.equal(a.status, 200);
  assert.equal(a.headers.get("cache-control"), "no-store");
  const pa = (await a.json()) as Pagina;
  const pb = await h.json<Pagina>("b", "/api/documents");
  assert.equal(pa.tenantId, EMPRESAS.a);
  assert.equal(pb.tenantId, EMPRESAS.b);
  const own = pa.items.find(x => x.id === file.id);
  assert.ok(own, "el documento subido debe aparecer en su empresa");
  assert.equal(own.name, file.name);
  assert.equal(own.size, bytes.byteLength);
  assert.ok(!Object.hasOwn(own, "url"), "el listado no entrega enlaces firmados");
  assert.ok(!pb.items.some(x => x.id === file.id));
  const read = await h.pedir("a", `/api/files/${file.id}/content`);
  assert.equal(read.status, 200);
  assert.deepEqual(new Uint8Array(await read.arrayBuffer()), bytes);
  const denied = await h.pedir("b", `/api/files/${file.id}/content`);
  assert.equal(denied.status, 404);
});

test("analitica.resumen: incorpora un proyecto real exclusivamente en la empresa activa", async () => {
  const { id } = await h.json<{ id: string }>("a", "/api/projects", {
    method: "POST", body: { name: "Proyecto analítica A01" },
  });
  type Resumen = { tenantId: string; range: string; projects: { id: string }[]; coverage: { kind: string; projects: { scanned: number; limit: number } } };
  const [a, b] = await Promise.all([
    h.json<Resumen>("a", "/api/analytics/overview?range=7d"),
    h.json<Resumen>("b", "/api/analytics/overview?range=90d"),
  ]);
  assert.equal(a.tenantId, EMPRESAS.a);
  assert.equal(b.tenantId, EMPRESAS.b);
  assert.equal(a.range, "7d");
  assert.equal(b.range, "90d");
  assert.ok(a.projects.some(x => x.id === id));
  assert.ok(!b.projects.some(x => x.id === id));
  assert.equal(a.coverage.kind, "bounded-scan");
  assert.ok(a.coverage.projects.scanned >= 1);
  assert.equal(a.coverage.projects.limit, 2000);
});

test("empresa.resumen + empresas.cambiar: el token de cada sesión resuelve su empresa y sus miembros", async () => {
  type Empresa = { tenant: { id: string; name: string }; role: string; members: { role: string; userId: string }[] };
  const a = await h.json<Empresa>("a", "/api/company");
  const b = await h.json<Empresa>("b", "/api/company");
  assert.equal(a.tenant.id, EMPRESAS.a);
  assert.equal(b.tenant.id, EMPRESAS.b);
  assert.equal(a.role, "owner");
  assert.equal(b.role, "owner");
  const ownerA = a.members.find(x => x.role === "owner");
  const ownerB = b.members.find(x => x.role === "owner");
  assert.ok(ownerA && ownerB);
  assert.equal(ownerA.userId, ownerB.userId, "mismo usuario, empresas distintas");
  const mismatch = await h.pedir("a", "/api/company", { headers: { "X-Tenant-Id": EMPRESAS.b } });
  assert.equal(mismatch.status, 403);
});

test("empresa.compilacion: el diagnóstico de publicación es descriptivo y no concede autoridad", async () => {
  type Estado = { tenantId: string; authority: string; publication: { state: string }; activation: string; readiness: string };
  for (const empresa of ["a", "b"] as const) {
    const response = await h.pedir(empresa, "/api/company/compilation-status");
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal(response.headers.get("cache-control"), "no-store");
    const state = (await response.json()) as Estado;
    assert.equal(state.tenantId, EMPRESAS[empresa]);
    assert.equal(state.authority, "none");
    assert.equal(state.publication.state, "unavailable");
    assert.equal(state.activation, "unknown");
    assert.equal(state.readiness, "unknown");
  }
});

test("apps.catalogo: catálogo registrado y detalle real sin afirmar instalación", async () => {
  const response = await h.pedir("a", "/api/workspaces");
  assert.equal(response.status, 200, await response.clone().text());
  assert.equal(response.headers.get("cache-control"), "no-store");
  const catalog = (await response.json()) as { id: string; slug: string; title: string }[];
  assert.ok(catalog.length > 0);
  assert.equal(new Set(catalog.map(x => x.id)).size, catalog.length);
  const entry = catalog[0];
  assert.ok(entry.id && entry.slug && entry.title);
  const detail = await h.json<{ manifest: { id: string; slug: string }; capabilities: string[]; views: string[] }>(
    "a", `/api/workspaces/${encodeURIComponent(entry.id)}`,
  );
  assert.equal(detail.manifest.id, entry.id);
  assert.equal(detail.manifest.slug, entry.slug);
  assert.ok(Array.isArray(detail.capabilities));
  assert.ok(Array.isArray(detail.views));
  assert.equal((await h.server.app.request("/api/workspaces")).status, 401);
});
