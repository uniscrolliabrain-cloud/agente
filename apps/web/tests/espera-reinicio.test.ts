// Comprueba que la app espera sola mientras se reinicia el servidor y no repite lo que cambia algo.
import assert from "node:assert/strict";
import { test } from "node:test";

test("una lectura espera a que la app vuelva; un cambio no se repite", async (t) => {
  const store = new Map<string, string>();
  const g = globalThis as unknown as Record<string, unknown>, before = { localStorage: g.localStorage, fetch: g.fetch };
  g.localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) };
  t.after(() => { Object.assign(g, before); });
  const { apiFetch } = await import("../src/api/client.ts");
  let calls = 0;
  const cloudflare = () => new Response("<html>502</html>", { status: 502, headers: { "Content-Type": "text/html" } });
  g.fetch = async () => ++calls === 1 ? cloudflare() : Response.json({ ok: true });
  assert.deepEqual(await apiFetch("/api/health"), { ok: true });
  assert.equal(calls, 2);
  calls = 0;
  await assert.rejects(apiFetch("/api/health", { method: "POST", body: {} }), /se está actualizando/);
  assert.equal(calls, 1);
  calls = 0;
  g.fetch = async () => { calls++; return Response.json({ error: "Falta configurar" }, { status: 503 }); };
  await assert.rejects(apiFetch("/api/health"), /Falta configurar/);
  assert.equal(calls, 1);
});
