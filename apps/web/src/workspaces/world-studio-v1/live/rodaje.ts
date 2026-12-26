// RODAJE_V1 - el plató dentro del gran mundo: cámaras y grúas, quién las maneja, las tomas y lo que se mide de ellas.
// Solo matemáticas y texto: sin motor, sin red y sin guardar. Lo dibuja `open-engine.ts` y lo enseña `RodajePanel.tsx`.
import type { CharacterDraft } from "../contracts";

export type RigKind = "fija" | "grua" | "carril" | "seguir" | "dron" | "mano";
export type Operator = "yo" | "agente" | "companero" | "nadie";
export type Move = "quieta" | "acercar" | "alejar" | "subir" | "bajar" | "rodear" | "deslizar";
/** `x,z` es el pie. `a` y `r` son el brazo (grúa), el sitio en el carril o el lado desde el que sigue. `h`, metros sobre el suelo. */
export interface Rig { id: string; name: string; kind: RigKind; x: number; z: number; a: number; r: number; h: number; pan: number; tilt: number; aim: string | null; lens: number; op: Operator; move: Move }
export interface ActorNow { id: string; name: string; look: string; x: number; y: number; z: number; ry: number; walk: number; air: boolean; who?: CharacterDraft }
export interface Pose { x: number; y: number; z: number; tx: number; ty: number; tz: number; lens: number }
export type Ground = (x: number, z: number) => number;

export const LENSES = [18, 24, 35, 50, 85] as const;
export const MAX_RIGS = 6, TAKE_FPS = 12, MAX_TAKE_SECONDS = 120, MAX_ACTORS = 10, BODY = 1.75, CHEST = 1.25;
export const KIND_NAMES: Record<RigKind, string> = { fija: "Trípode", grua: "Grúa", carril: "Carril", seguir: "Seguimiento", dron: "Dron", mano: "En mano" };
export const MOVE_NAMES: Record<Move, string> = { quieta: "Quieta", acercar: "Acercarse", alejar: "Alejarse", subir: "Subir", bajar: "Bajar", rodear: "Rodear", deslizar: "Deslizar" };
export const FORMATS = { horizontal: { name: "Horizontal", w: 16, h: 9 }, vertical: { name: "Vertical", w: 9, h: 16 }, cine: { name: "Cine", w: 21, h: 9 } } as const;
export type Format = keyof typeof FORMATS;
export const aspectOf = (f: Format) => FORMATS[f].w / FORMATS[f].h;

const rad = Math.PI / 180, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const turn = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;
const LIMITS: Record<RigKind, { r: [number, number]; h: [number, number] }> = {
  fija: { r: [0, 0], h: [0.3, 3] }, mano: { r: [0, 0], h: [0.4, 2.2] }, grua: { r: [2, 14], h: [0.5, 11] },
  carril: { r: [-15, 15], h: [0.3, 3] }, seguir: { r: [1.6, 24], h: [0.4, 8] }, dron: { r: [0, 0], h: [3, 80] },
};
const START: Record<RigKind, Partial<Rig>> = {
  fija: { h: 1.5, lens: 35 }, mano: { h: 1.6, lens: 24 }, grua: { r: 7, h: 5, lens: 24 }, carril: { r: -6, h: 1.2, lens: 35 }, seguir: { r: 5, h: 1.6, lens: 35 }, dron: { h: 16, lens: 24 },
};

/** Monta una cámara cerca de `at`, mirando a `aim`. `ry` es hacia dónde mira quien la monta. */
export function newRig(kind: RigKind, at: { x: number; z: number; ry: number }, aim: string | null, used: readonly Rig[]): Rig {
  let n = 1; while (used.some((r) => r.id === `cam${n}`)) n++;
  const a = kind === "carril" ? at.ry + 90 : at.ry + 180;
  return { id: `cam${n}`, name: `Cámara ${n}`, kind, x: at.x, z: at.z, a, r: 0, h: 1.5, pan: 0, tilt: 0, lens: 35, op: "agente", move: "quieta", ...START[kind], aim };
}
export function fit(rig: Rig): Rig {
  const l = LIMITS[rig.kind];
  return { ...rig, r: clamp(rig.r, ...l.r), h: clamp(rig.h, ...l.h), lens: clamp(rig.lens, 14, 135), tilt: clamp(rig.tilt, -70, 60), pan: rig.aim ? clamp(rig.pan, -40, 40) : rig.pan };
}
const aimed = (rig: Rig, actors: readonly ActorNow[]) => (rig.aim ? actors.find((a) => a.id === rig.aim) ?? null : null);

