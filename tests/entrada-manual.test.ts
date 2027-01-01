// El manual de entrada no puede contar mentiras: lo que da por hecho existe en el código, y sus enlaces y su skill valen.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";

const DIR = "docs/manual/entrada";
const pages = readdirSync(DIR, { recursive: true }).map(String).filter((f) => f.endsWith(".md")).map((f) => join(DIR, f));
const read = (path: string) => readFileSync(path, "utf8");
const source = readdirSync("apps/server/src", { recursive: true }).map(String).filter((f) => f.endsWith(".ts")).map((f) => read(join("apps/server/src", f))).join("\n");
const rows = read(join(DIR, "HERRAMIENTAS.md")).split("\n").filter((l) => /^\| `\w+` \|.*\| (?:Dentro|Por hacer)[^|]*\|$/.test(l)).map((l) => ({ name: /`(\w+)`/.exec(l)![1]!, inside: /\| Dentro[^|]*\|$/.test(l) }));
const exists = (name: string) => new RegExp(`(?:tool\\(|name:\\s*)"${name}"`).test(source);

test("las herramientas «Dentro» existen y las «Por hacer» todavía no", () => {
  assert.ok(rows.length >= 30, `solo ${rows.length}`);
  for (const r of rows) assert.equal(exists(r.name), r.inside, r.name);
});

test("el manual y la skill solo nombran herramientas del listado", () => {
  const known = new Set([...rows.map((r) => r.name), "outcome_unknown"]);
  for (const page of pages) for (const [, name] of read(page).matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)) assert.ok(known.has(name!), `${page}: ${name}`);
});

test("los enlaces llegan a algún sitio y las instrucciones siguen siendo cortas", () => {
  for (const page of pages) for (const [, to] of read(page).matchAll(/\]\((?!https?:)([^)#]+)/g)) assert.ok(existsSync(join(dirname(page), to!)), `${page} → ${to}`);
  const text = read(join(DIR, "INSTRUCCIONES.md")).split("\n---\n")[1]!;
  assert.ok(text.trim().split(/\s+/).length <= 350, "es lo que se manda en cada conversación");
});
