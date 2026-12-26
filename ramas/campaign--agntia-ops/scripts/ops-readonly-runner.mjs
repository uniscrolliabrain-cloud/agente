// Read-only operator runner. Only run from a protected, reviewed main ref.
// No CLI login, no general shell, no secret values in stdout/receipt.
import { pathToFileURL } from "node:url";
const repo = "uniscrolliabrain-cloud/agente";
const configs = new Set(["dev", "stg", "prd"]);
const slug = v => typeof v === "string" && /^[A-Za-z0-9._-]{1,150}$/.test(v);
const enc = encodeURIComponent;
const fallbackProd = { API: "agntiapro-api", WORKER: "agntiapro-worker", VERCEL: "prj_PD4XNpaFrEAVaxCHMf0OusaPeOsB" };
const safeStatus = status => status >= 200 && status < 300 ? "READ_OK" :
  ({ 401: "AUTH_FAILED", 403: "SCOPE_DENIED", 404: "RESOURCE_NOT_FOUND", 429: "RATE_LIMITED" }[status] || "HTTP_FAILED");
const noSecrets = (service, result, http) => ({ service, result, ...(http ? { http } : {}) });

export async function runReadOnly(config, env, fetcher = fetch) {
  if (!configs.has(config)) throw Error("INVALID_ENVIRONMENT");
  const rows = [];
  const receipt = () => ({ schemaVersion: 1, environment: config, mode: "read-only", certifiesWrites: false, rows });
  if (env.OPS_RUNNER_ENABLED !== "true" || env.GITHUB_REF !== "refs/heads/main" || env.GITHUB_REF_PROTECTED !== "true" || env.GITHUB_REPOSITORY !== repo) {
    rows.push(noSecrets("runner", "UNTRUSTED_OR_DISABLED")); return receipt();
  }
  async function get(url, token, json = false) {
    try {
      const r = await fetcher(url, { method: "GET", headers: { Accept: "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
        redirect: "error", signal: AbortSignal.timeout(12000) });
      const result = safeStatus(r.status);
      if (json && result === "READ_OK") return { result, http: r.status, data: await r.json() };
      await r.body?.cancel(); return { result, http: r.status };
    } catch { return { result: "NETWORK_OR_RESPONSE_ERROR" }; }
  }
  const add = (service, r) => rows.push(noSecrets(service, r.result, r.http));
  if (!env.DOPPLER_TOKEN) { rows.push(noSecrets("doppler", "MISSING_TOKEN")); return receipt(); }
  const dopplerBase = "https://api.doppler.com/v3/configs/config/";
  const query = "?project=agntiapro&config=" + enc(config);
  const names = await get(dopplerBase + "secrets/names" + query + "&include_dynamic_secrets=false", env.DOPPLER_TOKEN);
  add("doppler", names);
  if (names.result !== "READ_OK") return receipt();
  const allowedSecrets = new Set(["FLY_API_TOKEN", "FLY_WORKER_API_TOKEN", "VERCEL_TOKEN", "GRAFANA_SERVICE_ACCOUNT_TOKEN", "SENTRY_AUTH_TOKEN", "CLOUDFLARE_API_TOKEN", "SUPABASE_ACCESS_TOKEN", "NEON_API_KEY"]);
  const cache = new Map();
  async function secret(key) {
    if (!allowedSecrets.has(key)) throw Error("SECRET_NOT_ALLOWED");
    if (cache.has(key)) return cache.get(key);
    const response = await get(dopplerBase + "secret" + query + "&name=" + enc(key), env.DOPPLER_TOKEN, true);
    const value = response.data?.value?.computed;
    const result = typeof value === "string" && value.trim() && response.data?.name === key ? { token: value } : { result: response.result === "READ_OK" ? "SECRET_NOT_AVAILABLE" : response.result };
    cache.set(key, result);
    return result;
  }
  async function probe(service, url, key, verify) {
    if (!url) { rows.push(noSecrets(service, "TARGET_NOT_CONFIGURED")); return; }
    const token = key === "GITHUB_TOKEN" || key === "GOOGLE_CLOUD_ACCESS_TOKEN" ? { token: env[key] } : await secret(key);
    if (!token.token) { rows.push(noSecrets(service, token.result ?? "MISSING_TOKEN")); return; }
    const response = await get(url, token.token, Boolean(verify));
    if (response.result === "READ_OK" && verify && !verify(response.data)) response.result = "RESOURCE_MISMATCH";
    add(service, response);
  }
  const target = (kind) => env["OPS_" + kind] || (config === "prd" ? fallbackProd[kind] : undefined);
  const flyTarget = kind => {
    const name = target(kind);
    return slug(name) && (config === "prd" || !Object.values(fallbackProd).includes(name)) ? "https://api.machines.dev/v1/apps/" + enc(name) : null;
  };
  await probe("github-repo", "https://api.github.com/repos/" + repo, "GITHUB_TOKEN", x => x?.full_name === repo);
  await probe("fly-api", flyTarget("API"), "FLY_API_TOKEN", x => x?.name === target("API"));
  // Separate worker token preferred when configured; existing shared token is still limited to GET.
  const workerKey = env.OPS_FLY_WORKER_SEPARATE_TOKEN === "true" ? "FLY_WORKER_API_TOKEN" : "FLY_API_TOKEN";
  await probe("fly-worker", flyTarget("WORKER"), workerKey, x => x?.name === target("WORKER"));
  const v = target("VERCEL");
  const org = env.OPS_VERCEL_ORG_ID;
  await probe("vercel", slug(v) && slug(org) && (config === "prd" || v !== fallbackProd.VERCEL) ?
    "https://api.vercel.com/v9/projects/" + enc(v) + "?teamId=" + enc(org) : null, "VERCEL_TOKEN", x => x?.id === v);
  const zone = env.OPS_CLOUDFLARE_ZONE_ID;
  await probe("cloudflare-zone", slug(zone) ? "https://api.cloudflare.com/client/v4/zones/" + enc(zone) : null, "CLOUDFLARE_API_TOKEN", x => x?.success === true && x?.result?.id === zone);
  const supa = env.OPS_SUPABASE_PROJECT_REF;
  await probe("supabase-management", slug(supa) ? "https://api.supabase.com/v1/projects" : null, "SUPABASE_ACCESS_TOKEN", x => Array.isArray(x) && x.some(p => p?.ref === supa || p?.id === supa));
  const neon = env.OPS_NEON_PROJECT_ID;
  await probe("neon-project", slug(neon) ? "https://console.neon.tech/api/v2/projects/" + enc(neon) : null, "NEON_API_KEY", x => x?.project?.id === neon);
  let grafana;
  try { const u = new URL(env.OPS_GRAFANA_ORIGIN); if (u.protocol === "https:" && !u.username && !u.password && u.pathname === "/" && !u.search && !u.hash) grafana = u.origin; } catch {}
  const uid = env.OPS_GRAFANA_DASHBOARD_UID;
  await probe("grafana-dashboard", grafana && slug(uid) ? grafana + "/api/dashboards/uid/" + enc(uid) : null, "GRAFANA_SERVICE_ACCOUNT_TOKEN", x => x?.dashboard?.uid === uid);
  const sentryOrg = env.OPS_SENTRY_ORG, sentryProject = env.OPS_SENTRY_PROJECT;
  await probe("sentry-project", slug(sentryOrg) && slug(sentryProject) ? "https://sentry.io/api/0/projects/" + enc(sentryOrg) + "/" + enc(sentryProject) + "/" : null, "SENTRY_AUTH_TOKEN", x => x?.slug === sentryProject);
  const project = env.OPS_GOOGLE_CLOUD_PROJECT;
  await probe("google-cloud-project", slug(project) ? "https://cloudresourcemanager.googleapis.com/v3/projects/" + enc(project) : null, "GOOGLE_CLOUD_ACCESS_TOKEN", x => x?.projectId === project || x?.name === "projects/" + project);
  return receipt();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await runReadOnly(process.argv[2], process.env);
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.rows.every(r => r.result === "READ_OK") && result.rows.length === 11 ? 0 : 1;
  } catch { console.error("Invalid runner invocation"); process.exitCode = 2; }
}
