// B0.1_APPLIED
// TOOL_EXECUTORS_V1 - mapa de executors reales por capability id.
// Antes este fichero contenia una copia de worker.ts (bug). Ahora expone
// buildToolExecutors(service) que CapabilityRunner usa para ejecutar steps.

import type { ExecutionContext } from "../../../../../packages/domain/src/index.ts";
import type { AgentService } from "../service.ts";
// EXECUTION_OUTCOME_CONTRACT_V1 - un executor que produce un efecto declara el
// resultado; devolver un valor sin discriminante no prueba que el efecto se
// confirmo, y el runner lo trata como desconocido.
import { confirmed } from "./outcome.ts";
import { z } from "zod";
import { emailDraftSchema } from "../../../../../packages/domain/src/index.ts";
import { codeRunExecutor } from "./code-run.ts";

// TOOL_EXECUTORS_IDEMPOTENCY_V1 - firma opcional con idempotencyKey. Los executors que la usan la reciben; los que no, la ignoran.
export interface ToolExecutor {
  /** Host-owned adapter only. Must use the exact reviewed credential and
   * recheck its generation at credential acquisition. Never default to
   * another account. No adapter may implement this by ignoring binding. */
  runReviewed?(
    ctx: ExecutionContext,
    capabilityId: string,
    inputs: Record<string, unknown>,
    binding: import("../authority/gate.ts").ReviewConnection,
    idempotencyKey?: import("../idempotency.ts").IdempotencyKey,
    signal?: AbortSignal,
  ): Promise<unknown>;
  run(
    ctx: ExecutionContext,
    capabilityId: string,
    inputs: Record<string, unknown>,
    idempotencyKey?: import("../idempotency.ts").IdempotencyKey,
    signal?: AbortSignal,
  ): Promise<unknown>;
}

