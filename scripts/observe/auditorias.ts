// OBSERVATORIO_V1 - Gates y auditorias del repo: el resultado de cada comando que ejecuta el
// workflow (typecheck, web, arquitectura, capacidades, auditorias, secretos, build) con su cola
// de salida, y que cambio respecto a ayer. Entrada: --gates gates.json [{name, ok, seconds, tail}].
import { arg, previous, read, writeReport } from "./lib/common.ts";

type Gate = { name: string; ok: boolean; seconds?: number; tail?: string };
const gates: Gate[] = (() => { try { return JSON.parse(read(arg("gates", "gates.json")!)); } catch { return []; } })();
const prev = previous<{ data: { gates: Gate[] } }>("auditorias")?.data.gates ?? [];
const was = (n: string) => prev.find((g) => g.name === n)?.ok;
writeReport("auditorias", "Gates y auditorías", [
  `- ${gates.filter((g) => g.ok).length} de ${gates.length} en verde`,
  "", "| Gate | Hoy | Ayer | Segundos |", "| --- | --- | --- | --- |",
  ...gates.map((g) => `| ${g.name} | ${g.ok ? "✅" : "❌"} | ${was(g.name) === undefined ? "—" : was(g.name) ? "✅" : "❌"} | ${g.seconds ?? ""} |`),
  ...gates.filter((g) => !g.ok).flatMap((g) => ["", `## ❌ ${g.name}`, "```", (g.tail ?? "").slice(-3000), "```"]),
], { gates });
