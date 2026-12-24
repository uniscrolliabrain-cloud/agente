import { z } from "zod";

export const sopStepSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().min(1).max(200),
  tool: z.enum(["read_mail_thread","read_workspace","import_pdf","inspect_pdf","fill_pdf","prepare_email","prepare_event","read_web","save_artifact","ask_user","computer_command","query_business","recall_memory","llm_generate","transition_entity","code_run","code_await",
    // SOP_CALCULATE_V1 - aritmética determinista declarada en JSON, sin código.
    "calculate",
    // SOP_CAPABILITY_STEP_V1 - llama a una capacidad registrada por el CapabilityRunner.
    "capability",
    // SPRINT_RUNTIME_V1 - pasos nativos del procedimiento hacer-sprint.
    "sprint_context","sprint_model","sprint_check","sprint_save"]).default("ask_user"),
  prompt: z.string().max(5000).default(""),
  params: z.record(z.string(), z.unknown()).default(() => ({ type: "manual" as const, value: "" })),
  when: z.string().max(500).optional(),
  required: z.boolean().default(true),
  /** STATE_MACHINE_STEP_V1 â€” id de la maquina en el kind "state-machines". Solo si tool = transition_entity. */
  stateMachine: z.string().min(1).max(100).optional(),
});

export const sopSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().min(1).max(160),
  description: z.string().max(4000).default(""),
  category: z.string().max(100).default("General"),
  // SOP_INPUTS_V1 - datos de entrada declarados. Un dato obligatorio que falte
  // hace fallar la tarea con un mensaje claro antes de gastar pasos o modelo.
  inputs: z
    .array(
      z.object({
        name: z.string().min(1).max(100).regex(/^[A-Za-z_][A-Za-z0-9_]*$/),
        description: z.string().max(300).default(""),
        required: z.boolean().default(true),
      }),
    )
    .max(30)
    .default([]),
  trigger: z.object({ type: z.enum(["manual","api","cron","email_subject","email_body_match"]).default("manual"), value: z.string().max(500).default("") }).default(() => ({ type: "manual" as const, value: "" })),
  // SOP_STEPS_LIMIT_V1 - subido de 12 a 50. 12 era arbitrario y bloqueaba SOPs
  // reales con validacion + preparacion + ejecucion.
  steps: z.array(sopStepSchema).min(1).max(50).superRefine((steps, ctx) => {
    const ids = new Set<string>();
    steps.forEach((step, index) => {
      if (ids.has(step.id)) ctx.addIssue({ code: "custom", path: [index, "id"], message: `Duplicate SOP step id: ${step.id}` });
      ids.add(step.id);
    });
  }),
  // SOP_ALLOWED_TOOLS_V1 - enum cerrado. Antes era z.string() libre:
  // una tool inventada pasaba la validacion y reventaba en runtime.
  // El enum tiene que coincidir con sopStepSchema.tool.
  allowedTools: z
    .array(
      z.enum([
        "read_mail_thread",
        "read_workspace",
        "import_pdf",
        "inspect_pdf",
        "fill_pdf",
        "prepare_email",
        "prepare_event",
        "read_web",
        "save_artifact",
        "ask_user",
        "computer_command",
        "query_business",
        "recall_memory",
        "llm_generate",
        "transition_entity",
        // CODE_RUN_GOVERNED_V1 - trabajo de codigo gobernado: lanzar un run en el
        // Computer (code_run, efecto con claim) y esperar su resultado (code_await).
        "code_run",
        "code_await",
        // SOP_CALCULATE_V1
        "calculate",
        // SOP_CAPABILITY_STEP_V1
        "capability",
        // SPRINT_RUNTIME_V1
        "sprint_context", "sprint_model", "sprint_check", "sprint_save",
      ]),
    )
    .min(1),
  skillId: z.string().min(1).max(100).optional(),
  active: z.boolean().default(true),
  // SOP_ASSIGNED_BY_V1 - delegante y ejecutor. Separados de owner (ambito de almacenamiento).
  assignedBy: z.string().max(200).optional(),
  assignedTo: z.string().max(200).optional(),
  // SOP_VERSION_V1 - version monotónica para CAS (F4).
  version: z.number().int().positive().default(1),
  createdAt: z.string().default(() => new Date().toISOString()),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

export type SOP = z.infer<typeof sopSchema>;
export type SOPStep = z.infer<typeof sopStepSchema>;