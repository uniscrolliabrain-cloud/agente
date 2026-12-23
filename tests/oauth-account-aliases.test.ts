// OAUTH_ACCOUNT_ALIASES_V1 - dos correos de la misma persona abren una sola cuenta.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { accountAliases, oauthLoginRoutes } from "../apps/server/src/oauth-login.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";

const OTHER = "otro@example.test";

test("los alias mal escritos no se aceptan", () => {
  assert.equal(accountAliases("").size, 0);
  assert.equal(accountAliases(" Otro@Example.test = Main@example.test ").get("otro@example.test"), "main@example.test");
  for (const raw of ["a@x.es", "a@x.es=", "a@x.es=a@x.es", "a@x.es=b@x.es=c@x.es", "a@x.es=b@x.es,a@x.es=c@x.es", "a@x.es=b@x.es,b@x.es=c@x.es"])
    assert.throws(() => accountAliases(raw), /OAUTH_ACCOUNT_ALIASES_INVALID/);
});

test("Google y GitHub llegan a la misma cuenta propietaria y nunca crean otra", { timeout: 60000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), "alias-")), before = { ...process.env }, realFetch = globalThis.fetch;
  Object.assign(process.env, { GOOGLE_CLIENT_ID: "g", GOOGLE_CLIENT_SECRET: "gs", GITHUB_CLIENT_ID: "h", GITHUB_CLIENT_SECRET: "hs",
    OAUTH_ALLOWED_EMAILS: `${CANONICAL_OWNER_EMAIL},${OTHER}`, OAUTH_ACCOUNT_ALIASES: `${OTHER}=${CANONICAL_OWNER_EMAIL}` });
  const db = await createStore({ dataDir: join(root, "db") });
  t.after(async () => {
    globalThis.fetch = realFetch;
    for (const k of ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET", "OAUTH_ALLOWED_EMAILS", "OAUTH_ACCOUNT_ALIASES"])
      if (before[k] === undefined) delete process.env[k]; else process.env[k] = before[k];
    await db.close(); await rm(root, { recursive: true, force: true });
  });
  let verified = "";
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.startsWith("https://accounts.google.com/")) return new Response(null, { status: 302, headers: { location: "https://accounts.google.com/signin" } });
    if (url.includes("access_token") || url.includes("/token")) return Response.json({ access_token: "t" });
    if (url.endsWith("/userinfo")) return Response.json({ email: verified, email_verified: true, sub: "1" });
    if (url.endsWith("/user/emails")) return Response.json([{ email: verified, primary: true, verified: true }]);
    if (url.endsWith("api.github.com/user")) return Response.json({ id: 1, login: "x" });
    throw Error(`red no prevista: ${new URL(url).host}`);
  }) as typeof fetch;
  const config = testConfig({ dataDir: root }), users = new UserService(db), tenants = new TenantService(db, config);
  const app = () => oauthLoginRoutes(db, users, config, tenants);
  const login = async (provider: string, email: string) => {
    verified = email;
    const start = await app().request(`/${provider}/start`);
    assert.equal(start.status, 302);
    const state = new URL(start.headers.get("location")!).searchParams.get("state")!;
    const res = await app().request(`/${provider}/callback?code=c&state=${state}`, { headers: { cookie: start.headers.get("set-cookie")!.split(";")[0]! } });
    await res.text();
    return res.status;
  };
  const owners = async () => (await db.list<{ owner: string }>("system", "sessions")).map((s) => s.owner);

  // Sin la cuenta principal, el alias no crea ninguna.
  assert.equal(await login("google", OTHER), 403);
  assert.equal((await users.list()).length, 0);

  const me = await users.create({ email: CANONICAL_OWNER_EMAIL, password: "una-clave-larga-1", name: "Yo", role: "admin" });
  await db.put("system", "tenant-membership", { id: CANONICAL_TENANT_ID, tenantId: CANONICAL_TENANT_ID, adminUserId: me.id, adminEmail: CANONICAL_OWNER_EMAIL });
  await tenants.addMembership(me.id, CANONICAL_TENANT_ID, "owner");
  for (const provider of ["google", "github"]) for (const email of [OTHER, CANONICAL_OWNER_EMAIL]) assert.equal(await login(provider, email), 200, `${provider} ${email}`);
  assert.deepEqual([...new Set(await owners())], [me.id]);
  assert.equal((await owners()).length, 4);
  assert.equal((await users.list()).length, 1);
  assert.equal((await tenants.findMembership(me.id, CANONICAL_TENANT_ID))?.role, "owner");

  // La lista de acceso sigue mandando sobre los dos correos.
  assert.equal(await login("google", "intruso@example.test"), 403);
  process.env.OAUTH_ALLOWED_EMAILS = CANONICAL_OWNER_EMAIL;
  assert.equal(await login("google", OTHER), 403);
  assert.equal((await owners()).length, 4);
});
