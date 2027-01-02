// RODAJE_V1 - lo que pasa en el plató en cada instante: quién maneja, qué cámara está en el aire, qué se graba y qué se repite.
import { txt } from "../../../i18n";
import type { FilmHook } from "./open-engine";
import { actorsAt, agentStep, airAt, aspectOf, autoCut, camAt, ease, fit, MAX_RIGS, newRig, operate, poseOf, TakeRecorder, type ActorNow, type Format, type Ground, type Order, type Pose, type Rig, type RigKind, type StageMessage, type Take } from "./rodaje";
import type { GearView } from "./gear";

export interface FilmState { rigs: Rig[]; air: string; driving: string | null; auto: boolean; format: Format; recording: number | null; replay: { name: string; t: number; seconds: number; own: boolean } | null; actors: { id: string; name: string }[]; look: boolean }
const KIT = "juego";

export class Film implements FilmHook {
  rigs: Rig[] = []; air = KIT; driving: string | null = null; auto = false; format: Format = "vertical";
  /** Mirar por la cámara (true) o ver el plató entero con sus aparatos (false). Al grabar siempre se mira por la cámara. */
  look = true;
  readonly input = { x: 0, y: 0, lift: 0 };
  private shown = new Map<string, Rig>(); private actors: ActorNow[] = []; private at = { x: 0, z: 0, ry: 0 }; private yaw = 0; private since = 0; private told = 0; private clock = 0;
  private rec: TakeRecorder | null = null; private again: { take: Take; t: number; own: boolean } | null = null; private dirty = false; private sent = 0;
  constructor(private readonly onState: (s: FilmState) => void, private readonly onEnd: (why: "toma" | "limite") => void) {}

  state(): FilmState {
    return { rigs: this.rigs.slice(), air: this.air, driving: this.driving, auto: this.auto, format: this.format, recording: this.rec ? this.rec.seconds : null, look: this.look,
      replay: this.again ? { name: this.again.take.name, t: this.again.t, seconds: this.again.take.seconds, own: this.again.own } : null, actors: this.actors.map(({ id, name }) => ({ id, name })) };
  }
  private tell() { this.told = this.clock; this.onState(this.state()); }
  private changed() { this.dirty = true; this.tell(); }
  get recording() { return this.rec !== null; }
  get replaying() { return this.again !== null; }

  add(kind: RigKind): Rig | null {
    if (this.rigs.length >= MAX_RIGS) return null;
    // Se planta delante del protagonista, para verle la cara, cada una algo más a un lado que la anterior.
    const side = this.at.ry + [0, 40, -40, 75, -75, 150][this.rigs.length]!, d = kind === "grua" ? 11 : kind === "dron" ? 18 : 6, s = side * Math.PI / 180;
    const rig = newRig(kind, { x: this.at.x + Math.sin(s) * d, z: this.at.z + Math.cos(s) * d, ry: side + 180 }, this.actors[0]?.id ?? "yo", this.rigs);
    if (kind === "grua") rig.a = side + 180; if (kind === "seguir") rig.a = side;
    this.rigs = [...this.rigs, rig]; this.cut(rig.id); this.changed(); return rig;
  }
  edit(id: string, change: Partial<Omit<Rig, "id">>) {
    this.rigs = this.rigs.map((r) => (r.id === id ? fit({ ...r, ...change, ...("aim" in change && change.aim !== r.aim ? { pan: 0, tilt: 0 } : {}) }) : r));
    if (change.op) { if (change.op === "yo") { this.rigs = this.rigs.map((r) => (r.op === "yo" && r.id !== id ? { ...r, op: "agente" } : r)); this.driving = id; } else if (this.driving === id) this.driving = null; }
    this.changed();
  }
  remove(id: string) { this.rigs = this.rigs.filter((r) => r.id !== id); this.shown.delete(id); if (this.driving === id) this.driving = null; if (this.air === id) this.cut(this.rigs[0]?.id ?? KIT); this.changed(); }
  drive(id: string | null) { if (id) this.edit(id, { op: "yo" }); else if (this.driving) this.edit(this.driving, { op: "agente", move: "quieta" }); }
  cut(id: string) { if (id !== KIT && !this.rigs.some((r) => r.id === id)) return; if (id !== this.air) { this.air = id; this.since = 0; this.rec?.cut(id); } if (this.again) this.again.own = false; this.changed(); }
  setAuto(on: boolean) { this.auto = on; this.tell(); }
  setLook(on: boolean) { this.look = on; this.tell(); }
  setFormat(f: Format) { if (this.rec) return; this.format = f; this.tell(); }
  /** Un dedo corrige el encuadre de la cámara que llevas. */
  drag(dx: number, dy: number) { const r = this.rigs.find((x) => x.id === this.driving); if (r) { this.rigs = this.rigs.map((x) => (x === r ? fit({ ...r, pan: r.pan + dx * 0.09, tilt: r.tilt + dy * 0.09 }) : x)); this.dirty = true; } }
  zoom(k: number) { const r = this.rigs.find((x) => x.id === this.driving); if (r) this.edit(r.id, { lens: r.lens / k }); }

