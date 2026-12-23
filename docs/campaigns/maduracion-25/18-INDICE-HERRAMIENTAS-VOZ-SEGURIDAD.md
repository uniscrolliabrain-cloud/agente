# Índice de herramientas, voz, seguridad, observación y edición

244 entradas de 18 archivos. Identificadores T estables dentro de este documento. Extracción estática con traducción léxica parcial; futuras fichas deben validar significado y nivel de desarrollo. No acredita funcionamiento. Archivos no recuperados: ninguno. Tests NOT_RUN. Sin modificaciones de código.

## apps/server/src/engine/observation/census.ts

Blob: `8e8183763afc55baebea0a6f9f617b00da9a01cb`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T001 | Contrato o método: censo period | `CensusPeriod` | 34 | `export interface CensusPeriod { from: string; until: string }` |
| T002 | Contrato o método: row | `Row` | 35 | `type Row = Record<string, unknown>;` |
| T003 | Contrato o método: cognitive censo | `cognitiveCensus` | 43 | `export async function cognitiveCensus(db: Store, tenantId: string, period: CensusPeriod) {` |
| T004 | Invariante o constante: censo period inválido | `CENSUS_PERIOD_INVALID` | 44 | `if (!(Date.parse(period.from) < Date.parse(period.until))) throw new RangeError("CENSUS_PERIOD_INVALID");` |
| T005 | Contrato o método: cognitive censo | `CognitiveCensus` | 218 | `export type CognitiveCensus = Awaited<ReturnType<typeof cognitiveCensus>>;` |
| T006 | Contrato o método: publish censo metrics | `publishCensusMetrics` | 220 | `export function publishCensusMetrics(c: CognitiveCensus): void {` |
| T007 | Contrato o método: censo lens | `CensusLens` | 244 | `export type CensusLens = "bus" ¦ "jev" ¦ "thoughts" ¦ "evolution" ¦ "learning" ¦ "effects" ¦ "notebook" ¦ "capabilities" ¦ "sessions" ¦ "sops" ¦ "circuit" ¦ "sl` |
| T008 | Contrato o método: all lenses | `ALL_LENSES` | 245 | `export const ALL_LENSES: readonly CensusLens[] = ["bus", "jev", "thoughts", "evolution", "notebook", "learning", "effects", "sessions", "sops", "capabilities", ` |
| T009 | Contrato o método: lens markdown | `LENS_MARKDOWN` | 249 | `export const LENS_MARKDOWN: Record<CensusLens, (c: CognitiveCensus) => string[]> = {` |
| T010 | Contrato o método: render lenses | `renderLenses` | 330 | `export function renderLenses(c: CognitiveCensus, title: string, lenses: readonly CensusLens[]): string {` |
| T011 | Contrato o método: censo markdown | `censusMarkdown` | 337 | `export function censusMarkdown(c: CognitiveCensus): string {` |

## apps/server/src/engine/observation/provider-usage.ts

Blob: `82055ba3e09662bf94b5ae686398849d7ccc642b`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T012 | Contrato o método: proveedor consumo kind | `PROVIDER_USAGE_KIND` | 6 | `export const PROVIDER_USAGE_KIND = "observation-provider-usage";` |
| T013 | Contrato o método: consumo ámbito | `UsageScope` | 7 | `export type UsageScope = {tenantId:string;lane:"fast"¦"slow";persona:string¦null;correlation:string¦null};` |
| T014 | Contrato o método: observe proveedor call | `observeProviderCall` | 8 | `export async function observeProviderCall<T>(db:Store,scope:UsageScope,call:(observer:UsageObserver)=>Promise<T>):Promise<T>{` |
| T015 | Contrato o método: proveedor consumo censo | `providerUsageCensus` | 29 | `export async function providerUsageCensus(db:Store,tenantId:string,period:{from:string;until:string}){` |

## apps/server/src/code/codex-app-server.ts

Blob: `b2182415e66378b7af3eaeff1d51e76ea2b34e32`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T016 | Contrato o método: unknown registro | `UnknownRecord` | 8 | `type UnknownRecord = Record<string, unknown>;` |
| T017 | Contrato o método: pendiente call | `PendingCall` | 9 | `type PendingCall = { resolve: (value: unknown) => void; reject: (error: Error) => void };` |
| T018 | Contrato o método: registro | `record` | 11 | `function record(value: unknown): UnknownRecord ¦ undefined {` |
| T019 | Contrato o método: error texto | `errorText` | 14 | `function errorText(value: unknown) {` |
| T020 | Contrato o método: codex app servidor protocol | `CodexAppServerProtocol` | 19 | `export class CodexAppServerProtocol {` |
| T021 | Contrato o método: ejecutar | `run` | 45 | `async run(io: CodeRunProtocol) {` |
| T022 | Invariante o constante: codex turno identificador ausente | `CODEX_TURN_ID_MISSING` | 62 | `if (typeof turnId !== "string" ¦¦ !turnId) throw Error("CODEX_TURN_ID_MISSING");` |
| T023 | Invariante o constante: codex entrada token presupuesto | `CODEX_INPUT_TOKEN_BUDGET` | 70 | `if (this.budgetExceeded) throw Error("CODEX_INPUT_TOKEN_BUDGET");` |
| T024 | Contrato o método: abrir hilo | `openThread` | 99 | `private async openThread() {` |
| T025 | Invariante o constante: codex hilo identificador inválido | `CODEX_THREAD_ID_INVALID` | 110 | `if (typeof id !== "string" ¦¦ !THREAD_ID.test(id)) throw Error("CODEX_THREAD_ID_INVALID");` |
| T026 | Invariante o constante: código native sesión changed | `CODE_NATIVE_SESSION_CHANGED` | 111 | `if (this.options.resumeThreadId && id !== this.options.resumeThreadId) throw Error("CODE_NATIVE_SESSION_CHANGED");` |
| T027 | Invariante o constante: codex no started | `CODEX_NOT_STARTED` | 127 | `if (!this.io) return Promise.reject(Error("CODEX_NOT_STARTED"));` |
| T028 | Contrato o método: handle line | `handleLine` | 141 | `private async handleLine(line: string) {` |
| T029 | Contrato o método: handle servidor solicitud | `handleServerRequest` | 164 | `private async handleServerRequest(id: unknown, method: string) {` |
| T030 | Contrato o método: handle notification | `handleNotification` | 172 | `private async handleNotification(method: string, rawParams: unknown) {` |
| T031 | Contrato o método: wait for turno | `waitForTurn` | 255 | `private async waitForTurn() {` |
| T032 | Invariante o constante: codex turno interrupted | `CODEX_TURN_INTERRUPTED` | 261 | `throw Error("CODEX_TURN_INTERRUPTED");` |
| T033 | Invariante o constante: codex turno failed | `CODEX_TURN_FAILED` | 263 | `throw Error("CODEX_TURN_FAILED" + (this.turnError ? ": " + this.turnError : ""));` |
| T034 | Contrato o método: progress | `progress` | 266 | `private async progress(method: string) {` |
| T035 | Contrato o método: escribir evento | `writeEvent` | 273 | `private async writeEvent(event: UnknownRecord) {` |

