// Monta una empresa de prueba con tres personas, otra de fuera, sus sesiones y una IA que responde lo que se le diga.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createAuth } from "../../apps/server/src/auth.ts";
import { bindCanonicalOwner, CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID } from "../../apps/server/src/canonical-owner.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { testConfig } from "./config.ts";

export async function setup(t: TestContext) {
  const dataDir = await mkdtemp(join(tmpdir(), "espacio-")), before = process.env.MAIL_DOMAIN; process.env.MAIL_DOMAIN = "agntia.example";
  const config = testConfig({ dataDir, mode: "live", accessKey: "test-access-key" }), db = await createStore({ dataDir }), users = new UserService(db), tenants = new TenantService(db, config);
  const add = (email: string, name: string, role: "admin" | "user") => users.create({ email, name, password: "test-password", role });
  const boss = await add(CANONICAL_OWNER_EMAIL, "Alfonso", "admin"), eva = await add("eva@example.test", "Eva", "user"), tom = await add("tom@example.test", "Tom", "user"), out = await add("fuera@example.test", "Fuera", "user");
  await bindCanonicalOwner(db, tenants, boss);
  for (const u of [eva, tom]) { await tenants.addMembership(u.id, CANONICAL_TENANT_ID, "member"); await tenants.setMembership(u.id, CANONICAL_TENANT_ID); }
  await tenants.addMembership(out.id, "otra-empresa", "owner"); await tenants.setMembership(out.id, "otra-empresa");
  const ai: { asked: { system: string; user: string }[]; answer: string } = { asked: [], answer: "" };
  const server = await createApp(db, config, { mailComplete: async (i: { system: string; user: string }) => { ai.asked.push(i); return ai.answer; }, driveKeepFree: 0 } as Parameters<typeof createApp>[2]);
  t.after(async () => { if (before === undefined) delete process.env.MAIL_DOMAIN; else process.env.MAIL_DOMAIN = before; await server.agent.stop(); await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const auth = await createAuth(db, config), tokens = new Map<string, string>();
  for (const u of [boss, eva, tom, out]) tokens.set(u.id, (await auth.session(config.accessKey, u.id)).token);
  const raw = (token: string | null, method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => server.app.request(path, { method, headers: { ...(token ? { authorization: "Bearer " + token } : {}), ...(body !== undefined && !(body instanceof Uint8Array) ? { "content-type": "application/json" } : {}), ...headers }, ...(body === undefined ? {} : { body: body instanceof Uint8Array ? new Uint8Array(body) : JSON.stringify(body) }) });
  const send = async (token: string | null, method: string, path: string, body?: unknown, headers?: Record<string, string>) => { const r = await raw(token, method, path, body, headers), text = await r.text(); let json: any; try { json = JSON.parse(text); } catch { json = text; } return { status: r.status, json, headers: r.headers }; };
  const call = (who: { id: string } | null, method: string, path: string, body?: unknown, headers?: Record<string, string>) => send(who && tokens.get(who.id)!, method, path, body, headers);
  const upload = async (who: { id: string }, nombre: string, bytes: Uint8Array, carpeta: string | null = null) => { const s = await call(who, "POST", "/api/drive/subidas", { nombre, carpeta, tamano: bytes.length }); assert.equal(s.status, 201, JSON.stringify(s.json)); await call(who, "PUT", `/api/drive/subidas/${s.json.id}?desde=0`, bytes); const f = await call(who, "POST", `/api/drive/subidas/${s.json.id}/fin`); assert.equal(f.status, 201, JSON.stringify(f.json)); return f.json; };
  return { boss, eva, tom, out, call, send, upload, ai, db, users, dataDir, tokens, auth, config, server };
}
