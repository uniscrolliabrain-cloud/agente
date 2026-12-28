// Construye la geometría original del mundo Nácar / Aérea: primitivas low-poly y tubos, cintas y rejillas, agrupadas por capa de material.
export type V3 = [number, number, number];
export type Capa = 'mate' | 'brillo' | 'agua' | 'membrana' | 'fondo';
export type Color = string | V3;

const cacheHex = new Map<string, V3>();

/** Convierte un color (#rrggbb o vector 0..1) a vector RGB. */
export function rgb(c: Color): V3 {
  if (typeof c !== 'string') return c;
  let v = cacheHex.get(c);
  if (!v) {
    const h = c.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
    // Los colores de autor están en sRGB; el motor ilumina en lineal y vuelve a sRGB al presentar.
    const lin = (k: number): number => Math.pow(k / 255, 2.2);
    v = [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)];
    cacheHex.set(c, v);
  }
  return v;
}

export function mezcla(a: Color, b: Color, t: number): V3 {
  const x = rgb(a);
  const y = rgb(b);
  return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
}

export function oscurece(c: Color, k: number): V3 {
  const x = rgb(c);
  return [x[0] * (1 - k), x[1] * (1 - k), x[2] * (1 - k)];
}

export function aclara(c: Color, k: number): V3 {
  const x = rgb(c);
  return [x[0] + (1 - x[0]) * k, x[1] + (1 - x[1]) * k, x[2] + (1 - x[2]) * k];
}