/** Dónde está la lente y a qué punto mira. Nunca queda por debajo del suelo. */
export function poseOf(rig: Rig, actors: readonly ActorNow[], ground: Ground, time = 0): Pose {
  const subject = aimed(rig, actors), arm = rig.a * rad;
  const foot = rig.kind === "seguir" && subject ? subject : rig;
  const x = foot.x + Math.sin(arm) * rig.r, z = foot.z + Math.cos(arm) * rig.r;
  const level = rig.kind === "seguir" && subject ? subject.y : Math.max(ground(rig.x, rig.z), 0);
  let y = Math.max(level + rig.h, Math.max(ground(x, z), 0) + 0.35);
  let yaw = rig.pan, pitch = rig.tilt, far = 12;
  if (subject) {
    const dx = subject.x - x, dy = subject.y + CHEST - y, dz = subject.z - z;
    far = Math.max(0.5, Math.hypot(dx, dy, dz)); yaw += Math.atan2(dx, dz) / rad; pitch += Math.atan2(dy, Math.hypot(dx, dz)) / rad;
  } else if (rig.kind !== "fija" && rig.kind !== "mano" && rig.kind !== "dron") yaw += rig.a + 180;
  if (rig.kind === "mano") { yaw += Math.sin(time * 1.7) * 0.55 + Math.sin(time * 4.3) * 0.22; pitch += Math.sin(time * 2.1 + 1) * 0.45 + Math.sin(time * 5.1) * 0.16; y += Math.sin(time * 1.3) * 0.02; }
  pitch = clamp(pitch, -88, 88);
  return { x, y, z, tx: x + Math.sin(yaw * rad) * Math.cos(pitch * rad) * far, ty: y + Math.sin(pitch * rad) * far, tz: z + Math.cos(yaw * rad) * Math.cos(pitch * rad) * far, lens: rig.lens };
}
/** Campo de visión vertical de una lente de cine (lado largo del sensor, 36 mm). */
export const fovOf = (lens: number, aspect: number) => (2 * Math.atan(18 / lens / Math.max(1, aspect))) / rad;

/** Mover la cámara a mano: la palanca hace lo propio de cada aparato y `lift` sube o baja. */
export function operate(rig: Rig, jx: number, jy: number, lift: number, dt: number, viewYaw = 0): Rig {
  const n = { ...rig };
  if (rig.kind === "fija" || rig.kind === "mano") { n.pan -= jx * 40 * dt; n.tilt -= jy * 28 * dt; }
  else if (rig.kind === "grua") { n.a += jx * 32 * dt; n.r -= jy * 4 * dt; }
  else if (rig.kind === "carril") n.r += jx * 4 * dt;
  else if (rig.kind === "seguir") { n.a += jx * 60 * dt; n.r += jy * 5 * dt; }
  else { const y = viewYaw * rad, s = 14 * dt; n.x += (-Math.sin(y) * jy - Math.cos(y) * jx) * s; n.z += (-Math.cos(y) * jy + Math.sin(y) * jx) * s; }
  n.h += lift * (rig.kind === "dron" ? 9 : rig.kind === "grua" ? 3.5 : 1) * dt;
  return fit(n);
}
/** Lo que hace el agente que lleva la cámara. Son órdenes de rodaje fijas, no una IA que decide sola. */
export function agentStep(rig: Rig, actors: readonly ActorNow[], time: number, dt: number): Rig {
  if (rig.move === "quieta") return rig;
  const n = { ...rig }, subject = aimed(rig, actors), still = rig.kind === "fija" || rig.kind === "mano";
  if (rig.move === "subir" || rig.move === "bajar") n.h += (rig.move === "subir" ? 1 : -1) * (rig.kind === "dron" ? 3 : rig.kind === "grua" ? 1.4 : 0.25) * dt;
  else if (rig.move === "acercar" || rig.move === "alejar") {
    const k = rig.move === "acercar" ? 1 : -1;
    if (still) n.lens = clamp(rig.lens + k * 3.5 * dt, 18, 85);
    else if (rig.kind === "seguir") n.r -= k * 0.8 * dt;
    else if (subject) {
      const p = poseOf(rig, actors, () => 0), dx = subject.x - p.x, dz = subject.z - p.z, d = Math.hypot(dx, dz);
      if (d > 0.1 && (k < 0 ? d < 40 : d > 2.4)) { n.x += (dx / d) * k * 1.3 * dt; n.z += (dz / d) * k * 1.3 * dt; }
    }
  } else if (rig.move === "rodear") {
    if (rig.kind === "dron" && subject) { const s = 14 * rad * dt, dx = rig.x - subject.x, dz = rig.z - subject.z; n.x = subject.x + dx * Math.cos(s) + dz * Math.sin(s); n.z = subject.z - dx * Math.sin(s) + dz * Math.cos(s); }
    else if (still) n.pan += Math.cos(time * 0.4) * 5 * dt;
    else if (rig.kind !== "carril") n.a += (rig.kind === "grua" ? 9 : 16) * dt;
  } else if (rig.kind === "carril") n.r = Math.sin(time * 0.28) * 7;
  else if (rig.kind === "seguir" || rig.kind === "grua") n.a += Math.cos(time * 0.4) * 10 * dt;
  else n.pan += Math.cos(time * 0.4) * 5 * dt;
  return fit(n);
}
/** El peso del aparato: lo que se ve persigue a lo que se pide, así una grúa arranca y frena con suavidad. */
export function ease(now: Rig, want: Rig, dt: number): Rig {
  const k = 1 - Math.exp(-dt * (want.kind === "grua" ? 2.6 : want.kind === "dron" ? 2.2 : want.kind === "mano" ? 9 : 4.5)), go = (a: number, b: number) => a + (b - a) * k;
  return { ...want, x: go(now.x, want.x), z: go(now.z, want.z), a: now.a + turn(now.a, want.a) * k, r: go(now.r, want.r), h: go(now.h, want.h), pan: now.pan + turn(now.pan, want.pan) * k, tilt: go(now.tilt, want.tilt), lens: go(now.lens, want.lens) };
}

