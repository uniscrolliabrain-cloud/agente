import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { joinSpeech, spokenCommand } from "../src/workspaces/code-v1/adapters/hands-free";
import { classifyGesture, controlKey, keySequence, moveHandle, panelHeight, swipeOffset, swipeResult, typedDiff, wordAt, type CellGrid } from "../src/workspaces/code-v1/adapters/terminal-touch";
import { createCodeTransport } from "../src/workspaces/code-v1/adapters/CodeTransport";
import { createTypist } from "../src/workspaces/code-v1/adapters/CodeTerminals";

const read = (path: string) => readFileSync(new URL(`../src/workspaces/code-v1/${path}`, import.meta.url), "utf8");

test("los gestos no se pisan: horizontal cambia, vertical desplaza, bordes y selección no cambian de terminal", () => {
  assert.equal(classifyGesture(5, 3, 200, 400, false), "wait");
  assert.equal(classifyGesture(-40, 6, 200, 400, false), "swipe");
  assert.equal(classifyGesture(4, 30, 200, 400, false), "scroll");
  assert.equal(classifyGesture(40, 2, 8, 400, false), "wait");
  assert.equal(classifyGesture(-40, 2, 395, 400, false), "wait");
  assert.equal(classifyGesture(40, 2, 200, 400, true), "wait");
});

test("deslizar: anterior, siguiente o nuevo, y solo al pasar un tercio del ancho", () => {
  const used = { used: true }, fresh = { used: false };
  assert.deepEqual(swipeResult(-120, 390, 1, [used, used], 8), { kind: "stay" });
  assert.deepEqual(swipeResult(-140, 390, 1, [used, used], 8), { kind: "create" });
  assert.deepEqual(swipeResult(-140, 390, 0, [used, used], 8), { kind: "go", index: 1 });
  assert.deepEqual(swipeResult(140, 390, 1, [used, used], 8), { kind: "go", index: 0 });
  assert.deepEqual(swipeResult(140, 390, 0, [used, used], 8), { kind: "stay" });
  assert.deepEqual(swipeResult(-140, 390, 1, [used, fresh], 8), { kind: "stay", why: "unused" });
  assert.deepEqual(swipeResult(-140, 390, 7, Array(8).fill(used), 8), { kind: "stay", why: "limit" });
  assert.equal(swipeOffset(100, 0), 20);
  assert.equal(swipeOffset(-100, 0), -100);
});

test("el panel abre a un tercio y nunca tapa el campo de texto", () => {
  assert.equal(panelHeight(1 / 3, 840, 100), 280);
  assert.equal(panelHeight(0.95, 840, 100), 676);
  assert.equal(panelHeight(0.05, 840, 100), 132);
});

const lines = (cols: number, rows: string[], wrapped: number[]): CellGrid => ({
  cols, rows: rows.length, wrapped: (y) => wrapped.includes(y), cell: (x, y) => ({ chars: (rows[y]?.[x] ?? "").trim(), width: 1 }),
});
test("mantener pulsado coge la palabra, y un enlace partido por el ancho entero", () => {
  const grid = lines(10, ["ve https:/", "/a.b/c fin", "/otra"], [1]);
  assert.deepEqual(wordAt(grid, 1, 1), { start: 3, end: 16 });
  assert.deepEqual(wordAt(grid, 5, 0), { start: 3, end: 16 });
  assert.deepEqual(wordAt(grid, 0, 2), { start: 20, end: 25 });
  assert.equal(wordAt(grid, 2, 0), null);
  assert.deepEqual(moveHandle({ start: 5, end: 9 }, "start", 30), { start: 8, end: 9 });
  assert.deepEqual(moveHandle({ start: 5, end: 9 }, "end", 2), { start: 5, end: 6 });
});

test("el teclado del móvil: predictivo, correcciones y teclas llegan como teclas", () => {
  assert.equal(typedDiff(" ", " hola"), "hola");
  assert.equal(typedDiff(" hoal", " hola"), "\x7f\x7fla");
  assert.equal(typedDiff(" ", ""), "\x7f");
  assert.equal(typedDiff(" ", " a\n"), "a\r");
  assert.equal(controlKey("c"), "\x03");
  assert.equal(keySequence("ArrowUp"), "\x1b[A");
  assert.equal(keySequence("ArrowUp", true), "\x1bOA");
});

test("lo tecleado sale en orden, agrupado, y nunca se repite solo", async () => {
  const sent: string[] = [];
  let free = () => {}, failed = 0;
  const type = createTypist("t-1", () => { failed += 1; }, (_id, data) => { sent.push(data); return new Promise<void>((resolve) => { free = resolve; }); });
  type("a"); type("b"); type("c");
  assert.deepEqual(sent, ["a"]);
  free(); await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(sent, ["a", "bc"]);
  let calls = 0;
  const broken = createTypist("t-1", () => { failed += 1; }, async () => { calls += 1; throw Error("red"); });
  broken("rm"); await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual([calls, failed], [1, 1]);
});

test("voz: une lo dictado y distingue órdenes de frases", () => {
  assert.equal(joinSpeech(["dile", "dile a claude", "que siga"]), "dile a claude que siga");
  assert.equal(spokenCommand("Para."), "stop");
  assert.equal(spokenCommand("Cancélalo"), "cancel");
  assert.equal(spokenCommand("para mañana quiero"), null);
});

test("el «+» abre el terminal aunque Codex trabaje, y cada envío dice qué terminal se ve", () => {
  const composer = read("components/CodeComposer.tsx");
  assert.match(composer, /disabled=\{!upload\|\|busy\|\|items\.length>=limit\}[^\n]*Archivos/);
  assert.match(composer, /disabled=\{!onTerminal\}[^\n]*Terminal/);
  assert.match(read("components/CodeChatShell.tsx"), /remote\.submit\(auto,attachments,terminals\.visible\?\.id\)/);
  assert.match(read("hooks/useCodeLive.ts"), /transport\.tools\(\)\.catch\(optional\)/);
});

test("Parar para también un turno automático que acaba de empezar", async () => {
  const asked: unknown[] = [];
  const transport = createCodeTransport(async <T,>(_path: string, body?: unknown) => {
    asked.push(body);
    if ((body as { runId?: string }).runId) throw Error("code_run_changed");
    return { requested: true } as T;
  });
  await transport.cancel("s", "viejo");
  assert.deepEqual(asked, [{ runId: "viejo" }, {}]);
});