  start(meta: Pick<Take, "id" | "name" | "at" | "place">) { if (this.again && !this.again.own) this.again.t = 0; this.look = true; this.since = 0; this.rec = new TakeRecorder({ ...meta, format: this.format }, this.airNow()); this.tell(); }
  stop(): Take | null { const t = this.rec?.take ?? null; this.rec = null; this.tell(); return t && t.seconds > 0.4 ? t : null; }
  /** Repite una toma. `own`: con sus cámaras; si no, los actores repiten y tú vuelves a filmar. */
  replay(take: Take, own: boolean) { this.again = { take, t: 0, own }; this.format = take.format; this.look = true; this.input.x = this.input.y = 0; this.tell(); }
  endReplay() { this.again = null; if (this.air !== KIT && !this.rigs.some((r) => r.id === this.air)) this.air = KIT; this.tell(); }
  private airNow() { return this.again?.own ? airAt(this.again.take, this.again.t) : this.air; }

  /** Una orden dicha o escrita que afecta a cámaras. Las de grabar y foto las hace la pantalla. */
  obey(o: Order): string | null {
    const target = "cam" in o && o.cam ? this.rigs.find((r) => r.id === `cam${o.cam}`) : this.rigs.find((r) => r.id === this.air) ?? this.rigs[0];
    if (o.type === "accion" || o.type === "corten" || o.type === "foto") return null;
    if (!target) return txt("Esa cámara no está montada");
    if (o.type === "aire") { this.cut(target.id); return txt("{name} en el aire", { name: target.name }); }
    if (o.type === "mover") { this.edit(target.id, { op: "agente", move: o.move }); return `${target.name}: entendido`; }
    if (o.type === "lente") { this.edit(target.id, { lens: o.lens }); return txt("{name}: lente de {round}", { name: target.name, round: Math.round(o.lens) }); }
    const who = this.actors.find((a) => a.name === o.name); if (!who) return txt("{name} no está cerca", { name: o.name });
    this.edit(target.id, { aim: who.id }); return txt("{name} sigue a {nameb}", { name: target.name, nameb: o.name });
  }

  /** Para el otro jugador: solo cuando algo cambia y como mucho tres veces por segundo. */
  outbox(now: number): StageMessage | null { if (!this.dirty || now - this.sent < 330) return null; this.dirty = false; this.sent = now; return { rigs: this.rigs, air: this.air }; }
  /** Lo del compañero manda, menos en la cámara que llevas tú ahora mismo. `yo` allí es otro protagonista aquí. */
  remote(m: StageMessage, peer: string) {
    const mine = this.rigs.find((r) => r.id === this.driving);
    this.rigs = m.rigs.map((r) => (mine && r.id === mine.id ? mine : { ...r, aim: r.aim === "yo" ? peer : r.aim && !this.actors.some((a) => a.id === r.aim) ? "yo" : r.aim }));
    if (mine && !this.rigs.some((r) => r.id === mine.id)) this.driving = null;
    if (!this.driving) this.driving = this.rigs.find((r) => r.op === "yo")?.id ?? null;
    if (!this.again && !this.rec && !this.auto) this.air = m.air; else if (this.air !== KIT && !this.rigs.some((r) => r.id === this.air)) this.cut(KIT);
    this.tell();
  }