// ───────── Medir el cuadro ─────────
/** Sitio en el cuadro: x de 0 (izquierda) a 1, y de 0 (arriba) a 1. `depth` negativo es detrás de la cámara. */
export function project(p: Pose, point: { x: number; y: number; z: number }, aspect: number): { x: number; y: number; depth: number } {
  const fx = p.tx - p.x, fy = p.ty - p.y, fz = p.tz - p.z, fl = Math.hypot(fx, fy, fz) || 1, f = [fx / fl, fy / fl, fz / fl] as const;
  const rl = Math.hypot(f[0], f[2]) || 1, r = [-f[2] / rl, 0, f[0] / rl] as const, u = [-r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1]] as const;
  const dx = point.x - p.x, dy = point.y - p.y, dz = point.z - p.z, depth = dx * f[0] + dy * f[1] + dz * f[2], half = Math.tan((fovOf(p.lens, aspect) * rad) / 2), d = Math.max(0.01, Math.abs(depth));
  return { x: 0.5 + (dx * r[0] + dz * r[2]) / (d * half * aspect * 2), y: 0.5 - (dx * u[0] + dy * u[1] + dz * u[2]) / (d * half * 2), depth };
}
/** Cuánto alto del cuadro ocupa una persona. 1 es de pies a cabeza justo. */
export function sizeIn(p: Pose, a: { x: number; y: number; z: number }, aspect: number): number {
  const at = project(p, { x: a.x, y: a.y + CHEST, z: a.z }, aspect);
  return at.depth <= 0.1 ? 0 : BODY / (2 * Math.tan((fovOf(p.lens, aspect) * rad) / 2) * at.depth);
}
export const inFrame = (p: Pose, a: { x: number; y: number; z: number }, aspect: number) => { const at = project(p, { x: a.x, y: a.y + CHEST, z: a.z }, aspect); return at.depth > 0.2 && at.x > -0.05 && at.x < 1.05 && at.y > -0.1 && at.y < 1.1; };
export const framing = (size: number) => (size >= 4 ? "primerísimo primer plano" : size >= 2.2 ? "primer plano" : size >= 1.15 ? "plano medio" : size >= 0.55 ? "plano entero" : size >= 0.12 ? "plano general" : "gran plano general");

