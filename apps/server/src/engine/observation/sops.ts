// OBSERVATION_SOP_INSPECTOR_V1 - inspector de SOPs de la empresa: que hay escrito, que hace
// cada paso, que lo dispara, que efectos tendria, por donde pasa (kernel -> runtime) y como han
// ido sus ejecuciones. El "ensayo" es una lectura estatica del SOP: NO ejecuta nada, no llama a
// modelos ni a proveedores y no crea tareas. Sirve para disenar procesos antes de delegarlos.
import type { Store } from "../../db.ts";
import { sopSchema, type SOP } from "../../../../../packages/domain/src/sop.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";

type StepKind = "lectura" | "cognitivo" | "humano" | "efecto";
/** Que tipo de paso es cada herramienta del enum cerrado de SOPs. */
const TOOL: Record<SOP["steps"][number]["tool"], { kind: StepKind; does: string }> = {
  read_mail_thread: { kind: "lectura", does: "lee un hilo de correo" },
  read_workspace: { kind: "lectura", does: "lee datos del espacio de trabajo" },
  import_pdf: { kind: "lectura", does: "importa un PDF" },
  inspect_pdf: { kind: "lectura", does: "inspecciona un PDF" },
  read_web: { kind: "lectura", does: "lee una página web" },
  query_business: { kind: "lectura", does: "consulta datos de negocio (SQL de solo lectura)" },
  recall_memory: { kind: "lectura", does: "recupera memoria" },
  llm_generate: { kind: "cognitivo", does: "genera texto con un modelo" },
  ask_user: { kind: "humano", does: "pregunta a una persona y espera respuesta" },
  fill_pdf: { kind: "efecto", does: "rellena un PDF" },
  prepare_email: { kind: "efecto", does: "prepara un correo (envío con aprobación)" },
  prepare_event: { kind: "efecto", does: "prepara un evento de calendario (con aprobación)" },
  save_artifact: { kind: "efecto", does: "guarda un artefacto" },
  computer_command: { kind: "efecto", does: "ejecuta un comando en el Computer" },
  transition_entity: { kind: "efecto", does: "cambia el estado de una entidad de negocio" },
  code_run: { kind: "efecto", does: "lanza un trabajo de código gobernado" },
  code_await: { kind: "lectura", does: "espera el resultado de un trabajo de código" },
  calculate: { kind: "lectura", does: "calcula con una declaración JSON (suma, cuenta, resta, porcentaje, agrupa u ordena)" },
  // Etiquetas de lectura para procedimientos históricos sin ejecutor.
  sprint_context: { kind: "lectura", does: "paso archivado del plan de sprints" },
  sprint_model: { kind: "cognitivo", does: "paso archivado de redacción de sprints" },
  sprint_check: { kind: "lectura", does: "paso archivado de revisión de sprints" },
  sprint_save: { kind: "efecto", does: "paso archivado de guardado de sprints" },
  capability: { kind: "efecto", does: "llama a una capacidad registrada a través del ejecutor gobernado" },
};
const TRIGGER: Record<string, string> = {
  manual: "a mano", api: "por API", cron: "por calendario", email_subject: "por asunto de correo", email_body_match: "por contenido de correo",
};

export interface SopInspection {
  id: string; name: string; category: string; description: string; active: boolean; version: number;
  owner: string; assignedTo: string | null; valid: boolean; problems: string[];
  trigger: { type: string; value: string; text: string };
  steps: { n: number; id: string; title: string; tool: string; kind: StepKind; does: string; when: string | null; required: boolean; prompt: string }[];
  effects: string[]; humanSteps: number; undeclaredTools: string[];
  executions: Record<string, number>; lastExecutionAt: string | null; lastTriggerAt: string | null;
  kernel: Record<string, number>;
  rehearsal: string[];
}

