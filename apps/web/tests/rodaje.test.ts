import assert from "node:assert/strict";
import { test } from "node:test";
import { Film } from "../src/workspaces/world-studio-v1/live/film";
import { actorsAt, agentStep, airAt, autoCut, camAt, clipsOf, ease, fovOf, framing, inFrame, lookOf, MAKERS, MAX_TAKE_SECONDS, newRig, operate, orderOf, poseOf, project, readStage, scriptOf, shotsOf, sizeIn, TakeRecorder, type ActorNow, type Pose, type Rig, type Take } from "../src/workspaces/world-studio-v1/live/rodaje";
import { fileName, inOrder, videoType } from "../src/workspaces/world-studio-v1/live/rodaje-salida";
import { person } from "../src/workspaces/world-studio-v1/live/doc";

const flat = () => 0, near = (a: number, b: number, d = 0.02) => assert.ok(Math.abs(a - b) < d, `${a} no es ${b}`);
const who = (over: Partial<ActorNow> = {}): ActorNow => ({ id: "yo", name: "Protagonista", look: "de azul", x: 0, y: 0, z: 0, ry: 0, walk: 0, air: false, ...over });
const rig = (over: Partial<Rig> = {}): Rig => ({ id: "cam1", name: "Cámara 1", kind: "fija", x: 0, z: 6, a: 0, r: 0, h: 1.5, pan: 0, tilt: 0, aim: "yo", lens: 35, op: "agente", move: "quieta", ...over });
const game: Pose = { x: 0, y: 3, z: -9, tx: 0, ty: 1.5, tz: 0, lens: 24 };

test("la cámara mira a quien se le dice y el centro del cuadro cae en él", () => {
  for (const kind of ["fija", "grua", "carril", "seguir", "dron"] as const) {
    const a = who({ x: 3, y: 1, z: -2 }), p = poseOf(rig({ kind, r: 5, h: 4, a: 30 }), [a], flat), at = project(p, { x: 3, y: 2.25, z: -2 }, 16 / 9);
    near(at.x, 0.5); near(at.y, 0.5); assert.ok(at.depth > 0, kind);
  }
});
test("izquierda y derecha, arriba y abajo salen como en la pantalla", () => {
  // Mirando hacia +z, la derecha de la pantalla es -x.
  const p: Pose = { x: 0, y: 1, z: 0, tx: 0, ty: 1, tz: 5, lens: 35 };
  assert.ok(project(p, { x: -1, y: 1, z: 5 }, 1).x > 0.5); assert.ok(project(p, { x: 1, y: 1, z: 5 }, 1).x < 0.5);
  assert.ok(project(p, { x: 0, y: 2, z: 5 }, 1).y < 0.5); assert.ok(project(p, { x: 0, y: 1, z: -5 }, 1).depth < 0);
});
test("lente, distancia y encuadre cuadran con una cámara real", () => {
  near(fovOf(36, 1.5), 36.87, 0.1); assert.ok(fovOf(18, 1.7) > fovOf(85, 1.7));
  const a = who(), size = (z: number, lens: number) => sizeIn(poseOf(rig({ z, lens, h: 1.25 }), [a], flat), a, 16 / 9);
  near(size(6, 35) / size(12, 35), 2, 0.01); near(size(6, 70) / size(6, 35), 2, 0.01);
  assert.equal(framing(size(1.5, 85)), "primerísimo primer plano"); assert.equal(framing(size(12, 24)), "plano general");
});
test("ninguna cámara se mete bajo tierra ni bajo el agua", () => {
  assert.ok(poseOf(rig({ kind: "grua", r: 10, h: 1 }), [who()], (_x, z) => (z > 10 ? 9 : 0)).y >= 9.3);
  assert.ok(poseOf(rig(), [who()], () => -6).y >= 1.4);
});
test("cada aparato se maneja a su manera y respeta sus topes", () => {
  let g = rig({ kind: "grua", r: 7, h: 5 }); for (let i = 0; i < 600; i++) g = operate(g, 1, -1, 1, 1 / 60); assert.equal(g.r, 14); assert.equal(g.h, 11); assert.ok(g.a > 200); near(g.x, 0);
  let c = rig({ kind: "carril", r: 0 }); for (let i = 0; i < 600; i++) c = operate(c, -1, 0, 0, 1 / 60); assert.equal(c.r, -15);
  const d = operate(rig({ kind: "dron", x: 0, z: 0, h: 20 }), 0, -1, 0, 1, 0); near(d.z, 14); near(d.x, 0);
  const e = operate(rig({ kind: "dron", x: 0, z: 0, h: 20 }), 1, 0, 0, 1, 0); near(e.x, -14); // derecha de la pantalla
});
test("el operador cumple la orden sin pasarse, y el movimiento no da saltos", () => {
  const a = who(); let up = rig({ kind: "grua", h: 2, r: 7, move: "subir" }); for (let i = 0; i < 2000; i++) up = agentStep(up, [a], i / 60, 1 / 60); assert.equal(up.h, 11);
  let close = rig({ kind: "carril", z: 20, move: "acercar" }); for (let i = 0; i < 3000; i++) close = agentStep(close, [a], i / 60, 1 / 60); assert.ok(close.z > 2 && close.z < 3.5);
  let r = rig({ kind: "dron", x: 0, z: 20, h: 10, move: "rodear" }); for (let i = 0; i < 600; i++) r = agentStep(r, [a], i / 60, 1 / 60); near(Math.hypot(r.x, r.z), 20, 0.1);
  const s = ease(rig({ kind: "grua", a: 350 }), rig({ kind: "grua", a: 370 }), 1 / 60); assert.ok(s.a > 350 && s.a < 352);
});