/** Realizador automático: aguanta el plano, y cambia cuando se pierde al protagonista o pasa un rato. */
export function autoCut(air: string, since: number, cams: readonly { id: string; pose: Pose; aim: string | null }[], actors: readonly ActorNow[], aspect: number, hold = 5): string {
  if (since < 2.5 || cams.length < 2) return air;
  const score = (c: { pose: Pose; aim: string | null }) => {
    const a = actors.find((x) => x.id === c.aim) ?? actors[0]; if (!a || !inFrame(c.pose, a, aspect)) return -5;
    const s = sizeIn(c.pose, a, aspect), front = Math.cos((Math.atan2(c.pose.x - a.x, c.pose.z - a.z) / rad - a.ry) * rad);
    return -Math.abs(Math.log(Math.max(0.03, s) / 0.75)) + front * 0.4;
  };
  const now = cams.find((c) => c.id === air), lost = !now || score(now) <= -4;
  if (!lost && since < hold) return air;
  const best = cams.filter((c) => c.id !== air).map((c) => ({ id: c.id, s: score(c) })).sort((a, b) => b.s - a.s)[0];
  return best && best.s > -4 ? best.id : air;
}

// ───────── La toma: lo que se movió, por separado del vídeo ─────────
/** `track`: por instante, x, y, z, giro, andar y si está en el aire. `cams[].track`: x, y, z, a qué mira (x, y, z) y lente. */
export interface Take {
  v: 1; id: string; name: string; at: number; seconds: number; fps: number; format: Format; place: string;
  actors: { id: string; name: string; look: string; who?: CharacterDraft; track: number[] }[];
  cams: { id: string; name: string; kind: RigKind | "juego"; aim: string | null; track: number[] }[];
  cuts: { t: number; cam: string }[];
}
const A = 6, C = 7, round = (v: number) => Math.round(v * 1000) / 1000 + 0;
export class TakeRecorder {
  readonly take: Take; private frames = 0; private clock = 0;
  constructor(meta: Pick<Take, "id" | "name" | "at" | "format" | "place">, air: string) { this.take = { v: 1, ...meta, seconds: 0, fps: TAKE_FPS, actors: [], cams: [], cuts: [{ t: 0, cam: air }] }; }
  get seconds() { return this.clock; }
  get full() { return this.clock >= MAX_TAKE_SECONDS; }
  cut(cam: string) {
    const list = this.take.cuts, last = list[list.length - 1]!; if (last.cam === cam) return;
    if (this.clock - last.t < 0.12) { last.cam = cam; if (list[list.length - 2]?.cam === cam) list.pop(); } else list.push({ t: round(this.clock), cam });
  }
  /** Se llama en cada cuadro; guarda doce instantes por segundo. Quien llega tarde repite su primer sitio hacia atrás. */
  frame(dt: number, actors: readonly ActorNow[], cams: readonly { id: string; name: string; kind: RigKind | "juego"; aim: string | null; pose: Pose }[]) {
    if (this.full) return;
    while (this.frames <= this.clock * TAKE_FPS) {
      const n = this.frames++;
      const add = <T extends { id: string; track: number[] }>(list: T[], id: string, make: () => T, size: number, now: number[]) => {
        let have = list.find((x) => x.id === id); if (!have) { have = make(); list.push(have); while (have.track.length < n * size) have.track.push(...now); }
        have.track.push(...now);
      };
      for (const a of actors) if (this.take.actors.some((x) => x.id === a.id) || this.take.actors.length < MAX_ACTORS) add(this.take.actors, a.id, () => ({ id: a.id, name: a.name, look: a.look, ...(a.who ? { who: a.who } : {}), track: [] }), A, [a.x, a.y, a.z, a.ry, a.walk, a.air ? 1 : 0].map(round));
      for (const c of cams) add(this.take.cams, c.id, () => ({ id: c.id, name: c.name, kind: c.kind, aim: c.aim, track: [] }), C, [c.pose.x, c.pose.y, c.pose.z, c.pose.tx, c.pose.ty, c.pose.tz, c.pose.lens].map(round));
      // Quien se va se queda en su último sitio.
      for (const [list, size] of [[this.take.actors, A], [this.take.cams, C]] as const) for (const x of list) if (x.track.length < (n + 1) * size) x.track.push(...x.track.slice(-size));
    }
    this.clock = Math.min(MAX_TAKE_SECONDS, this.clock + dt); this.take.seconds = round(this.clock);
  }
}
function at(track: readonly number[], size: number, fps: number, t: number, angle = -1): number[] {
  const last = track.length / size - 1; if (last < 0) return new Array<number>(size).fill(0);
  const f = clamp(t * fps, 0, last), i = Math.floor(f), j = Math.min(last, i + 1), k = f - i;
  return Array.from({ length: size }, (_, n) => { const a = track[i * size + n]!, b = track[j * size + n]!; return n === angle ? a + turn(a, b) * k : a + (b - a) * k; });
}
export const actorsAt = (take: Take, t: number): ActorNow[] => take.actors.map(({ id, name, look, who, track }) => { const v = at(track, A, take.fps, t, 3); return { id, name, look, ...(who ? { who } : {}), x: v[0]!, y: v[1]!, z: v[2]!, ry: v[3]!, walk: v[4]!, air: v[5]! > 0.5 }; });
export function camAt(take: Take, cam: string, t: number): Pose | null {
  const c = take.cams.find((x) => x.id === cam); if (!c || !c.track.length) return null;
  const v = at(c.track, C, take.fps, t); return { x: v[0]!, y: v[1]!, z: v[2]!, tx: v[3]!, ty: v[4]!, tz: v[5]!, lens: v[6]! };
}
export const airAt = (take: Take, t: number) => { let cam = take.cuts[0]?.cam ?? ""; for (const c of take.cuts) if (c.t <= t + 1e-6) cam = c.cam; return cam; };

