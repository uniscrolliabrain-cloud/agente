// OBSERVATORIO_V1: los informes diarios se generan sin red ni base de datos y el resumen los enlaza.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = (script: string, dir: string, ...extra: string[]) =>
  execFileSync(process.execPath, ["--import", "tsx", `scripts/observe/${script}.ts`, "--dir", dir, ...extra], { encoding: "utf8", timeout: 120_000 });

test("observatorio: biopsia, arquitectura, api, configuracion, superficies y resumen", () => {
  const dir = mkdtempSync(join(tmpdir(), "observatorio-"));
  for (const s of ["biopsia-diaria", "arquitectura", "api", "configuracion", "documentacion", "superficies", "capacidades"]) run(s, dir);
  run("resumen", dir);
  const biopsia = JSON.parse(readFileSync(join(dir, "biopsia-diaria.json"), "utf8"));
  assert.equal(biopsia.data.rows.length, 30, "los 30 dominios de la Biopsia-30");
  assert.ok(biopsia.data.rows.find((r: { id: string; files: number }) => r.id === "30")!.files > 0, "observabilidad tiene codigo");
  const arq = JSON.parse(readFileSync(join(dir, "arquitectura.json"), "utf8"));
  assert.ok(arq.data.violations.some((v: { id: string }) => v.id === "kernel-sin-dominio"));
  const api = JSON.parse(readFileSync(join(dir, "api.json"), "utf8"));
  assert.ok(api.data.mounts.some((m: { prefix: string }) => m.prefix === "/api/observation"));
  const readme = readFileSync(join(dir, "README.md"), "utf8");
  assert.match(readme, /\[Biopsia diaria · 30 dominios\]\(biopsia-diaria\.md\)/);
  assert.ok(existsSync(join(dir, "superficies.md")));
});

test("observatorio: compara con el dia anterior y levanta señales", () => {
  const prev = mkdtempSync(join(tmpdir(), "observatorio-prev-")), today = mkdtempSync(join(tmpdir(), "observatorio-hoy-"));
  run("api", prev);
  const p = JSON.parse(readFileSync(join(prev, "api.json"), "utf8"));
  p.data.endpoints.push({ file: "apps/server/src/retirado.ts", method: "GET", path: "/ya-no-existe" });
  writeFileSync(join(prev, "api.json"), JSON.stringify(p));
  run("api", today, "--previous", prev);
  const api = JSON.parse(readFileSync(join(today, "api.json"), "utf8"));
  assert.deepEqual(api.data.removed.map((e: { path: string }) => e.path), ["/ya-no-existe"]);
  run("resumen", today);
  assert.match(readFileSync(join(today, "README.md"), "utf8"), /1 retirados/);
});
