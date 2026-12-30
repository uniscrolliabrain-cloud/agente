// MESA_DJ_V1 - un plato: lee la canción a la velocidad que toque, adelante, atrás o con el dedo encima. Corre en el hilo del sonido, por eso responde al instante.
// Es JavaScript a propósito: el navegador lo carga tal cual, sin pasar por TypeScript.
const Base = globalThis.AudioWorkletProcessor ?? class { constructor() { this.port = { onmessage: null, postMessage() {} }; } };
const TROZO = 2048, MEDIO = 1024, BUSCA = 480, FUNDE = 192, SUAVE = Float32Array.from({ length: MEDIO }, (_, i) => 0.5 - 0.5 * Math.cos(Math.PI * i / MEDIO));

export class Plato extends Base {
  constructor() {
    super();
    this.l = this.r = null; this.n = 0; this.pos = 0; this.vel = 1; this.empuje = 0; this.va = 0; this.toca = false; this.freno = 0; this.en = 0;
    this.dedo = null; this.bucle = null; this.candado = false; this.viejo = 0; this.funde = 0; this.vviejo = 0;
    this.gl = new Float32Array(MEDIO); this.gr = new Float32Array(MEDIO); this.ql = new Float32Array(MEDIO); this.qr = new Float32Array(MEDIO); this.gi = MEDIO; this.sigue = -1; this.cuenta = 0;
    this.port.onmessage = (e) => this.oye(e.data);
  }
  oye(m) {
    switch (m.que) {
      case "carga": this.l = m.l; this.r = m.r; this.n = m.l.length; this.pos = m.pos ?? 0; this.toca = false; this.va = 0; this.bucle = null; this.dedo = null; this.funde = 0; this.suelta(); break;
      // `en`: arranca justo en ese momento del reloj, para entrar a compás.
      case "toca": this.toca = true; this.freno = 0; this.en = m.en ?? 0; if (m.pos !== undefined) this.salta(m.pos); this.suelta(); break;
      case "para": this.toca = false; this.freno = m.freno ?? 0; this.en = 0; break;
      case "salta": this.salta(m.pos); break;
      case "vel": this.vel = m.v; break;
      case "empuje": this.empuje = m.v; break;
      case "dedo": this.dedo = m.pos === null ? null : m.pos; if (m.pos === null) this.suelta(); break;
      case "bucle": this.bucle = m.a === null ? null : { a: m.a, b: m.b }; break;
      case "candado": this.candado = m.on; this.suelta(); break;
    }
    this.cuenta = 1e9;
  }
  suelta() { this.gi = MEDIO; this.sigue = -1; }
  /** Cambia de sitio fundiendo un pelo, para que no haga clic. */
  salta(pos) { this.viejo = this.pos; this.vviejo = this.va; this.funde = this.va ? FUNDE : 0; this.pos = Math.max(0, Math.min(this.n, pos)); this.suelta(); }
  lee(c, p) {
    const i = Math.floor(p); if (i < 1 || i + 2 >= this.n) return 0; const t = p - i, a = c[i - 1], b = c[i], d = c[i + 1], e = c[i + 2];
    return (b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)))) / 32768;
  }
  /** Con el tono fijo, la velocidad cambia a base de trocitos que encajan entre sí. */
  trozo() {
    let ini = Math.round(this.pos); const l = this.l, n = this.n;
    if (this.sigue >= 0 && this.sigue + MEDIO < n) {
      let mejor = -Infinity, k0 = 0; const mide = (k, salto) => { let s = 0, e = 1; for (let i = 0; i < MEDIO; i += salto) { const a = l[ini + k + i] ?? 0; s += a * l[this.sigue + i]; e += a * a; } return s / Math.sqrt(e); };
      for (let k = -BUSCA; k <= BUSCA; k += 12) { const s = mide(k, 12); if (s > mejor) { mejor = s; k0 = k; } } mejor = -Infinity; const c = k0; for (let k = c - 10; k <= c + 10; k += 2) { const s = mide(k, 8); if (s > mejor) { mejor = s; k0 = k; } }
      ini += k0;
    }
    for (let i = 0; i < MEDIO; i++) { const w = SUAVE[i], a = (l[ini + i] ?? 0) / 32768, b = (this.r[ini + i] ?? 0) / 32768; if (this.sigue < 0) { this.gl[i] = a; this.gr[i] = b; } else { this.gl[i] = this.ql[i] * (1 - w) + a * w; this.gr[i] = this.qr[i] * (1 - w) + b * w; } this.ql[i] = (l[ini + MEDIO + i] ?? 0) / 32768; this.qr[i] = (this.r[ini + MEDIO + i] ?? 0) / 32768; }
    this.sigue = ini + MEDIO; this.gi = 0;
  }
  process(_e, salidas) {
    const o = salidas[0], L = o[0], R = o[1] ?? o[0], sr = globalThis.sampleRate ?? 48000, t0 = globalThis.currentTime ?? 0; if (!this.l) return true;
    for (let i = 0; i < L.length; i++) {
      const espera = this.toca && this.en > t0 + i / sr, dedo = this.dedo !== null;
      // Con el dedo encima, el disco persigue al dedo. Sin dedo, coge su velocidad; al parar, frena.
      if (dedo) { const v = Math.max(-8, Math.min(8, (this.dedo - this.pos) / (sr * 0.018))); this.va += (v - this.va) * 0.02; if (Math.abs(this.va) < 1e-4) this.va = 0; }
      else { const quiere = this.toca && !espera ? this.vel * (1 + this.empuje) : 0; if (!this.toca && this.freno > 0) this.va = Math.max(0, this.va - this.vel / (this.freno * sr)); else this.va += (quiere - this.va) * (this.toca ? 0.05 : 0.02); if (Math.abs(this.va - quiere) < 1e-4) this.va = quiere; }
      if (this.va === 0 && !this.funde) { L[i] = R[i] = 0; continue; }
      let a, b; const fijo = this.candado && !dedo && this.toca && !this.funde && Math.abs(this.va - 1) > 0.0005 && this.va > 0.4 && this.va < 2;
      if (fijo) { if (this.gi >= MEDIO) this.trozo(); a = this.gl[this.gi]; b = this.gr[this.gi]; this.gi++; }
      else { const p = this.pos, baja = Math.min(1, Math.abs(this.va) * 12); a = this.lee(this.l, p) * baja; b = this.lee(this.r, p) * baja; if (this.sigue >= 0) this.suelta(); }
      if (this.funde) { const w = this.funde / FUNDE; a = a * (1 - w) + this.lee(this.l, this.viejo) * w; b = b * (1 - w) + this.lee(this.r, this.viejo) * w; this.viejo += this.vviejo; this.funde--; }
      L[i] = a; R[i] = b; this.pos += this.va;
      const q = this.bucle; if (q && !dedo && this.pos >= q.b && this.pos < q.b + sr) { this.viejo = this.pos; this.vviejo = this.va; this.funde = FUNDE; this.pos -= q.b - q.a; this.suelta(); }
      if (this.pos < 0) this.pos = 0; if (this.pos >= this.n) { this.pos = this.n; if (this.toca && !dedo) { this.toca = false; this.va = 0; this.cuenta = 1e9; } }
    }
    if ((this.cuenta += L.length) >= 1024) { this.cuenta = 0; this.port.postMessage({ pos: this.pos, va: this.va, toca: this.toca, t: t0 + L.length / sr }); }
    return true;
  }
}
globalThis.registerProcessor?.("plato", Plato);