// ───────── De la toma al texto: se mide, no se inventa ─────────
/** El sol del gran mundo está fijo. */
const SUN_YAW = 35;
export interface Shot { n: number; from: number; to: number; cam: string; text: string; subject: string | null }
const num = (v: number, d = 1) => v.toFixed(d).replace(".", ",").replace(/,0$/, "");
const side = (x: number) => (x < 0.38 ? "a la izquierda" : x > 0.62 ? "a la derecha" : "en el centro");
const lensWord = (l: number) => (l <= 20 ? "gran angular extremo" : l <= 28 ? "gran angular" : l <= 42 ? "lente normal ancha" : l <= 65 ? "lente normal" : "teleobjetivo corto");

function shotText(take: Take, cam: string, from: number, to: number): { text: string; subject: string | null } {
  const aspect = aspectOf(take.format), a = camAt(take, cam, from)!, b = camAt(take, cam, Math.max(from, to - 0.02))!, mid = (from + to) / 2, m = camAt(take, cam, mid)!, info = take.cams.find((c) => c.id === cam)!;
  const start = actorsAt(take, from), end = actorsAt(take, to), middle = actorsAt(take, mid);
  const seen = take.actors.filter((x) => [0.05, 0.25, 0.5, 0.75, 0.95].some((k) => { const t = from + (to - from) * k; return inFrame(camAt(take, cam, t)!, actorsAt(take, t).find((y) => y.id === x.id)!, aspect); }));
  const who = seen.find((x) => x.id === info.aim) ?? [...seen].sort((p, q) => sizeIn(m, middle.find((y) => y.id === q.id)!, aspect) - sizeIn(m, middle.find((y) => y.id === p.id)!, aspect))[0];
  const travel = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), moves: string[] = [];
  let frame = "paisaje sin personas", action = "no hay personas en el cuadro", height = `a ${num(Math.max(0.3, info.kind === "dron" ? m.y : m.y - (middle[0]?.y ?? 0)))} m de altura`;
  if (who) {
    const s = start.find((x) => x.id === who.id)!, e = end.find((x) => x.id === who.id)!, c = middle.find((x) => x.id === who.id)!;
    const d0 = Math.hypot(a.x - s.x, a.y - s.y - CHEST, a.z - s.z), d1 = Math.hypot(b.x - e.x, b.y - e.y - CHEST, b.z - e.z), run = Math.hypot(e.x - s.x, e.z - s.z), bearing = turn(Math.atan2(a.x - s.x, a.z - s.z) / rad, Math.atan2(b.x - e.x, b.z - e.z) / rad);
    if (b.y - e.y - (a.y - s.y) > 0.6) moves.push(`sube ${num(b.y - e.y - (a.y - s.y))} m`); else if (a.y - s.y - (b.y - e.y) > 0.6) moves.push(`baja ${num(a.y - s.y - (b.y - e.y))} m`);
    if (Math.abs(bearing) > 18 && travel > 0.8) moves.push(`rodea al personaje ${Math.round(Math.abs(bearing))} grados`);
    if (travel > 0.8 && d1 < d0 * 0.85) moves.push(`se acerca de ${num(d0)} a ${num(d1)} m`); else if (travel > 0.8 && d1 > d0 * 1.18) moves.push(`se aleja de ${num(d0)} a ${num(d1)} m`);
    if (run > 1.5 && travel > run * 0.6 && Math.abs(d1 - d0) < Math.max(1, d0 * 0.2)) moves.push("acompaña al personaje a su misma velocidad");
    const p0 = project(a, { x: s.x, y: s.y + CHEST, z: s.z }, aspect), p1 = project(b, { x: e.x, y: e.y + CHEST, z: e.z }, aspect), s0 = framing(sizeIn(a, s, aspect)), s1 = framing(sizeIn(b, e, aspect));
    frame = s0 === s1 ? `${s0}, ${who.name} ${side(p0.x)}` : `de ${s0} a ${s1}, ${who.name} ${side(p0.x)}`; if (side(p0.x) !== side(p1.x)) frame += ` al empezar y ${side(p1.x)} al terminar`;
    height = `a ${num(Math.max(0.2, m.y - c.y))} m del suelo que pisa ${who.name}`;
    const facing = Math.cos((Math.atan2(m.x - c.x, m.z - c.z) / rad - c.ry) * rad), seenFrom = facing > 0.6 ? "de cara" : facing < -0.6 ? "de espaldas" : "de perfil";
    action = seen.map((x) => {
      const s2 = start.find((y) => y.id === x.id)!, e2 = end.find((y) => y.id === x.id)!, i0 = Math.floor(from * take.fps), i1 = Math.max(i0 + 1, Math.ceil(to * take.fps));
      let metres = 0, jumps = 0, was = false; for (let i = i0; i < i1; i++) { const p = i * A, q = Math.min(x.track.length / A - 1, i + 1) * A; if (p + 5 >= x.track.length) break; metres += Math.hypot(x.track[q]! - x.track[p]!, x.track[q + 2]! - x.track[p + 2]!); const air = x.track[p + 5]! > 0.5; if (air && !was) jumps++; was = air; }
      const v = metres / Math.max(0.1, to - from), h0 = project(a, { x: s2.x, y: s2.y + CHEST, z: s2.z }, aspect), h1 = project(b, { x: e2.x, y: e2.y + CHEST, z: e2.z }, aspect);
      const verb = v < 0.25 ? "está quieto en su sitio" : v < 3 ? "camina" : v < 8 ? "corre" : "avanza muy rápido", dir = v < 0.25 || Math.abs(h1.x - h0.x) < 0.12 || h0.depth <= 0 || h1.depth <= 0 ? "" : h1.x > h0.x ? " hacia la derecha del cuadro" : " hacia la izquierda del cuadro";
      return `${x.name} ${verb}${v < 0.25 ? "" : ` a ${num(v)} m por segundo`}${dir}${jumps ? ` y salta ${jumps === 1 ? "una vez" : `${jumps} veces`}` : ""}${x.id === who.id ? `, visto ${seenFrom}` : ""}`;
    }).join(". ");
  } else if (travel > 0.8) moves.push(`se desplaza ${num(travel)} m`);
  if (Math.abs(b.lens - a.lens) > 4) moves.push(`zoom de ${Math.round(a.lens)} a ${Math.round(b.lens)} mm`);
  if (!moves.length) { const spin = Math.abs(turn(Math.atan2(a.tx - a.x, a.tz - a.z) / rad, Math.atan2(b.tx - b.x, b.tz - b.z) / rad)); moves.push(spin > 8 ? `panorámica de ${Math.round(spin)} grados desde un sitio fijo` : "fija"); }
  const sun = Math.cos((Math.atan2(m.tx - m.x, m.tz - m.z) / rad - SUN_YAW) * rad), light = sun > 0.5 ? "sol de frente a la cámara, contraluz suave" : sun < -0.5 ? "sol detrás de la cámara, luz frontal" : "sol lateral, sombras marcadas";
  return { subject: who?.id ?? null, text: `Cámara: ${Math.round(a.lens)} mm (${lensWord(a.lens)}), ${height}${info.kind === "mano" ? ", en mano con temblor leve" : info.kind === "dron" ? ", desde el aire" : ""}. Movimiento: ${moves.join(", ")}.\nCuadro: ${frame}.\nAcción: ${action}.\nLuz: ${light}.` };
}
/** Un plano por corte; si uno dura más que el máximo del generador, se parte en trozos seguidos. */
export function shotsOf(take: Take, max = Infinity): Shot[] {
  const out: Shot[] = [];
  take.cuts.forEach((c, i) => {
    const end = take.cuts[i + 1]?.t ?? take.seconds, length = end - c.t; if (length < 0.2 || !camAt(take, c.cam, c.t)) return;
    const parts = Math.max(1, Math.ceil((length - 0.05) / max));
    for (let k = 0; k < parts; k++) { const from = c.t + (length * k) / parts, to = c.t + (length * (k + 1)) / parts; out.push({ n: out.length + 1, from: round(from), to: round(to), cam: c.cam, ...shotText(take, c.cam, from, to) }); }
  });
  return out;
}
export interface Maker { id: string; name: string; max: number; multi: boolean }
/** Duraciones por clip. Son de partida: cada generador cambia sus límites, así que el máximo se puede tocar. */
export const MAKERS: readonly Maker[] = [{ id: "corto", name: "Clips de 6 s (Grok y parecidos)", max: 6, multi: false }, { id: "medio", name: "Clips de 8 s", max: 8, multi: false }, { id: "largo", name: "Hasta 30 s seguidos (Muse Video 2)", max: 30, multi: true }];
export interface Clip { n: number; file: string; seconds: number; shots: number[]; prompt: string }
export function clipsOf(take: Take, maker: Pick<Maker, "max" | "multi">, style: string): Clip[] {
  const shots = shotsOf(take, maker.max), groups: Shot[][] = [];
  for (const s of shots) { const g = groups[groups.length - 1]; if (maker.multi && g && s.to - g[0]!.from <= maker.max + 0.01) g.push(s); else groups.push([s]); }
  return groups.map((g, i) => {
    const from = g[0]!.from, seconds = round(g[g.length - 1]!.to - from), previous = groups[i - 1]?.at(-1), follows = previous && previous.cam === g[0]!.cam;
    const cast = take.actors.filter((x) => g.some((s) => s.text.includes(x.name))), f = FORMATS[take.format];
    return { n: i + 1, file: `${String(i + 1).padStart(2, "0")}.mp4`, seconds, shots: g.map((s) => s.n), prompt: [
      `Vídeo de ${num(seconds)} segundos, formato ${f.w}:${f.h}. ${style.trim() || "Cine realista, imagen natural."}`,
      `Lugar: ${take.place}.`,
      cast.length ? `Personajes (exactamente ${cast.length}, los mismos en todos los clips): ${cast.map((x) => `${x.name}, ${x.look}`).join("; ")}.` : "Sin personas.",
      follows ? "Continúa justo donde terminó el clip anterior, con la misma cámara, luz y ropa." : "",
      ...g.map((s, k) => `${g.length > 1 ? `Plano ${k + 1}, de ${num(s.from - from)} a ${num(s.to - from)} s. Corte seco.\n` : ""}${s.text}`),
      "Sin textos, sin logotipos, sin marcas de agua y sin personas añadidas.",
    ].filter(Boolean).join("\n") };
  });
}
/** Todo lo que hace falta para generar fuera y volver a montar en orden. */
export function scriptOf(take: Take, clips: readonly Clip[]): string {
  return [`# ${take.name}`, `${num(take.seconds)} s · ${FORMATS[take.format].name} · ${clips.length} ${clips.length === 1 ? "clip" : "clips"}`, "", "Guarda cada vídeo con el nombre indicado: así se montan en orden.", ...clips.flatMap((c) => ["", `## ${c.file} · ${num(c.seconds)} s`, "", c.prompt])].join("\n") + "\n";
}