## apps/server/src/code/cli.ts

Blob: `383ff2d650a264330b9cec893612e384c7b87abc`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T036 | Contrato o método: main | `main` | 19 | `async function main() {` |
| T037 | Invariante o constante: código requires unprivileged user | `CODE_REQUIRES_UNPRIVILEGED_USER` | 25 | `if (process.getuid?.() === 0) throw Error("CODE_REQUIRES_UNPRIVILEGED_USER");` |
| T038 | Invariante o constante: código checkout outside workspace | `CODE_CHECKOUT_OUTSIDE_WORKSPACE` | 30 | `throw Error("CODE_CHECKOUT_OUTSIDE_WORKSPACE");` |
| T039 | Invariante o constante: eexist | `EEXIST` | 41 | `if ((error as NodeJS.ErrnoException).code === "EEXIST") throw Error("CODE_WRITER_LEASE_HELD");` |
| T040 | Invariante o constante: código writer lease held | `CODE_WRITER_LEASE_HELD` | 41 | `if ((error as NodeJS.ErrnoException).code === "EEXIST") throw Error("CODE_WRITER_LEASE_HELD");` |
| T041 | Invariante o constante: sigint | `SIGINT` | 46 | `process.on("SIGINT", stop);` |
| T042 | Invariante o constante: sigterm | `SIGTERM` | 47 | `process.on("SIGTERM", stop);` |
| T043 | Invariante o constante: código contexto requires final prompt | `CODE_CONTEXT_REQUIRES_FINAL_PROMPT` | 56 | `if (marker !== args.length - 2 ¦¦ args.lastIndexOf("--code-context") !== marker) throw Error("CODE_CONTEXT_REQUIRES_FINAL_PROMPT");` |
| T044 | Invariante o constante: código attachment sandbox requerido | `CODE_ATTACHMENT_SANDBOX_REQUIRED` | 67 | `if(!runId¦¦process.env.CODE_SANDBOX_REQUIRED!=="1"¦¦!process.env.CODE_SANDBOX_LAUNCHER)throw Error("CODE_ATTACHMENT_SANDBOX_REQUIRED");` |
| T045 | Invariante o constante: código attachment contexto requerido | `CODE_ATTACHMENT_CONTEXT_REQUIRED` | 68 | `if(marker===-1)throw Error("CODE_ATTACHMENT_CONTEXT_REQUIRED");` |
| T046 | Invariante o constante: código attachment ambiguous | `CODE_ATTACHMENT_AMBIGUOUS` | 69 | `if(collection&&(attachmentId¦¦attachmentHash))throw Error("CODE_ATTACHMENT_AMBIGUOUS");` |
| T047 | Invariante o constante: código attachment inválido collection | `CODE_ATTACHMENT_INVALID_COLLECTION` | 71 | `if(!Array.isArray(refs)¦¦refs.some(ref=>!ref¦¦typeof ref.id!=="string"¦¦typeof ref.sha256!=="string"))throw Error("CODE_ATTACHMENT_INVALID_COLLECTION");` |
| T048 | Invariante o constante: código multiple attachments pendiente | `CODE_MULTIPLE_ATTACHMENTS_PENDING` | 73 | `if(files.length>1&&process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED!=="1")throw Error("CODE_MULTIPLE_ATTACHMENTS_PENDING");` |
| T049 | Invariante o constante: código attachment path  | `CODE_ATTACHMENT_PATH_` | 77 | `for(let i=1;i<=5;i++)delete attachmentEnv["CODE_ATTACHMENT_PATH_"+i];` |
| T050 | Invariante o constante: código native sesión changed | `CODE_NATIVE_SESSION_CHANGED` | 99 | `if(resumedId&&nativeId!==resumedId){persistError=Error("CODE_NATIVE_SESSION_CHANGED");return;}` |
| T051 | Invariante o constante: código codex arguments inválido | `CODE_CODEX_ARGUMENTS_INVALID` | 104 | `if(engineArgs.length!==3¦¦engineArgs[0]!=="--model"¦¦!engineArgs[1]¦¦!engineArgs[2])throw Error("CODE_CODEX_ARGUMENTS_INVALID");` |
| T052 | Invariante o constante: código entrada token presupuesto inválido | `CODE_INPUT_TOKEN_BUDGET_INVALID` | 109 | `if(!Number.isSafeInteger(maxInputTokens)¦¦maxInputTokens<=0)throw Error("CODE_INPUT_TOKEN_BUDGET_INVALID");` |
| T053 | Invariante o constante: código ejecutar failed | `CODE_RUN_FAILED` | 139 | `process.stderr.write((error instanceof Error ? error.message : "CODE_RUN_FAILED") + "\n");` |

## apps/server/src/code/bridge.ts

