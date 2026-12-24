// SPRINT_INFORME_V1 - esquema estricto del informe de un sprint y comprobación
// determinista. El informe dice lo que el runtime hizo de verdad: en esta
// campaña los pasos leen, redactan y guardan, nunca afirman envíos, llamadas,
// publicaciones ni cobros.
import { z } from "zod";

export const SPRINT_REPORT_LIMITS = { resumen: 400, hallazgo: 400, entrega: 6000, propuesta: 400, falta: 400, maxHallazgos: 12, maxEntregables: 8, maxPropuestas: 8, maxFalta: 12 } as const;

export const sprintReportSchema = z.strictObject({
  resumen: z.string().min(1).max(SPRINT_REPORT_LIMITS.resumen),
  hallazgos: z.array(z.string().min(1).max(SPRINT_REPORT_LIMITS.hallazgo)).max(SPRINT_REPORT_LIMITS.maxHallazgos),
  entregables: z.array(z.strictObject({
    nombre: z.string().min(1).max(120),
    contenido: z.string().min(1).max(SPRINT_REPORT_LIMITS.entrega),
  })).max(SPRINT_REPORT_LIMITS.maxEntregables),
  propuestas: z.array(z.string().min(1).max(SPRINT_REPORT_LIMITS.propuesta)).max(SPRINT_REPORT_LIMITS.maxPropuestas),
  falta: z.array(z.string().min(1).max(SPRINT_REPORT_LIMITS.falta)).max(SPRINT_REPORT_LIMITS.maxFalta),
});
export type SprintReport = z.infer<typeof sprintReportSchema>;

/** El modelo se pasa a veces de largo: se recorta en vez de perder el sprint. Lo demás lo decide el esquema. */
export function fitSprintReport(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const L = SPRINT_REPORT_LIMITS, r = raw as Record<string, unknown>;
  const cut = (v: unknown, max: number) => typeof v === "string" && v.length > max ? v.slice(0, max - 1) + "…" : v;
  const rows = (v: unknown, count: number, fit: (x: unknown) => unknown) => Array.isArray(v) ? v.slice(0, count).map(fit) : v;
  return { ...r, resumen: cut(r.resumen, L.resumen),
    hallazgos: rows(r.hallazgos, L.maxHallazgos, (x) => cut(x, L.hallazgo)),
    entregables: rows(r.entregables, L.maxEntregables, (x) => x && typeof x === "object" ? { ...x, nombre: cut((x as { nombre?: unknown }).nombre, 120), contenido: cut((x as { contenido?: unknown }).contenido, L.entrega) } : x),
    propuestas: rows(r.propuestas, L.maxPropuestas, (x) => cut(x, L.propuesta)),
    falta: rows(r.falta, L.maxFalta, (x) => cut(x, L.falta)) };
}

export function parseSprintReport(raw: unknown): SprintReport {
  const parsed = sprintReportSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    throw new Error(`SPRINT_REPORT_INVALID: ${first?.path.join(".") || "informe"} ${first?.message ?? "no cumple el esquema"}`);
  }
  return parsed.data;
}

// Solo lo que el informe da por hecho en primera persona o en impersonal. «Que contacte», «cobramos
// 300 €» o «el ayuntamiento publicó» son frases normales de un informe.
const ACTION_CLAIM = /(?<!\p{L})(?:he|hemos|se\s+ha|se\s+han)\s+(?:enviado|publicado|llamado|cobrado|pagado|entregado|contratado|escrito\s+a|contactado)(?!\p{L})|(?<!\p{L})(?:envié|publiqué|llamé|cobré|pagué|entregué|contraté|contacté)(?!\p{L})|(?<!\p{L})se\s+(?:envió|publicó|llamó|cobró|pagó|entregó)(?!\p{L})/iu;

function sentenceBefore(text: string, index: number): string {
  const start = Math.max(text.lastIndexOf(".", index), text.lastIndexOf("!", index), text.lastIndexOf("?", index), text.lastIndexOf("\n", index));
  return text.slice(start + 1, index);
}

/** Rechaza afirmaciones de acciones externas realizadas. Las negaciones no cuentan. */
export function findActionClaim(text: string): string | undefined {
  const match = ACTION_CLAIM.exec(text);
  if (!match || match.index === undefined) return undefined;
  const before = sentenceBefore(text, match.index);
  if (/\b(?:no|nunca|sin|ning[uú]n|ninguna|tampoco)\b/iu.test(before)) return undefined;
  return match[0];
}

export function checkSprintReport(raw: unknown): SprintReport {
  const report = parseSprintReport(raw);
  const texts = [
    report.resumen,
    ...report.hallazgos,
    // Un entregable es un borrador para otra persona: «te he enviado la propuesta» es su texto, no un hecho.
    ...report.entregables.map((e) => e.nombre),
    ...report.propuestas,
    ...report.falta,
  ];
  for (const text of texts) {
    const claim = findActionClaim(text);
    if (claim) throw new Error(`SPRINT_REPORT_ACTION_CLAIM: el informe no puede afirmar que se hizo una acción externa («${claim}»): sale como propuesta`);
  }
  return report;
}

export function renderSprintReportText(report: SprintReport): string {
  const parts = [report.resumen];
  if (report.hallazgos.length) parts.push("Hallazgos:\n" + report.hallazgos.map((h) => `- ${h}`).join("\n"));
  if (report.entregables.length) parts.push(report.entregables.map((e) => `## ${e.nombre}\n${e.contenido}`).join("\n\n"));
  if (report.propuestas.length) parts.push("Propuestas para el fundador:\n" + report.propuestas.map((p) => `- ${p}`).join("\n"));
  if (report.falta.length) parts.push("Falta:\n" + report.falta.map((f) => `- ${f}`).join("\n"));
  return parts.join("\n\n");
}