function shoot(seconds: number, cut: { t: number; cam: string }[] = [], walk = 0): Take {
  const rec = new TakeRecorder({ id: "t", name: "Toma", at: 1, format: "horizontal", place: "Prado" }, "cam1"), left = [...cut];
  for (let t = 0; t < seconds - 1e-9; t += 1 / 30) {
    while (left[0] && t >= left[0].t) rec.cut(left.shift()!.cam);
    const a = who({ x: walk * t, walk: walk ? 1 : 0, ry: 90 }), luna = who({ id: "luna", name: "Luna", look: "de rojo", x: 400 });
    rec.frame(1 / 30, [a, luna], [{ id: "cam1", name: "Cámara 1", kind: "fija", aim: "yo", pose: poseOf(rig(), [a], flat) }, { id: "cam2", name: "Cámara 2", kind: "grua", aim: "yo", pose: poseOf(rig({ kind: "grua", r: 4, h: 2 + t }), [a], flat) }]);
  }
  return rec.take;
}
test("la toma se puede repetir: mismos sitios, mismas cámaras y mismos cortes", () => {
  const t = shoot(6, [{ t: 2, cam: "cam2" }, { t: 4, cam: "cam1" }], 2);
  near(t.seconds, 6, 0.05); near(actorsAt(t, 3)[0]!.x, 6, 0.1); assert.equal(airAt(t, 1), "cam1"); assert.equal(airAt(t, 3), "cam2"); assert.equal(airAt(t, 5), "cam1");
  assert.ok(camAt(t, "cam2", 4)!.y > camAt(t, "cam2", 1)!.y); assert.deepEqual(JSON.parse(JSON.stringify(t)), t);
  assert.equal(camAt(t, "nada", 1), null); near(actorsAt(t, 99)[0]!.x, 12, 0.3);
});
test("quien llega tarde o se va no descoloca la toma, y hay un máximo", () => {
  const rec = new TakeRecorder({ id: "t", name: "T", at: 1, format: "cine", place: "P" }, "juego");
  for (let i = 0; i < 90; i++) rec.frame(1 / 30, i < 30 ? [who()] : i < 60 ? [who(), who({ id: "b", name: "B", x: i })] : [who({ id: "b", name: "B", x: 60 })], [{ id: "juego", name: "Juego", kind: "juego", aim: "yo", pose: game }]);
  const [a, b] = rec.take.actors; assert.equal(a!.track.length, b!.track.length); assert.equal(rec.take.cams[0]!.track.length / 7, a!.track.length / 6);
  for (let i = 0; i < 60 * 130; i++) rec.frame(1 / 60, [who()], []); assert.ok(rec.full); assert.equal(rec.take.seconds, MAX_TAKE_SECONDS);
});
test("los planos se parten para que quepan en el generador, sin perder ni un segundo", () => {
  const t = shoot(20, [{ t: 4, cam: "cam2" }], 1.5), six = clipsOf(t, MAKERS[0]!, "Cine");
  assert.ok(six.every((c) => c.seconds <= 6.01)); near(six.reduce((n, c) => n + c.seconds, 0), t.seconds, 0.05); assert.deepEqual(six.map((c) => c.file), ["01.mp4", "02.mp4", "03.mp4", "04.mp4"]);
  assert.ok(six[2]!.prompt.includes("Continúa justo donde terminó")); assert.ok(!six[1]!.prompt.includes("Continúa justo"));
  const long = clipsOf(t, MAKERS[2]!, ""); assert.equal(long.length, 1); assert.ok(long[0]!.prompt.includes("Plano 2, de 4 a 20 s"));
});
test("el texto dice lo que de verdad pasó en la toma", () => {
  const walk = shotsOf(shoot(5, [], 1.5))[0]!.text; assert.match(walk, /camina a 1,5 m por segundo/); assert.match(walk, /35 mm/); assert.match(walk, /de perfil|de cara/); assert.match(walk, /panorámica/);
  const still = shotsOf(shoot(3))[0]!.text; assert.match(still, /quieto en su sitio/); assert.match(still, /Movimiento: fija/);
  assert.match(shotsOf(shoot(5, [{ t: 0.05, cam: "cam2" }]))[0]!.text, /sube 4,\d m/);
  assert.ok(!still.includes("Luna"), "quien no sale en el cuadro no se nombra");
  const script = scriptOf(shoot(3), clipsOf(shoot(3), MAKERS[0]!, "Cine")); assert.match(script, /## 01\.mp4/); assert.match(script, /exactamente 1/);
});
test("el realizador no cambia a lo loco y huye del plano que ha perdido a la persona", () => {
  const a = who(), good = { id: "cam1", aim: "yo", pose: poseOf(rig(), [a], flat) }, other = { id: "cam2", aim: "yo", pose: poseOf(rig({ x: 3 }), [a], flat) }, lost = { id: "cam3", aim: "yo", pose: { ...poseOf(rig(), [a], flat), tz: 99 } };
  assert.equal(autoCut("cam1", 1, [good, other], [a], 1), "cam1"); assert.equal(autoCut("cam1", 3, [good, other], [a], 1), "cam1"); assert.equal(autoCut("cam1", 6, [good, other], [a], 1), "cam2");
  assert.notEqual(autoCut("cam3", 3, [good, other, lost], [a], 1), "cam3"); assert.equal(autoCut("cam1", 9, [good], [a], 1), "cam1"); assert.ok(!inFrame(lost.pose, a, 1));
});
test("órdenes de rodaje habladas, sin robar la conversación con los personajes", () => {
  assert.deepEqual(orderOf("¡Acción!"), { type: "accion" }); assert.deepEqual(orderOf("Luces, cámara, ¡acción!"), { type: "accion" }); assert.deepEqual(orderOf("¡Corten!"), { type: "corten" });
  assert.deepEqual(orderOf("Corta a la dos"), { type: "aire", cam: 2 }); assert.deepEqual(orderOf("Grúa 2, sube"), { type: "mover", cam: 2, move: "subir" }); assert.deepEqual(orderOf("cámara tres sigue a Luna", ["Luna"]), { type: "seguir", cam: 3, name: "Luna" });
  assert.deepEqual(orderOf("cámara 1, lente de 85"), { type: "lente", cam: 1, lens: 85 }); assert.deepEqual(orderOf("hazme una foto"), { type: "foto" });
  for (const t of ["Hola Luna, ¿qué tal?", "¿Qué acción hago ahora?", "sube al árbol", "me gusta la grúa", "cuéntame un cuento", "quiero ir a la isla"]) assert.equal(orderOf(t, ["Luna"]), null, t);
});
test("lo que manda el compañero se comprueba, y su cámara pasa a ser suya", () => {
  const m = readStage(JSON.parse(JSON.stringify({ rigs: [rig({ op: "yo", h: 999 }), rig({ id: "cam2", op: "companero" })], air: "cam2" })))!;
  assert.equal(m.rigs[0]!.op, "companero"); assert.equal(m.rigs[1]!.op, "yo"); assert.equal(m.rigs[0]!.h, 3); assert.equal(m.air, "cam2");
  for (const bad of [null, 3, {}, { rigs: "x", air: "a" }, { rigs: [rig({ x: NaN })], air: "cam1" }, { rigs: [{ ...rig(), kind: "constructor" }], air: "cam1" }, { rigs: [rig(), rig()], air: "cam1" }, { rigs: [{ ...rig(), id: "<img>" }], air: "cam1" }]) assert.equal(readStage(bad), null);
  assert.equal(readStage({ rigs: [], air: "cam9" })!.air, "juego");
});

const run = (f: Film, seconds: number, live: () => ActorNow[]) => { let out = f.step(0, 0, live(), game, flat); for (let t = 0; t < seconds; t += 1 / 30) out = f.step(1 / 30, t, live(), game, flat); return out; };
test("el plató entero: montar, grabar cambiando de cámara y volver a filmar con otras", () => {
  let ended = ""; const f = new Film(() => undefined, (w) => { ended = w; }); let x = 0; const live = () => [who({ x: (x += 0.05) })];
  run(f, 0.2, live); const one = f.add("fija")!, two = f.add("grua")!; assert.equal(f.air, two.id); f.cut(one.id);
  f.start({ id: "a", name: "A", at: 1, place: "Prado" }); run(f, 2, live); f.cut(two.id); run(f, 2, live); const take = f.stop()!;
  assert.deepEqual(take.cuts.map((c) => c.cam), [one.id, two.id]); near(take.seconds, 4, 0.15); assert.equal(f.stop(), null);
  f.replay(take, false); f.cut(two.id); f.start({ id: "b", name: "B", at: 2, place: "Prado" }); const out = run(f, take.seconds - 0.2, live); assert.ok(out.hold && out.actors, "los actores repiten solos"); assert.equal(ended, "");
  near(out.actors![0]!.x, actorsAt(take, take.seconds - 0.2)[0]!.x, 0.3); run(f, 0.5, live); assert.equal(ended, "toma"); assert.ok(f.stop()!.cuts.every((c) => c.cam === two.id));
  f.replay(take, true); run(f, 5, live); assert.ok(!f.replaying, "al verla entera se vuelve al juego");
});
test("llevar una cámara para al actor, y soltarla se lo devuelve", () => {
  const f = new Film(() => undefined, () => undefined); run(f, 0.1, () => [who()]); const r = f.add("grua")!; assert.ok(!run(f, 0.1, () => [who()]).hold);
  f.drive(r.id); f.input.x = 1; assert.ok(run(f, 1, () => [who()]).hold); assert.notEqual(f.rigs[0]!.a, r.a); f.drive(null); assert.ok(!run(f, 0.1, () => [who()]).hold); assert.equal(f.rigs[0]!.op, "agente");
  f.setLook(false); assert.equal(run(f, 0.1, () => [who()]).gear.length, 1); f.start({ id: "a", name: "A", at: 1, place: "P" }); assert.equal(run(f, 0.1, () => [who()]).gear.length, 0, "los aparatos no salen en la película");
});
test("dos personas: el compañero mueve la suya sin tocar la que llevas tú", () => {
  const mine = new Film(() => undefined, () => undefined), his = new Film(() => undefined, () => undefined), step = () => { run(mine, 0.05, () => [who(), who({ id: "p", name: "Compañero", x: 4 })]); run(his, 0.05, () => [who({ x: 4 }), who({ id: "m", name: "Compañero" })]); };
  step(); const a = mine.add("grua")!, b = mine.add("dron")!; mine.drive(a.id); mine.edit(b.id, { op: "companero" }); his.remote(readStage(mine.outbox(1000))!, "m"); assert.equal(his.driving, b.id); assert.equal(his.rigs[0]!.op, "companero"); assert.equal(his.rigs[0]!.aim, "m", "mira al mismo que aquí");
  his.input.y = -1; for (let i = 0; i < 10; i++) step(); mine.input.x = 1; step(); const before = mine.rigs[0]!.a; mine.remote(readStage(his.outbox(2000))!, "p"); assert.equal(mine.rigs[0]!.a, before); assert.notEqual(mine.rigs[1]!.z, b.z); assert.equal(mine.driving, a.id);
  assert.equal(his.outbox(2100), null, "no se manda lo que no cambia");
});
test("salida: formato que admite el móvil, nombres limpios y clips en orden", () => {
  assert.match(videoType((t) => t.includes("webm"))!, /webm/); assert.match(videoType(() => true)!, /mp4/); assert.equal(videoType(() => false), null);
  assert.equal(fileName("Toma del 26 dic, 18:04"), "toma-del-26-dic-18-04"); assert.deepEqual(inOrder([{ name: "10.mp4" }, { name: "2.mp4" }, { name: "01.mp4" }]).map((f) => f.name), ["01.mp4", "2.mp4", "10.mp4"]);
  const look = lookOf(person({ topColor: "#3d6fd0", hairColor: "#2a1c17", name: "Nombre Real" })); assert.match(look, /azul/); assert.match(look, /negro|marrón/); assert.ok(!look.includes("Nombre Real"));
});