Blob: `a53f18fcc43aca20fdabb0adb0c64652d1128374`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T054 | Contrato o método: bounded ms | `boundedMs` | 46 | `function boundedMs(value: string ¦ undefined, fallback: number, min: number, max: number) {` |
| T055 | Contrato o método: ejecutar timing | `RunTiming` | 50 | `type RunTiming = { acceptedAt: string; spawnMs: number; firstOutputMs: number ¦ null; totalMs: number ¦ null; stoppedBy: "max_duration" ¦ "idle" ¦ null };` |
| T056 | Contrato o método: crear código puente | `createCodeBridge` | 52 | `export function createCodeBridge(token: string, models: { codex: string }, allowedModels: string[] = []) {` |
| T057 | Invariante o constante: código puente config requerido | `CODE_BRIDGE_CONFIG_REQUIRED` | 56 | `if (token.length < 32 ¦¦ allowed.some(m => !/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/.test(m))) throw Error("CODE_BRIDGE_CONFIG_REQUIRED");` |
| T058 | Contrato o método: activo ejecutar | `ActiveRun` | 61 | `type ActiveRun = { sessionId: string; runId: string; child: ChildProcess; toolToken: string; checkout?: string };` |
| T059 | Invariante o constante: sigterm | `SIGTERM` | 81 | `if(sprint?.status==="running") {sprint.cancelled=true;active?.child.kill("SIGTERM");}` |
| T060 | Ruta HTTP: obtener / | `GET /` | 90 | `app.get("/", async c => {` |
| T061 | Ruta HTTP: post /attachment-stage/:session/:run/:artifact | `POST /attachment-stage/:session/:run/:artifact` | 107 | `app.post("/attachment-stage/:session/:run/:artifact", bodyLimit({maxSize:10*1024*1024,onError:c=>c.json({error:"body_too_large"},413)}), async c=>{` |
| T062 | Ruta HTTP: obtener /health | `GET /health` | 124 | `app.get("/health", async c => {` |
| T063 | Ruta HTTP: post /engine-tools/request | `POST /engine-tools/request` | 129 | `app.post("/engine-tools/request",async c=>{` |
| T064 | Invariante o constante: tool denegado | `TOOL_DENIED` | 135 | `catch(e){if(e instanceof Error&&e.message==="TOOL_DENIED")return c.json({error:"tool_denied"},403);throw e;}` |
| T065 | Ruta HTTP: obtener /engine-tools/receipt/:id | `GET /engine-tools/receipt/:id` | 137 | `app.get("/engine-tools/receipt/:id",async c=>{` |
| T066 | Ruta HTTP: obtener /tools | `GET /tools` | 143 | `app.get("/tools",async c=>c.json(await tools.view()));` |
| T067 | Ruta HTTP: post /tools/policy | `POST /tools/policy` | 144 | `app.post("/tools/policy",async c=>c.json(await tools.setPolicy(await c.req.json())));` |
| T068 | Ruta HTTP: post /tools/request | `POST /tools/request` | 145 | `app.post("/tools/request",async c=>{` |
| T069 | Ruta HTTP: post /tools/decision | `POST /tools/decision` | 150 | `app.post("/tools/decision",async c=>c.json(await tools.decide(await c.req.json())));` |
| T070 | Ruta HTTP: obtener /controls | `GET /controls` | 151 | `app.get("/controls", async c=>c.json(await readControls(state)));` |
| T071 | Ruta HTTP: post /controls | `POST /controls` | 152 | `app.post("/controls",async c=>{` |
| T072 | Ruta HTTP: obtener /sprint | `GET /sprint` | 163 | `app.get("/sprint",async c=>{` |
| T073 | Invariante o constante: enoent | `ENOENT` | 168 | `} catch(e) {if((e as NodeJS.ErrnoException).code==="ENOENT")return c.json(null);throw e;}` |
| T074 | Ruta HTTP: obtener /chats | `GET /chats` | 170 | `app.get("/chats",async c=>c.json(await chatSessions(state)));` |
| T075 | Ruta HTTP: obtener /sessions/:id/messages | `GET /sessions/:id/messages` | 171 | `app.get("/sessions/:id/messages",async c=>c.json(await chatTurns(state,id.parse(c.req.param("id")))));` |
| T076 | Ruta HTTP: obtener /loop | `GET /loop` | 172 | `app.get("/loop",async c=>{` |
| T077 | Ruta HTTP: post /sessions/:id/loop/stop | `POST /sessions/:id/loop/stop` | 177 | `app.post("/sessions/:id/loop/stop",async c=>{` |
| T078 | Ruta HTTP: obtener /model-catalog | `GET /model-catalog` | 181 | `app.get("/model-catalog",c=>c.json({models:codeModelCatalog(process.env,allowed),checkout:process.env.CODE_ALLOWED_CHECKOUT??"code-workspace"}));` |
| T079 | Ruta HTTP: obtener /models | `GET /models` | 182 | `app.get("/models", c => c.json({ provider: "openrouter", configured: Boolean(process.env.AGNTIA_CODE), defaults, models: allowed }));` |
| T080 | Ruta HTTP: obtener /sessions/:id/native | `GET /sessions/:id/native` | 184 | `app.get("/sessions/:id/native", async c => c.json({ native: await readSessionNative(state, id.parse(c.req.param("id"))) ?? null }));` |
| T081 | Ruta HTTP: post /runs | `POST /runs` | 185 | `app.post("/runs", async c => {` |
| T082 | Ruta HTTP: obtener /terminal | `GET /terminal` | 319 | `app.get("/terminal", async c => c.json(await terminalSnapshot()));` |
| T083 | Ruta HTTP: post /terminal/open | `POST /terminal/open` | 320 | `app.post("/terminal/open", async c => {` |
| T084 | Ruta HTTP: post /terminal/input | `POST /terminal/input` | 334 | `app.post("/terminal/input", async c => {` |
| T085 | Ruta HTTP: post /terminal/close | `POST /terminal/close` | 341 | `app.post("/terminal/close", async c => {` |
| T086 | Ruta HTTP: post /sessions/:id/cancel | `POST /sessions/:id/cancel` | 347 | `app.post("/sessions/:id/cancel", async c => {` |
| T087 | Ruta HTTP: obtener /sessions/:id/events | `GET /sessions/:id/events` | 359 | `app.get("/sessions/:id/events", async c => c.json(await journal.eventsFor(id.parse(c.req.param("id")))));` |
| T088 | Ruta HTTP: obtener /sessions/:id/notices | `GET /sessions/:id/notices` | 360 | `app.get("/sessions/:id/notices", async c => c.json(await session(id.parse(c.req.param("id"))).pendingNotices()));` |
| T089 | Ruta HTTP: post /sessions/:id/ack | `POST /sessions/:id/ack` | 361 | `app.post("/sessions/:id/ack", async c => {` |
| T090 | Ruta HTTP: obtener /sessions/:id/output/:run | `GET /sessions/:id/output/:run` | 366 | `app.get("/sessions/:id/output/:run", async c => {` |
| T091 | Invariante o constante: código requires unprivileged user | `CODE_REQUIRES_UNPRIVILEGED_USER` | 383 | `if (process.getuid?.() === 0) throw Error("CODE_REQUIRES_UNPRIVILEGED_USER");` |

