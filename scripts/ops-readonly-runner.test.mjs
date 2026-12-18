import test from "node:test";
import assert from "node:assert/strict";
import { runReadOnly } from "./ops-readonly-runner.mjs";
const trusted = { OPS_RUNNER_ENABLED: "true", GITHUB_REF: "refs/heads/main", GITHUB_REF_PROTECTED: "true", GITHUB_REPOSITORY: "uniscrolliabrain-cloud/agente", DOPPLER_TOKEN: "synthetic-doppler", GITHUB_TOKEN: "synthetic-gh" };
test("branch guard runs before any network or secret access", async () => {
  const x = await runReadOnly("prd", { ...trusted, GITHUB_REF: "refs/heads/feature" }, () => assert.fail("network"));
  assert.equal(x.rows[0].result, "UNTRUSTED_OR_DISABLED");
});
test("Doppler failure prevents provider access", async () => {
  const calls = [];
  const x = await runReadOnly("prd", trusted, async (url, opts) => { calls.push([url, opts]); return new Response("", { status: 403 }); });
  assert.equal(x.rows[0].result, "SCOPE_DENIED"); assert.equal(calls.length, 1);
});
test("only fixed GETs, no prod Fly fallback in dev, results omit provider data", async () => {
  const calls = [];
  const x = await runReadOnly("dev", { ...trusted, OPS_API: "agntiapro-api", OPS_CLOUDFLARE_ZONE_ID: "zone-test" }, async (url, opts) => {
    calls.push([url, opts.method, opts.redirect]);
    if (url.includes("/secret?")) return Response.json({ name: "CLOUDFLARE_API_TOKEN", value: { computed: "synthetic-secret" } });
    if (url.includes("cloudflare")) return Response.json({ success: true, result: { id: "zone-test", raw: "synthetic-secret" } });
    if (url.includes("github")) return Response.json({ full_name: "uniscrolliabrain-cloud/agente" });
    return new Response("synthetic-secret");
  });
  assert.ok(calls.every(([,method,redirect]) => method === "GET" && redirect === "error"));
  assert.equal(x.rows.find(r => r.service === "fly-api").result, "TARGET_NOT_CONFIGURED");
  assert.equal(x.rows.find(r => r.service === "cloudflare-zone").result, "READ_OK");
  assert.equal(x.certifiesWrites, false);
  assert.equal(JSON.stringify(x).includes("synthetic-secret"), false);
});
