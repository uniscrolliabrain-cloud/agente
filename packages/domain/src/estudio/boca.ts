// ESTUDIO_V1 - de una voz a las formas de la boca. Va por el sonido, no por las letras: queda creíble, no exacto.
export const CADA = 0.06;
/** Una forma de boca cada 60 milésimas. Mira cuánta fuerza hay en graves, medios, agudos y soplo. */
export function bocasDe(onda: Float32Array, hz: number): string[] {
  const largo = Math.round(hz * CADA), n = Math.ceil(onda.length / largo), cortes = [420, 950, 2100, 3600].map((f) => 1 - Math.exp(-2 * Math.PI * f / hz)), paso = [0, 0, 0, 0], medidas: number[][] = [];
  for (let k = 0; k < n; k++) {
    const e = [0, 0, 0, 0, 0], fin = Math.min(onda.length, (k + 1) * largo);
    for (let i = k * largo; i < fin; i++) { const x = onda[i]!; let antes = 0; for (let b = 0; b < 4; b++) { paso[b]! += cortes[b]! * (x - paso[b]!); e[b]! += (paso[b]! - antes) ** 2; antes = paso[b]!; } e[4]! += (x - antes) ** 2; }
    medidas.push(e.map((v) => v / Math.max(1, fin - k * largo)));
  }
  const fuerza = medidas.map((e) => Math.sqrt(e.reduce((a, b) => a + b, 0))), alto = Math.max(...fuerza, 0), calla = Math.max(0.004, alto * 0.09);
  return medidas.map((e, k) => {
    const f = fuerza[k]!, todo = e.reduce((a, b) => a + b, 0) || 1, [grave, bajo, medio, agudo, soplo] = e.map((v) => v / todo) as [number, number, number, number, number];
    if (f < calla) return "sil"; if (soplo > 0.42) return "SS"; if (soplo + agudo > 0.55) return "CH"; if (f < alto * 0.2) return "nn";
    if (grave > 0.72) return "U"; if (grave + bajo > 0.8) return bajo > 0.3 ? "O" : "U"; if (agudo + medio > 0.42) return grave > 0.35 ? "I" : "E"; return bajo + medio > 0.45 ? "aa" : "E";
  });
}