## apps/server/src/computer-routes.ts

Blob: `2f0f82ec8b9468e2dee9048e4d16254b9efb27ed`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T092 | Contrato o método: ordenador service | `ComputerService` | 4 | `type ComputerService,` |
| T093 | Contrato o método: ordenador rutas | `computerRoutes` | 17 | `export function computerRoutes(` |
| T094 | Ruta HTTP: obtener / | `GET /` | 23 | `app.get("/", async (c) => c.json(await computer.snapshot(c.get("owner"))));` |
| T095 | Ruta HTTP: obtener /health | `GET /health` | 24 | `app.get("/health", async (c) => {` |
| T096 | Ruta HTTP: post /start | `POST /start` | 29 | `app.post("/start", async (c) => c.json(await computer.start(c.get("owner"))));` |
| T097 | Ruta HTTP: post /stop | `POST /stop` | 30 | `app.post("/stop", async (c) => c.json(await computer.stop(c.get("owner"))));` |
| T098 | Ruta HTTP: post /commands | `POST /commands` | 31 | `app.post("/commands", async (c) =>` |
| T099 | Ruta HTTP: obtener owner | `GET owner` | 33 | `await computer.execute(c.get("owner"), computerCommandSchema.parse(await c.req.json()), {` |
| T100 | Ruta HTTP: obtener /files | `GET /files` | 38 | `app.get("/files", async (c) => c.json(await computer.list(c.get("owner"), c.req.query("path"))));` |
| T101 | Ruta HTTP: post /files/read | `POST /files/read` | 39 | `app.post("/files/read", async (c) => {` |
| T102 | Ruta HTTP: post /files/write | `POST /files/write` | 43 | `app.post("/files/write", async (c) => {` |
| T103 | Ruta HTTP: post /files/mkdir | `POST /files/mkdir` | 47 | `app.post("/files/mkdir", async (c) => {` |
| T104 | Ruta HTTP: post /files/import | `POST /files/import` | 51 | `app.post("/files/import", async (c) => {` |
| T105 | Ruta HTTP: post /files/export | `POST /files/export` | 59 | `app.post("/files/export", async (c) => {` |

## apps/server/src/engine/voice-v2/contracts.ts

Blob: `8a2ea1a4d62f9f5ec572e114441b19e85be27508`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T106 | Contrato o método: voz sesión entrada esquema | `voiceSessionInputSchema` | 6 | `export const voiceSessionInputSchema = z.strictObject({` |
| T107 | Contrato o método: voz sesión esquema | `voiceSessionSchema` | 10 | `export const voiceSessionSchema = z.strictObject({` |
| T108 | Contrato o método: voz sesión v2 | `VoiceSessionV2` | 19 | `export type VoiceSessionV2 = z.infer<typeof voiceSessionSchema>;` |
| T109 | Contrato o método: transcript entrada esquema | `transcriptInputSchema` | 20 | `export const transcriptInputSchema = z.strictObject({` |
| T110 | Contrato o método: voz turno v2 | `VoiceTurnV2` | 24 | `export interface VoiceTurnV2 {` |
| T111 | Contrato o método: avatar proveedor port | `AvatarProviderPort` | 31 | `export interface AvatarProviderPort {` |
| T112 | Contrato o método: unavailable avatar proveedor | `UnavailableAvatarProvider` | 40 | `export class UnavailableAvatarProvider implements AvatarProviderPort {` |
| T113 | Contrato o método: crear sesión | `createSession` | 43 | `async createSession(): Promise<never> { throw Error("BLOCKED_EXTERNAL_PROVIDER"); }` |
| T114 | Invariante o constante: blocked external proveedor | `BLOCKED_EXTERNAL_PROVIDER` | 43 | `async createSession(): Promise<never> { throw Error("BLOCKED_EXTERNAL_PROVIDER"); }` |
| T115 | Contrato o método: interrupt | `interrupt` | 44 | `async interrupt(): Promise<never> { throw Error("BLOCKED_EXTERNAL_PROVIDER"); }` |
| T116 | Contrato o método: cerrar | `close` | 45 | `async close(): Promise<never> { throw Error("BLOCKED_EXTERNAL_PROVIDER"); }` |
| T117 | Contrato o método: shared Fast voz port | `SharedFastVoicePort` | 47 | `export interface SharedFastVoicePort {` |

## apps/server/src/engine/voice-v2/coordinator.ts

