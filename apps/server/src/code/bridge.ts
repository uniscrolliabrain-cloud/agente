// Founder-only private Computer bridge. Bind to loopback; reach it over SSH tunnel.
// Separate process from the enterprise API. No arbitrary engine arguments over HTTP.
import { createHash, timingSafeEqual, randomBytes } from "node:crypto";
import { realpath, stat, access, readFile } from "node:fs/promises";
import { resolve, relative, isAbsolute, join } from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { CodeJournal } from "./cognition/journal.ts";
import { CodeCognitiveSession } from "./cognition/session.ts";
import { replayCodeOutput } from "./output.ts";
import { terminalExists, openTerminal, terminalSnapshot, terminalInput, closeTerminal } from "./terminal.ts";
import { codeBridgeHost, codeBridgePort, codeReposRoot, codeStateRoot } from "./state.ts";
import { inspectLease } from "./lease.ts";
import { readSessionNative } from "./native-session.ts";
import { readControls, writeControls, controlsSchema, sprintSchema, nextSprintAction } from "./control.ts";
import { mkdir, writeFile, rename } from "node:fs/promises";
import { readCampaign, campaignPrompt } from "./campaign.ts";
import { openRouterArguments, codingEnvironment, codeModelCatalog } from "./providers.ts";
import { ToolGateway } from "./tool-gateway.ts";
import { chatSessions, chatTurns, findChatReceipt, saveChatTurn } from "./chat-history.ts";
import { codeAttachmentMetadata } from "./attachment-metadata.ts";
import { stageCodeAttachment, inspectCodeAttachment, inspectCodeAttachments } from "./attachment-store.ts";
import { openHandsInvocation } from "./openhands-adapter.ts";
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
import { planInput, planText } from "./plan.ts";
const request = z.strictObject({
  afterRunId: z.string().uuid().optional(),
  requestId: z.string().uuid().optional(),
  sessionId: id, checkout: id, engine: z.enum(["pi", "opencode", "openhands"]),
  prompt: z.string().min(1).max(32000),
  attachments: z.array(z.strictObject({id:z.string().uuid(),sha256:z.string().regex(/^[a-f0-9]{64}$/),metadata:codeAttachmentMetadata.optional()})).min(1).max(5).refine(refs=>new Set(refs.map(ref=>ref.id)).size===refs.length).optional(),
  model: z.string().max(200).optional(),
  sprint: sprintSchema.optional(),
  loop: z.boolean().optional(),
  provider:z.enum(["openrouter","muse"]).optional(),
  contributorConsent:z.boolean().optional(),
  trustedHeadless:z.boolean().optional(),
});
const AUTO_LOOP_MAX_TURNS = 12;
const AUTO_LOOP_MAX_MS = 60 * 60_000;
const AUTO_LOOP_TURN_MAX_MS = 30 * 60_000;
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
export function createCodeBridge(token: string, models: { pi: string; opencode: string }, allowedModels: string[] = []) {
  const normalize = (model: string) => model.replace(/^openrouter\//, "");
  const defaults = { pi: normalize(models.pi), opencode: normalize(models.opencode) };
  const allowed = [...new Set([defaults.pi, defaults.opencode, ...allowedModels.map(normalize)])];
  if (token.length < 32 || allowed.some(m => !/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/.test(m))) throw Error("CODE_BRIDGE_CONFIG_REQUIRED");
  const app = new Hono();
  const state = codeStateRoot();
  const journal = new CodeJournal(state);
  const tools = new ToolGateway(state);
  let active: { sessionId: string; runId: string; child: ChildProcess; toolToken: string } | undefined;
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
  let terminalBusy = false;
  let policyBusy = false;
  let lastExit: { sessionId: string; runId: string; code: number | null; signal: string | null; timing?: RunTiming } | undefined;
  const runMaxMs = boundedMs(process.env.CODE_RUN_MAX_MS, 30 * 60_000, 60_000, 4 * 3600_000);
  const runIdleMs = boundedMs(process.env.CODE_RUN_IDLE_MS, 5 * 60_000, 1_000, 3600_000);
  const session = (sessionId: string) => new CodeCognitiveSession(journal, { tenantId: "code", owner: "founder", sessionId });
  // Static shell contains no credentials or private data; all API calls require auth.
  app.get("/", async c => {
    c.header("Cache-Control", "no-store");
    c.header("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'self' https://agntiapro.com https://www.agntiapro.com http://localhost:* http://127.0.0.1:*; base-uri 'none'");
    return c.html(await readFile(new URL("./chat.html", import.meta.url), "utf8"));
  });
  app.use("*", async (c, next) => {
    const auth = c.req.header("authorization") ?? "";
    if(c.req.path.startsWith("/engine-tools/")){
      if(!active||!timingSafeEqual(digest(auth),digest("Bearer "+active.toolToken)))return c.json({error:"unauthorized"},401);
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
      if(active||launching){
        const existing=await inspectCodeAttachment(state,session,run,id).catch(()=>undefined);
        if(!existing||existing.sha256!==hash)return c.json({error:"busy"},409);
        return c.json({id:existing.id,size:existing.size,sha256:existing.sha256},201);
      }
      const bytes=new Uint8Array(await c.req.arrayBuffer());
      if(active||launching)return c.json({error:"busy"},409);
      const result=await stageCodeAttachment(state,session,run,id,hash,bytes);
      return c.json({id:result.id,size:result.size,sha256:result.sha256},201);
    } catch {return c.json({error:"code_attachment_stage_failed"},422);}
  });
  app.use("*", bodyLimit({ maxSize: 160000, onError: c => c.json({ error: "body_too_large" }, 413) }));
  app.get("/health", async c => c.json({ ok: true, runReceipts: true, multipleAttachmentsEnabled: process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED==="1", attachmentsEnabled: process.env.CODE_ATTACHMENT_TRANSFER_ENABLED==="1" && process.env.CODE_ATTACHMENT_EXECUTION_ENABLED==="1" && process.env.CODE_SANDBOX_REQUIRED==="1" && !!process.env.CODE_SANDBOX_LAUNCHER, activeSession: active?.sessionId ?? null, activeRunId: active?.runId ?? null, lastExit: lastExit ?? null, lease: await inspectLease(state) }));
  app.post("/engine-tools/request",async c=>{
    const run=active;
    if(!run)return c.json({error:"not_active"},409);
    const body=z.strictObject({operation:z.string()}).parse(await c.req.json());
    if(active!==run)return c.json({error:"not_active"},409);
    try{return c.json(await tools.request(body.operation,run.sessionId));}
    catch(e){if(e instanceof Error&&e.message==="TOOL_DENIED")return c.json({error:"tool_denied"},403);throw e;}
  });
  app.get("/engine-tools/receipt/:id",async c=>{
    const run=active;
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
    if(active||launching||terminalBusy||policyBusy||sprint?.status==="running") return c.json({error:"stop_active_work_first"},409);
    policyBusy=true;
    try {
      if(await terminalExists())return c.json({error:"stop_active_work_first"},409);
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
  app.get("/engine-catalog",c=>c.json({openhands:{enabled:process.env.CODE_OPENHANDS_ENABLED==="1",openrouter:Boolean(process.env.OPENROUTER_API_KEY),muse:Boolean(process.env.MUSE_API_KEY)&&process.env.CODE_MUSE_ENABLED==="1",museModel:"muse-spark-1.3-contributor",nativeResume:true,museCheckout:process.env.CODE_MUSE_CHECKOUT??null}}));
  app.get("/model-catalog",c=>c.json({models:codeModelCatalog(process.env,allowed),checkout:process.env.CODE_ALLOWED_CHECKOUT??process.env.CODE_MUSE_CHECKOUT??"muse-smoke"}));
  app.get("/models", c => c.json({ provider: "openrouter", configured: Boolean(process.env.OPENROUTER_API_KEY), defaults, models: allowed }));
  // Continuity evidence without exposing anything but engine session identifiers.
  app.get("/sessions/:id/native", async c => c.json({ native: await readSessionNative(state, id.parse(c.req.param("id"))) ?? null }));
  let planning=false;
  app.post("/plan", async c=>{
    const parsed=planInput.safeParse(await c.req.json().catch(()=>null));
    if(!parsed.success)return c.json({error:"invalid_plan"},400);
    const x=parsed.data;
    const model=codeModelCatalog(process.env,allowed).find(m=>m.id===x.model);
    const key=process.env.OPENROUTER_API_KEY;
    if(!key||!model?.configured||model.provider!=="openrouter"||!model.engines.some(e=>e===x.engine))
      return c.json({error:"plan_model_unavailable"},403);
    if(planning)return c.json({error:"plan_busy"},409);
    planning=true;
    try{
      return c.json({text:await planText(x,key,c.req.raw.signal)});
    }catch{return c.json({error:"plan_unavailable"},503);}
    finally{planning=false;}
  });
  app.post("/runs", async c => {
    const requestAcceptedAt = Date.now();
    const input = request.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "invalid_request" }, 400);
    const x = input.data;
    if(x.afterRunId&&(!x.requestId||x.sprint||x.loop||x.attachments))return c.json({error:"invalid_chain_step"},400);
    if((x.attachments?.length??0)>1 && process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED!=="1")return c.json({error:"code_multiple_attachments_pending"},409);
    if(x.attachments?.length && (process.env.CODE_ATTACHMENT_EXECUTION_ENABLED!=="1" || process.env.CODE_SANDBOX_REQUIRED!=="1" || !process.env.CODE_SANDBOX_LAUNCHER || !x.requestId || x.loop || x.sprint))return c.json({error:"code_attachments_unavailable"},409);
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
    if (active || launching || terminalBusy || policyBusy || sprint?.status==="running") return c.json({ error: "busy" }, 409);
    launching = true;
    try {
      // The first lookup can overlap an earlier request that completes before the lease is reserved.
      const recorded=await previousReceipt();
      if(recorded)return recorded;
      if(process.env.CODE_ALLOWED_CHECKOUT && x.checkout!==process.env.CODE_ALLOWED_CHECKOUT)return c.json({error:"checkout_not_authorized"},403);
      if(x.loop&&x.sprint)return c.json({error:"loop_and_sprint_conflict"},400);
      const policy=await readControls(state);
      if(!policy.engineRuns || (x.sprint&&!policy.sprints))return c.json({error:"operation_disabled"},403);
      if (await terminalExists()) return c.json({ error: "terminal_open" }, 409);
      const provider=x.provider??"openrouter";
      if(x.engine==="openhands"){
        if(process.env.CODE_OPENHANDS_ENABLED!=="1"||!x.trustedHeadless)return c.json({error:"openhands_explicit_enable_required"},403);
        if(x.sprint)return c.json({error:"openhands_sprint_unverified"},400);
      }else if(provider!=="openrouter")return c.json({error:"provider_not_supported_for_engine"},400);
      if(provider==="muse"&&(!process.env.CODE_MUSE_CHECKOUT||x.checkout!==process.env.CODE_MUSE_CHECKOUT))return c.json({error:"muse_checkout_not_authorized"},403);
      if(provider==="muse"&&(process.env.CODE_MUSE_ENABLED!=="1"||!x.contributorConsent))return c.json({error:"muse_consent_and_enable_required"},403);
      if(provider==="muse"?!process.env.MUSE_API_KEY:!process.env.OPENROUTER_API_KEY)return c.json({error:"provider_key_missing"},503);
      const model=x.model??(provider==="muse"?"muse-spark-1.3-contributor":x.engine==="openhands"?defaults.opencode:defaults[x.engine]);
      if(provider==="muse"?model!=="muse-spark-1.3-contributor":!allowed.includes(model))return c.json({error:"model_not_allowed"},400);
      try { await access(join(state, "writer.lock")); return c.json({ error: "writer_lease_held", lease: await inspectLease(state) }, 409); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      const root = await realpath(codeReposRoot());
      const cwd = await realpath(resolve(root, x.checkout));
      const rel = relative(root, cwd);
      if((provider==="muse"||process.env.CODE_ALLOWED_CHECKOUT)&&cwd!==resolve(root,x.checkout))return c.json({error:"muse_checkout_symlink_not_allowed"},403);
      if (!rel || rel === ".." || rel.startsWith("../") || isAbsolute(rel) || !(await stat(cwd)).isDirectory()) {
        return c.json({ error: "invalid_checkout" }, 400);
      }
      // Fixed CLI dialects; verify against the deployed engine versions before enabling.
      const invocation=x.engine==="openhands"?openHandsInvocation({provider,model,prompt:"",contributorConsent:x.contributorConsent===true},process.env):null;
      const args=invocation?invocation.args.slice(0,-1):x.engine==="openhands"?[]:openRouterArguments(x.engine,model);
      const history=await chatTurns(state,x.sessionId);
      // Recheck the predecessor under the same launch reservation as a normal run.
      // A receipt replay above remains valid even when history has advanced.
      if(x.afterRunId){
        const prior=x.afterRunId;
        if(history.at(-1)?.id!==prior)return c.json({error:"chain_predecessor_changed"},409);
        const events=await journal.eventsFor(x.sessionId);
        if(!events.some(e=>e.eventId===prior+":chain_ready"&&e.kind==="progress")||
           !events.some(e=>e.eventId===prior+":bridge_exit"&&e.kind==="progress")||
           events.some(e=>e.eventId===prior+":bridge_cancelled"||e.eventId===prior+":exit"&&e.kind==="failed")||
           (await tools.view()).requests.some(r=>r.sessionId===x.sessionId&&r.status==="pending"))
          return c.json({error:"chain_not_confirmed"},409);
      }
      if(history.some(t=>t.engine!==x.engine||t.checkout!==x.checkout||t.provider!==provider||t.model!==model))return c.json({error:"chat_binding_mismatch"},409);
      if (history.length > 0) {
        const native = await readSessionNative(state, x.sessionId);
        if (!native || native.engine !== x.engine || native.checkout !== cwd) {
          return c.json({ error: "native_session_unavailable" }, 409);
        }
      }
      const attachments=x.attachments;
      if(attachments){
        try {
          const staged=await inspectCodeAttachments(state,x.sessionId,requestId!,attachments);
          if(staged.some((file,i)=>attachments[i]?.metadata&&attachments[i]!.metadata!.size!==file.size))return c.json({error:"code_attachment_size_mismatch"},422);
        } catch {return c.json({error:"code_attachment_invalid"},409);}
      }
      lastExit = undefined;
      const loopDeadline=Date.now()+AUTO_LOOP_MAX_MS;
      if(x.loop){loop={sessionId:x.sessionId,turn:1,status:"running",stop:false};try{await saveLoop();}catch(e){loop=undefined;throw e;}}
      const plan=x.sprint;
      if(plan){
        sprint={sessionId:x.sessionId,deadline:Date.now()+plan.minutes*60_000,turn:1,maxTurns:plan.maxTurns,status:"running",cancelled:false};
        try{await saveSprint();}catch(e){sprint=undefined;throw e;}
        deadlineTimer=setTimeout(()=>{if(sprint?.status==="running"){active?.child.kill("SIGTERM");}},plan.minutes*60_000);
        deadlineTimer.unref();
      }
      const finish=async(status:string)=>{
        if(deadlineTimer)clearTimeout(deadlineTimer);
        if(plan&&sprint){sprint.status=status;await saveSprint();}
      };
      const launch=(prompt:string,runId:string)=>{
        const acceptedAt=runId===requestId?requestAcceptedAt:Date.now();
        const toolToken=randomBytes(32).toString("hex");
        const child = spawn(process.execPath, ["--import", "tsx", fileURLToPath(new URL("./cli.ts", import.meta.url)),
          x.engine, x.sessionId, cwd, "--", ...args, "--code-context", prompt], {
          stdio: "ignore", shell: false,
          env: {...(invocation?invocation.env:codingEnvironment(process.env,true)),CODE_CHAT_RUN_ID:runId,...(attachments&&runId===requestId?{CODE_ATTACHMENT_REFS:JSON.stringify(attachments),CODE_MULTIPLE_ATTACHMENTS_ENABLED:process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED??"0"}:{}),...(x.loop?{CODE_REQUIRE_NATIVE:"1"}:{}),CODE_TOOL_TOKEN:toolToken,CODE_TOOL_URL:"http://"+(codeBridgeHost()==="fly-local-6pn"?"fly-local-6pn":"127.0.0.1")+":"+codeBridgePort()},
        });
        active = { sessionId: x.sessionId, runId, child, toolToken };
        const timeout=x.loop ? setTimeout(()=>child.kill("SIGTERM"),
          Math.max(0,Math.min(AUTO_LOOP_TURN_MAX_MS,loopDeadline-Date.now()))) : undefined;
        timeout?.unref();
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
          if(waitingHuman)lastGrowth=now;
          // Bucles y sprints ya tienen su propio plazo por turno; el tope sin salida vale para todos.
          const over=!x.loop&&!plan&&now-spawnedAt>=runMaxMs?"max_duration":now-lastGrowth>=runIdleMs?"idle":null;
          if(over){timing.stoppedBy=over;child.kill("SIGTERM");}
        })();},Math.max(250,Math.min(1_000,Math.floor(runIdleMs/4))));
        watchdog.unref();
        let settled=false;
        const complete=async(code:number|null,signal:string|null)=>{
          if(settled)return;settled=true;
          clearTimeout(timeout);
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
          let pendingApproval=false;
          try{pendingApproval=(await tools.view()).requests.some(r=>r.sessionId===x.sessionId&&r.status==="pending");await tools.cancelSession(x.sessionId);}catch{code=null;}
          // Never advance on admission, an interrupted child or a pending approval.
          if(!x.loop&&!plan&&requestId&&code===0&&!stopped&&!pendingApproval&&!child.killed){
            await journal.append({sessionId:x.sessionId,eventId:runId+":chain_ready",engine:x.engine,
              timestamp,kind:"progress",message:"CLI exited and tool requests settled"},timestamp)
              .catch(()=>console.warn(JSON.stringify({event:"code_chain_receipt_missing",runId})));
          }
          if(x.loop&&loop){
            const current=loop;
            try{
              const controls=await readControls(state);
              const native=await readSessionNative(state,x.sessionId);
              let reason=current.stop?"stopped":code!==0?"failed":pendingApproval?"approval_required":!controls.engineRuns?"disabled":!native||native.engine!==x.engine||native.checkout!==cwd?"native_missing":null;
              if(!reason&&(current.turn>=AUTO_LOOP_MAX_TURNS||Date.now()>=loopDeadline))reason="limit_reached";
              if(!reason&&(await terminalExists()||(await inspectLease(state)).present))reason="busy";
              if(!reason&&current.stop)reason="stopped";
              if(reason){current.status=reason;await saveLoop();return;}
              // Persist the next turn before launch; reserve the active child throughout.
              const nextTurn=await saveChatTurn(state,{sessionId:x.sessionId,text:"sigue",engine:x.engine,checkout:x.checkout,provider,model});
              if(current.stop){current.status="stopped";await saveLoop();return;}
              current.turn++;await saveLoop();
              if(current.stop){current.status="stopped";await saveLoop();return;}
              launch("sigue",nextTurn.id);return;
            }catch{current.status="failed";await saveLoop().catch(()=>{});}
            finally{if(active?.child===child)active=undefined;}
            return;
          }
          if(!plan||!sprint){if(active?.child===child)active=undefined;return;}
          try{
            const p=await readControls(state);
            const action=nextSprintAction({deadline:sprint.deadline,now:Date.now(),turn:sprint.turn,maxTurns:sprint.maxTurns,exit:code,cancelled:sprint.cancelled,enabled:p.engineRuns&&p.sprints});
            if(action!=="continue"){await finish(action);return;}
            if(await terminalExists()){await finish("terminal_open");return;}
            try{await access(join(state,"writer.lock"));await finish("lease_held");return;}
            catch(e){if((e as NodeJS.ErrnoException).code!=="ENOENT")throw e;}
            if(sprint.cancelled||Date.now()>=sprint.deadline){await finish(sprint.cancelled?"cancelled":"expired");return;}
            const prompt=campaignPrompt(plan.continuation,await readCampaign(cwd));
            // Never silently start a fresh engine conversation during a sprint.
            const native=await readSessionNative(state,x.sessionId);
            if(!native||native.engine!==x.engine||native.checkout!==cwd){await finish("native_missing");return;}
            sprint.turn++;await saveSprint();
            if(sprint.cancelled||Date.now()>=sprint.deadline){await finish(sprint.cancelled?"cancelled":"expired");return;}
            const nextTurn=await saveChatTurn(state,{sessionId:x.sessionId,text:plan.continuation,engine:x.engine,checkout:x.checkout,provider,model});
            if(sprint.cancelled||Date.now()>=sprint.deadline){await finish(sprint.cancelled?"cancelled":"expired");return;}
            launch(prompt,nextTurn.id);
          }catch{await finish("failed").catch(()=>{});}
          finally{if(active?.child===child)active=undefined;}
        };
        child.once("error",()=>{void complete(null,null);});
        child.once("close",(code,signal)=>{void complete(code,signal);});
      };
      let firstTurn;
      try{
        const initial=plan?campaignPrompt(x.prompt,await readCampaign(cwd)):x.prompt;
        if(plan&&sprint&&Date.now()>=sprint.deadline){await finish("expired");return c.json({error:"sprint_expired"},409);}
        firstTurn=await saveChatTurn(state,{sessionId:x.sessionId,text:x.prompt,engine:x.engine,checkout:x.checkout,provider,model,...(attachments?{attachments:attachments.map(({id,metadata})=>({id,...(metadata?{metadata}:{})}))}:{})},requestId&&requestDigest?{id:requestId,digest:requestDigest}:undefined);
        launch(initial+"\n\nFor optional governed tool operations use the CODE gateway client at apps/server/src/code/tool-client.mjs with an operation id. Never read or print authentication variables. The client waits for founder approval. This is a cooperative protocol, not a sandbox.",firstTurn.id);}catch(e){if(x.loop&&loop){loop.status="failed";await saveLoop().catch(()=>{});}await finish("failed");throw e;}
      c.header("X-Code-Run-Id",firstTurn.id);
      return c.json({ accepted: true, sessionId: x.sessionId, runId: firstTurn.id }, 202);
    } finally { launching = false; }
  });
  app.get("/terminal", async c => c.json(await terminalSnapshot()));
  app.post("/terminal/open", async c => {
    if(process.env.CODE_SANDBOX_REQUIRED==="1")return c.json({error:"unisolated_terminal_disabled"},403);
    const body = z.strictObject({ checkout: id }).parse(await c.req.json());
    if(process.env.CODE_ALLOWED_CHECKOUT && body.checkout!==process.env.CODE_ALLOWED_CHECKOUT)return c.json({error:"checkout_not_authorized"},403);
    if (active || launching || terminalBusy || policyBusy) return c.json({ error: "busy" }, 409);
    terminalBusy = true;
    try {
      if(!(await readControls(state)).terminal)return c.json({error:"operation_disabled"},403);
      try { await access(join(state, "writer.lock")); return c.json({ error: "writer_lease_held", lease: await inspectLease(state) }, 409); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      await openTerminal(body.checkout);
      return c.json(await terminalSnapshot());
    } finally { terminalBusy = false; }
  });
  app.post("/terminal/input", async c => {
    const body = z.strictObject({ text: z.string().max(4096), key: z.enum(["Enter", "C-c", "Tab", "Up", "Down", "Escape", "BSpace"]) }).parse(await c.req.json());
    if (active || launching || terminalBusy || policyBusy) return c.json({ error: "busy" }, 409);
    terminalBusy = true;
    try { if(!(await readControls(state)).terminal)return c.json({error:"operation_disabled"},403); await terminalInput(body.text, body.key); return c.json({ accepted: true }); }
    finally { terminalBusy = false; }
  });
  app.post("/terminal/close", async c => {
    if (active || launching || terminalBusy || policyBusy) return c.json({ error: "busy" }, 409);
    terminalBusy = true;
    try { await closeTerminal(); return c.json({ closed: true }); }
    finally { terminalBusy = false; }
  });
  app.post("/sessions/:id/cancel", async c => {
    const raw=await c.req.text();
    const body=z.strictObject({runId:z.string().uuid().optional()}).parse(raw?JSON.parse(raw):{});
    if (!active || active.sessionId !== c.req.param("id")) return c.json({ error: "not_active" }, 404);
    if(body.runId && active.runId!==body.runId)return c.json({error:"code_run_changed"},409);
    const child=active.child;
    if(loop?.status==="running"&&loop.sessionId===active.sessionId){loop.stop=true;await saveLoop();}
    if(sprint?.status==="running"&&sprint.sessionId===active.sessionId){cancelSprint();return c.json({requested:true});}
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
    pi: process.env.CODE_PI_MODEL ?? "", opencode: process.env.CODE_OPENCODE_MODEL ?? "",
  }, (process.env.CODE_OPENROUTER_MODELS ?? "").split(",").map(s => s.trim()).filter(Boolean));
  serve({ fetch: app.fetch, hostname: codeBridgeHost(), port: codeBridgePort() });
}
