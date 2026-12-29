// INT-2 e INT-7A: todo el que avisa y todo el que escucha está apuntado en docs/mapa/avisos-internos.md. Uno nuevo sin apuntar hace fallar esto.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const SRC = "apps/server/src", DOC = readFileSync("docs/mapa/avisos-internos.md", "utf8");
const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"));
const cuenta = (what: RegExp) => Object.fromEntries(files.map((f) => [f, (readFileSync(`${SRC}/${f}`, "utf8").match(what) ?? []).length] as const).filter(([, n]) => n).sort());
const tabla = (title: string) => DOC.split(`## ${title}`)[1]!.split("\n## ")[0]!.split("\n").filter((l) => l.startsWith("| `")).map((l) => l.split("|").slice(1, -1).map((x) => x.trim()));
const contado = (rows: string[][]) => Object.fromEntries(rows.map((r) => [r[0]!.replaceAll("`", ""), Number(r[1])] as const).sort());

test("cada aviso del código está apuntado, con la forma en que sabe de qué empresa es", () => {
  const rows = tabla("Quién avisa");
  assert.deepEqual(contado(rows), cuenta(/\b[bB]us\s*\??\.\s*emit\(|\bsink\s*\??\.\s*write\(/g));
  for (const [file, , empresa] of rows) assert.match(empresa!, /ámbito|explícita|instalación/, file);
});
test("cada oyente está apuntado, con su clase y qué pasa si cae o se repite", () => {
  const rows = tabla("Quién escucha");
  assert.deepEqual(contado(rows), cuenta(/\b(?:globalSubscribers|subscribers)\.subscribe\w*\(|new DurableProjector\(|\(\{\s*id:\s*"[\w.-]+",\s*windowMs/g));
  for (const row of rows) { assert.ok(["duradero", "recuperable", "en vivo"].includes(row[2]!), row[0]); assert.ok(row.length === 6 && row.every(Boolean), row[0]); }
});