Blob: `a517143ee3901d3ee6624ad159ba8112976833bc`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T118 | Contrato o método: voz turno v2 | `VoiceTurnV2` | 10 | `type VoiceTurnV2, type SharedFastVoicePort } from "./contracts.ts";` |
| T119 | Contrato o método: voz authorization | `VoiceAuthorization` | 11 | `export interface VoiceAuthorization {` |
| T120 | Contrato o método: voz limits | `VoiceLimits` | 15 | `export interface VoiceLimits { maxSessionMs: number; silenceMs: number; maxConcurrentSessions: number }` |
| T121 | Contrato o método: install voz v2 | `installVoiceV2` | 18 | `export async function installVoiceV2(db: Store): Promise<void> {` |
| T122 | Contrato o método: voz turno coordinador | `VoiceTurnCoordinator` | 28 | `export class VoiceTurnCoordinator {` |
| T123 | Invariante o constante: voz limits inválido | `VOICE_LIMITS_INVALID` | 33 | `!Number.isSafeInteger(limits.maxConcurrentSessions) ¦¦ limits.maxConcurrentSessions < 1 ¦¦ limits.maxConcurrentSessions > 10) throw Error("VOICE_LIMITS_INVALID"` |
| T124 | Contrato o método: authorize | `authorize` | 35 | `private async authorize(identity: CognitiveIdentity): Promise<void> {` |
| T125 | Contrato o método: grant consentimiento | `grantConsent` | 39 | `async grantConsent(identity: CognitiveIdentity, raw: unknown): Promise<{ id: string; expiresAt: string }> {` |
| T126 | Contrato o método: consentimiento valid | `consentValid` | 47 | `private async consentValid(identity: CognitiveIdentity, id: string): Promise<boolean> {` |
| T127 | Contrato o método: save | `save` | 53 | `private async save(session: VoiceSessionV2): Promise<void> {` |
| T128 | Contrato o método: recibo | `receipt` | 57 | `private async receipt(session: VoiceSessionV2, event: string): Promise<void> {` |
| T129 | Contrato o método: locked | `locked` | 61 | `private async locked(identity: CognitiveIdentity, sessionId: string): Promise<VoiceSessionV2> {` |
| T130 | Invariante o constante: voz sesión no encontrado | `VOICE_SESSION_NOT_FOUND` | 64 | `if (!row) throw Error("VOICE_SESSION_NOT_FOUND");` |
| T131 | Invariante o constante: voz sesión denegado | `VOICE_SESSION_DENIED` | 66 | `if (session.policyRevision !== identity.policyRevision ¦¦ !await this.authority.authorizeAgent(identity, session.agentId, session.roleId)) throw Error("VOICE_SE` |
| T132 | Contrato o método: comprobar live | `assertLive` | 69 | `private async assertLive(identity: CognitiveIdentity, session: VoiceSessionV2): Promise<void> {` |
| T133 | Invariante o constante: voz sesión closed | `VOICE_SESSION_CLOSED` | 70 | `if (session.state === "closed" ¦¦ session.state === "failed") throw Error("VOICE_SESSION_CLOSED");` |
| T134 | Invariante o constante: voz sesión expired | `VOICE_SESSION_EXPIRED` | 71 | `if (Date.parse(session.expiresAt) <= this.clock()) throw Error("VOICE_SESSION_EXPIRED");` |
| T135 | Invariante o constante: voz consentimiento requerido | `VOICE_CONSENT_REQUIRED` | 72 | `if (!await this.consentValid(identity, session.consentReceiptId)) throw Error("VOICE_CONSENT_REQUIRED");` |
| T136 | Contrato o método: crear | `create` | 74 | `async create(identity: CognitiveIdentity, raw: unknown): Promise<VoiceSessionV2> {` |
| T137 | Invariante o constante: voz agent denegado | `VOICE_AGENT_DENIED` | 77 | `if (!await this.authority.authorizeAgent(identity, input.agentId, input.roleId)) throw Error("VOICE_AGENT_DENIED");` |
| T138 | Invariante o constante: voz contexto requerido | `VOICE_CONTEXT_REQUIRED` | 78 | `if (!await this.context.readSnapshot(identity, input.contextSnapshotId)) throw Error("VOICE_CONTEXT_REQUIRED");` |
| T139 | Invariante o constante: voz concurrent limit | `VOICE_CONCURRENT_LIMIT` | 85 | `if (Number(count.count) >= this.limits.maxConcurrentSessions) throw Error("VOICE_CONCURRENT_LIMIT");` |
| T140 | Contrato o método: inspect | `inspect` | 95 | `async inspect(identity: CognitiveIdentity, sessionId: string): Promise<VoiceSessionV2 ¦ null> {` |
| T141 | Contrato o método: refresh contexto | `refreshContext` | 102 | `async refreshContext(identity: CognitiveIdentity, sessionId: string, snapshotId: string): Promise<VoiceSessionV2> {` |
| T142 | Contrato o método: interrupt | `interrupt` | 115 | `async interrupt(identity: CognitiveIdentity, sessionId: string): Promise<VoiceSessionV2> {` |
| T143 | Contrato o método: cerrar | `close` | 125 | `async close(identity: CognitiveIdentity, sessionId: string, reason: VoiceSessionV2["closedReason"] = "user"): Promise<VoiceSessionV2> {` |
| T144 | Contrato o método: revocar consentimiento | `revokeConsent` | 136 | `async revokeConsent(identity: CognitiveIdentity, consentId: string): Promise<void> {` |
| T145 | Contrato o método: accept transcript | `acceptTranscript` | 151 | `async acceptTranscript(identity: CognitiveIdentity, sessionId: string, raw: unknown): Promise<VoiceTurnV2 ¦ null> {` |
| T146 | Invariante o constante: voz utterance conflict | `VOICE_UTTERANCE_CONFLICT` | 164 | `if (existing.data.utteranceRevision !== input.revision ¦¦ existing.data.transcriptDigest !== transcriptDigest) throw Error("VOICE_UTTERANCE_CONFLICT");` |
| T147 | Contrato o método: accepts salida | `acceptsOutput` | 174 | `async acceptsOutput(identity: CognitiveIdentity, sessionId: string, epoch: number): Promise<boolean> {` |
| T148 | Contrato o método: render turno | `renderTurn` | 184 | `async renderTurn(identity: CognitiveIdentity, sessionId: string, turnId: string, transcript: string,` |
| T149 | Invariante o constante: voz turno inválido | `VOICE_TURN_INVALID` | 190 | `if (!row ¦¦ row.data.state !== "accepted" ¦¦ row.data.epoch !== session.epoch ¦¦ row.data.transcriptDigest !== digest(transcript)) throw Error("VOICE_TURN_INVAL` |
| T150 | Invariante o constante: voz render lease expired | `VOICE_RENDER_LEASE_EXPIRED` | 201 | `if (!turn.renderLeaseUntil ¦¦ Date.parse(turn.renderLeaseUntil) <= this.clock()) throw Error("VOICE_RENDER_LEASE_EXPIRED");` |
| T151 | Invariante o constante: voz stale época | `VOICE_STALE_EPOCH` | 202 | `if (!await this.acceptsOutput(identity, sessionId, turn.epoch)) throw Error("VOICE_STALE_EPOCH");` |
| T152 | Invariante o constante: voz salida too large | `VOICE_OUTPUT_TOO_LARGE` | 203 | `if (emittedText.length + text.length > 16000) throw Error("VOICE_OUTPUT_TOO_LARGE");` |
| T153 | Invariante o constante: voz salida recibo mismatch | `VOICE_OUTPUT_RECEIPT_MISMATCH` | 208 | `if (!result.receiptId ¦¦ result.receiptId.length > 200 ¦¦ result.text !== emittedText) throw Error("VOICE_OUTPUT_RECEIPT_MISMATCH");` |
| T154 | Invariante o constante: voz contexto revocado | `VOICE_CONTEXT_REVOKED` | 225 | `if (!await this.context.readSnapshot(identity, current.contextSnapshotId)) throw Error("VOICE_CONTEXT_REVOKED");` |
| T155 | Invariante o constante: voz stale fence | `VOICE_STALE_FENCE` | 231 | `if (!committed.length) throw Error("VOICE_STALE_FENCE");` |
| T156 | Contrato o método: reap | `reap` | 237 | `async reap(identity: CognitiveIdentity): Promise<number> {` |

