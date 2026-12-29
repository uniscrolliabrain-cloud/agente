// CAPACIDADES_HARNESS_V1 (plano, contrato C1) - arnes comun para los tests de
// capacidades: la app real (createApp + PGlite), un fundador con dos empresas
// y un token por empresa. Sin proveedores externos: si una capacidad llama a
// un proveedor, se simula en el borde (nunca en el motor).
//
// Uso:
//   const h = await arrancar();            // empresas "empresa-a" y "empresa-b"
//   const r = await h.pedir("a", "/api/...", { method: "POST", body: {...} });
//   await h.cerrar();
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore, type Store } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { testConfig } from "../helpers/config.ts";

export type Empresa = "a" | "b";
export const EMPRESAS: Record<Empresa, string> = { a: "empresa-a", b: "empresa-b" };

export interface Arnes {
  db: Store;
  ownerId: string;
  server: Awaited<ReturnType<typeof createApp>>;
  tokens: Record<Empresa, string>;
  pedir(empresa: Empresa, path: string, init?: { method?: string; body?: unknown; headers?: Record<string, string> }): Promise<Response>;
  json<T>(empresa: Empresa, path: string, init?: { method?: string; body?: unknown }): Promise<T>;
  cerrar(): Promise<void>;
}

export interface OpcionesArnes {
  config?: Parameters<typeof testConfig>[0];
  app?: Parameters<typeof createApp>[2];
  // Publicaciones de prueba antes del montaje de la app (no producción).
  preparar?: (db: Store, email: string) => Promise<void>;
  /** PostgreSQL desechable; sin ella, PGlite. */
  databaseUrl?: string;
}
export async function arrancar(options: OpcionesArnes = {}): Promise<Arnes> {
  const directory = await mkdtemp(join(tmpdir(), "agente-capacidades-"));
  const db = await createStore({ dataDir: join(directory, "db"), ...(options.databaseUrl ? { databaseUrl: options.databaseUrl } : {}) });
  const config = testConfig({ ...options.config, dataDir: directory });
  const initial = options.preparar ? undefined : await createApp(db, config, options.app);
  const credenciales = { email: "fundador@capacidades.local", password: "contrasena-larga-9", name: "Fundador" };
  const fundador = await new UserService(db).create({ ...credenciales, role: "user" });
  const tenants = new TenantService(db, config);
  for (const [tenantId, displayName] of [[EMPRESAS.a, "Empresa A"], [EMPRESAS.b, "Empresa B"]])
    await db.put("system", "tenant-membership", { id: tenantId, tenantId, displayName, createdAt: new Date().toISOString() });
  await tenants.setMembership(fundador.id, EMPRESAS.a);
  await tenants.addMembership(fundador.id, EMPRESAS.a, "owner");
  await tenants.addMembership(fundador.id, EMPRESAS.b, "owner");
  await options.preparar?.(db, credenciales.email);
  const server = initial ?? await createApp(db, config, options.app);
  const login = await server.app.request("/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: credenciales.email, password: credenciales.password }),
  });
  assert.equal(login.status, 200, "login del fundador");
  const tokenA = ((await login.json()) as { token: string }).token;
  const cambio = await server.app.request("/api/auth/switch-tenant", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenA}` }, body: JSON.stringify({ tenantId: EMPRESAS.b }),
  });
  assert.equal(cambio.status, 200, "cambio a la empresa B");
  const tokenB = ((await cambio.json()) as { token: string }).token;
  const tokens = { a: tokenA, b: tokenB };
  const pedir: Arnes["pedir"] = async (empresa, path, init = {}) => server.app.request(path, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${tokens[empresa]}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
  });
  return {
    db, ownerId: fundador.id, server, tokens, pedir,
    async json(empresa, path, init) {
      const response = await pedir(empresa, path, init);
      assert.ok(response.status < 300, `${init?.method ?? "GET"} ${path} -> ${response.status} ${await response.clone().text()}`);
      return (await response.json()) as never;
    },
    async cerrar() { await server.agent.stop(); await db.close(); await rm(directory, { recursive: true, force: true }); },
  };
}
