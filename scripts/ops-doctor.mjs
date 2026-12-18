// Agntia Ops: diagnostics only, no mutations or provider payloads in receipts.
// Run inside an approved, isolated operator runner, NOT the model sandbox.
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const configs = new Set(["dev", "stg", "prd"]);
const tools = ["gh", "doppler", "flyctl", "vercel", "wrangler", "supabase", "gcloud"];
const readinessIds = ["fly", "vercel", "grafana-api", "sentry-release", "supabase-auth"];
export function parseArgs(args) {
  const options = args.filter(a => a.startsWith("--env="));
  if (options.length !== 1 || args.some(a => !a.startsWith("--env=") && a !== "--probe") ||
      args.filter(a => a === "--probe").length > 1 || !configs.has(options[0].slice(6))) {
    throw new Error("Usage: node --experimental-strip-types scripts/ops-doctor.mjs --env=dev|stg|prd [--probe]");
  }
  return { config: options[0].slice(6), live: args.includes("--probe") };
}
export function configGuard(config, env) {
  return configs.has(config) && env.DOPPLER_PROJECT === "agntiapro" && env.DOPPLER_CONFIG === config;
}
export function flyGuard(config, name) {
  if (!name) return false;
  return config === "prd" ? ["agntiapro-api", "agntiapro-worker"].includes(name) :
    !["agntiapro-api", "agntiapro-worker"].includes(name);
}
function commandEnv(env) {
  return Object.fromEntries(["PATH", "HOME", "USERPROFILE", "SystemRoot", "TMP", "TEMP", "LANG"].filter(k => env[k]).map(k => [k, env[k]]));
}
function command(executable, args, env, run) {
  // Never include stdout, stderr or arbitrary provider messages.
  try {
    const result = run(executable, args, { env, stdio: "ignore", timeout: 15000, shell: false });
    if (result.error?.code === "ENOENT") return "CLI_MISSING";
    if (result.error?.code === "ETIMEDOUT") return "TIMEOUT";
    return result.status === 0 ? "OK" : "COMMAND_FAILED";
  } catch { return "COMMAND_FAILED"; }
}
export async function doctor(args, env = process.env, run = spawnSync, readinessLoader = () => import("./trans-provider-readiness.mjs")) {
  const { config, live } = parseArgs(args);
  const rows = tools.map(name => ({ service: name, check: "cli-version-command", status: command(name, ["--version"], commandEnv(env), run) }));
  const bound = configGuard(config, env);
  rows.push({ service: "doppler", check: "explicit-project-config", status: bound ? "MATCH" : "CONFIG_MISMATCH" });
  if (live && bound && env.DOPPLER_TOKEN) {
    rows.push({ service: "doppler", check: "secret-names-access", status: command("doppler",
      ["secrets", "--only-names", "--json", "--project", "agntiapro", "--config", config],
      { ...commandEnv(env), DOPPLER_TOKEN: env.DOPPLER_TOKEN }, run) });
  } else rows.push({ service: "doppler", check: "secret-names-access", status: live && bound ? "MISSING_TOKEN" : "NOT_RUN" });
  // An environment mismatch forbids all authenticated probes.
  if (live && bound && rows.at(-1)?.status === "OK") {
    try {
      const { SPECS, probe } = await readinessLoader();
      for (const id of readinessIds) {
        const spec = SPECS.find(item => item.id === id);
        if (!spec) { rows.push({ service: id, check: "provider-read", status: "NOT_IMPLEMENTED" }); continue; }
        if (id === "fly" && !flyGuard(config, env.FLY_APP_NAME)) {
          rows.push({ service: id, check: "provider-read", status: "TARGET_MISMATCH" }); continue;
        }
        const result = await probe(spec, env);
        // Existing readiness probes return classifications; never forward details or values.
        rows.push({ service: id, check: id === "supabase-auth" ? "jwks-only" : "provider-read", status:
          ["probe_pass", "probe_failed", "stub_missing_config", "stub_wiring_pending", "configured_unverified", "invalid_config"].includes(result.status) ? result.status : "PROBE_UNKNOWN" });
      }
    } catch { rows.push({ service: "readiness", check: "provider-read", status: "PROBE_ERROR" }); }
  } else for (const id of readinessIds) rows.push({ service: id, check: "provider-read", status: "NOT_RUN" });
  for (const service of ["github", "cloudflare", "neon", "supabase-management", "google-cloud", "fly-worker-separate-target"]) {
    rows.push({ service, check: "exact-resource-access", status: "NOT_CERTIFIED" });
  }
  return { schemaVersion: 1, environment: config, mode: live ? "read-only" : "local-diagnostic",
    certifiesOperations: false, rows };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await doctor(process.argv.slice(2));
    console.log(JSON.stringify(result, null, 2));
    // Diagnostic gate fails closed; individual reads never constitute operational certification.
    process.exitCode = result.rows.some(row => !["OK", "MATCH", "probe_pass"].includes(row.status)) ? 1 : 0;
  } catch { console.error("Invalid invocation or diagnostic error"); process.exitCode = 2; }
}