## apps/server/src/engine/voice-v2/fast-adapter.ts

Blob: `a5e407654a390f2c5a6bcd6b2b5c5ed107e9f1d7`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T157 | Contrato o método: cognition Fast voz adaptador | `CognitionFastVoiceAdapter` | 8 | `export class CognitionFastVoiceAdapter implements SharedFastVoicePort {` |
| T158 | Contrato o método: flujo | `stream` | 10 | `async stream(identity: CognitiveIdentity, input: { threadId: string; turnId: string; text: string; contextSnapshotId: string },` |
| T159 | Invariante o constante: voz contexto revocado | `VOICE_CONTEXT_REVOKED` | 13 | `if (!await this.runtime.context.readSnapshot(identity, input.contextSnapshotId)) throw Error("VOICE_CONTEXT_REVOKED");` |
| T160 | Invariante o constante: voz salida rejected | `VOICE_OUTPUT_REJECTED` | 33 | `}, () => finish(Error("VOICE_OUTPUT_REJECTED")));` |
| T161 | Invariante o constante: voz Fast incomplete | `VOICE_FAST_INCOMPLETE` | 39 | `reject(error ?? Error("VOICE_FAST_INCOMPLETE"));` |
| T162 | Invariante o constante: voz interrupted | `VOICE_INTERRUPTED` | 41 | `const abort = () => finish(Error("VOICE_INTERRUPTED"));` |
| T163 | Invariante o constante: voz contexto mismatch | `VOICE_CONTEXT_MISMATCH` | 50 | `finish(Error("VOICE_CONTEXT_MISMATCH"));` |
| T164 | Invariante o constante: voz Fast failed | `VOICE_FAST_FAILED` | 65 | `} else if (event.type === EventType.RUN_ERROR) finish(Error("VOICE_FAST_FAILED"));` |

## apps/server/src/engine/voice-v2/media-lifecycle.ts

Blob: `4bc3585e1734350b2b9d423e85858f53ef8ac9f4`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T165 | Contrato o método: voz medio ciclo de vida | `VoiceMediaLifecycle` | 14 | `export class VoiceMediaLifecycle {` |
| T166 | Contrato o método: abrir | `open` | 20 | `async open(identity: CognitiveIdentity, sessionId: string, signal: AbortSignal): Promise<VoiceSessionV2> {` |
| T167 | Invariante o constante: voz sesión no encontrado | `VOICE_SESSION_NOT_FOUND` | 23 | `if (!session) throw Error("VOICE_SESSION_NOT_FOUND");` |
| T168 | Invariante o constante: voz stale época | `VOICE_STALE_EPOCH` | 32 | `throw Error("VOICE_STALE_EPOCH");` |
| T169 | Contrato o método: interrupt | `interrupt` | 42 | `async interrupt(identity: CognitiveIdentity, sessionId: string, signal: AbortSignal): Promise<VoiceSessionV2> {` |
| T170 | Contrato o método: cerrar | `close` | 51 | `async close(identity: CognitiveIdentity, sessionId: string, signal: AbortSignal): Promise<VoiceSessionV2> {` |

## apps/server/src/engine/voice-v2/media-transport.ts

Blob: `f9af3d36d082385e0da854486d505588eb803f60`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T171 | Contrato o método: medio transporte port | `MediaTransportPort` | 7 | `export interface MediaTransportPort {` |
| T172 | Contrato o método: estado | `State` | 13 | `type State = { epoch: number; closed: boolean };` |
| T173 | Contrato o método: mock medio transporte | `MockMediaTransport` | 18 | `export class MockMediaTransport implements MediaTransportPort {` |
| T174 | Contrato o método: abrir | `open` | 21 | `async open(session: VoiceSessionV2, signal: AbortSignal): Promise<void> {` |
| T175 | Invariante o constante: voz sesión closed | `VOICE_SESSION_CLOSED` | 23 | `if (session.state === "closed" ¦¦ session.state === "failed") throw Error("VOICE_SESSION_CLOSED");` |
| T176 | Invariante o constante: voz stale época | `VOICE_STALE_EPOCH` | 26 | `if (existing && existing.epoch > session.epoch) throw Error("VOICE_STALE_EPOCH");` |
| T177 | Contrato o método: interrupt | `interrupt` | 30 | `async interrupt(sessionId: string, epoch: number, signal: AbortSignal): Promise<void> {` |
| T178 | Contrato o método: cerrar | `close` | 38 | `async close(sessionId: string, signal: AbortSignal): Promise<void> {` |

## apps/server/src/voice-routes.ts

Blob: `7842effd745e397921c8312e9c3cfead08180cc4`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T179 | Contrato o método: call registro | `CallRecord` | 34 | `type CallRecord = z.infer<typeof callSchema>;` |
| T180 | Contrato o método: voz rutas | `voiceRoutes` | 45 | `export function voiceRoutes(service: Pick<AgentService, "db" ¦ "config" ¦ "tenantService">) {` |
| T181 | Ruta HTTP: obtener owner | `GET owner` | 49 | `const owner = c.get("owner");` |
| T182 | Ruta HTTP: obtener /status | `GET /status` | 75 | `app.get("/status", (c) =>` |
| T183 | Ruta HTTP: obtener /calls | `GET /calls` | 84 | `app.get("/calls", async (c) => {` |
| T184 | Ruta HTTP: obtener empresa identificador | `GET tenantId` | 86 | `const tenantId = c.get("tenantId");` |
| T185 | Ruta HTTP: post /calls | `POST /calls` | 92 | `app.post("/calls", async (c) => {` |
| T186 | Ruta HTTP: obtener /calls/:id | `GET /calls/:id` | 183 | `app.get("/calls/:id", async (c) => {` |

## apps/server/src/engine/security-v2/contracts.ts

