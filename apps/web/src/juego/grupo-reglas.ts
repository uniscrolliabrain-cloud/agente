// LLAMADA_GRUPO_V1 - las reglas de la llamada de la familia: a qué agente le hablan y quién de ellos está dentro.
type Quien = "maya" | "gonzo";
const SIGUE_MS = 15_000;
/** ¿Le hablan a él? Lo nombran, o sigue la charla con quien acaba de contestar. */
export function paraQuien(texto: string, dentro: readonly Quien[], ultimo: { quien: Quien; at: number } | null, ahora: number): Quien | null {
  const t = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), oye: Record<Quien, RegExp> = { maya: /\bmayas?\b|\bmalla\b/, gonzo: /\bgon[sz]o\b|\bgonzalo\b/ };
  const nombrados = dentro.filter((q) => oye[q].test(t)).sort((a, b) => t.search(oye[a]) - t.search(oye[b]));
  if (nombrados[0]) return nombrados[0];
  return ultimo && dentro.includes(ultimo.quien) && ahora - ultimo.at < SIGUE_MS ? ultimo.quien : null;
}
/** Quién está dentro según el último que lo tocó: el signo dice si entró o salió. */
export function juntaAgentes(mio: Partial<Record<Quien, number>>, suyo: Partial<Record<Quien, number>>): Partial<Record<Quien, number>> {
  const r = { ...mio };
  for (const q of ["maya", "gonzo"] as const) { const v = suyo[q]; if (typeof v === "number" && Number.isFinite(v) && Math.abs(v) > Math.abs(r[q] ?? 0)) r[q] = v; }
  return r;
}