export const sumar = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const restar = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const escala = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const punto = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const largo = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const normaliza = (a: V3): V3 => {
  const l = largo(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Giro simple: Y (horizontal), X (cabeceo), Z (alabeo), en radianes. */
export function gira(p: V3, giro: V3 | undefined): V3 {
  if (!giro) return p;
  let [x, y, z] = p;
  const [gx, gy, gz] = giro;
  if (gy) {
    const s = Math.sin(gy), c = Math.cos(gy);
    [x, z] = [x * c + z * s, -x * s + z * c];
  }
  if (gx) {
    const s = Math.sin(gx), c = Math.cos(gx);
    [y, z] = [y * c - z * s, y * s + z * c];
  }
  if (gz) {
    const s = Math.sin(gz), c = Math.cos(gz);
    [x, y] = [x * c - y * s, x * s + y * c];
  }
  return [x, y, z];
}

class Acumulador {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  idx: number[] = [];
  get n(): number {
    return this.pos.length / 3;
  }
}

export interface Volcado {
  posiciones: Float32Array;
  normales: Float32Array;
  colores: Float32Array;
  indices: Uint32Array;
}

/** Malla acumulada de la escena. Cada capa se convierte en una sola malla y un solo material. */
export class Malla {
  private capas = new Map<Capa, Acumulador>();

  private acc(capa: Capa): Acumulador {
    let a = this.capas.get(capa);
    if (!a) {
      a = new Acumulador();
      this.capas.set(capa, a);
    }
    return a;
  }

  private vertice(a: Acumulador, p: V3, n: V3, c: Color): number {
    const k = a.n;
    a.pos.push(p[0], p[1], p[2]);
    a.nor.push(n[0], n[1], n[2]);
    const col = rgb(c);
    a.col.push(col[0], col[1], col[2]);
    return k;
  }

  /** Triángulo con normal plana calculada. */
  tri(capa: Capa, A: V3, B: V3, C: V3, color: Color, normal?: V3): void {
    const n0 = normal ?? normaliza(cruz(restar(B, A), restar(C, A)));
    if (largo(n0) < 0.0001) return;
    const a = this.acc(capa);
    const i = this.vertice(a, A, n0, color);
    this.vertice(a, B, n0, color);
    this.vertice(a, C, n0, color);
    a.idx.push(i, i + 1, i + 2);
  }

  /** Triángulo con color y normal por vértice (para superficies suaves). */
  triSuave(capa: Capa, A: V3, B: V3, C: V3, cA: Color, cB: Color, cC: Color, nA: V3, nB: V3, nC: V3): void {
    const a = this.acc(capa);
    const i = this.vertice(a, A, nA, cA);
    this.vertice(a, B, nB, cB);
    this.vertice(a, C, nC, cC);
    a.idx.push(i, i + 1, i + 2);
  }

  /** Cuadrilátero convexo con dos triángulos. */
  quad(capa: Capa, A: V3, B: V3, C: V3, D: V3, color: Color, normal?: V3): void {
    this.tri(capa, A, B, C, color, normal);
    this.tri(capa, A, C, D, color, normal);
  }

  caja(centro: V3, tam: V3, color: Color, o: { capa?: Capa; giro?: V3 } = {}): void {
    const capa = o.capa ?? 'mate';
    const [hx, hy, hz] = [tam[0] / 2, tam[1] / 2, tam[2] / 2];
    const p = (x: number, y: number, z: number): V3 => sumar(centro, gira([x * hx, y * hy, z * hz], o.giro));
    const c = [p(-1, -1, -1), p(1, -1, -1), p(1, 1, -1), p(-1, 1, -1), p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)];
    this.quad(capa, c[4]!, c[5]!, c[6]!, c[7]!, color);
    this.quad(capa, c[1]!, c[0]!, c[3]!, c[2]!, oscurece(color, 0.12));
    this.quad(capa, c[5]!, c[1]!, c[2]!, c[6]!, color);
    this.quad(capa, c[0]!, c[4]!, c[7]!, c[3]!, oscurece(color, 0.1));
    this.quad(capa, c[7]!, c[6]!, c[2]!, c[3]!, aclara(color, 0.08));
    this.quad(capa, c[0]!, c[1]!, c[5]!, c[4]!, oscurece(color, 0.25));
  }

  esfera(centro: V3, r: number, color: Color, o: { capa?: Capa; det?: number; seg?: number; escala?: V3; giro?: V3; colorFin?: Color } = {}): void {
    const capa = o.capa ?? 'mate';
    const det = o.det ?? 8;
    const seg = o.seg ?? 12;
    const esc = o.escala ?? [1, 1, 1];
    const fin = o.colorFin;
    const P = (i: number, j: number): { p: V3; n: V3; c: Color } => {
      const th = (i / det) * Math.PI;
      const ph = (j / seg) * Math.PI * 2;
      const l: V3 = [Math.sin(th) * Math.cos(ph) * r * esc[0], Math.cos(th) * r * esc[1], Math.sin(th) * Math.sin(ph) * r * esc[2]];
      const nl: V3 = normaliza(gira([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], o.giro));
      const c = fin ? mezcla(color, fin, i / det) : color;
      return { p: sumar(centro, gira(l, o.giro)), n: nl, c };
    };
    for (let i = 0; i < det; i++) {
      for (let j = 0; j < seg; j++) {
        const a = P(i, j);
        const b = P(i, j + 1);
        const c = P(i + 1, j + 1);
        const d = P(i + 1, j);
        if (i !== 0) this.triSuave(capa, a.p, b.p, c.p, a.c, b.c, c.c, a.n, b.n, c.n);
        if (i !== det - 1) this.triSuave(capa, a.p, c.p, d.p, a.c, c.c, d.c, a.n, c.n, d.n);
      }
    }
  }

  /** Roca o masa irregular de pocos lados, con caras planas. */
  roca(centro: V3, tam: V3, semilla: number, color: Color, o: { capa?: Capa; det?: number; seg?: number } = {}): void {
    const capa = o.capa ?? 'mate';
    const det = o.det ?? 5;
    const seg = o.seg ?? 7;
    const hash = (x: number, y: number, z: number): number => {
      const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + semilla * 19.19) * 43758.5453;
      return s - Math.floor(s);
    };
    const P = (i: number, j: number): V3 => {
      const th = (i / det) * Math.PI;
      const ph = (j / seg) * Math.PI * 2;
      const k = 0.78 + 0.44 * hash(i, j, semilla);
      return [
        centro[0] + Math.sin(th) * Math.cos(ph) * tam[0] * k,
        centro[1] + Math.cos(th) * tam[1] * k,
        centro[2] + Math.sin(th) * Math.sin(ph) * tam[2] * k,
      ];
    };
    for (let i = 0; i < det; i++) {
      for (let j = 0; j < seg; j++) {
        const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j);
        const tono = oscurece(color, 0.12 * hash(j, i, semilla));
        this.tri(capa, a, b, c, tono);
        this.tri(capa, a, c, d, tono);
      }
    }
  }

  /** Cilindro entre dos puntos con radios distintos; sirve para troncos, columnas, brazos y conos. */
  cilindroEntre(a: V3, b: V3, rA: number, rB: number, color: Color, o: { lados?: number; capa?: Capa; colorFin?: Color; tapas?: boolean } = {}): void {
    const capa = o.capa ?? 'mate';
    const lados = o.lados ?? 8;
    const eje = restar(b, a);
    const L = largo(eje);
    if (L < 0.0001) return;
    const ax = escala(eje, 1 / L);
    const ref: V3 = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = normaliza(cruz(ax, ref));
    const v = normaliza(cruz(ax, u));
    const anillo = (centro: V3, rad: number, k: number): { p: V3; n: V3; c: Color }[] => {
      const out: { p: V3; n: V3; c: Color }[] = [];
      const c = o.colorFin ? mezcla(color, o.colorFin, k) : color;
      for (let i = 0; i < lados; i++) {
        const ang = (i / lados) * Math.PI * 2;
        const d: V3 = sumar(escala(u, Math.cos(ang)), escala(v, Math.sin(ang)));
        out.push({ p: sumar(centro, escala(d, rad)), n: d, c });
      }
      return out;
    };
    const A = anillo(a, rA, 0);
    const B = anillo(b, rB, 1);
    for (let i = 0; i < lados; i++) {
      const j = (i + 1) % lados;
      const a0 = A[i]!, a1 = A[j]!, b0 = B[i]!, b1 = B[j]!;
      this.triSuave(capa, a0.p, a1.p, b1.p, a0.c, a1.c, b1.c, a0.n, a1.n, b1.n);
      this.triSuave(capa, a0.p, b1.p, b0.p, a0.c, b1.c, b0.c, a0.n, b1.n, b0.n);
      if (o.tapas !== false) {
        this.tri(capa, b1.p, b0.p, b, color);
        this.tri(capa, a0.p, a1.p, a, color);
      }
    }
  }

  /** Cilindro vertical de pie (centro en la base). */
  cilindro(base: V3, rAbajo: number, rArriba: number, alto: number, color: Color, o: { lados?: number; capa?: Capa; colorFin?: Color } = {}): void {
    this.cilindroEntre(base, [base[0], base[1] + alto, base[2]], rAbajo, rArriba, color, o);
  }

  /** Tubo por una polilínea con radio variable. Para arcos orgánicos, raíces, tentáculos y ramas. */
  tubo(puntos: V3[], radios: number | number[], color: Color, o: { lados?: number; capa?: Capa; colorFin?: Color; cerrar?: boolean; tapas?: boolean } = {}): void {
    if (puntos.length < 2) return;
    const capa = o.capa ?? 'mate';
    const lados = o.lados ?? 6;
    const rs = typeof radios === 'number' ? puntos.map(() => radios) : radios;
    const n = puntos.length;
    const anillos: { p: V3; n: V3; c: Color }[][] = [];
    let uPrev: V3 | null = null;
    for (let k = 0; k < n; k++) {
      const prev = puntos[Math.max(0, k - 1)]!;
      const next = puntos[Math.min(n - 1, k + 1)]!;
      const tang = normaliza(restar(next, prev));
      const ref: V3 = Math.abs(tang[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0];
      let u = normaliza(cruz(tang, ref));
      if (uPrev && punto(u, uPrev) < 0) u = escala(u, -1);
      uPrev = u;
      const v = normaliza(cruz(tang, u));
      const r = rs[k] ?? rs[rs.length - 1] ?? 0.2;
      const c = o.colorFin ? mezcla(color, o.colorFin, k / (n - 1)) : color;
      const ring: { p: V3; n: V3; c: Color }[] = [];
      for (let i = 0; i < lados; i++) {
        const ang = (i / lados) * Math.PI * 2;
        const d: V3 = sumar(escala(u, Math.cos(ang)), escala(v, Math.sin(ang)));
        ring.push({ p: sumar(puntos[k]!, escala(d, r)), n: d, c });
      }
      anillos.push(ring);
    }
    for (let k = 0; k < n - 1; k++) {
      const A = anillos[k]!, B = anillos[k + 1]!;
      for (let i = 0; i < lados; i++) {
        const j = (i + 1) % lados;
        this.triSuave(capa, A[i]!.p, A[j]!.p, B[j]!.p, A[i]!.c, A[j]!.c, B[j]!.c, A[i]!.n, A[j]!.n, B[j]!.n);
        this.triSuave(capa, A[i]!.p, B[j]!.p, B[i]!.p, A[i]!.c, B[j]!.c, B[i]!.c, A[i]!.n, B[j]!.n, B[i]!.n);
      }
    }
    if (o.tapas !== false) {
      for (const [ring, puntoCentro, signo] of [[anillos[0]!, puntos[0]!, -1], [anillos[n - 1]!, puntos[n - 1]!, 1]] as const) {
        for (let i = 0; i < lados; i++) {
          const j = (i + 1) % lados;
          if (signo < 0) this.tri(capa, ring[j]!.p, ring[i]!.p, puntoCentro, color);
          else this.tri(capa, ring[i]!.p, ring[j]!.p, puntoCentro, color);
        }
      }
    }
  }

  /** Cinta con ancho variable a lo largo de una polilínea: algas, velas, cascadas, paños, raíces planas. */
  cinta(puntos: V3[], anchos: number | number[], color: Color, o: { capa?: Capa; normalRef?: V3; colorFin?: Color; doble?: boolean; ondear?: (k: number, t: number) => V3 } = {}): void {
    if (puntos.length < 2) return;
    const capa = o.capa ?? 'mate';
    const an = typeof anchos === 'number' ? puntos.map(() => anchos) : anchos;
    const ref = o.normalRef ?? [0, 0, 1];
    const izq: V3[] = [], der: V3[] = [];
    for (let k = 0; k < puntos.length; k++) {
      const prev = puntos[Math.max(0, k - 1)]!;
      const next = puntos[Math.min(puntos.length - 1, k + 1)]!;
      const tang = normaliza(restar(next, prev));
      let side = normaliza(cruz(tang, ref));
      if (largo(side) < 0.01) side = [1, 0, 0];
      const ancho = (an[k] ?? an[an.length - 1] ?? 0.4) / 2;
      izq.push(sumar(puntos[k]!, escala(side, ancho)));
      der.push(sumar(puntos[k]!, escala(side, -ancho)));
    }
    for (let k = 0; k < puntos.length - 1; k++) {
      const cA = o.colorFin ? mezcla(color, o.colorFin, k / (puntos.length - 1)) : color;
      const cB = o.colorFin ? mezcla(color, o.colorFin, (k + 1) / (puntos.length - 1)) : color;
      const A = izq[k]!, B = izq[k + 1]!, C = der[k + 1]!, D = der[k]!;
      const a = o.ondear ? sumar(A, o.ondear(k, 0)) : A;
      const b = o.ondear ? sumar(B, o.ondear(k + 1, 0)) : B;
      const c = o.ondear ? sumar(C, o.ondear(k + 1, 1)) : C;
      const d = o.ondear ? sumar(D, o.ondear(k, 1)) : D;
      this.quad(capa, a, b, c, d, cA);
      if (o.doble !== false) this.quad(capa, d, c, b, a, cB, escala(normaliza(cruz(restar(d, a), restar(b, a))), 1));
    }
  }

  /** Anillo o arco de toro perfecto. Eje 'y' = horizontal, 'z' = vertical de frente, 'x' = vertical de lado. */
  toro(centro: V3, R: number, r: number, color: Color, o: { capa?: Capa; eje?: 'x' | 'y' | 'z'; seg?: number; segMenor?: number; arco?: [number, number]; giro?: V3 } = {}): void {
    const capa = o.capa ?? 'mate';
    const seg = o.seg ?? 28;
    const sm = o.segMenor ?? 8;
    const eje = o.eje ?? 'y';
    const U: V3 = eje === 'y' ? [1, 0, 0] : eje === 'z' ? [1, 0, 0] : [0, 1, 0];
    const V: V3 = eje === 'y' ? [0, 0, 1] : eje === 'z' ? [0, 1, 0] : [0, 0, 1];
    const A: V3 = eje === 'y' ? [0, 1, 0] : eje === 'z' ? [0, 0, 1] : [1, 0, 0];
    const [a0, a1] = o.arco ?? [0, Math.PI * 2];
    const P = (i: number, j: number): { p: V3; n: V3 } => {
      const al = a0 + ((a1 - a0) * i) / seg;
      const be = (Math.PI * 2 * j) / sm;
      const radial = sumar(escala(U, Math.cos(al)), escala(V, Math.sin(al)));
      const l = sumar(sumar(escala(radial, R), escala(radial, Math.cos(be) * r)), escala(A, Math.sin(be) * r));
      const n = normaliza(sumar(escala(radial, Math.cos(be)), escala(A, Math.sin(be))));
      return { p: sumar(centro, gira(l, o.giro)), n: normaliza(gira(n, o.giro)) };
    };
    for (let i = 0; i < seg; i++) {
      for (let j = 0; j < sm; j++) {
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        this.triSuave(capa, a.p, b.p, c.p, color, color, color, a.n, b.n, c.n);
        this.triSuave(capa, a.p, c.p, d.p, color, color, color, a.n, c.n, d.n);
      }
    }
  }

  /** Disco plano (suelo, bandeja, hoja, lente). Eje 'y' normal hacia arriba. */
  disco(centro: V3, radio: number, color: Color, o: { capa?: Capa; eje?: 'x' | 'y' | 'z'; lados?: number; doble?: boolean; giro?: V3 } = {}): void {
    const capa = o.capa ?? 'mate';
    const lados = o.lados ?? 20;
    const eje = o.eje ?? 'y';
    const U: V3 = eje === 'y' ? [1, 0, 0] : eje === 'z' ? [1, 0, 0] : [0, 1, 0];
    const V: V3 = eje === 'y' ? [0, 0, 1] : eje === 'z' ? [0, 1, 0] : [0, 0, 1];
    const puntos: V3[] = [];
    for (let i = 0; i < lados; i++) {
      const ang = (i / lados) * Math.PI * 2;
      puntos.push(sumar(centro, gira(sumar(escala(U, Math.cos(ang) * radio), escala(V, Math.sin(ang) * radio)), o.giro)));
    }
    const n = normaliza(gira(eje === 'y' ? [0, 1, 0] : eje === 'z' ? [0, 0, 1] : [1, 0, 0], o.giro));
    for (let i = 0; i < lados; i++) {
      const a = puntos[i]!, b = puntos[(i + 1) % lados]!;
      this.tri(capa, a, b, centro, color, o.doble ? undefined : n);
      if (o.doble) this.tri(capa, b, a, centro, color);
    }
  }

  /** Terreno por función: rejilla con normales suaves y color por punto. */
  rejilla(x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, yFn: (x: number, z: number) => number, colorFn: (x: number, z: number, y: number) => Color, o: { capa?: Capa } = {}): void {
    const capa = o.capa ?? 'mate';
    const dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
    const h = 0.6;
    const H = (x: number, z: number): number => yFn(x, z);
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const xa = x0 + i * dx, xb = xa + dx;
        const za = z0 + j * dz, zb = za + dz;
        const pa: V3 = [xa, H(xa, za), za];
        const pb: V3 = [xa, H(xa, zb), zb];
        const pc: V3 = [xb, H(xb, zb), zb];
        const pd: V3 = [xb, H(xb, za), za];
        const nA = normaliza([H(xa - h, za) - H(xa + h, za), 2 * h, H(xa, za - h) - H(xa, za + h)]);
        const nB = normaliza([H(xa - h, zb) - H(xa + h, zb), 2 * h, H(xa, zb - h) - H(xa, zb + h)]);
        const nC = normaliza([H(xb - h, zb) - H(xb + h, zb), 2 * h, H(xb, zb - h) - H(xb, zb + h)]);
        const nD = normaliza([H(xb - h, za) - H(xb + h, za), 2 * h, H(xb, za - h) - H(xb, za + h)]);
        const cA = colorFn(xa, za, pa[1]), cB = colorFn(xa, zb, pb[1]), cC = colorFn(xb, zb, pc[1]), cD = colorFn(xb, za, pd[1]);
        this.triSuave(capa, pa, pb, pc, cA, cB, cC, nA, nB, nC);
        this.triSuave(capa, pa, pc, pd, cA, cC, cD, nA, nC, nD);
      }
    }
  }

  /** Vuelca las capas acumuladas. */
  volcar(): Partial<Record<Capa, Volcado>> {
    const out: Partial<Record<Capa, Volcado>> = {};
    for (const [capa, a] of this.capas) {
      if (!a.idx.length) continue;
      out[capa] = {
        posiciones: new Float32Array(a.pos),
        normales: new Float32Array(a.nor),
        colores: new Float32Array(a.col),
        indices: new Uint32Array(a.idx),
      };
    }
    return out;
  }

  get triangulos(): number {
    let n = 0;
    for (const a of this.capas.values()) n += a.idx.length / 3;
    return n;
  }
}

/** Punto sobre una circunferencia horizontal (útil para composición circular). */
export function polar(centro: V3, radio: number, ang: number, y = 0): V3 {
  return [centro[0] + Math.cos(ang) * radio, centro[1] + y, centro[2] + Math.sin(ang) * radio];
}

/** Puntos de un arco en el plano vertical que mira a Z (para arcos de pie). */
export function arcoVertical(centro: V3, radio: number, desde: number, hasta: number, pasos: number, plano: 'xy' | 'zy' = 'xy'): V3[] {
  const out: V3[] = [];
  for (let i = 0; i <= pasos; i++) {
    const a = desde + ((hasta - desde) * i) / pasos;
    if (plano === 'xy') out.push([centro[0] + Math.cos(a) * radio, centro[1] + Math.sin(a) * radio, centro[2]]);
    else out.push([centro[0], centro[1] + Math.sin(a) * radio, centro[2] + Math.cos(a) * radio]);
  }
  return out;
}