Blob: `a3998f060753923c00cb2e7cbc31ba54919cc478`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T187 | Contrato o método: seguridad identity esquema | `securityIdentitySchema` | 5 | `export const securityIdentitySchema = z.strictObject({` |
| T188 | Contrato o método: seguridad identity | `SecurityIdentity` | 9 | `export type SecurityIdentity = z.infer<typeof securityIdentitySchema>;` |
| T189 | Contrato o método: seguridad leer esquema | `securityReadSchema` | 10 | `export const securityReadSchema = z.strictObject({ capability: z.enum(["assets.read", "findings.read", "jobs.read"]) });` |
| T190 | Contrato o método: seguridad leer capability | `SecurityReadCapability` | 11 | `export type SecurityReadCapability = z.infer<typeof securityReadSchema>["capability"];` |
| T191 | Contrato o método: seguridad job estado esquema | `securityJobStateSchema` | 12 | `export const securityJobStateSchema = z.enum(["pending", "running", "completed", "partial", "failed", "cancelled", "blocked", "reconciliation_required"]);` |
| T192 | Contrato o método: child evento envelope esquema | `childEventEnvelopeSchema` | 13 | `export const childEventEnvelopeSchema = z.strictObject({` |
| T193 | Contrato o método: child evento envelope | `ChildEventEnvelope` | 22 | `export type ChildEventEnvelope = z.infer<typeof childEventEnvelopeSchema>;` |
| T194 | Contrato o método: child outbox esquema | `childOutboxSchema` | 23 | `export const childOutboxSchema = z.strictObject({` |
| T195 | Contrato o método: child outbox item | `ChildOutboxItem` | 28 | `export type ChildOutboxItem = z.infer<typeof childOutboxSchema>["events"][number];` |
| T196 | Contrato o método: seguridad evento projection | `SecurityEventProjection` | 29 | `export interface SecurityEventProjection {` |
| T197 | Contrato o método: minimize child evento | `minimizeChildEvent` | 36 | `export function minimizeChildEvent(item: ChildOutboxItem): SecurityEventProjection {` |

## apps/server/src/engine/security-v2/sdk-adapter.ts

Blob: `a1a7dc0a2687d505a7b6eccf4c44be444c2cc62b`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T198 | Contrato o método: seguridad identity | `SecurityIdentity` | 5 | `type SecurityIdentity, type SecurityReadCapability } from "./contracts.ts";` |
| T199 | Contrato o método: governed leer grant | `GovernedReadGrant` | 6 | `export interface GovernedReadGrant {` |
| T200 | Contrato o método: seguridad authorization | `SecurityAuthorization` | 11 | `export interface SecurityAuthorization {` |
| T201 | Contrato o método: cyber sdk puente | `CyberSdkBridge` | 21 | `export class CyberSdkBridge {` |
| T202 | Contrato o método: leer | `read` | 23 | `async read(rawIdentity: SecurityIdentity, rawRequest: unknown) {` |
| T203 | Invariante o constante: seguridad parent denegado | `SECURITY_PARENT_DENIED` | 25 | `if (!await this.authorization.current(identity)) throw Error("SECURITY_PARENT_DENIED");` |
| T204 | Invariante o constante: seguridad grant denegado | `SECURITY_GRANT_DENIED` | 29 | `!grant.grantId ¦¦ !Number.isFinite(Date.parse(grant.expiresAt)) ¦¦ Date.parse(grant.expiresAt) <= this.clock()) throw Error("SECURITY_GRANT_DENIED");` |
| T205 | Invariante o constante: seguridad parent revocado | `SECURITY_PARENT_REVOKED` | 34 | `if (!await this.authorization.current(identity)) throw Error("SECURITY_PARENT_REVOKED");` |
| T206 | Invariante o constante: seguridad resultado presupuesto | `SECURITY_RESULT_BUDGET` | 35 | `if (!Array.isArray(result.data) ¦¦ result.data.length > 1000) throw Error("SECURITY_RESULT_BUDGET");` |
| T207 | Invariante o constante: seguridad inválido guarantee | `SECURITY_INVALID_GUARANTEE` | 36 | `if (result.security_guarantee !== false) throw Error("SECURITY_INVALID_GUARANTEE");` |
| T208 | Invariante o constante: seguridad empresa mismatch | `SECURITY_TENANT_MISMATCH` | 40 | `if (raw.tenant_id !== undefined && raw.tenant_id !== identity.tenantId) throw Error("SECURITY_TENANT_MISMATCH");` |
| T209 | Invariante o constante: seguridad resource mismatch | `SECURITY_RESOURCE_MISMATCH` | 41 | `if (request.capability === "assets.read" && raw.id !== grant.resourceId) throw Error("SECURITY_RESOURCE_MISMATCH");` |
| T210 | Invariante o constante: seguridad duplicate resultado | `SECURITY_DUPLICATE_RESULT` | 46 | `if (seen.has(item.id)) throw Error("SECURITY_DUPLICATE_RESULT");` |
| T211 | Contrato o método: crear scoped cyber cliente | `createScopedCyberClient` | 57 | `export function createScopedCyberClient(configuration: {` |

## apps/server/src/engine/security-v2/cognition-adapter.ts

Blob: `9875587519db40e71385aee52f1503304b56bf2b`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T212 | Contrato o método: cognitive seguridad projector | `cognitiveSecurityProjector` | 9 | `export function cognitiveSecurityProjector(runtime: CognitionV2Runtime, identity: CognitiveIdentity) {` |
| T213 | Invariante o constante: seguridad projection requires local transaction | `SECURITY_PROJECTION_REQUIRES_LOCAL_TRANSACTION` | 11 | `if (transaction !== runtime.db ¦¦ !transaction.inTransaction) throw Error("SECURITY_PROJECTION_REQUIRES_LOCAL_TRANSACTION");` |
| T214 | Invariante o constante: seguridad projection empresa mismatch | `SECURITY_PROJECTION_TENANT_MISMATCH` | 12 | `if (projection.tenantId !== identity.tenantId) throw Error("SECURITY_PROJECTION_TENANT_MISMATCH");` |

## apps/server/src/engine/execution/response-edit.ts

