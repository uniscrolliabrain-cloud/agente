// OBSERVATORIO_V1 - Ejecuta los gates del repo uno a uno y guarda {name, ok, seconds, tail} en JSON.
// Uso: tsx scripts/observe/run-gates.ts --out gates.json "typecheck=pnpm typecheck" "web=pnpm --filter @agente/web exec tsc --noEmit"
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { arg } from "./lib/common.ts";

const specs = process.argv.slice(2).filter((a, i, all) => a.includes("=") && all[i - 1] !== "--out");
const gates = specs.map((spec) => {
  const [name, ...rest] = spec.split("=");
  const started = Date.now();
  const r = spawnSync("bash", ["-lc", rest.join("=")], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, timeout: 30 * 60_000 });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  const gate = { name: name!, ok: r.status === 0, seconds: Math.round((Date.now() - started) / 1000), tail: out.split("\n").slice(-40).join("\n") };
  process.stdout.write(`[gate] ${gate.ok ? "OK  " : "FAIL"} ${gate.name} (${gate.seconds}s)\n`);
  return gate;
});
writeFileSync(arg("out", "gates.json")!, JSON.stringify(gates, null, 2) + "\n");
if (gates.some((gate) => !gate.ok)) process.exitCode = 1;
