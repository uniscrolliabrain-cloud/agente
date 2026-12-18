import test from "node:test";
import assert from "node:assert/strict";
import { doctor, parseArgs, configGuard, flyGuard } from "./ops-doctor.mjs";
const env = { PATH: "/bin", DOPPLER_PROJECT: "agntiapro", DOPPLER_CONFIG: "dev", DOPPLER_TOKEN: "synthetic-token" };
const ok = () => ({ status: 0 });
test("explicit environment; no implicit production and no duplicate flags", () => {
  assert.throws(() => parseArgs([]));
  assert.throws(() => parseArgs(["--env=prod"]));
  assert.throws(() => parseArgs(["--env=dev", "--env=prd"]));
  assert.deepEqual(parseArgs(["--env=prd"]), { config: "prd", live: false });
  assert.equal(configGuard("prd", env), false);
  assert.equal(flyGuard("dev", "agntiapro-api"), false);
  assert.equal(flyGuard("prd", "agente-eb4t4a"), false);
});
test("mismatch prevents secret access and provider calls", async () => {
  const calls = [];
  const result = await doctor(["--env=prd", "--probe"], env, (cmd, args) => { calls.push([cmd, args]); return ok(); }, () => { throw Error("must not load"); });
  assert.equal(calls.some(([, a]) => a.includes("secrets")), false);
  assert.equal(result.rows.find(r => r.check === "explicit-project-config").status, "CONFIG_MISMATCH");
});
test("readiness uses existing probes, omits secret and raw payload, never certifies operations", async () => {
  const calls = [];
  const result = await doctor(["--env=dev", "--probe"], { ...env, FLY_APP_NAME: "agntiapro-api" },
    (cmd, args, options) => { calls.push({ cmd, args, env: options.env }); return { status: 0, stdout: "synthetic-token" }; },
    async () => ({ SPECS: ["grafana-api", "fly"].map(id => ({ id })), probe: async () => ({ status: "probe_pass", raw: "synthetic-token" }) }));
  assert.equal(calls.filter(c => c.env.DOPPLER_TOKEN).length, 1);
  assert.equal(result.rows.find(r => r.service === "fly").status, "TARGET_MISMATCH");
  assert.equal(result.certifiesOperations, false);
  assert.equal(JSON.stringify(result).includes("synthetic-token"), false);
});