Blob: `60d208c6d022d46cc8839a5a207a0655f9df21ce`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T215 | Contrato o método: hilo | `Thread` | 16 | `type Thread = { id: string; updatedAt: string; messageCount: number };` |
| T216 | Contrato o método: registro row | `RecordRow` | 17 | `type RecordRow = { id: string; series: ResponseRevisionSeries[] };` |
| T217 | Contrato o método: reject | `reject` | 18 | `function reject(reason: string): never {` |
| T218 | Contrato o método: respuesta edición executor | `responseEditExecutor` | 25 | `export function responseEditExecutor(db: TenantScopedStore): ToolExecutor {` |
| T219 | Contrato o método: ejecutar | `run` | 27 | `async run(ctx, capabilityId, inputs, key, signal) {` |
| T220 | Invariante o constante: respuesta edición ámbito denegado | `RESPONSE_EDIT_SCOPE_DENIED` | 32 | `reject("RESPONSE_EDIT_SCOPE_DENIED");` |
| T221 | Invariante o constante: respuesta edición entrada inválido | `RESPONSE_EDIT_INPUT_INVALID` | 34 | `if (!parsed.success) reject("RESPONSE_EDIT_INPUT_INVALID");` |
| T222 | Invariante o constante: respuesta edición selection denegado | `RESPONSE_EDIT_SELECTION_DENIED` | 37 | `reject("RESPONSE_EDIT_SELECTION_DENIED");` |
| T223 | Invariante o constante: respuesta edición hilo no encontrado | `RESPONSE_EDIT_THREAD_NOT_FOUND` | 42 | `if (!thread) reject("RESPONSE_EDIT_THREAD_NOT_FOUND");` |
| T224 | Invariante o constante: respuesta edición hilo conflict | `RESPONSE_EDIT_THREAD_CONFLICT` | 44 | `if (!claimed) reject("RESPONSE_EDIT_THREAD_CONFLICT");` |
| T225 | Invariante o constante: respuesta edición history unavailable | `RESPONSE_EDIT_HISTORY_UNAVAILABLE` | 47 | `reject("RESPONSE_EDIT_HISTORY_UNAVAILABLE");` |
| T226 | Invariante o constante: respuesta edición mensaje no encontrado | `RESPONSE_EDIT_MESSAGE_NOT_FOUND` | 50 | `if (matches.length !== 1 ¦¦ !original.success) reject("RESPONSE_EDIT_MESSAGE_NOT_FOUND");` |
| T227 | Invariante o constante: respuesta edición original changed | `RESPONSE_EDIT_ORIGINAL_CHANGED` | 54 | `if (prior && prior.originalContent !== original.data.content) reject("RESPONSE_EDIT_ORIGINAL_CHANGED");` |
| T228 | Invariante o constante: respuesta edición replay conflict | `RESPONSE_EDIT_REPLAY_CONFLICT` | 60 | `if (existing.actorId !== ctx.actorId ¦¦ existing.content !== replay) reject("RESPONSE_EDIT_REPLAY_CONFLICT");` |
| T229 | Invariante o constante: respuesta edición selection inválido | `RESPONSE_EDIT_SELECTION_INVALID` | 65 | `if (selection.end > base.length) reject("RESPONSE_EDIT_SELECTION_INVALID");` |
| T230 | Invariante o constante: respuesta edición storage limit | `RESPONSE_EDIT_STORAGE_LIMIT` | 69 | `if (Buffer.byteLength(JSON.stringify(series), "utf8") > 2000000) reject("RESPONSE_EDIT_STORAGE_LIMIT");` |
| T231 | Invariante o constante: respuesta edición escribir conflict | `RESPONSE_EDIT_WRITE_CONFLICT` | 74 | `if (!saved) reject("RESPONSE_EDIT_WRITE_CONFLICT");` |

## apps/server/src/engine/response-edit-patch.ts

Blob: `d6b5c017fca59edb2fd0a1a71bc2fc115e30892c`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T232 | Contrato o método: respuesta huella | `responseDigest` | 4 | `export const responseDigest = (content: string) => createHash("sha256").update(content, "utf8").digest("hex");` |
| T233 | Contrato o método: respuesta edición proposal esquema | `responseEditProposalSchema` | 6 | `export const responseEditProposalSchema = z.strictObject({` |
| T234 | Contrato o método: respuesta edición proposal | `ResponseEditProposal` | 19 | `export type ResponseEditProposal = z.infer<typeof responseEditProposalSchema>;` |
| T235 | Contrato o método: respuesta edición snapshot | `ResponseEditSnapshot` | 20 | `export interface ResponseEditSnapshot {` |
| T236 | Contrato o método: project respuesta edición | `projectResponseEdit` | 30 | `export function projectResponseEdit(snapshot: ResponseEditSnapshot, raw: unknown): string {` |
| T237 | Invariante o constante: respuesta edición stale | `RESPONSE_EDIT_STALE` | 34 | `throw Error("RESPONSE_EDIT_STALE");` |
| T238 | Invariante o constante: respuesta edición range inválido | `RESPONSE_EDIT_RANGE_INVALID` | 45 | `throw Error("RESPONSE_EDIT_RANGE_INVALID");` |
| T239 | Invariante o constante: respuesta edición limit | `RESPONSE_EDIT_LIMIT` | 49 | `if (result.length > 32000) throw Error("RESPONSE_EDIT_LIMIT");` |
| T240 | Invariante o constante: respuesta edición inválido | `RESPONSE_EDIT_INVALID` | 52 | `if (!result.trim() ¦¦ result.length > 32000 ¦¦ result === source) throw Error("RESPONSE_EDIT_INVALID");` |

## apps/server/src/engine/cognition/v2/response-edit-admission.ts

Blob: `070b0779d49eee7ce133064ef9642a819334d18c`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| T241 | Contrato o método: admit respuesta edición | `admitResponseEdit` | 13 | `export async function admitResponseEdit(` |
| T242 | Invariante o constante: respuesta edición instruction origin denegado | `RESPONSE_EDIT_INSTRUCTION_ORIGIN_DENIED` | 24 | `throw Error("RESPONSE_EDIT_INSTRUCTION_ORIGIN_DENIED");` |
| T243 | Invariante o constante: respuesta edición instruction no journaled | `RESPONSE_EDIT_INSTRUCTION_NOT_JOURNALED` | 28 | `throw Error("RESPONSE_EDIT_INSTRUCTION_NOT_JOURNALED");` |
| T244 | Invariante o constante: respuesta edición no published | `RESPONSE_EDIT_NOT_PUBLISHED` | 30 | `if (!catalog?.some(c => c.id === "response_edit")) throw Error("RESPONSE_EDIT_NOT_PUBLISHED");` |