  step(dt: number, time: number, live: ActorNow[], game: Pose, ground: Ground) {
    this.clock += dt; this.since += dt; let over = false;
    if (this.again) { this.again.t += dt; if (this.again.t >= this.again.take.seconds) { this.again.t = this.again.take.seconds; over = true; } }
    const again = this.again, actors = again ? actorsAt(again.take, again.t) : live; this.actors = actors;
    const me = actors.find((a) => a.id === "yo") ?? actors[0]; if (me) this.at = me;
    const driven = this.rigs.find((r) => r.id === this.driving);
    this.rigs = this.rigs.map((r) => {
      if (r === driven) { const i = this.input; if (!i.x && !i.y && !i.lift) return r; this.dirty = true; return operate(r, i.x, i.y, i.lift, dt, this.yaw); }
      return r.op === "agente" ? agentStep(r, actors, time, dt) : r;
    });
    const cams = this.rigs.map((r) => { const s = ease(this.shown.get(r.id) ?? r, r, dt); this.shown.set(r.id, s); return { id: r.id, name: r.name, kind: r.kind as RigKind | "juego", aim: r.aim, pose: poseOf(s, actors, ground, time), rig: s }; });
    if (this.auto && !again?.own && cams.length > 1) { const next = autoCut(this.air, this.since, cams, actors, aspectOf(this.format)); if (next !== this.air) { this.air = next; this.since = 0; this.rec?.cut(next); this.dirty = true; } }
    const air = this.airNow(), pose = again?.own ? camAt(again.take, air, again.t) ?? game : air === KIT ? game : cams.find((c) => c.id === air)?.pose ?? game;
    const own = this.driving ? cams.find((c) => c.id === this.driving)?.pose : undefined;
    if (this.rec) {
      this.rec.cut(air);
      const all = again?.own ? again.take.cams.map((c) => ({ id: c.id, name: c.name, kind: c.kind, aim: c.aim, pose: camAt(again.take, c.id, again.t)! })) : [...cams.map(({ id, name, kind, aim, pose: p }) => ({ id, name, kind, aim, pose: p })), { id: KIT, name: txt("Juego"), kind: "juego" as const, aim: "yo", pose: game }];
      this.rec.frame(dt, actors, all);
      if (this.rec.full) this.onEnd("limite");
    }
    // Sin grabar, quien lleva una cámara ve por ella aunque en el aire haya otra.
    const through = this.rec || again?.own ? pose : own ?? (this.look ? pose : null);
    if (through) this.yaw = Math.atan2(through.tx - through.x, through.tz - through.z) / Math.PI * 180;
    if (over && again) { if (this.rec) this.onEnd("toma"); else if (again.own) this.endReplay(); else again.t = 0; }
    if (this.clock - this.told > 0.25) this.tell();
    const gear: GearView[] = through ? [] : cams.map((c) => ({ id: c.id, kind: c.rig.kind, pose: c.pose, foot: { x: c.rig.kind === "seguir" ? c.pose.x : c.rig.x, y: Math.max(0, ground(c.rig.kind === "seguir" ? c.pose.x : c.rig.x, c.rig.kind === "seguir" ? c.pose.z : c.rig.z)), z: c.rig.kind === "seguir" ? c.pose.z : c.rig.z }, crew: c.rig.op === "agente", air: c.id === air, rail: c.rig.a }));
    // El plató se ve desde lejos y algo en alto, para que quepan las cámaras.
    const k = 2.7, wide: Pose = { ...game, x: game.tx + (game.x - game.tx) * k, z: game.tz + (game.z - game.tz) * k, y: 0, lens: 24 };
    wide.y = Math.max(game.ty + (game.y - game.ty) * k, Math.max(0, ground(wide.x, wide.z)) + 3);
    return { pose: through ?? wide, actors: again ? actors : null, hold: this.driving !== null || again !== null, gear };
  }
}
