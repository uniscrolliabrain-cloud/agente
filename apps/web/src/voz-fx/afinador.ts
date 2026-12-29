// Cambia el tono, el tamaño y la afinación de una voz mientras suena, trocito a trocito y con un retraso fijo muy corto.
// VOZ_FX_V1 - corre dentro del hilo de sonido del navegador, que solo recibe el texto de esta función:
// por eso no puede usar nada de fuera (ni importaciones, ni constantes del archivo).

export interface Afinado { /** Semitonos. */ tono: number; /** -100 gigante, 100 diminuto. */ cuerpo: number; /** 0-100. */ afinar: number; /** 0-100: siempre la misma nota. */ robot: number; /** 0 es do. */ nota: number; escala: string }
export interface Afinador { poner(a: Afinado): void; pasar(entra: Float32Array, sale: Float32Array): void; /** Muestras de retraso. */ retraso: number; /** Lo que oye: 0 si no es voz con nota. */ hz(): number }

export function crearAfinador(rate: number): Afinador {
  const LARGO = 16384, MASK = LARGO - 1, entrada = new Float32Array(LARGO), salida = new Float32Array(LARGO);
  const GRAVE = 80, AGUDO = 520, maxP = Math.ceil(rate / GRAVE), minP = Math.floor(rate / AGUDO), retraso = Math.ceil(maxP * 2.5) + 128;
  const paso = Math.max(1, Math.round(rate / 12000)), ventana = Math.ceil(maxP / paso) * 2, corr = new Float32Array(Math.ceil(maxP / paso) + 2), baja = new Float32Array(ventana);
  const mayor = [0, 2, 4, 5, 7, 9, 11], menor = [0, 2, 3, 5, 7, 8, 10], todas = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  let a: Afinado = { tono: 0, cuerpo: 0, afinar: 0, robot: 0, nota: 0, escala: "mayor" };
  let n = 0, mira = 0, periodo = rate / 160, voz = false, marca = 0, sigue = 0, ajuste = 0, meta = -1;

  /** Busca cada cuánto se repite la onda en lo último que ha entrado. */
  const escucha = () => {
    const lags = Math.ceil(maxP / paso), base = n - ventana * paso;
    let energia = 0;
    for (let i = 0; i < ventana; i += 1) { let s = 0; for (let j = 0; j < paso; j += 1) s += entrada[(base + i * paso + j) & MASK]!; baja[i] = s / paso; energia += baja[i]! * baja[i]!; }
    if (energia / ventana < 1e-6) { voz = false; return; }
    const desde = Math.max(2, Math.floor(minP / paso)), tramo = ventana - lags;
    let mejor = 0, cual = 0, cero = 0; for (let i = 0; i < tramo; i += 1) cero += baja[i]! * baja[i]!;
    let otro = 0; for (let i = 0; i < tramo; i += 1) otro += baja[i + desde - 1]! * baja[i + desde - 1]!;
    for (let lag = desde - 1; lag <= lags; lag += 1) {
      let s = 0; for (let i = 0; i < tramo; i += 1) s += baja[i]! * baja[i + lag]!;
      const r = corr[lag] = s / (Math.sqrt(cero * otro) + 1e-9);
      if (lag >= desde && r > mejor) { mejor = r; cual = lag; }
      otro += (baja[lag + tramo] ?? 0) ** 2 - baja[lag]! ** 2;
    }
    // Entre varios parecidos vale el más corto: el doble de largo es la octava de abajo.
    for (let lag = desde; lag < cual; lag += 1) if (corr[lag]! > mejor * 0.9 && corr[lag]! >= corr[lag - 1]! && corr[lag]! >= corr[lag + 1]!) { cual = lag; break; }
    voz = mejor > (voz ? 0.45 : 0.6) && cual > 0; if (!voz) return;
    const izq = corr[cual - 1]!, med = corr[cual]!, der = cual < lags ? corr[cual + 1]! : izq, curva = izq - 2 * med + der, nuevo = (cual + (curva ? Math.max(-0.5, Math.min(0.5, 0.5 * (izq - der) / curva)) : 0)) * paso;
    periodo = Math.abs(nuevo - periodo) > periodo * 0.18 ? nuevo : periodo * 0.6 + nuevo * 0.4;
    periodo = Math.max(minP, Math.min(maxP, periodo));
  };
  /** Cuánto hay que subir o bajar, en semitonos. */
  const sube = () => {
    if (!voz) { ajuste *= 0.8; return a.tono + ajuste; }
    const midi = 69 + 12 * Math.log2(rate / periodo / 440) + a.tono; let quiere = 0;
    if (a.robot > 0) { const fija = a.nota + 12 * Math.round((midi - a.nota) / 12); meta = meta >= 0 && Math.abs(meta - midi) < 9 && ((meta - a.nota) % 12 + 12) % 12 === 0 ? meta : fija; quiere = (meta - midi) * a.robot / 100; }
    else if (a.afinar > 0) {
      const notas = a.escala === "menor" ? menor : a.escala === "todas" ? todas : mayor; let cerca = midi, lejos = 99;
      for (let o = -1; o <= 1; o += 1) for (const d of notas) { const m = a.nota + d + 12 * (Math.floor((midi - a.nota) / 12) + o), l = Math.abs(m - midi) - (m === meta ? 0.35 : 0); if (l < lejos) { lejos = l; cerca = m; } }
      meta = cerca; quiere = (cerca - midi) * a.afinar / 100;
    } else meta = -1;
    // Cuanto más afinado, más de golpe salta de nota.
    ajuste += (quiere - ajuste) * (a.robot > 0 ? 0.9 : 0.15 + 0.75 * a.afinar / 100);
    return a.tono + ajuste;
  };
  const lee = (x: number) => { const i = Math.floor(x), f = x - i; return entrada[i & MASK]! * (1 - f) + entrada[(i + 1) & MASK]! * f; };
  /** El trocito que mejor sigue al anterior, para que no chirríe. */
  const encaja = (cerca: number, P: number) => {
    const hueco = P * 0.25, salto = paso, medio = P / 2; let mejor = -Infinity, donde = cerca;
    for (let d = -hueco; d <= hueco; d += salto) { let s = 0; for (let i = -medio; i < medio; i += paso * 2) s += entrada[Math.round(cerca + d + i) & MASK]! * entrada[Math.round(marca + i) & MASK]!; s -= Math.abs(d) * 1e-7; if (s > mejor) { mejor = s; donde = cerca + d; } }
    return donde;
  };
  const siembra = () => {
    // La salida va `retraso` por detrás de la entrada.
    const P = voz ? periodo : rate / 200, talla = Math.pow(2, a.cuerpo / 100 * 0.55), medio = P / talla, quiere = sigue - retraso;
    if (voz) {
      if (Math.abs(quiere - marca) > P * 6) marca = quiere;
      let cerca = marca; while (cerca + P / 2 < quiere) cerca += P; while (cerca - P / 2 > quiere) cerca -= P;
      if (cerca !== marca) marca = encaja(cerca, P);
    } else marca = quiere;
    const cada = voz ? P / Math.pow(2, sube() / 12) : (sube(), medio), fuerza = Math.min(1.15, Math.sqrt(cada / medio)), centro = sigue;
    for (let i = Math.ceil(centro - medio), fin = Math.floor(centro + medio); i <= fin; i += 1) { const d = i - centro, w = 0.5 + 0.5 * Math.cos(Math.PI * d / medio); salida[i & MASK]! += lee(marca + d * talla) * w * fuerza; }
    sigue += cada;
  };
  return {
    retraso, hz: () => (voz ? rate / periodo : 0),
    poner(nuevo) { a = nuevo; },
    pasar(entra, sale) {
      const m = sale.length; for (let i = 0; i < m; i += 1) entrada[(n + i) & MASK] = entra[i] ?? 0;
      n += m;
      if (n >= mira) { mira = n + 256; if (n > ventana * paso) escucha(); }
      const limite = n + maxP * 1.5; if (sigue < n - m) sigue = n;
      while (sigue - maxP * 1.5 < n && sigue < limite) siembra();
      for (let i = 0; i < m; i += 1) { const at = (n - m + i) & MASK; sale[i] = salida[at]!; salida[at] = 0; }
    },
  };
}
