import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CHAT_FLOW } from "../src/chat-flow/config.ts";
import { type Pattern, sampleText, schedule } from "../src/chat-flow/demo-stream.ts";
import { FlowPlanner } from "../src/chat-flow/planner.ts";
import { inkBeats, inkBlocks, readable } from "../src/components/chat-ux-v2/Markdown.tsx";

const PATTERNS: Pattern[] = ["lento", "rápido", "a tirones", "de golpe", "cortado"];
/** Red simulada + planificador a `hz` fotogramas. Devuelve lo visto, en orden, y los retrasos. */
function play(text: string, pattern: Pattern, hz = 60) {
  const steps = schedule(text, pattern), plan = new FlowPlanner(), cache = new Map(), arrived: number[] = [], seenAt: number[] = [], out: string[] = [];
  let got = "", sent = 0, beats: string[] = [], ended = 0, now = 0;
  for (; now < 600_000 && !plan.done; now += 1000 / hz) {
    const before = sent;
    while (sent < steps.length && steps[sent].at <= now) got += steps[sent++].text;
    if (sent !== before) {
      const done = sent === steps.length;
      beats = inkBeats(inkBlocks(readable(got, done), cache));
      while (arrived.length < beats.length) arrived.push(now);
      plan.feed(beats, now);
      if (done) { plan.end(now); ended = now; }
    }
    const from = plan.shown, to = plan.tick(now);
    assert.ok(to >= from, "nunca retrocede");
    for (let i = from; i < to; i++) { out.push(beats[i].trim()); seenAt.push(now); }
  }
  return { got, out, lag: Math.max(...seenAt.map((t, i) => t - arrived[i])), first: seenAt[0] - arrived[0], tail: seenAt.at(-1)! - ended, seenAt };
}

test("no pierde, duplica ni desordena texto, sea cual sea la red o los fotogramas", () => {
  for (const pattern of PATTERNS) for (const hz of [60, 24, 5]) {
    const { got, out } = play(sampleText(300), pattern, hz);
    assert.deepEqual(out, inkBeats(inkBlocks(got)).map((w) => w.trim()), `${pattern} a ${hz} Hz`);
  }
});

test("primera palabra al llegar, nunca más de 1,5 s de retraso y cierre en 600 ms", () => {
  for (const pattern of PATTERNS) {
    const { lag, first, tail } = play(sampleText(300), pattern), frame = 17;
    assert.ok(first <= frame, `${pattern}: primera a ${first} ms`);
    assert.ok(lag <= CHAT_FLOW.maxLag + frame, `${pattern}: ${Math.round(lag)} ms`);
    assert.ok(tail <= CHAT_FLOW.drain + frame, `${pattern}: cierre ${Math.round(tail)} ms`);
  }
});

test("sin retraso va a la velocidad base y respira; con retraso las pausas se anulan", () => {
  const run = (words: string[]) => { const p = new FlowPlanner({ ...CHAT_FLOW, maxLag: 1e6, aimLag: 1e6 }); p.feed(words, 0); let t = 0; while (p.pending) p.tick((t += 10)); return t; };
  const plain = Array.from({ length: 50 }, () => "voz");
  assert.ok(Math.abs(run(plain) - 5000) < 400, `${run(plain)} ms`);
  assert.ok(run(plain.map(() => "voz.")) > run(plain) + 3000);
  const late = (words: string[]) => { const p = new FlowPlanner(); p.feed(words, 0); let t = 0; while (p.pending) p.tick((t += 10)); return t; };
  const many = Array.from({ length: 200 }, () => "voz");
  assert.equal(late(many), late(many.map(() => "voz.")));
});

test("acelera de forma gradual", () => {
  const p = new FlowPlanner(); p.feed(Array.from({ length: 200 }, () => "voz"), 0);
  let before = 0; const steps: number[] = [];
  for (let t = 0; t <= 400; t += 20) { p.tick(t); steps.push(p.shown - before); before = p.shown; }
  assert.ok(steps[1] <= 2 && steps.at(-1)! > steps[1], steps.join());
});

test("mostrar todo enseña solo lo recibido y lo siguiente continúa sin repetir", () => {
  const p = new FlowPlanner(), a = ["uno", "dos", "tres"];
  p.feed(a, 0); p.tick(0); assert.equal(p.flush(), 3);
  p.feed(a, 50); assert.equal(p.tick(60), 3, "repetir lo mismo no cambia nada");
  p.feed([...a, "cuatro"], 100); for (let t = 110; t < 700; t += 16) p.tick(t);
  assert.equal(p.shown, 4);
});

test("el chat completo y el panel de LAIA usan la misma lista", () => {
  const read = (f: string) => readFileSync(new URL(`../src/components/${f}`, import.meta.url), "utf8");
  for (const f of ["SidebarChat.tsx", "chat-ux-v2/ChatPanelUX.tsx"]) assert.match(read(f), /<MessageListUX/);
});