const colour = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number], hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo;
  if (d < 0.09) return l > 0.82 ? "blanco" : l < 0.24 ? "negro" : "gris";
  const h = (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  if (h < 45 && l < 0.42) return "marrón"; return h < 14 || h >= 345 ? "rojo" : h < 42 ? "naranja" : h < 68 ? "amarillo" : h < 165 ? "verde" : h < 195 ? "turquesa" : h < 255 ? "azul" : h < 290 ? "morado" : "rosa";
};
/** Cómo es un muñeco, dicho para un generador: ropa y pelo, sin nombres ni datos de nadie real. */
export function lookOf(w: CharacterDraft): string {
  const extra = w.accessory && !/^(nada|ninguno|sin )/i.test(w.accessory) ? `, con ${w.accessory.toLowerCase()}` : "", beard = w.beard && w.beard !== "Sin barba" ? `, barba ${w.beard.toLowerCase()}` : "";
  return `personaje inventado de pelo ${w.hair.toLowerCase()} ${colour(w.hairColor)}${beard}, ${w.top.toLowerCase()} color ${colour(w.topColor)}, pantalón ${colour(w.bottomColor)}, zapatos color ${colour(w.shoeColor)}${extra}`;
}

// ───────── Órdenes de rodaje, dichas o escritas ─────────
export type Order = { type: "accion" } | { type: "corten" } | { type: "foto" } | { type: "aire"; cam: number } | { type: "mover"; cam: number | null; move: Move } | { type: "seguir"; cam: number | null; name: string } | { type: "lente"; cam: number | null; lens: number };
const plain = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¡!¿?.,;:]/g, " ").replace(/\s+/g, " ").trim();
const WORDS: Record<string, number> = { uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
export function orderOf(text: string, names: readonly string[] = []): Order | null {
  const t = plain(text), found = /\b(?:camara|grua|dron|la|a la)\s+([1-6]|uno|una|dos|tres|cuatro|cinco|seis)\b/.exec(t), cam = found ? WORDS[found[1]!] ?? Number(found[1]) : null;
  if (/^(y )?(luces camara )?accion$|^(a )?grabar?$|^graba ya$/.test(t)) return { type: "accion" };
  if (/^(y )?corten$|^corta ya$|^para de grabar$|^deja de grabar$/.test(t)) return { type: "corten" };
  if (/\b(haz|saca|hazme) (una )?foto\b|^foto$/.test(t)) return { type: "foto" };
  const lens = /\b(?:lente|objetivo)(?: de)? (\d{2,3})\b/.exec(t); if (lens) return { type: "lente", cam, lens: clamp(Number(lens[1]), 14, 135) };
  const who = names.find((n) => plain(n) && new RegExp(`\\b${plain(n).replace(/[^a-z0-9 ]/g, "")}\\b`).test(t));
  if (who && /\b(sigue|siga|seguir|mira|mire|enfoca|apunta)\b/.test(t)) return { type: "seguir", cam, name: who };
  const moves: [RegExp, Move][] = [[/\b(acerca|acercate|acercarse|mas cerca)\b/, "acercar"], [/\b(aleja|alejate|alejarse|mas lejos)\b/, "alejar"], [/\b(sube|subir|arriba)\b/, "subir"], [/\b(baja|bajar|abajo)\b/, "bajar"], [/\b(rodea|rodear|da la vuelta|gira alrededor)\b/, "rodear"], [/\b(desliza|deslizate|deslizar|travelling)\b/, "deslizar"], [/\b(quieta|quieto|para|parate|frena)\b/, "quieta"]];
  if (/\b(camara|grua|dron|carril)\b/.test(t)) for (const [re, move] of moves) if (re.test(t)) return { type: "mover", cam, move };
  if (cam && /\b(corta|cambia|pasa|pon|dame|camara)\b/.test(t)) return { type: "aire", cam };
  return null;
}

// ───────── Dos personas en el mismo plató ─────────
export interface StageMessage { rigs: Rig[]; air: string }
/** Lee lo que manda el compañero sin fiarse: lo que no encaja se descarta. Quien allí es «yo», aquí es «companero». */
export function readStage(raw: unknown): StageMessage | null {
  const m = raw as { rigs?: unknown; air?: unknown } | null; if (!m || typeof m !== "object" || !Array.isArray(m.rigs) || typeof m.air !== "string") return null;
  const rigs: Rig[] = [], swap: Record<string, Operator> = { yo: "companero", companero: "yo", agente: "agente", nadie: "nadie" };
  for (const x of m.rigs.slice(0, MAX_RIGS) as Partial<Rig>[]) {
    if (!x || typeof x !== "object" || !/^cam[1-6]$/.test(String(x.id)) || !Object.hasOwn(LIMITS, String(x.kind)) || !Object.hasOwn(MOVE_NAMES, String(x.move)) || !Object.hasOwn(swap, String(x.op)) || rigs.some((r) => r.id === x.id)) return null;
    if ([x.x, x.z, x.a, x.r, x.h, x.pan, x.tilt, x.lens].some((v) => typeof v !== "number" || !Number.isFinite(v) || Math.abs(v) > 1e5)) return null;
    rigs.push(fit({ id: x.id!, name: `Cámara ${x.id!.slice(3)}`, kind: x.kind!, x: x.x!, z: x.z!, a: x.a!, r: x.r!, h: x.h!, pan: x.pan!, tilt: x.tilt!, lens: x.lens!, aim: typeof x.aim === "string" ? x.aim.slice(0, 80) : null, op: swap[x.op!]!, move: x.move! }));
  }
  return { rigs, air: m.air === "juego" || rigs.some((r) => r.id === m.air) ? m.air : "juego" };
}