function inspect(raw: Record<string, unknown>, owner: string): Omit<SopInspection, "executions" | "lastExecutionAt" | "lastTriggerAt" | "kernel"> {
  const parsed = sopSchema.safeParse(raw);
  const problems = parsed.success ? [] : parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".") || "sop"}: ${i.message}`);
  const sop = (parsed.success ? parsed.data : raw) as Partial<SOP>;
  const steps = (Array.isArray(sop.steps) ? sop.steps : []).map((s, i) => {
    const t = TOOL[s.tool as keyof typeof TOOL] ?? { kind: "efecto" as const, does: `herramienta desconocida ${String(s.tool)}` };
    return { n: i + 1, id: String(s.id ?? i + 1), title: String(s.title ?? ""), tool: String(s.tool ?? "ask_user"), kind: t.kind, does: t.does,
      when: s.when ? String(s.when) : null, required: s.required !== false, prompt: String(s.prompt ?? "").slice(0, 400) };
  });
  const allowed = new Set((sop.allowedTools ?? []) as string[]);
  const undeclaredTools = [...new Set(steps.map((s) => s.tool).filter((t) => !allowed.has(t)))];
  if (undeclaredTools.length) problems.push(`pasos con herramientas fuera de allowedTools: ${undeclaredTools.join(", ")}`);
  const trigger = { type: String(sop.trigger?.type ?? "manual"), value: String(sop.trigger?.value ?? "") };
  const rehearsal = [
    `Se dispara ${TRIGGER[trigger.type] ?? trigger.type}${trigger.value ? ` (${trigger.value})` : ""}.`,
    "El kernel decide si se puede ejecutar (política, rol y empresa); si lo acepta, el runtime crea una tarea durable.",
    ...steps.map((s) => `Paso ${s.n} · ${s.title || s.id}: ${s.does}${s.when ? `, solo si «${s.when}»` : ""}${s.required ? "" : " (opcional)"}`
      + (s.kind === "efecto" ? " → EFECTO: queda propuesto y necesita aprobación o recibo." : s.kind === "humano" ? " → se detiene hasta que respondas." : "")),
    steps.some((s) => s.kind === "efecto") ? "Al terminar, cada efecto deja recibo y el resultado se publica en el bus." : "No produce efectos externos: solo lee, piensa o pregunta.",
  ];
  return { id: String(sop.id ?? raw.id ?? ""), name: String(sop.name ?? ""), category: String(sop.category ?? "General"), description: String(sop.description ?? "").slice(0, 600),
    active: sop.active !== false, version: Number(sop.version ?? 1), owner, assignedTo: sop.assignedTo ?? null, valid: parsed.success && !undeclaredTools.length, problems,
    trigger: { ...trigger, text: TRIGGER[trigger.type] ?? trigger.type }, steps, effects: steps.filter((s) => s.kind === "efecto").map((s) => `${s.n}. ${s.does}`),
    humanSteps: steps.filter((s) => s.kind === "humano").length, undeclaredTools, rehearsal };
}

/** Todos los SOPs de la empresa (de cualquier propietario dentro de ella) con su historial. */
export async function sopInventory(db: Store, tenantId: string, since?: string): Promise<SopInspection[]> {
  return withCognitionTenant(db, tenantId, async () => {
    const q = <T extends Record<string, unknown>>(sql: string, params: unknown[] = []) => db.rawQuery<T>(sql, [tenantId, ...params]);
    const rows = await q<{ owner: string; data: Record<string, unknown> }>(`SELECT owner, data FROM records WHERE kind='sops'
      AND (owner=$1 OR starts_with(owner, $1 || ':')) ORDER BY data->>'name' LIMIT 500`);
    const runs = await q<{ sop: string; status: string; count: number; last: string }>(`SELECT coalesce(data->'input'->>'sopId', data->'state'->>'sopId') AS sop,
      data->>'status' AS status, count(*)::int AS count, max(data->>'updatedAt') AS last FROM records WHERE kind='tasks' AND data->>'tenantId'=$1
      AND data->>'kind'='sop' ${since ? "AND data->>'updatedAt' >= $2" : ""} GROUP BY 1,2`, since ? [since] : []);
    const triggers = await q<{ id: string; at: string }>(`SELECT id, data->>'lastFiredAt' AS at FROM records WHERE kind='sop-trigger-state' AND starts_with(owner, $1 || ':')`);
    const decisions = await q<{ sop: string; status: string; count: number }>(`SELECT data->'target'->>'id' AS sop, data->>'status' AS status, count(*)::int AS count
      FROM records WHERE owner=$1 || ':kernel' AND kind='operation-decisions' AND data->'target'->>'kind'='sop' GROUP BY 1,2`);
    return rows.map((r) => {
      const base = inspect(r.data, r.owner);
      const mine = runs.filter((x) => x.sop === base.id);
      return { ...base,
        executions: Object.fromEntries(mine.map((x) => [x.status ?? "unknown", Number(x.count)])),
        lastExecutionAt: mine.map((x) => x.last).filter(Boolean).sort().at(-1) ?? null,
        lastTriggerAt: triggers.find((t) => t.id === base.id)?.at ?? null,
        kernel: Object.fromEntries(decisions.filter((d) => d.sop === base.id).map((d) => [d.status, Number(d.count)])) };
    });
  });
}

export function sopsMarkdown(sops: SopInspection[], detail = false): string[] {
  if (!sops.length) return ["- La empresa no tiene SOPs escritos."];
  const kv = (o: Record<string, number>) => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(" · ") || "—";
  return sops.flatMap((s) => [
    `### ${s.name || s.id}${s.active ? "" : " (inactivo)"} · v${s.version}`,
    `- ${s.category} · se dispara ${s.trigger.text}${s.trigger.value ? ` (${s.trigger.value})` : ""} · ${s.steps.length} pasos (${s.steps.filter((x) => x.kind === "efecto").length} con efecto, ${s.humanSteps} humanos)${s.assignedTo ? ` · asignado a ${s.assignedTo}` : ""}`,
    `- Ejecuciones: ${kv(s.executions)}${s.lastExecutionAt ? ` (última ${s.lastExecutionAt})` : ""} · kernel: ${kv(s.kernel)}${s.lastTriggerAt ? ` · último disparo ${s.lastTriggerAt}` : ""}`,
    ...(s.problems.length ? s.problems.map((p) => `- ⚠️ ${p}`) : []),
    ...(detail ? ["", "Ensayo (lectura del SOP, no se ejecuta nada):", ...s.rehearsal.map((x, i) => `${i + 1}. ${x}`)] : s.steps.map((x) => `  ${x.n}. [${x.kind}] ${x.title || x.id} — ${x.does}`)),
    "",
  ]);
}
