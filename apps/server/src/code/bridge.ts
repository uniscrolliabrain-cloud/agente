// Founder-only private Computer bridge. Bind to loopback; reach it over SSH tunnel.
// Separate process from the enterprise API. No arbitrary engine arguments over HTTP.
import { createHash, timingSafeEqual, randomBytes, randomUUID } from "node:crypto";
import { realpath, stat, access, readFile } from "node:fs/promises";
import { resolve, relative, isAbsolute, join } from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { CodeJournal } from "./cognition/journal.ts";
import { sessionWorktree } from "./worktree.ts";
import { carpetaDelJuego } from "./juego/carpeta.ts";
import { CodeCognitiveSession } from "./cognition/session.ts";
import { replayCodeOutput } from "./output.ts";
import { NOTICE_PREFIX, TerminalControl, type TerminalRun } from "./terminal-control.ts";
import { socketTerminalRequest, splitTerminalRequest, type TerminalRequest } from "./terminal-client.ts";
import { TERMINAL_ID } from "./terminals.ts";
import { Gpu, GPU_RUN_MS, rutasGpu, type CorridaGpu } from "./gpu.ts";
import { Propios, VIDEO_ID, VIDEO_PIECE, VideoControl, type VideoAsset, type VideoRun } from "./video-control.ts";
import { codeBridgeHost, codeBridgePort, codeReposRoot, codeStateRoot } from "./state.ts";
import { checkoutLeasePath, inspectLease } from "./lease.ts";
import { readSessionNative } from "./native-session.ts";
import { readControls, writeControls, controlsSchema, sprintSchema, nextSprintAction } from "./control.ts";
import { mkdir, writeFile, rename } from "node:fs/promises";
import { readCampaign, campaignPrompt } from "./campaign.ts";
import { Estudio, type CorridaEstudio } from "./estudio/estudio.ts";
import { rutasEstudio } from "./estudio/rutas.ts";
import { codeModelCatalog, codexArguments, codexEnvironment, modelSees } from "./providers.ts";
import { ModelosAbiertos } from "./modelos-abiertos.ts";
import { engineModel, ETHICAL_MODEL, Expert, type EthicalRun } from "./ethical-hacker.ts";
import { ToolGateway } from "./tool-gateway.ts";
import { chatSessions, chatTurns, findChatReceipt, saveChatTurn } from "./chat-history.ts";
import { codeAttachmentMetadata } from "./attachment-metadata.ts";
import { stageCodeAttachment, inspectCodeAttachment, inspectCodeAttachments } from "./attachment-store.ts";
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const request = z.strictObject({
  requestId: z.string().uuid().optional(),
  sessionId: id, checkout: id, engine: z.literal("codex"),
  prompt: z.string().min(1).max(32000),
  attachments: z.array(z.strictObject({id:z.string().uuid(),sha256:z.string().regex(/^[a-f0-9]{64}$/),metadata:codeAttachmentMetadata.optional()})).min(1).max(5).refine(refs=>new Set(refs.map(ref=>ref.id)).size===refs.length).optional(),
  model: z.string().max(200).optional(),
  sprint: sprintSchema.optional(),
  loop: z.boolean().optional(),
  provider:z.literal("openrouter").optional(),
  // El terminal que el fundador tenia delante al enviar.
  terminalId: z.string().regex(TERMINAL_ID).optional(),
  // El montaje que tenia abierto en el panel de Video.
  videoId: z.string().regex(VIDEO_ID).optional(),
  estudioId: z.string().regex(VIDEO_ID).optional(),
});
type RunRequest = z.infer<typeof request>;
// Avisos seguidos que pueden abrir turno sin que el fundador escriba nada entre medias.
const MAX_AUTO_TURNS = 6;
// CODE_RUN_WATCHDOG_V1 - un mensaje normal ya no puede ocupar el Computer para
// siempre. Tope total y tope sin salida (el engine no escribe nada), con
// limites acotados. Una aprobacion pendiente no cuenta como silencio: es el
// humano quien tiene el turno.
function boundedMs(value: string | undefined, fallback: number, min: number, max: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(max, Math.max(min, Math.floor(parsed))) : fallback;
}
type RunTiming = { acceptedAt: string; spawnMs: number; firstOutputMs: number | null; totalMs: number | null; stoppedBy: "max_duration" | "idle" | null };
const digest = (s: string) => createHash("sha256").update(s).digest();
export function createCodeBridge(token: string, models: { codex: string }, allowedModels: string[] = [],
  options: { terminalRequest?: TerminalRequest; terminalTimings?: Partial<ConstructorParameters<typeof TerminalControl>[0]>; video?: VideoControl; estudio?: Estudio; expert?: Expert; abiertos?: ModelosAbiertos; gpu?: Gpu } = {}) {
  const normalize = (model: string) => model.replace(/^openrouter\//, "");
  const defaults = { codex: normalize(models.codex) };
  const allowed = [...new Set([defaults.codex, ...allowedModels.map(normalize)])];
  if (token.length < 32 || allowed.some(m => !/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/.test(m))) throw Error("CODE_BRIDGE_CONFIG_REQUIRED");
  const app = new Hono();
  const state = codeStateRoot();
  const journal = new CodeJournal(state);
  const tools = new ToolGateway(state);
  type ActiveRun = { sessionId: string; runId: string; child: ChildProcess; toolToken: string; checkout?: string; terminal?: TerminalRun; video?: VideoRun; estudio?: CorridaEstudio; ethical?: EthicalRun; gpu?: CorridaGpu };
  let active: ActiveRun | undefined;
  const activeCodex = new Map<string, ActiveRun & { checkout: string }>();
  const hasActiveWork = () => Boolean(active) || activeCodex.size > 0;
  let launching = false;
  let loop: {sessionId:string;turn:number;status:string;stop:boolean} | undefined;
  const loopFile=join(state,"loop.json");
  let loopWrites=Promise.resolve();
  const saveLoop=()=>{const snapshot=JSON.stringify(loop);const pending=loopWrites.catch(()=>{}).then(async()=>{await mkdir(state,{recursive:true,mode:0o700});await writeFile(loopFile+".tmp",snapshot,{mode:0o600,flush:true});await rename(loopFile+".tmp",loopFile);});loopWrites=pending;return pending;};
  let sprint: {sessionId:string; deadline:number; turn:number; maxTurns:number; status:string; cancelled:boolean} | undefined;
  let deadlineTimer: ReturnType<typeof setTimeout> | undefined;
  const sprintFile=join(state,"sprint.json");
  const saveSprint=async()=> {
    if(!sprint)return;
    await mkdir(state,{recursive:true,mode:0o700});
    const tmp=sprintFile+".tmp";
    await writeFile(tmp,JSON.stringify(sprint),{mode:0o600,flush:true});
    await rename(tmp,sprintFile);
  };
  const cancelSprint=()=>{
    if(sprint?.status==="running") {sprint.cancelled=true;active?.child.kill("SIGTERM");}
  };
  // JUEGO_CAJA_V1 - este puente es el de una persona del espacio de juegos (juego/cajas.ts).
  const juego=process.env.CODE_JUEGO==="1";
  let policyBusy = false;
  let lastExit: { sessionId: string; runId: string; code: number | null; signal: string | null; timing?: RunTiming } | undefined;
  const runMaxMs = boundedMs(process.env.CODE_RUN_MAX_MS, 30 * 60_000, 60_000, 4 * 3600_000);
  const runIdleMs = boundedMs(process.env.CODE_RUN_IDLE_MS, 5 * 60_000, 1_000, 3600_000);
  const session = (sessionId: string) => new CodeCognitiveSession(journal, { tenantId: "code", owner: "founder", sessionId });
  // La ejecucion se resuelve por su token: cada Codex solo puede actuar como el mismo.
  const engineRun=(auth:string)=>[...(active?[active]:[]),...activeCodex.values()].find(run=>timingSafeEqual(digest(auth),digest("Bearer "+run.toolToken)));
  // CODE_VIDEO_V1 - sin motor configurado, ni panel ni herramientas.
  const video=options.video??(process.env.CODE_VIDEO_URL&&process.env.CODE_VIDEO_TOKEN?new VideoControl({base:process.env.CODE_VIDEO_URL,token:process.env.CODE_VIDEO_TOKEN,...(juego?{propios:new Propios(join(state,"videos-propios.json"))}:{})}):undefined);
  // ESTUDIO_V1 - se enciende con ESTUDIO_ENABLED=1. El navegador es otro contenedor y solo el puente tiene su llave.
  const estudio=options.estudio??(process.env.ESTUDIO_ENABLED==="1"?new Estudio({raiz:join(state,"estudio"),...(video?{video}:{}),...(process.env.ESTUDIO_NAVEGADOR_URL&&process.env.ESTUDIO_NAVEGADOR_TOKEN?{navegador:{url:process.env.ESTUDIO_NAVEGADOR_URL,llave:process.env.ESTUDIO_NAVEGADOR_TOKEN}}:{})}):undefined);
  // GPU_BLENDER_V1 - Blender en otra máquina. Las herramientas solo salen mientras esté conectada.
  const gpu=juego?undefined:options.gpu??new Gpu({archivo:join(state,"gpu.json")});
  // ETHICAL_HACKER_V1 - solo el puente tiene la llave del experto.
  // CODE_MODELS_OPEN_V1 - ademas de los fijos, cualquiera de OpenRouter que maneje herramientas.
  const abiertos=options.abiertos??(process.env.CODE_MODELS_OPEN==="1"?new ModelosAbiertos():undefined);
  const expert=options.expert??(process.env.DEEPSEEK_CIBERSAFE?new Expert(process.env.DEEPSEEK_CIBERSAFE):undefined);
  // Permiso aparte del sandbox de Codex, apagado por defecto.
  const terminalRequest=options.terminalRequest??(process.env.CODE_TERMINAL_ENABLED==="1"&&process.env.CODE_TERMINAL_SOCKET?splitTerminalRequest(socketTerminalRequest(process.env.CODE_TERMINAL_SOCKET),process.env.CODE_TERMINAL_SERVER_SOCKET?socketTerminalRequest(process.env.CODE_TERMINAL_SERVER_SOCKET):undefined):undefined);
  const terminalsEnabled=async()=>process.env.CODE_TERMINAL_ENABLED==="1"&&Boolean(terminalRequest)&&(await readControls(state)).terminal;
  const autoTurns=new Map<string,number>();
  const terminalControl=terminalRequest?new TerminalControl({...options.terminalTimings,request:terminalRequest,state,wake:async(watch,notice)=>{
    if(launching||policyBusy||activeCodex.has(watch.sessionId))return "busy";
    const turns=autoTurns.get(watch.sessionId)??0,previous=(await chatTurns(state,watch.sessionId)).at(-1);
    if(turns>=MAX_AUTO_TURNS||!previous||previous.engine!=="codex"||!process.env.AGNTIA_CODE||!(await readControls(state)).engineRuns||!await terminalsEnabled())return "refused";
    launching=true;
    try{
      const started=await startTurn({sessionId:watch.sessionId,checkout:previous.checkout,engine:"codex",prompt:notice,model:previous.model,terminalId:watch.terminalId},{origin:"watch",acceptedAt:Date.now()});
      if("error" in started){console.warn(JSON.stringify({event:"code_watch_turn_refused",reason:started.error}));return "refused";}
      autoTurns.set(watch.sessionId,turns+1);
      return "started";
    }finally{launching=false;}
  }}):undefined;
  // Static shell contains no credentials or private data; all API calls require auth.
  app.get("/", async c => {
    c.header("Cache-Control", "no-store");
    c.header("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'self' https://agntiapro.com https://www.agntiapro.com http://localhost:* http://127.0.0.1:*; base-uri 'none'");
    return c.html(await readFile(new URL("./chat.html", import.meta.url), "utf8"));
  });
  app.use("*", async (c, next) => {
    const auth = c.req.header("authorization") ?? "";
    if(c.req.path.startsWith("/engine-tools/")){
      if(!engineRun(auth))return c.json({error:"unauthorized"},401);
      c.header("Cache-Control","no-store");await next();return;
    }
    if (!timingSafeEqual(digest(auth), digest("Bearer " + token))) return c.json({ error: "unauthorized" }, 401);
    c.header("Cache-Control", "no-store");
    await next();
  });
  // Private binary ingress: authenticated by the bridge middleware above.
  // Not exposed in the public application proxy allowlist.
  app.post("/attachment-stage/:session/:run/:artifact", bodyLimit({maxSize:10*1024*1024,onError:c=>c.json({error:"body_too_large"},413)}), async c=>{
    if(process.env.CODE_ATTACHMENT_TRANSFER_ENABLED!=="1")return c.json({error:"code_attachments_unavailable"},503);
    if(c.req.header("content-type")!=="application/octet-stream")return c.json({error:"invalid_content_type"},415);
    try {
      const session=c.req.param("session"),run=c.req.param("run"),id=c.req.param("artifact"),hash=c.req.header("x-attachment-sha256")??"";
      if(hasActiveWork()||launching){
        const existing=await inspectCodeAttachment(state,session,run,id).catch(()=>undefined);
        if(!existing||existing.sha256!==hash)return c.json({error:"busy"},409);
        return c.json({id:existing.id,size:existing.size,sha256:existing.sha256},201);
      }
      const bytes=new Uint8Array(await c.req.arrayBuffer());
      if(hasActiveWork()||launching)return c.json({error:"busy"},409);
      const result=await stageCodeAttachment(state,session,run,id,hash,bytes);
      return c.json({id:result.id,size:result.size,sha256:result.sha256},201);
    } catch {return c.json({error:"code_attachment_stage_failed"},422);}
  });
  app.post("/terminals/:id/photo",bodyLimit({maxSize:14*1024*1024,onError:c=>c.json({error:"body_too_large"},413)}),async c=>{
    const id=c.req.param("id");
    if(!/^t-[a-f0-9]{8}$/.test(id))return c.json({error:"not_found"},404);
    if(!await terminalsEnabled())return c.json({error:"terminal_disabled"},403);
    const response=await terminalRequest!(`/terminals/${id}/photo`,{method:"POST",body:await c.req.json(),signal:AbortSignal.timeout(20_000)});
    return new Response(response.body,{status:response.status,headers:{"content-type":"application/json","cache-control":"no-store"}});
  });
  // CODE_VIDEO_V1 - los videos del movil entran por trozos; el motor junta y comprueba.
  app.put("/video/projects/:project/uploads/:upload/:offset", bodyLimit({maxSize:VIDEO_PIECE,onError:c=>c.json({error:"body_too_large"},413)}), async c=>{
    const {project,upload,offset}=c.req.param();
    if(!video)return c.json({error:"video_disabled"},403);
    if(!VIDEO_ID.test(project)||!VIDEO_ID.test(upload)||!/^\d{1,12}$/.test(offset))return c.json({error:"not_found"},404);
    const response=await video.engine(`/projects/${project}/uploads/${upload}/${offset}`,{method:"PUT",type:"application/octet-stream",body:await c.req.arrayBuffer(),signal:AbortSignal.timeout(120_000)});
    const value=await response.json() as {asset?:VideoAsset;detail?:unknown};
    if(!response.ok)return c.json({error:response.status===409?"upload_position":"video_rejected",...(typeof value.detail==="string"?{detail:value.detail.slice(0,300)}:{})},response.status===409?409:422);
    if(value.asset)await video.uploaded(project,value.asset).catch(()=>undefined);
    return c.json(value);
  });
  app.route("/estudio",rutasEstudio(estudio));
  if(gpu)app.route("/gpu",rutasGpu(gpu));
  app.use("*", bodyLimit({ maxSize: 160000, onError: c => c.json({ error: "body_too_large" }, 413) }));
  app.get("/health", async c => {
    const firstCodex = activeCodex.values().next().value as (ActiveRun & { checkout: string }) | undefined;
    const current = active ?? firstCodex;
    return c.json({ ok: true, runReceipts: true, multipleAttachmentsEnabled: process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED==="1", attachmentsEnabled: process.env.CODE_ATTACHMENT_TRANSFER_ENABLED==="1" && process.env.CODE_ATTACHMENT_EXECUTION_ENABLED==="1" && process.env.CODE_SANDBOX_REQUIRED==="1" && !!process.env.CODE_SANDBOX_LAUNCHER, activeSession: current?.sessionId ?? null, activeRunId: current?.runId ?? null, watches: terminalControl?.watching() ?? [], activeSessions: [...(active?[{sessionId:active.sessionId,runId:active.runId,checkout:active.checkout??null}]:[]),...Array.from(activeCodex.values()).map(run=>({sessionId:run.sessionId,runId:run.runId,checkout:run.checkout}))], lastExit: lastExit ?? null, lease: await inspectLease(state) });
  });
  app.post("/engine-tools/request",async c=>{
    const body=z.strictObject({operation:z.string()}).parse(await c.req.json());
    const run=engineRun(c.req.header("authorization")??"");
    if(!run)return c.json({error:"not_active"},409);
    try{return c.json(await tools.request(body.operation,run.sessionId));}
    catch(e){if(e instanceof Error&&e.message==="TOOL_DENIED")return c.json({error:"tool_denied"},403);throw e;}
  });
  // CODE_TERMINALS_V1 - servidor MCP "terminal" de Codex, con el token de su propia ejecucion.
  app.post("/engine-tools/mcp",async c=>{
    const run=engineRun(c.req.header("authorization")??"");
    if(!run?.terminal||!terminalControl)return c.json({error:"not_active"},409);
    const reply=await terminalControl.mcp(run.terminal,await c.req.json());
    return reply===undefined?c.body(null,202):c.json(reply as object);
  });
  // CODE_VIDEO_V1 - servidor MCP "video", con el mismo token de ejecucion.
  app.post("/engine-tools/video-mcp",async c=>{
    const run=engineRun(c.req.header("authorization")??"");
    if(!run?.video||!video)return c.json({error:"not_active"},409);
    const reply=await video.mcp(run.video,await c.req.json());
    return reply===undefined?c.body(null,202):c.json(reply as object);
  });
  // ESTUDIO_V1 - servidor MCP "estudio", con el mismo token de ejecucion.
  app.post("/engine-tools/estudio-mcp",async c=>{
    const run=engineRun(c.req.header("authorization")??"");
    if(!run?.estudio||!estudio)return c.json({error:"not_active"},409);
    const reply=await estudio.mcp(run.estudio,await c.req.json());
    return reply===undefined?c.body(null,202):c.json(reply as object);
  });
  app.post("/engine-tools/gpu-mcp",async c=>{
    const run=engineRun(c.req.header("authorization")??"");
    if(!run?.gpu||!gpu)return c.json({error:"not_active"},409);
    const reply=await gpu.mcp(run.gpu,await c.req.json());
    return reply===undefined?c.body(null,202):c.json(reply as object);
  });
  app.get("/engine-tools/gpu-mcp",c=>c.json({error:"method_not_allowed"},405));
  app.post("/engine-tools/experto-mcp",async c=>{
    const run=engineRun(c.req.header("authorization")??"");
    if(!run?.ethical||!expert)return c.json({error:"not_active"},409);
    const reply=await expert.mcp(run.ethical,await c.req.json());
    return reply===undefined?c.body(null,202):c.json(reply as object);
  });
  app.get("/engine-tools/experto-mcp",c=>c.json({error:"method_not_allowed"},405));
  app.get("/engine-tools/estudio-mcp",c=>c.json({error:"method_not_allowed"},405));
  app.get("/engine-tools/video-mcp",c=>c.json({error:"method_not_allowed"},405));
  app.get("/engine-tools/mcp",c=>c.json({error:"method_not_allowed"},405));
  app.get("/engine-tools/receipt/:id",async c=>{
    const run=engineRun(c.req.header("authorization")??"");
    if(!run)return c.json({error:"not_active"},409);
    const result=await tools.receipt(z.string().uuid().parse(c.req.param("id")),run.sessionId);
    return result?c.json(result):c.json({error:"not_found"},404);
  });
  app.get("/tools",async c=>c.json(await tools.view()));
  app.post("/tools/policy",async c=>c.json(await tools.setPolicy(await c.req.json())));
  app.post("/tools/request",async c=>{
    const body=z.strictObject({operation:z.string()}).parse(await c.req.json());
    try{return c.json(await tools.request(body.operation));}
    catch(e){if(e instanceof Error&&e.message==="TOOL_DENIED")return c.json({error:"tool_denied"},403);throw e;}
  });
  app.post("/tools/decision",async c=>c.json(await tools.decide(await c.req.json())));
  app.get("/controls", async c=>c.json(await readControls(state)));
  app.post("/controls",async c=>{
    const value=controlsSchema.parse(await c.req.json());
    if(hasActiveWork()||launching||policyBusy||sprint?.status==="running") return c.json({error:"stop_active_work_first"},409);
    policyBusy=true;
    try {
      const lease=await inspectLease(state);
      if(lease.present)return c.json({error:"writer_lease_held"},409);
      return c.json(await writeControls(state,value));
    }finally{policyBusy=false;}
  });
  app.get("/sprint",async c=>{
    if(sprint)return c.json(sprint);
    try {
      const previous=JSON.parse(await readFile(sprintFile,"utf8"));
      return c.json({...previous,status:previous.status==="running"?"interrupted":previous.status});
    } catch(e) {if((e as NodeJS.ErrnoException).code==="ENOENT")return c.json(null);throw e;}
  });
  app.get("/chats",async c=>c.json(await chatSessions(state)));
  app.get("/sessions/:id/messages",async c=>c.json(await chatTurns(state,id.parse(c.req.param("id")))));
  app.get("/loop",async c=>{
    if(loop)return c.json(loop);
    try{const old=JSON.parse(await readFile(loopFile,"utf8"));return c.json({...old,status:old.status==="running"?"interrupted":old.status});}
    catch(e){if((e as NodeJS.ErrnoException).code==="ENOENT")return c.json(null);throw e;}
  });
  app.post("/sessions/:id/loop/stop",async c=>{
    if(!loop||loop.sessionId!==id.parse(c.req.param("id"))||loop.status!=="running")return c.json({error:"loop_not_active"},409);
    loop.stop=true;await saveLoop();return c.json({requested:true});
  });
  app.get("/model-catalog",c=>c.json({models:codeModelCatalog(process.env,allowed),checkout:process.env.CODE_ALLOWED_CHECKOUT??"code-workspace"}));
  app.get("/open-models",async c=>c.json({models:(await abiertos?.todos()??[]).map(m=>({...m,configured:Boolean(process.env.AGNTIA_CODE)}))}));
  app.get("/models", c => c.json({ provider: "openrouter", configured: Boolean(process.env.AGNTIA_CODE), defaults, models: allowed }));
  // Continuity evidence without exposing anything but engine session identifiers.
  app.get("/sessions/:id/native", async c => c.json({ native: await readSessionNative(state, id.parse(c.req.param("id"))) ?? null }));
  // Un turno de Codex: lo abre un mensaje del fundador o un aviso que el mismo pidio.
  const startTurn=async(x:RunRequest&{model:string},turn:{origin:"founder"|"watch";acceptedAt:number;requestId?:string;requestDigest?:string})=>{
      const {requestId,requestDigest,acceptedAt:requestAcceptedAt}=turn,provider="openrouter" as const,model=x.model;
      const root = await realpath(codeReposRoot());
      const history=await chatTurns(state,x.sessionId);
      if(history.some(t=>t.engine!==x.engine||t.checkout!==x.checkout||t.provider!==provider||(t.model===ETHICAL_MODEL)!==(model===ETHICAL_MODEL)))return {error:"chat_binding_mismatch",status:409 as const};
      const useWorktree=process.env.CODE_SESSION_WORKTREES==="1";
      let cwd: string;
      if(juego){
        try {cwd=await carpetaDelJuego(root,x.sessionId,history.length===0);}
        catch {return {error:"code_worktree_unavailable",status:409 as const};}
      }else if(useWorktree){
        const base=process.env.CODE_ALLOWED_CHECKOUT;
        if(!base)return {error:"code_worktree_base_missing",status:503 as const};
        try {cwd=await sessionWorktree(root,base,x.sessionId,history.length===0);}
        catch {return {error:"code_worktree_unavailable",status:409 as const};}
      }else{
        cwd=await realpath(resolve(root,x.checkout));
        if(process.env.CODE_ALLOWED_CHECKOUT&&cwd!==resolve(root,x.checkout))return {error:"checkout_symlink_not_allowed",status:403 as const};
      }
      const rel = relative(root, cwd);
      if (!rel || rel === ".." || rel.startsWith("../") || isAbsolute(rel) || !(await stat(cwd)).isDirectory()) {
        return {error: "invalid_checkout",status:400 as const};
      }
      if ([...activeCodex.values()].some(run => run.checkout === cwd)) return {error: "checkout_busy",status:409 as const};
      try { await access(checkoutLeasePath(state, cwd)); return {error: "checkout_lease_held",status:409 as const}; }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      const ethical=model===ETHICAL_MODEL;
      if(ethical&&!expert)return {error:"provider_key_missing",status:503 as const};
      const args=codexArguments(engineModel(model));
      if (history.length > 0) {
        const native = await readSessionNative(state, x.sessionId);
        if (!native || native.engine !== x.engine || native.checkout !== cwd) {
          return {error: "native_session_unavailable",status:409 as const};
        }
      }
      const attachments=x.attachments;
      if(attachments){
        try {
          const staged=await inspectCodeAttachments(state,x.sessionId,requestId!,attachments);
          if(staged.some((file,i)=>attachments[i]?.metadata&&attachments[i]!.metadata!.size!==file.size))return {error:"code_attachment_size_mismatch",status:422 as const};
        } catch {return {error:"code_attachment_invalid",status:409 as const};}
      }
      const sees=modelSees(engineModel(model))||Boolean((await abiertos?.busca(model))?.ve);
      const withTerminals=!ethical&&!juego&&await terminalsEnabled(),withVideo=!ethical&&Boolean(video),withEstudio=!ethical&&Boolean(estudio),withGpu=!ethical&&Boolean(gpu?.lista);
      // Informacion para este turno; en el historial queda solo lo que escribio el fundador.
      const context=withTerminals?await terminalControl!.context(x.terminalId).catch(()=>"[Terminales] Ahora mismo no se pueden leer."):"";
      const videoContext=withVideo?await video!.context(x.videoId).catch(()=>"[Video] Ahora mismo no se puede leer el montaje."):"";
      const estudioContext=withEstudio?await estudio!.context(x.estudioId).catch(()=>"[Estudio] Ahora mismo no se puede leer el proyecto."):"";
      const gpuContext=withGpu?gpu!.contexto():"";
      lastExit = undefined;
      const launch=(prompt:string,runId:string)=>{
        const acceptedAt=runId===requestId?requestAcceptedAt:Date.now();
        const toolToken=randomBytes(32).toString("hex");
        const baseEnv=codexEnvironment(process.env);
        const child = spawn(process.execPath, ["--import", "tsx", fileURLToPath(new URL("./cli.ts", import.meta.url)),
          x.engine, x.sessionId, cwd, "--", ...args, "--code-context", prompt], {
          stdio: "ignore", shell: false,
          env: {...baseEnv,CODE_CHAT_RUN_ID:runId,CODE_MODEL_SEES:sees?"1":"0",...(attachments&&runId===requestId?{CODE_ATTACHMENT_REFS:JSON.stringify(attachments),CODE_MULTIPLE_ATTACHMENTS_ENABLED:process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED??"0"}:{}),...(x.loop?{CODE_REQUIRE_NATIVE:"1"}:{}),CODE_TERMINAL_TOOLS:withTerminals?"1":"0",CODE_VIDEO_TOOLS:withVideo?"1":"0",CODE_ESTUDIO_TOOLS:withEstudio?"1":"0",CODE_GPU_TOOLS:withGpu?"1":"0",...(ethical?{CODE_ETHICAL:"1",...(process.env.GITHUB_ETHICAL_HACKER?{GH_TOKEN:process.env.GITHUB_ETHICAL_HACKER}:{})}:{}),CODE_TOOL_TOKEN:toolToken,CODE_TOOL_URL:"http://"+(codeBridgeHost()==="fly-local-6pn"?"fly-local-6pn":"127.0.0.1")+":"+codeBridgePort()},
        });
        const activeRun: ActiveRun = { sessionId: x.sessionId, runId, child, toolToken, checkout: cwd,
          ...(withTerminals?{terminal:{sessionId:x.sessionId,runId,startedAt:requestAcceptedAt,origin:turn.origin,revoked:false,sentSeq:new Map()}}:{}),
          ...(ethical?{ethical:{asks:0,revoked:false,signal:new AbortController()}}:{}),
          ...(withVideo?{video:{runId,revoked:false,...(x.videoId?{projectId:x.videoId}:{})}}:{}),
          ...(withEstudio?{estudio:{revoked:false,...(x.estudioId?{proyecto:x.estudioId}:{})}}:{}),
          ...(withGpu?{gpu:{ve:sees,corta:new AbortController()}}:{}) };
        activeCodex.set(x.sessionId, activeRun as ActiveRun & { checkout: string });
        // CODE_RUN_WATCHDOG_V1 + CODE_RUN_TIMING_V1 - el bridge observa el log de
        // salida del runner (crece con cada evento del engine) para medir el
        // tiempo hasta la primera salida y cortar un engine colgado.
        const spawnedAt=Date.now();
        const timing:RunTiming={acceptedAt:new Date(acceptedAt).toISOString(),spawnMs:spawnedAt-acceptedAt,firstOutputMs:null,totalMs:null,stoppedBy:null};
        const outputFile=join(state,"output",x.sessionId,runId+".jsonl");
        let lastSize=0,lastGrowth=spawnedAt;
        const watchdog=setInterval(()=>{void (async()=>{
          const now=Date.now();
          const size=await stat(outputFile).then(info=>info.size).catch(()=>0);
          if(size>lastSize){lastSize=size;lastGrowth=now;if(timing.firstOutputMs===null)timing.firstOutputMs=now-spawnedAt;}
          if(timing.stoppedBy)return;
          const waitingHuman=await tools.view().then(view=>view.requests.some(r=>r.sessionId===x.sessionId&&r.status==="pending")).catch(()=>false);
          // GPU_BLENDER_V1 - un render largo no escribe nada mientras dura.
          if(waitingHuman||(withGpu&&gpu!.trabaja(activeRun.gpu!)))lastGrowth=now;
          const over=now-spawnedAt>=(withGpu?Math.max(runMaxMs,GPU_RUN_MS):runMaxMs)?"max_duration":now-lastGrowth>=runIdleMs?"idle":null;
          if(over){timing.stoppedBy=over;child.kill("SIGTERM");}
        })();},Math.max(250,Math.min(1_000,Math.floor(runIdleMs/4))));
        watchdog.unref();
        let settled=false;
        const complete=async(code:number|null,signal:string|null)=>{
          if(settled)return;settled=true;activeRun.gpu?.corta.abort();
          clearInterval(watchdog);
          timing.totalMs=Date.now()-spawnedAt;
          lastExit={sessionId:x.sessionId,runId,code,signal,timing};
          console.log(JSON.stringify({event:"code_run_timing",runId,engine:x.engine,...timing,code}));
          const timestamp=new Date().toISOString();
          // Un corte del watchdog no es una cancelacion del humano: es un fallo con causa.
          const cancelled=code===130&&!timing.stoppedBy;
          const stopped=timing.stoppedBy==="idle"?`Coding CLI stopped: no output for ${Math.round(runIdleMs/1000)} s`
            :timing.stoppedBy==="max_duration"?`Coding CLI stopped: exceeded ${Math.round(runMaxMs/60_000)} min`:null;
          await journal.append({
            sessionId:x.sessionId,eventId:runId+(cancelled?":bridge_cancelled":":bridge_exit"),engine:x.engine,timestamp,
            kind:!stopped&&(code===0||cancelled)?"progress":"failed",
            message:stopped??(cancelled?"Coding CLI cancelled":code===0?"Coding CLI exited successfully":"Coding CLI did not complete successfully"),
          },timestamp).catch(()=>console.warn(JSON.stringify({event:"code_journal_write_failed",runId})));
          try{await tools.cancelSession(x.sessionId);}catch{}
          if(activeCodex.get(x.sessionId)?.child===child) activeCodex.delete(x.sessionId);
        };
        child.once("error",()=>{void complete(null,null);});
        child.once("close",(code,signal)=>{void complete(code,signal);});
      };
      let firstTurn;
      try{
        const initial=x.prompt;
        firstTurn=await saveChatTurn(state,{sessionId:x.sessionId,text:x.prompt,engine:x.engine,checkout:x.checkout,provider,model,...(attachments?{attachments:attachments.map(({id,metadata})=>({id,...(metadata?{metadata}:{})}))}:{})},requestId&&requestDigest?{id:requestId,digest:requestDigest}:undefined);
        launch(initial+(context?"\n\n"+context:"")+(videoContext?"\n\n"+videoContext:"")+(estudioContext?"\n\n"+estudioContext:"")+(gpuContext?"\n\n"+gpuContext:"")+(juego?"":"\n\nFor optional governed tool operations use the CODE gateway client at apps/server/src/code/tool-client.mjs with an operation id. Never read or print authentication variables. The client waits for founder approval. This is a cooperative protocol, not a sandbox."),firstTurn.id);}catch(e){throw e;}
      return {runId:firstTurn.id};
  };
  app.post("/runs", async c => {
    const requestAcceptedAt = Date.now();
    const input = request.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "invalid_request" }, 400);
    const x = input.data;
    if((x.attachments?.length??0)>1 && process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED!=="1")return c.json({error:"code_multiple_attachments_pending"},409);
    if(x.attachments?.length && (process.env.CODE_ATTACHMENT_EXECUTION_ENABLED!=="1" || process.env.CODE_SANDBOX_REQUIRED!=="1" || !process.env.CODE_SANDBOX_LAUNCHER || !x.requestId || x.loop || x.sprint))return c.json({error:"code_attachments_unavailable"},409);
    // Sin auto-reanudación: Codex no admite bucles ni sprints.
    if (x.loop || x.sprint) return c.json({ error: "codex_loop_unavailable" }, 400);
    const requestId = x.requestId?.toLowerCase();
    const requestDigest = requestId ? digest(JSON.stringify({...x,requestId})).toString("hex") : undefined;
    const previousReceipt=async()=>{
      if(!requestId)return undefined;
      const recorded=await findChatReceipt(state,x.sessionId,requestId);
      if(!recorded)return undefined;
      if(recorded.digest!==requestDigest)return c.json({error:"code_request_conflict"},409);
      c.header("X-Code-Run-Id",recorded.turn.id);
      return c.json({accepted:true,sessionId:x.sessionId,runId:recorded.turn.id,replayed:true},202);
    };
    const previous=await previousReceipt();
    if(previous)return previous;
    if (active || launching || policyBusy || sprint?.status==="running") return c.json({ error: "busy" }, 409);
    launching = true;
    try {
      // The first lookup can overlap an earlier request that completes before the lease is reserved.
      const recorded=await previousReceipt();
      if(recorded)return recorded;
      if(process.env.CODE_ALLOWED_CHECKOUT && x.checkout!==process.env.CODE_ALLOWED_CHECKOUT)return c.json({error:"checkout_not_authorized"},403);
      const policy=await readControls(state);
      if(!policy.engineRuns)return c.json({error:"operation_disabled"},403);
      const provider="openrouter" as const;
      if(!process.env.AGNTIA_CODE)return c.json({error:"provider_key_missing"},503);
      const model=x.model??defaults.codex;
      if(!allowed.includes(model)&&!await abiertos?.busca(model))return c.json({error:"model_not_allowed"},400);
      try { await access(join(state, "writer.lock")); return c.json({ error: "writer_lease_held", lease: await inspectLease(state) }, 409); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      autoTurns.delete(x.sessionId);
      const started=await startTurn({...x,model},{origin:"founder",acceptedAt:requestAcceptedAt,...(requestId&&requestDigest?{requestId,requestDigest}:{})});
      if("error" in started){const {status,...body}=started;return c.json(body,status);}
      c.header("X-Code-Run-Id",started.runId);
      return c.json({ accepted: true, sessionId: x.sessionId, runId: started.runId }, 202);
    } finally { launching = false; }
  });
  // CODE_TERMINALS_V1 - terminales del fundador. Conviven con Codex: cada uno trabaja en su copia.
  const terminalPath=/^\/terminals\/t-[a-f0-9]{8}\/(?:input|paste|say|resize|close|stream|events)$/;
  app.get("/terminals",async c=>{
    if(!await terminalsEnabled())return c.json({enabled:false,server:false,max:0,terminals:[]});
    const response=await terminalRequest!("/terminals",{signal:AbortSignal.timeout(10_000)});
    const value=await response.json() as object;
    return c.json(response.ok?{enabled:true,...value}:value,response.ok?200:503);
  });
  app.on(["GET","POST"],["/terminals","/terminals/:id/:action"],async c=>{
    const path=c.req.path,get=c.req.method==="GET";
    if(path!=="/terminals"&&(!terminalPath.test(path)||get!==/\/(?:stream|events)$/.test(path)))return c.json({error:"not_found"},404);
    if(!await terminalsEnabled())return c.json({error:"terminal_disabled"},403);
    const body=get?undefined:await c.req.json().catch(()=>({})) as {data?:unknown;text?:unknown};
    const terminalId=c.req.param("id");
    if(terminalId&&typeof body?.data==="string")terminalControl!.founderTyped(terminalId,body.data);
    else if(terminalId&&typeof body?.text==="string")terminalControl!.founderTyped(terminalId,body.text+(path.endsWith("/say")?"\r":""));
    const after=c.req.query("after"),query=path.endsWith("/events")&&after&&/^\d{1,12}$/.test(after)?"?after="+after:"";
    const response=await terminalRequest!(path+query,{method:get?"GET":"POST",...(get?{signal:c.req.raw.signal}:{body,signal:AbortSignal.timeout(10_000)})});
    return new Response(response.body,{status:response.status,headers:{"content-type":response.headers.get("content-type")??"application/json","cache-control":"no-store, no-transform"}});
  });
  // CODE_VIDEO_V1 - el panel de Video del fundador. Lista cerrada de rutas hacia el motor.
  const videoRead=/^(?:\/styles|\/brand(?:\/logo)?|\/projects\/[a-f0-9]{32}\/(?:uploads\/[a-f0-9]{32}|changes|vision|texts|shorts|covers|covers\/[0-2]\.png|assets\/[a-f0-9]{32}\/(?:film|frames\/\d{1,5}(?:\.\d)?|preview\/(?:proxy|wave|strip|image))|renders\/[a-f0-9]{32}\/(?:podcast|clip-\d{2})\.(?:mp4|srt|ass)))$/;
  const videoWrite=/^(?:\/brand\/logo|\/projects\/[a-f0-9]{32}\/(?:uploads|render|undo|remove-silences|captions|cancel|see|clean-speech|auto-zoom|polish|shorts|changes\/[a-zA-Z0-9_-]{1,80}\/(?:undo|apply)|assets\/[a-f0-9]{32}\/film))$/;
  app.get("/video",async c=>{
    if(!video)return c.json({enabled:false,projects:[]});
    const response=await video.engine("/projects");
    return response.ok?c.json({enabled:true,projects:await response.json() as object[],...video.state()}):c.json({error:"video_unavailable"},503);
  });
  app.post("/video/projects",async c=>{
    if(!video)return c.json({error:"video_disabled"},403);
    const {name}=z.strictObject({name:z.string().trim().min(1).max(100)}).parse(await c.req.json());
    return c.json(await video.create(name),201);
  });
  app.get("/video/projects/:project",async c=>{
    const project=c.req.param("project");
    if(!video)return c.json({error:"video_disabled"},403);
    if(!VIDEO_ID.test(project))return c.json({error:"not_found"},404);
    const response=await video.engine(`/projects/${project}/live`);
    // editor 1: el motor del servidor es anterior al editor en directo y el panel enseña solo lo que ese motor sabe hacer.
    const live=response.ok?await response.json() as {captions_ready?:boolean;live_editor?:number}:null;
    return live?c.json({...live,...video.state(project),editor:live.live_editor===3?3:live.captions_ready===undefined?1:2}):c.json({error:response.status===404?"not_found":"video_unavailable"},response.status===404?404:503);
  });
  // Editar con el dedo: solo el montaje y los ajustes, con la revision de la que partia.
  app.patch("/video/projects/:project",bodyLimit({maxSize:2_000_000,onError:c=>c.json({error:"body_too_large"},413)}),async c=>{
    const project=c.req.param("project");
    if(!video)return c.json({error:"video_disabled"},403);
    if(!VIDEO_ID.test(project))return c.json({error:"not_found"},404);
    const body=z.strictObject({revision:z.number().int().min(0),plan:z.looseObject({}).optional(),settings:z.looseObject({}).optional()}).parse(await c.req.json());
    const response=await video.engine(`/projects/${project}`,{method:"PATCH",type:"application/json",body:JSON.stringify(body),change:{group:"person-"+randomUUID(),actor:"person",tool:"edit"}});
    const value=await response.json().catch(()=>({})) as {detail?:unknown;id?:string;revision?:number};
    if(response.ok)return c.json({id:value.id,revision:value.revision});
    return c.json({error:response.status===404?"not_found":response.status===409?"video_changed":"video_rejected",...(typeof value.detail==="string"?{detail:value.detail.slice(0,300)}:{})},response.status===404?404:response.status===409?409:422);
  });
  app.delete("/video/projects/:project",async c=>{
    const project=c.req.param("project");
    if(!video)return c.json({error:"video_disabled"},403);
    if(!VIDEO_ID.test(project))return c.json({error:"not_found"},404);
    const response=await video.engine(`/projects/${project}`,{method:"DELETE"});
    if(response.ok)return c.json(await response.json());
    const value=await response.json().catch(()=>({})) as {detail?:unknown};
    return c.json({error:response.status===404?"not_found":response.status===400?"video_busy":"video_unavailable",...(typeof value.detail==="string"?{detail:value.detail.slice(0,300)}:{})},response.status===404?404:response.status===400?400:503);
  });
  app.put("/video/brand",bodyLimit({maxSize:200_000,onError:c=>c.json({error:"body_too_large"},413)}),async c=>{
    if(!video)return c.json({error:"video_disabled"},403);
    const body=z.looseObject({name:z.string().max(80).optional(),role:z.string().max(200).optional(),colors:z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).max(4).optional(),style:z.enum(["dynamic","elegant","interview","ad"]).optional(),intro:z.string().max(200).optional(),outro:z.string().max(200).optional()}).parse(await c.req.json());
    const response=await video.engine("/brand",{method:"PUT",type:"application/json",body:JSON.stringify(body)});
    const value=await response.json().catch(()=>({})) as {detail?:unknown};
    return response.ok?c.json(value):c.json({error:"video_rejected",...(typeof value.detail==="string"?{detail:value.detail.slice(0,300)}:{})},422);
  });
  app.post("/video/brand/logo",bodyLimit({maxSize:6*1024*1024,onError:c=>c.json({error:"body_too_large"},413)}),async c=>{
    if(!video)return c.json({error:"video_disabled"},403);
    const type=c.req.header("content-type")??"";
    if(!/^multipart\/form-data;/.test(type))return c.json({error:"video_rejected"},422);
    const response=await video.engine("/brand/logo",{method:"POST",type,body:await c.req.arrayBuffer()});
    const value=await response.json().catch(()=>({})) as {detail?:unknown};
    return response.ok?c.json(value):c.json({error:"video_rejected",...(typeof value.detail==="string"?{detail:value.detail.slice(0,300)}:{})},422);
  });
  app.on(["GET","POST"],"/video/*",async c=>{
    const path=c.req.path.slice("/video".length),get=c.req.method==="GET";
    if(!video)return c.json({error:"video_disabled"},403);
    if(!(get?videoRead:videoWrite).test(path))return c.json({error:"not_found"},404);
    const range=c.req.header("range");
    // El registro de cambios se pide por cursor: ?after=N.
    const after=get&&/^\/projects\/[a-f0-9]{32}\/changes$/.test(path)?c.req.query("after"):undefined;
    const suffix=after&&/^\d{1,12}$/.test(after)?`?after=${after}`:"";
    const sent=get?"":await c.req.text();
    const response=await video.engine(path+suffix,get?{...(range&&/^bytes=\d{0,15}-\d{0,15}$/.test(range)?{range}:{}),signal:c.req.raw.signal}:{method:"POST",...(sent?{type:"application/json",body:sent}:{})});
    if(!response.ok){
      const value=await response.json().catch(()=>({})) as {detail?:unknown};
      return c.json({error:response.status===404?"not_found":response.status===409?"video_changed":"video_rejected",...(typeof value.detail==="string"?{detail:value.detail.slice(0,300)}:{})},response.status===404?404:response.status===409?409:422);
    }
    const headers=new Headers({"cache-control":"no-store"});
    for(const name of ["content-type","content-length","content-range","accept-ranges"]){const value=response.headers.get(name);if(value)headers.set(name,value);}
    return new Response(response.body,{status:response.status,headers});
  });
  app.post("/sessions/:id/cancel", async c => {
    const raw=await c.req.text();
    const body=z.strictObject({runId:z.string().uuid().optional()}).parse(raw?JSON.parse(raw):{});
    const sessionId=c.req.param("id");
    const run=active?.sessionId===sessionId?active:activeCodex.get(sessionId);
    if(run && body.runId && run.runId!==body.runId)return c.json({error:"code_run_changed"},409);
    // Parar tambien olvida los avisos pendientes y quita el terminal al instante.
    const watched=terminalControl?.stop(sessionId)??false;
    if (!run) return watched?c.json({requested:true}):c.json({ error: "not_active" }, 404);
    if(run.terminal)run.terminal.revoked=true;
    if(run.video){run.video.revoked=true;if(run.video.projectId&&video)void video.engine(`/projects/${run.video.projectId}/cancel`,{method:"POST"}).catch(()=>undefined);}
    if(run.estudio)run.estudio.revoked=true;
    run.gpu?.corta.abort();
    if(run.ethical){run.ethical.revoked=true;run.ethical.signal.abort();}
    const child=run.child;
    if(run===active&&loop?.status==="running"&&loop.sessionId===run.sessionId){loop.stop=true;await saveLoop();}
    if(run===active&&sprint?.status==="running"&&sprint.sessionId===run.sessionId){cancelSprint();return c.json({requested:true});}
    return c.json({ requested: child.kill("SIGTERM") });
  });
  app.get("/sessions/:id/events", async c => c.json(await journal.eventsFor(id.parse(c.req.param("id")))));
  app.get("/sessions/:id/notices", async c => c.json(await session(id.parse(c.req.param("id"))).pendingNotices()));
  app.post("/sessions/:id/ack", async c => {
    const body = z.strictObject({ noticeId: z.string().min(1).max(500) }).parse(await c.req.json());
    await session(id.parse(c.req.param("id"))).acknowledge(body.noticeId);
    return c.json({ acknowledged: true });
  });
  app.get("/sessions/:id/output/:run", async c => {
    try {
      return c.json(await replayCodeOutput(join(state, "output"),
        id.parse(c.req.param("id")), c.req.param("run"), Number(c.req.query("after") ?? "0")));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return c.json({ error: "code_output_not_started" }, 404);
      }
      throw error;
    }
  });
  app.onError((error,c) => error instanceof z.ZodError || error instanceof SyntaxError
    ? c.json({error:"invalid_request"},400)
    : c.json({error:"code_bridge_request_failed"},500));
  return app;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.getuid?.() === 0) throw Error("CODE_REQUIRES_UNPRIVILEGED_USER");
  const app = createCodeBridge(process.env.CODE_BRIDGE_TOKEN ?? "", {
    codex: process.env.CODE_CODEX_MODEL ?? "",
  }, (process.env.CODE_OPENROUTER_MODELS ?? "").split(",").map(s => s.trim()).filter(Boolean));
  serve({ fetch: app.fetch, hostname: codeBridgeHost(), port: codeBridgePort() });
}