const text=z.string().trim().min(1).max(20000);
const taskArtifactInput=z.strictObject({title:z.string().trim().min(1).max(200),summary:z.string().max(4000).default(""),data:z.record(z.string(),z.unknown()).default({})});
const commandInput=z.strictObject({command:text,cwd:z.string().min(1).max(500).default("/workspace")});
function rejectBeforeDispatch(message:string):never {
  throw Object.assign(new Error(message),{outcome:"rejected_before_dispatch"});
}
function checked<T>(schema:z.ZodType<T>,raw:unknown):T{
  const parsed=schema.safeParse(raw);
  if(!parsed.success)rejectBeforeDispatch("ADAPTER_INPUT_INVALID");
  return parsed.data;
}
function assertTaskScope(task:{id:string;tenantId:string}|null,ctx:ExecutionContext){
  if(!task||task.id!==ctx.taskId||task.tenantId!==ctx.tenantId)rejectBeforeDispatch("ADAPTER_TASK_SCOPE_DENIED");
}
export function classifyComputerReceipt(receipt:{status:string}) {
  // A failed/aborted command may already have changed files or contacted a
  // provider. Only succeeded is a positive completion of the command itself.
  return receipt.status==="succeeded"?confirmed(receipt):{outcome:"unknown" as const,value:receipt};
}
export function buildToolExecutors(service: AgentService): Map<string, ToolExecutor> {
  const map = new Map<string, ToolExecutor>();

  // TOOL_EXECUTORS_WRAP_IDEMPOTENCY_V1 - wrap acepta idempotencyKey opcional y la pasa a fn si la usa.
  const wrap = (
    id: string,
    fn: (ctx: ExecutionContext, inputs: Record<string, unknown>, idempotencyKey?: import("../idempotency.ts").IdempotencyKey) => Promise<unknown>,
  ) => {
    map.set(id, { run: async (ctx, _cap, inputs, key) => fn(ctx, inputs, key) });
  };

  // CODE_RUN_GOVERNED_V1 - solo se usa desde el CapabilityRunner (claim + recibo).
  map.set("code_run", codeRunExecutor(() => service.codeBridge));

  wrap("read_mail_thread", async (ctx, inputs) => {
    const threadId = String(inputs.threadId ?? "");
    if (!threadId) throw new Error("threadId required");
    return service.workspace.thread(ctx.owner, threadId);
  });

  wrap("read_workspace", async (ctx) => {
    return service.workspace.snapshot(ctx.owner);
  });

  wrap("query_business", async (ctx, inputs) => {
    const data=checked(z.strictObject({source:z.enum(["postgres","csv","api","sheets"]).default("postgres"),query:text,params:z.record(z.string(),z.unknown()).optional()}),inputs);
    return service.business.query(ctx.owner,data);
  });

  // TOOL_EXECUTORS_USE_IDEMPOTENCY_V1 - save_artifact usa key para deduplicar titulo.
  wrap("save_artifact", async (ctx, inputs, key) => {
    if (!ctx.taskId) throw new Error("save_artifact requires taskId in ctx");
    const task = await service.db.get<import("../../../../../packages/domain/src/agent.ts").AgentTask>(
      ctx.owner,
      "tasks",
      ctx.taskId,
    );
    assertTaskScope(task,ctx);
    const data=checked(taskArtifactInput,inputs);
    if(!key)rejectBeforeDispatch("ADAPTER_IDEMPOTENCY_REQUIRED");
    if(Buffer.byteLength(JSON.stringify(data),"utf8")>64000)rejectBeforeDispatch("ADAPTER_INPUT_BUDGET");
    return confirmed(
      await service.artifact(
        ctx.owner,
        task!,
        "report",
        data.title,
        data.summary,
        data.data,
        key.key,
      ),
    );
  });

  wrap("recall_memory", async (ctx, inputs) => {
    return service.memory.recall(ctx.owner, String(inputs.query ?? ""));
  });

  wrap("read_web", async (ctx, inputs) => {
    const url = String(inputs.url ?? "");
    if (!url) throw new Error("url required");
    return service.browser.observe(ctx.owner, url);
  });

  // TOOL_EXECUTORS_USE_IDEMPOTENCY_V1 - computer_command pasa key al sandbox (si lo soporta).
  wrap("computer_command", async (ctx, inputs, key) => {
    const data=checked(commandInput,inputs);
    if(!key)rejectBeforeDispatch("ADAPTER_IDEMPOTENCY_REQUIRED");
    const receipt=await service.computer.execute(ctx.owner,data,{idempotencyKey:key.key});
    return classifyComputerReceipt(receipt);
  });

  wrap("ask_user", async (_ctx, inputs) => {
    return { status: "waiting_input", question: inputs.question ?? "" };
  });

  wrap("prepare_email", async (ctx, inputs,key) => {
    if (!ctx.taskId) throw new Error("prepare_email requires taskId");
    const task = await service.db.get<import("../../../../../packages/domain/src/agent.ts").AgentTask>(
      ctx.owner,
      "tasks",
      ctx.taskId,
    );
    assertTaskScope(task,ctx);
    if(!key)rejectBeforeDispatch("ADAPTER_IDEMPOTENCY_REQUIRED");
    const data=checked(emailDraftSchema,inputs);
    if (data.provider !== "resend") {
      const connection=await service.workspace.connection(ctx.owner);
      if(!connection||connection.id!==task!.state.connectionId)rejectBeforeDispatch("ADAPTER_CONNECTION_CHANGED");
    }
    // GMAIL_REPLY_PROVENANCE_V1 (campana 15) - el hilo y el mensaje origen
    // viajan con el borrador; WorkspaceService.prepare valida destinatarios y
    // deriva el asunto del hilo revisado.
    const threadId = typeof inputs.threadId === "string" ? inputs.threadId : undefined;
    const proposal=await service.actions.propose(ctx.owner,{kind:"email.send",data},key.key,ctx.taskId);
    return confirmed({
      actionId: proposal.id,
      status: proposal.status,
      ...(threadId ? { threadId } : {}),
    });
  });

  // CALENDAR_SLOT_EXECUTOR_V1 (campana 16) - el borrador se construye campo a
  // campo; WorkspaceService.prepare resuelve el calendario autorizado, valida
  // la zona y rechaza un hueco ya ocupado antes de crear la propuesta.
  wrap("prepare_event", async (ctx, inputs,key) => {
    if (!ctx.taskId) throw new Error("prepare_event requires taskId");
    const task = await service.db.get<import("../../../../../packages/domain/src/agent.ts").AgentTask>(
      ctx.owner,
      "tasks",
      ctx.taskId,
    );
    assertTaskScope(task,ctx);
    if(!key)rejectBeforeDispatch("ADAPTER_IDEMPOTENCY_REQUIRED");
    const connection=await service.workspace.connection(ctx.owner);
    if(!connection||connection.id!==task!.state.connectionId)rejectBeforeDispatch("ADAPTER_CONNECTION_CHANGED");
    const { eventDraftSchema } = await import("../../../../../packages/domain/src/index.ts");
    const data=checked(eventDraftSchema,inputs);
    const proposal = await service.actions.propose(
      ctx.owner,
      { kind: "calendar.create", data },
      key.key,
      ctx.taskId,
    );
    return confirmed({
      actionId: proposal.id,
      status: proposal.status,
      calendarId: data.calendarId,
      start: data.start,
      end: data.end,
      timeZone: data.timeZone,
    });
  });

  // TOOL_EXECUTOR_LLM_GENERATE_V2 - llamada real al modelo con timeout.
  // TOOL_EXECUTORS_USE_IDEMPOTENCY_V1 - llm_generate usa key para cache/dedupe textual.
  wrap("llm_generate", async (ctx, inputs, key) => {
    const { generateText } = await import("../model.ts");
    const instruction = String(inputs.instruction ?? inputs.prompt ?? "");
    if (!instruction) return { text: "" };
    const idempotentInstruction = key ? `[idem:${key.key.slice(0, 8)}] ${instruction}` : instruction;
    const tenant = await service.tenantConfigFor(ctx.owner).catch(() => undefined);
    const text = await generateText(service.config, idempotentInstruction, inputs.context ?? {}, {
      tenant,
    });
    return { text: text.slice(0, 20000) };
  });

  wrap("transition_entity", async (ctx, inputs) => {
    const entityId = String(inputs.entityId ?? "");
    const to = String(inputs.to ?? "");
    if (!entityId || !to) throw new Error("entityId and to required");
    if (!service.graph) throw new Error("graph not wired");
    return confirmed(
      await service.graph.updateEntity(ctx.owner, entityId, {
        status: to,
        actor: `runtime:${ctx.runtimeId ?? "unknown"}`,
        source: "executor",
      }),
    );
  });

  return map;
}