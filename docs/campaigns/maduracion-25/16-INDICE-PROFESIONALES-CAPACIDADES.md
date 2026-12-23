# Índice de profesionales, planificación y capacidades empresariales

216 entradas de 16 archivos leídos en la rama. Extracción léxica de contratos, métodos, rutas y constantes, con traducción parcial automática de títulos; no es una auditoría semántica completa ni certificación de uso. No se acredita que cada profesional ejecute todos sus sprints. Líneas y blobs permiten localizar evidencia. Tests NOT_RUN. No modificar código ni main.

## engine/agents/personas/registry.ts

Archivo: `apps/server/src/engine/agents/personas/registry.ts`. Blob: `70a5a1db6405a928ec08278d8f5a7f529dad4247`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E001 | Contrato o método: registered persona | `RegisteredPersona` | 19 | `interface RegisteredPersona {` |
| E002 | Contrato o método: persona activation | `PersonaActivation` | 29 | `export interface PersonaActivation {` |
| E003 | Contrato o método: persona work block | `PersonaWorkBlock` | 38 | `export type PersonaWorkBlock =` |
| E004 | Contrato o método: persona work decision | `PersonaWorkDecision` | 44 | `export interface PersonaWorkDecision {` |
| E005 | Contrato o método: persona registro | `PersonaRegistry` | 49 | `export class PersonaRegistry {` |
| E006 | Invariante o configuración: actor identity ambiguous | `ACTOR_IDENTITY_AMBIGUOUS` | 96 | `if (entry) throw new Error("ACTOR_IDENTITY_AMBIGUOUS");` |
| E007 | Invariante o configuración: actor identity provenance inválido | `ACTOR_IDENTITY_PROVENANCE_INVALID` | 103 | `throw new Error("ACTOR_IDENTITY_PROVENANCE_INVALID");` |
| E008 | Invariante o configuración: actor identity revision mismatch | `ACTOR_IDENTITY_REVISION_MISMATCH` | 105 | `if (expected && (revision !== expected.revision ¦¦ digest !== expected.digest)) throw new Error("ACTOR_IDENTITY_REVISION_MISMATCH");` |
| E009 | Invariante o configuración: actor instance ámbito | `ACTOR_INSTANCE_SCOPE` | 113 | `if (!tenantId ¦¦ tenantId === "system" ¦¦ tenantId.includes(":")) throw Error("ACTOR_INSTANCE_SCOPE");` |

## engine/agents/personas/resolver.ts

Archivo: `apps/server/src/engine/agents/personas/resolver.ts`. Blob: `c96a9f02bdee3d8bee50c1486f10152bead368a5`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E010 | Contrato o método: default estado | `defaultState` | 16 | `export function defaultState(): AgentState {` |
| E011 | Contrato o método: resolver skin options | `ResolveSkinOptions` | 24 | `export interface ResolveSkinOptions {` |
| E012 | Contrato o método: resolver skin | `resolveSkin` | 34 | `export async function resolveSkin(` |
| E013 | Contrato o método: resolver all skins | `resolveAllSkins` | 72 | `export function resolveAllSkins(` |

## engine/agents/personas/bootstrap.ts

Archivo: `apps/server/src/engine/agents/personas/bootstrap.ts`. Blob: `c634eb09e20137ba843946cdf4d653458cbae762`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E014 | Contrato o método: inicialización resultado | `BootstrapResult` | 14 | `export interface BootstrapResult {` |
| E015 | Contrato o método: inicialización personas | `bootstrapPersonas` | 21 | `export async function bootstrapPersonas(` |
| E016 | Contrato o método: inicialización all personas | `bootstrapAllPersonas` | 41 | `export async function bootstrapAllPersonas(` |

## engine/agents/personas/actor-knowledge.ts

Archivo: `apps/server/src/engine/agents/personas/actor-knowledge.ts`. Blob: `599c6143039d3435c190178a1eb175251e17f6f8`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E017 | Contrato o método: binding | `Binding` | 34 | `type Binding={identityId:string;revision:number;manifestDigest:string};` |
| E018 | Contrato o método: actor profesional contexto | `actorProfessionalContext` | 37 | `export function actorProfessionalContext(raw: unknown, binding: Binding, budget=8000) {` |
| E019 | Invariante o configuración: actor conocimiento binding mismatch | `ACTOR_KNOWLEDGE_BINDING_MISMATCH` | 40 | `actor.manifestDigest !== binding.manifestDigest) throw Error("ACTOR_KNOWLEDGE_BINDING_MISMATCH");` |
| E020 | Invariante o configuración: actor conocimiento budget | `ACTOR_KNOWLEDGE_BUDGET` | 41 | `if (!Number.isSafeInteger(budget)¦¦budget<0¦¦budget>8000) throw Error("ACTOR_KNOWLEDGE_BUDGET");` |
| E021 | Contrato o método: leer published actor profesional contexto | `readPublishedActorProfessionalContext` | 60 | `export async function readPublishedActorProfessionalContext(db:Pick<Store,"select">,` |
| E022 | Invariante o configuración: actor contexto denegado | `ACTOR_CONTEXT_DENIED` | 63 | `if(!entry¦¦!entry.activation.enabled¦¦!entry.activation.owners.includes(scope.actorId)) throw Error("ACTOR_CONTEXT_DENIED");` |
| E023 | Invariante o configuración: actor contexto source requerido | `ACTOR_CONTEXT_SOURCE_REQUIRED` | 76 | `if(!governed¦¦!row) throw Error("ACTOR_CONTEXT_SOURCE_REQUIRED");` |
| E024 | Invariante o configuración: actor contexto publication drift | `ACTOR_CONTEXT_PUBLICATION_DRIFT` | 98 | `throw Error("ACTOR_CONTEXT_PUBLICATION_DRIFT");` |
| E025 | Invariante o configuración: actor contexto activation drift | `ACTOR_CONTEXT_ACTIVATION_DRIFT` | 106 | `throw Error("ACTOR_CONTEXT_ACTIVATION_DRIFT");` |
| E026 | Invariante o configuración: actor contexto conocimiento drift | `ACTOR_CONTEXT_KNOWLEDGE_DRIFT` | 113 | `throw Error("ACTOR_CONTEXT_KNOWLEDGE_DRIFT");` |
| E027 | Contrato o método: resolver published conocimiento references | `resolvePublishedKnowledgeReferences` | 131 | `export function resolvePublishedKnowledgeReferences(` |
| E028 | Invariante o configuración: agntes conocimiento ámbito | `AGNTES_KNOWLEDGE_SCOPE` | 135 | `throw Error("AGNTES_KNOWLEDGE_SCOPE");` |
| E029 | Invariante o configuración: agntes conocimiento duplicate | `AGNTES_KNOWLEDGE_DUPLICATE` | 138 | `if (declared.size !== refs.length) throw Error("AGNTES_KNOWLEDGE_DUPLICATE");` |

## engine/agents/personas/professional-brief.ts

Archivo: `apps/server/src/engine/agents/personas/professional-brief.ts`. Blob: `b8452272ce53ccbbde8c5e3fd320887c4043234d`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E030 | Contrato o método: professionals | `PROFESSIONALS` | 12 | `export const PROFESSIONALS = ["laia", "marcos", "carla", "ana-publicista", "pedro", "antonio", "juan"] as const;` |
| E031 | Contrato o método: profesional | `Professional` | 13 | `export type Professional = (typeof PROFESSIONALS)[number];` |
| E032 | Contrato o método: governed id | `governedId` | 18 | `export const governedId = (person: Professional) => (person === "juan" ? "agntia-juan-gestoria" : 'agntia-${person}');` |
| E033 | Contrato o método: identities of | `identitiesOf` | 19 | `export const identitiesOf = (person: Professional): string[] => [governedId(person), person];` |
| E034 | Contrato o método: profesional of | `professionalOf` | 20 | `export const professionalOf = (personaId: string): Professional ¦ undefined => PROFESSIONALS.find((p) => identitiesOf(p).includes(personaId));` |
| E035 | Contrato o método: story kind | `STORY_KIND` | 22 | `export const STORY_KIND = "professional-stories";` |
| E036 | Contrato o método: story max | `STORY_MAX` | 23 | `export const STORY_MAX = 8000;` |
| E037 | Contrato o método: profesional story | `ProfessionalStory` | 25 | `export interface ProfessionalStory { id: string; draft: string; validated: string; validatedAt: string ¦ null; version: number; updatedAt: string }` |
| E038 | Contrato o método: agenda kind | `AGENDA_KIND` | 27 | `export const AGENDA_KIND = "agenda-items";` |
| E039 | Contrato o método: planned item | `PlannedItem` | 28 | `export interface PlannedItem { id: string; person: string; title: string; date: string; time: string; minutes: number; category: string; priority: string; repeat: "no" ¦ "laborable` |
| E040 | Contrato o método: occurs on | `occursOn` | 29 | `export function occursOn(item: Pick<PlannedItem, "date" ¦ "repeat">, day: string): boolean {` |
| E041 | Contrato o método: today | `today` | 34 | `export const today = (now: Date) => '${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}';` |
| E042 | Contrato o método: db | `Db` | 36 | `type Db = Store ¦ TenantScopedStore;` |
| E043 | Contrato o método: registro | `Registry` | 37 | `type Registry = Pick<PersonaRegistry, "get">;` |
| E044 | Contrato o método: procedures of | `proceduresOf` | 39 | `export async function proceduresOf(db: Db, registry: Registry, tenantId: string, owner: string, person: Professional): Promise<SOP[]> {` |
| E045 | Contrato o método: activity of | `activityOf` | 44 | `export async function activityOf(db: Db, owner: string, person: Professional, limit: number): Promise<AgentActivityEntry[]> {` |
| E046 | Contrato o método: dossier | `Dossier` | 53 | `export interface Dossier {` |
| E047 | Contrato o método: dossier kind | `DOSSIER_KIND` | 64 | `export const DOSSIER_KIND = "professional-dossiers";` |
| E048 | Contrato o método: construir dossier | `buildDossier` | 66 | `export async function buildDossier(db: Db, registry: Registry, scope: { tenantId: string; owner: string }, person: Professional, signature: string, now: Date): Promise<Dossier> {` |
| E049 | Contrato o método: render dossier | `renderDossier` | 86 | `export function renderDossier(d: Dossier, now = new Date(), question = ""): string[][] {` |

## engine/agents/personas/company-brief.ts

Archivo: `apps/server/src/engine/agents/personas/company-brief.ts`. Blob: `7f366861ab3fc0e4929582a6d6a7c75936f140a2`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E050 | Contrato o método: notebook kind | `NOTEBOOK_KIND` | 10 | `export const NOTEBOOK_KIND = "company-notebook-pages";` |
| E051 | Contrato o método: empresa ficha kind | `COMPANY_BRIEF_KIND` | 11 | `export const COMPANY_BRIEF_KIND = "company-briefs";` |
| E052 | Contrato o método: empresa page | `CompanyPage` | 13 | `export interface CompanyPage { id: string; title: string; area: string; version: number; answers: { q: string; a: string }[]; pending: string[] }` |
| E053 | Contrato o método: empresa ficha | `CompanyBrief` | 14 | `export interface CompanyBrief { id: string; tenantId: string; stamp: string; preparedAt: string; pages: CompanyPage[] }` |
| E054 | Contrato o método: notebook page | `NotebookPage` | 15 | `interface NotebookPage { id: string; version: number; blocks: { id: string; kind: string; text: string }[] }` |
| E055 | Contrato o método: focus | `FOCUS` | 18 | `export const FOCUS: Record<Professional, readonly string[]> = {` |
| E056 | Contrato o método: empresa page | `companyPage` | 30 | `export function companyPage(page: NotebookPage): CompanyPage ¦ null {` |
| E057 | Contrato o método: leer empresa ficha | `readCompanyBrief` | 50 | `export function readCompanyBrief(db: Store, tenantId: string): Promise<CompanyBrief ¦ null> {` |
| E058 | Contrato o método: prepare empresa ficha | `prepareCompanyBrief` | 54 | `export async function prepareCompanyBrief(db: Store, tenantId: string, now: Date): Promise<void> {` |
| E059 | Contrato o método: relevant pages | `relevantPages` | 69 | `export function relevantPages(pages: readonly CompanyPage[], question: string): CompanyPage[] {` |
| E060 | Contrato o método: render empresa ficha | `renderCompanyBrief` | 83 | `export function renderCompanyBrief(brief: CompanyBrief, person: string, question = ""): string[] {` |

## engine/agents/personas/professional-days.ts

Archivo: `apps/server/src/engine/agents/personas/professional-days.ts`. Blob: `6e414c4b03f49a43d9d523e7c182125366aee957`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E061 | Contrato o método: días kind | `DAYS_KIND` | 4 | `export const DAYS_KIND = "professional-days";` |
| E062 | Contrato o método: días max | `DAYS_MAX` | 5 | `export const DAYS_MAX = 31;` |
| E063 | Contrato o método: story día | `StoryDay` | 6 | `export interface StoryDay { day: number; title: string; text: string }` |
| E064 | Contrato o método: story días | `StoryDays` | 8 | `export interface StoryDays { id: string; start: string; revision: string; importedAt: string; days: StoryDay[] }` |
| E065 | Contrato o método: parse story día | `parseStoryDay` | 12 | `export function parseStoryDay(markdown: string): StoryDay {` |
| E066 | Contrato o método: is día | `isDay` | 25 | `export const isDay = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(utc(day)) && new Date(utc(day)).toISOString().startsWith(day);` |
| E067 | Contrato o método: story día on | `storyDayOn` | 27 | `export function storyDayOn(start: string, day: string): number {` |
| E068 | Contrato o método: asked story día | `askedStoryDay` | 34 | `export function askedStoryDay(question: string): number ¦ null {` |
| E069 | Contrato o método: render story días | `renderStoryDays` | 50 | `export function renderStoryDays(own: Pick<StoryDays, "start" ¦ "days"> ¦ undefined, team: readonly { nombre: string; dias: readonly string[] }[], day: string, question = ""): strin` |
| E070 | Contrato o método: last human text | `lastHumanText` | 67 | `export function lastHumanText(messages: readonly unknown[]): string {` |

## professional-routes.ts

Archivo: `apps/server/src/professional-routes.ts`. Blob: `45d2d64bf35833fb7d8155d0f00216b80e7d0242`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E071 | Contrato o método: profesional rutas | `professionalRoutes` | 24 | `export function professionalRoutes(db: Store ¦ TenantScopedStore, registry: Pick<PersonaRegistry, "get">,` |
| E072 | Ruta HTTP: obtener / | `GET /` | 35 | `app.get("/", async (c) => {` |
| E073 | Ruta HTTP: obtener owner | `GET owner` | 37 | `const owner = c.get("owner"), day = today(new Date());` |
| E074 | Ruta HTTP: obtener /:person | `GET /:person` | 48 | `app.get("/:person", async (c) => {` |
| E075 | Ruta HTTP: put /:person/historia | `PUT /:person/historia` | 62 | `app.put("/:person/historia", async (c) => {` |
| E076 | Ruta HTTP: post /:person/historia/validar | `POST /:person/historia/validar` | 73 | `app.post("/:person/historia/validar", async (c) => {` |

## agenda-routes.ts

Archivo: `apps/server/src/agenda-routes.ts`. Blob: `75d1b893c098a9e7cedecbfa0f0a2f0d48b4d1dc`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E077 | Contrato o método: agenda item | `AgendaItem` | 33 | `export type AgendaItem = z.infer<typeof createSchema> & { done: string[]; version: number; createdAt: string; updatedAt: string };` |
| E078 | Contrato o método: agenda routine | `AgendaRoutine` | 34 | `export interface AgendaRoutine { id: string; person: string; title: string; at: string }` |
| E079 | Contrato o método: relevant | `relevant` | 43 | `function relevant(i: AgendaItem, from: string, to: string): boolean {` |
| E080 | Contrato o método: routines between | `routinesBetween` | 49 | `export function routinesBetween(person: string, sops: SOP[], fromMs: number, toMs: number): AgendaRoutine[] {` |
| E081 | Contrato o método: agenda rutas | `agendaRoutes` | 63 | `export function agendaRoutes(db: Store ¦ TenantScopedStore, registry: Pick<PersonaRegistry, "get" ¦ "canStartWork">) {` |
| E082 | Ruta HTTP: obtener / | `GET /` | 66 | `app.get("/", async (c) => {` |
| E083 | Ruta HTTP: obtener owner | `GET owner` | 68 | `const owner = c.get("owner");` |
| E084 | Ruta HTTP: obtener ctx | `GET ctx` | 73 | `const tenantId = c.get("ctx")?.tenantId;` |
| E085 | Ruta HTTP: post / | `POST /` | 95 | `app.post("/", async (c) => {` |
| E086 | Ruta HTTP: patch /:id | `PATCH /:id` | 115 | `app.patch("/:id", async (c) => {` |
| E087 | Ruta HTTP: put /:id/hecha | `PUT /:id/hecha` | 120 | `app.put("/:id/hecha", async (c) => {` |
| E088 | Ruta HTTP: eliminar /:id | `DELETE /:id` | 128 | `app.delete("/:id", async (c) => {` |

## engine/planner/llm-planner.ts

Archivo: `apps/server/src/engine/planner/llm-planner.ts`. Blob: `2b9a86f13b509b66d73d1d4844dff7b5c64f8b35`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E089 | Contrato o método: llm planner | `LlmPlanner` | 14 | `export class LlmPlanner implements Planner {` |
| E090 | Contrato o método: plan | `plan` | 21 | `async plan(input: PlannerInput): Promise<Plan> {` |

## engine/capabilities/registry.ts

Archivo: `apps/server/src/engine/capabilities/registry.ts`. Blob: `680fcc653628a51dfb3f5851a2afea4937f78e81`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E091 | Contrato o método: capacidad ámbito mode | `capabilityScopeMode` | 6 | `export function capabilityScopeMode(env: Readonly<Record<string,string¦undefined>> = process.env): "published" ¦ "tenant" ¦ "legacy" {` |
| E092 | Invariante o configuración: capacidad publication flag inválido | `CAPABILITY_PUBLICATION_FLAG_INVALID` | 7 | `if(env.VIVA_DOMAIN_PUBLICATION_REQUIRED!==undefined&&!["","true","false"].includes(env.VIVA_DOMAIN_PUBLICATION_REQUIRED))throw Error("CAPABILITY_PUBLICATION_FLAG_INVALID");` |
| E093 | Invariante o configuración: capacidad bundle flag inválido | `CAPABILITY_BUNDLE_FLAG_INVALID` | 8 | `if(env.TENANT_CAPABILITY_BUNDLES!==undefined&&!["","required","legacy","optional"].includes(env.TENANT_CAPABILITY_BUNDLES))throw Error("CAPABILITY_BUNDLE_FLAG_INVALID");` |
| E094 | Contrato o método: dispatch capacidad proveedor | `dispatchCapabilityProvider` | 13 | `export function dispatchCapabilityProvider(mode: ReturnType<typeof capabilityScopeMode>, provider: CapabilityProvider): CapabilityProvider ¦ undefined {` |
| E095 | Contrato o método: capacidad ejecutor profile | `capabilityRunnerProfile` | 17 | `export function capabilityRunnerProfile(mode:ReturnType<typeof capabilityScopeMode>,env:Readonly<Record<string,string¦undefined>>=process.env){` |
| E096 | Invariante o configuración: capacidad ejecutor profile inválido | `CAPABILITY_RUNNER_PROFILE_INVALID` | 19 | `if(profile!==undefined&&profile!==""&&profile!=="legacy_v1"&&profile!=="governed_v2")throw Error("CAPABILITY_RUNNER_PROFILE_INVALID");` |
| E097 | Invariante o configuración: capacidad governed profile requerido | `CAPABILITY_GOVERNED_PROFILE_REQUIRED` | 20 | `if(mode!=="legacy"&&profile==="legacy_v1")throw Error("CAPABILITY_GOVERNED_PROFILE_REQUIRED");` |
| E098 | Contrato o método: capacidad proveedor | `CapabilityProvider` | 24 | `export interface CapabilityProvider {` |
| E099 | Contrato o método: capacidad registro | `CapabilityRegistry` | 31 | `export class CapabilityRegistry {` |
| E100 | Contrato o método: obtener | `get` | 61 | `async get(id: string): Promise<CapabilityContract ¦ undefined> {` |
| E101 | Contrato o método: listar | `list` | 67 | `async list(filter?: { kind?: string; tag?: string; risk?: string }): Promise<CapabilityContract[]> {` |
| E102 | Contrato o método: capacidad bundle resolver | `CapabilityBundleResolver` | 77 | `export interface CapabilityBundleResolver {` |
| E103 | Contrato o método: empresa scoped capacidad registro | `TenantScopedCapabilityRegistry` | 85 | `export class TenantScopedCapabilityRegistry {` |
| E104 | Contrato o método: resolver bundle | `resolveBundle` | 96 | `async resolveBundle(tenantId: string, fresh = false): Promise<{ capabilities: CapabilityContract[]; version: number; publicationDigest?: string }> {` |
| E105 | Invariante o configuración: capacidad bundle versión inválido | `CAPABILITY_BUNDLE_VERSION_INVALID` | 100 | `if (!Number.isSafeInteger(resolved.version) ¦¦ resolved.version < 1) throw Error("CAPABILITY_BUNDLE_VERSION_INVALID");` |
| E106 | Invariante o configuración: capacidad bundle duplicate | `CAPABILITY_BUNDLE_DUPLICATE` | 103 | `if (ids.has(capability.id)) throw Error("CAPABILITY_BUNDLE_DUPLICATE");` |
| E107 | Invariante o configuración: capacidad bundle huella inválido | `CAPABILITY_BUNDLE_DIGEST_INVALID` | 107 | `throw Error("CAPABILITY_BUNDLE_DIGEST_INVALID");` |
| E108 | Contrato o método: obtener fresh | `getFresh` | 122 | `async getFresh(tenantId: string, id: string): Promise<CapabilityContract ¦ undefined> {` |
| E109 | Contrato o método: stable json | `stableJson` | 134 | `function stableJson(value: unknown): string {` |

## engine/execution/capability-runner.ts

Archivo: `apps/server/src/engine/execution/capability-runner.ts`. Blob: `7f34ed23e474b1a14caf138c3c7266f8ba67fc3f`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E110 | Contrato o método: capacidad ejecutor profile | `CapabilityRunnerProfile` | 28 | `export type CapabilityRunnerProfile = "legacy_v1" ¦ "governed_v2";` |
| E111 | Contrato o método: claim record | `ClaimRecord` | 32 | `interface ClaimRecord {` |
| E112 | Contrato o método: aprobación record | `ApprovalRecord` | 62 | `interface ApprovalRecord {` |
| E113 | Contrato o método: capacidad paso recibo | `CapabilityStepReceipt` | 79 | `export type CapabilityStepReceipt = {` |
| E114 | Contrato o método: capacidad resultado options | `CapabilityResultOptions` | 84 | `export type CapabilityResultOptions = {` |
| E115 | Contrato o método: capacidad ejecutor | `CapabilityRunner` | 89 | `export class CapabilityRunner implements StepRunner {` |
| E116 | Contrato o método: run | `run` | 114 | `async run(ctx: ExecutionContext, step: PlanStep): Promise<void> { await this.executeStep(ctx,step); }` |
| E117 | Contrato o método: run with resultado | `runWithResult` | 117 | `async runWithResult(ctx:ExecutionContext,step:PlanStep,options:CapabilityResultOptions):Promise<CapabilityStepReceipt> {` |
| E118 | Invariante o configuración: capacidad resultado recibo requerido | `CAPABILITY_RESULT_RECEIPT_REQUIRED` | 120 | `if(!result)throw Error("CAPABILITY_RESULT_RECEIPT_REQUIRED");` |
| E119 | Invariante o configuración: capacidad resultado reconcile | `CAPABILITY_RESULT_RECONCILE` | 126 | `throw new RuntimeStepFailure(error instanceof Error ? error.message : "CAPABILITY_RESULT_RECONCILE", "reconcile", { cause: error });` |
| E120 | Contrato o método: leer with resultado | `readWithResult` | 131 | `async readWithResult(ctx:ExecutionContext,step:PlanStep,options:{expectedContractDigest:string;signal?:AbortSignal;beforeDispatch?:()=>Promise<void>}):Promise<{value:unknown;contra` |
| E121 | Invariante o configuración: capacidad leer resultado requerido | `CAPABILITY_READ_RESULT_REQUIRED` | 134 | `if(!("value" in box)¦¦!box.contractDigest)throw Error("CAPABILITY_READ_RESULT_REQUIRED");` |
| E122 | Contrato o método: ejecutar paso | `executeStep` | 137 | `private async executeStep(ctx:ExecutionContext,step:PlanStep,options?:CapabilityResultOptions,` |
| E123 | Invariante o configuración: capacidad bundle duplicate | `CAPABILITY_BUNDLE_DUPLICATE` | 145 | `throw Error("CAPABILITY_BUNDLE_DUPLICATE");` |
| E124 | Invariante o configuración: capacidad id mismatch | `CAPABILITY_ID_MISMATCH` | 150 | `if (validated.id !== step.capabilityId) throw Error("CAPABILITY_ID_MISMATCH");` |
| E125 | Invariante o configuración: capacidad resultado binding changed | `CAPABILITY_RESULT_BINDING_CHANGED` | 153 | `throw Error("CAPABILITY_RESULT_BINDING_CHANGED");` |
| E126 | Invariante o configuración: capacidad changed | `CAPABILITY_CHANGED` | 159 | `if(!current¦¦digest(capabilityContractSchema.parse(current))!==digest(capabilityContractSchema.parse(capability)))throw Error("CAPABILITY_CHANGED");` |
| E127 | Invariante o configuración: empresa capacidad revision changed | `TENANT_CAPABILITY_REVISION_CHANGED` | 168 | `throw Error("TENANT_CAPABILITY_REVISION_CHANGED");` |
| E128 | Invariante o configuración: capacidad fresh proveedor requerido | `CAPABILITY_FRESH_PROVIDER_REQUIRED` | 171 | `if (!this.tenantRegistry.getFresh) throw Error("CAPABILITY_FRESH_PROVIDER_REQUIRED");` |
| E129 | Invariante o configuración: empresa capacidad changed | `TENANT_CAPABILITY_CHANGED` | 175 | `throw new Error("TENANT_CAPABILITY_CHANGED");` |
| E130 | Invariante o configuración: capacidad resultado requires claim | `CAPABILITY_RESULT_REQUIRES_CLAIM` | 189 | `if(options&&!needsClaim)throw Error("CAPABILITY_RESULT_REQUIRES_CLAIM");` |
| E131 | Invariante o configuración: capacidad leer has effects | `CAPABILITY_READ_HAS_EFFECTS` | 190 | `if(read&&needsClaim)throw Error("CAPABILITY_READ_HAS_EFFECTS");` |
| E132 | Invariante o configuración: governed principal requerido | `GOVERNED_PRINCIPAL_REQUIRED` | 204 | `throw new Error("GOVERNED_PRINCIPAL_REQUIRED");` |
| E133 | Invariante o configuración: governed claim store requerido | `GOVERNED_CLAIM_STORE_REQUIRED` | 207 | `if (needsClaim && !this.db) throw new Error("GOVERNED_CLAIM_STORE_REQUIRED");` |
| E134 | Invariante o configuración: governed cas requerido | `GOVERNED_CAS_REQUIRED` | 212 | `throw new Error("GOVERNED_CAS_REQUIRED");` |
| E135 | Invariante o configuración: legacy claim reconciliation requerido | `LEGACY_CLAIM_RECONCILIATION_REQUIRED` | 250 | `throw new Error("LEGACY_CLAIM_RECONCILIATION_REQUIRED");` |
| E136 | Invariante o configuración: claim identity reconcile | `CLAIM_IDENTITY_RECONCILE` | 277 | `throw Error("CLAIM_IDENTITY_RECONCILE");` |
| E137 | Invariante o configuración: claim binding changed reconcile | `CLAIM_BINDING_CHANGED_RECONCILE` | 279 | `throw new Error("CLAIM_BINDING_CHANGED_RECONCILE");` |
| E138 | Invariante o configuración: claim outcome reconcile | `CLAIM_OUTCOME_RECONCILE` | 283 | `if(existing.outcome!=="confirmed")throw Error("CLAIM_OUTCOME_RECONCILE");` |
| E139 | Invariante o configuración: claim replay changed | `CLAIM_REPLAY_CHANGED` | 289 | `if(digest(current)!==digest(existing))throw Error("CLAIM_REPLAY_CHANGED");` |
| E140 | Invariante o configuración: claim time reconcile | `CLAIM_TIME_RECONCILE` | 334 | `if(!Number.isFinite(claimedTime)¦¦claimedTime>Date.now())throw Error("CLAIM_TIME_RECONCILE");` |
| E141 | Invariante o configuración: capacidad leer unconfirmed | `CAPABILITY_READ_UNCONFIRMED` | 582 | `if (classifyAdapterResult(readResult) !== "confirmed") throw Error("CAPABILITY_READ_UNCONFIRMED");` |
| E142 | Contrato o método: authorize | `authorize` | 598 | `private async authorize(` |
| E143 | Contrato o método: comprobar aprobación binding | `assertApprovalBinding` | 643 | `private async assertApprovalBinding(` |
| E144 | Invariante o configuración: aprobación store requerido | `APPROVAL_STORE_REQUIRED` | 656 | `if (!this.db) throw new Error("APPROVAL_STORE_REQUIRED");` |
| E145 | Invariante o configuración: connection verifier requerido | `CONNECTION_VERIFIER_REQUIRED` | 716 | `if (!this.connections) throw new Error("CONNECTION_VERIFIER_REQUIRED");` |
| E146 | Invariante o configuración: aprobación changed before dispatch | `APPROVAL_CHANGED_BEFORE_DISPATCH` | 729 | `throw Error("APPROVAL_CHANGED_BEFORE_DISPATCH");` |
| E147 | Contrato o método: transition | `transition` | 740 | `private async transition(` |
| E148 | Contrato o método: stable stringify | `stableStringify` | 766 | `function stableStringify(value: unknown): string {` |
| E149 | Contrato o método: safe resultado preview | `safeResultPreview` | 774 | `function safeResultPreview(value:unknown):string {` |
| E150 | Contrato o método: is retryable claim | `isRetryableClaim` | 779 | `export function isRetryableClaim(claim: {retrySafe?:unknown;fence?:unknown;attemptId?:unknown;outcome?:unknown}):boolean {` |

## engine/execution/capability-inventory.ts

Archivo: `apps/server/src/engine/execution/capability-inventory.ts`. Blob: `995bcd1f22c1210650f2ed40a6c1d098b20f5c5a`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E151 | Contrato o método: candidate schema | `candidateSchema` | 12 | `export const candidateSchema=z.strictObject({documentKey:id,title:id,actors:z.array(id).max(100),` |
| E152 | Contrato o método: residual schema | `residualSchema` | 15 | `export const residualSchema=z.strictObject({source,nativeId:id,status:z.literal("unassigned-to-candidate")});` |
| E153 | Contrato o método: candidate inventario schema | `candidateInventorySchema` | 16 | `export const candidateInventorySchema=z.strictObject({sourceRevision:sha,status:z.literal("design-only"),` |
| E154 | Contrato o método: workspace | `Workspace` | 18 | `type Workspace={manifest:{slug:string;capabilities:readonly string[]};capabilities:readonly unknown[]};` |
| E155 | Contrato o método: catalog entry | `CatalogEntry` | 19 | `type CatalogEntry={capabilityId:string;version:string;sopCompatible:boolean};` |
| E156 | Contrato o método: reconcile capacidad inventario | `reconcileCapabilityInventory` | 26 | `export function reconcileCapabilityInventory(raw:unknown,rawCandidates:unknown,workspaces:readonly Workspace[],` |
| E157 | Invariante o configuración: capacidad inventario source | `CAPABILITY_INVENTORY_SOURCE` | 34 | `if(workspaceIds.has(w.workspace)¦¦w.source!=='packages/workspaces/${w.workspace}/src/contract.ts')throw Error("CAPABILITY_INVENTORY_SOURCE");` |
| E158 | Invariante o configuración: capacidad inventario duplicate | `CAPABILITY_INVENTORY_DUPLICATE` | 38 | `if(declarations.has(key))throw Error("CAPABILITY_INVENTORY_DUPLICATE");` |
| E159 | Invariante o configuración: capacidad inventario count | `CAPABILITY_INVENTORY_COUNT` | 43 | `throw Error("CAPABILITY_INVENTORY_COUNT");` |
| E160 | Invariante o configuración: capacidad workspace duplicate | `CAPABILITY_WORKSPACE_DUPLICATE` | 48 | `if(live.has(w.manifest.slug))throw Error("CAPABILITY_WORKSPACE_DUPLICATE");` |
| E161 | Invariante o configuración: capacidad workspace contract drift | `CAPABILITY_WORKSPACE_CONTRACT_DRIFT` | 53 | `!equalSet(manifestIds,declared.map(x=>x.id)))throw Error("CAPABILITY_WORKSPACE_CONTRACT_DRIFT");` |
| E162 | Invariante o configuración: capacidad inventario drift | `CAPABILITY_INVENTORY_DRIFT` | 56 | `if(!equalSet(workspaceIds,live.keys())¦¦!equalSet(declarations.keys(),actual.keys()))throw Error("CAPABILITY_INVENTORY_DRIFT");` |
| E163 | Invariante o configuración: pattern candidate duplicate | `PATTERN_CANDIDATE_DUPLICATE` | 60 | `if(candidateIds.has(candidate.documentKey))throw Error("PATTERN_CANDIDATE_DUPLICATE");` |
| E164 | Invariante o configuración: pattern candidate reference inválido | `PATTERN_CANDIDATE_REFERENCE_INVALID` | 65 | `if(!declarations.has(key)¦¦seen.has(key))throw Error("PATTERN_CANDIDATE_REFERENCE_INVALID");` |
| E165 | Invariante o configuración: pattern residual inválido | `PATTERN_RESIDUAL_INVALID` | 74 | `if(!declarations.has(key)¦¦covered.has(key)¦¦residual.has(key))throw Error("PATTERN_RESIDUAL_INVALID");` |
| E166 | Invariante o configuración: pattern inventario incomplete | `PATTERN_INVENTORY_INCOMPLETE` | 77 | `if(!equalSet(declarations.keys(),[...covered.keys(),...residual]))throw Error("PATTERN_INVENTORY_INCOMPLETE");` |
| E167 | Invariante o configuración: pattern duplicate capacidad | `PATTERN_DUPLICATE_CAPABILITY` | 79 | `if(registered.size!==catalog.length)throw Error("PATTERN_DUPLICATE_CAPABILITY");` |

## engine/capabilities/sales-bootstrap.ts

Archivo: `apps/server/src/engine/capabilities/sales-bootstrap.ts`. Blob: `6bdc9d00e4c87dee386104a96d409582c20a8e6e`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E168 | Contrato o método: current quote | `currentQuote` | 12 | `function currentQuote(row: z.infer<typeof record>, now: number): boolean {` |
| E169 | Contrato o método: crear configured ventas host | `createConfiguredSalesHost` | 32 | `export function createConfiguredSalesHost(raw: string ¦ undefined, now=()=>Date.now()): SalesQuoteHostPort {` |
| E170 | Invariante o configuración: ventas snapshots requerido | `SALES_SNAPSHOTS_REQUIRED` | 33 | `if(!raw ¦¦ raw.length>512*1024) throw Error("SALES_SNAPSHOTS_REQUIRED");` |
| E171 | Invariante o configuración: ventas snapshot config inválido | `SALES_SNAPSHOT_CONFIG_INVALID` | 38 | `if(keys.has(key)¦¦row.snapshot.tenantId!==row.tenantId) throw Error("SALES_SNAPSHOT_CONFIG_INVALID");` |
| E172 | Contrato o método: resolver | `resolve` | 43 | `async resolve(ctx,requestRef){` |
| E173 | Invariante o configuración: ventas snapshot unavailable | `SALES_SNAPSHOT_UNAVAILABLE` | 45 | `if(!row¦¦!currentQuote(row,now())) throw Error("SALES_SNAPSHOT_UNAVAILABLE");` |
| E174 | Contrato o método: current | `current` | 48 | `async current(ctx,scope){` |
| E175 | Contrato o método: measure ventas artefacto | `measureSalesArtifact` | 55 | `export function measureSalesArtifact(): string {` |
| E176 | Contrato o método: instalar configured ventas | `installConfiguredSales` | 63 | `export function installConfiguredSales(target:Parameters<typeof installSalesCapabilityPackage>[0],pin:CapabilityPackagePin){` |

## engine/transversal/compose.ts

Archivo: `apps/server/src/engine/transversal/compose.ts`. Blob: `dc896ca0c4702d95ed5148b9bc4bdf5ba2cf9ef2`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E177 | Contrato o método: transversal tenants | `transversalTenants` | 41 | `export function transversalTenants(env: NodeJS.ProcessEnv): Set<string> {` |
| E178 | Contrato o método: instalar transversal | `installTransversal` | 46 | `export async function installTransversal(db: Store): Promise<void> {` |
| E179 | Contrato o método: transversal dependencies | `TransversalDependencies` | 50 | `export interface TransversalDependencies {` |
| E180 | Contrato o método: transversal runtime | `TransversalRuntime` | 63 | `export class TransversalRuntime {` |
| E181 | Invariante o configuración: denegado | `DENIED` | 90 | `identityFor: async (tenantId, actorId) => { try { return await cognition.identity(tenantId, actorId, actorId, "chat"); } catch (error) { if (error instanceof Error && error.message` |
| E182 | Invariante o configuración: transversal disabled | `TRANSVERSAL_DISABLED` | 117 | `if (!this.enabledFor(identity.tenantId)) throw Error("TRANSVERSAL_DISABLED");` |
| E183 | Contrato o método: is home | `isHome` | 121 | `async isHome(identity: CognitiveIdentity, threadId: string): Promise<boolean> {` |
| E184 | Contrato o método: snapshot | `snapshot` | 143 | `async snapshot(identity: CognitiveIdentity, threadId: string): Promise<{ threadId: string; current: InterlocutorRef; display: InterlocutorDisplay ¦ null; revision: number }> {` |
| E185 | Contrato o método: tick | `tick` | 151 | `async tick(tenantId: string): Promise<number> { return this.enabledFor(tenantId) ? this.errands.advance(tenantId, 50) : 0; }` |
| E186 | Contrato o método: empresa access | `companyAccess` | 153 | `private async companyAccess(tenantId: string, actorId: string): Promise<boolean> {` |
| E187 | Contrato o método: prepare directory | `prepareDirectory` | 157 | `private async prepareDirectory(identity: CognitiveIdentity): Promise<InterlocutorDirectory> {` |
| E188 | Contrato o método: origin | `origin` | 176 | `private async origin(identity: CognitiveIdentity, threadId: string, runId: string) {` |
| E189 | Contrato o método: job | `job` | 183 | `private async job(identity: CognitiveIdentity, jobId: string) {` |
| E190 | Contrato o método: ficha | `brief` | 192 | `private async brief(identity: CognitiveIdentity, assignee: InterlocutorRef, instruction: string, origin: NonNullable<SlowInput["origin"]>): Promise<Pick<SlowInput, "prompt" ¦ "evid` |

## engine/transversal/errands/index.ts

Archivo: `apps/server/src/engine/transversal/errands/index.ts`. Blob: `5d4a8ba17447622542fb6af9999c03f496e9c742`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| E191 | Contrato o método: entrada | `Input` | 13 | `type Input = Parameters<ErrandService["propose"]>[1];` |
| E192 | Contrato o método: encargo job | `ErrandJob` | 14 | `export interface ErrandJob { id: string; state: string; result: { title: string; body: string; proposals: number } ¦ null }` |
| E193 | Contrato o método: encargo dependencies | `ErrandDependencies` | 15 | `export interface ErrandDependencies {` |
| E194 | Invariante o configuración: denegado | `DENIED` | 40 | `const REFUSED = new Set(["DENIED", "EVIDENCE_DENIED", "EVIDENCE_REVOKED", "SLOW_ORIGIN_DENIED", "REVOKED", "UNRESOLVABLE_EVIDENCE", "IDEMPOTENCY_CONFLICT"]);` |
| E195 | Invariante o configuración: evidence denegado | `EVIDENCE_DENIED` | 40 | `const REFUSED = new Set(["DENIED", "EVIDENCE_DENIED", "EVIDENCE_REVOKED", "SLOW_ORIGIN_DENIED", "REVOKED", "UNRESOLVABLE_EVIDENCE", "IDEMPOTENCY_CONFLICT"]);` |
| E196 | Invariante o configuración: evidence revoked | `EVIDENCE_REVOKED` | 40 | `const REFUSED = new Set(["DENIED", "EVIDENCE_DENIED", "EVIDENCE_REVOKED", "SLOW_ORIGIN_DENIED", "REVOKED", "UNRESOLVABLE_EVIDENCE", "IDEMPOTENCY_CONFLICT"]);` |
| E197 | Invariante o configuración: slow origin denegado | `SLOW_ORIGIN_DENIED` | 40 | `const REFUSED = new Set(["DENIED", "EVIDENCE_DENIED", "EVIDENCE_REVOKED", "SLOW_ORIGIN_DENIED", "REVOKED", "UNRESOLVABLE_EVIDENCE", "IDEMPOTENCY_CONFLICT"]);` |
| E198 | Invariante o configuración: revoked | `REVOKED` | 40 | `const REFUSED = new Set(["DENIED", "EVIDENCE_DENIED", "EVIDENCE_REVOKED", "SLOW_ORIGIN_DENIED", "REVOKED", "UNRESOLVABLE_EVIDENCE", "IDEMPOTENCY_CONFLICT"]);` |
| E199 | Invariante o configuración: unresolvable evidence | `UNRESOLVABLE_EVIDENCE` | 40 | `const REFUSED = new Set(["DENIED", "EVIDENCE_DENIED", "EVIDENCE_REVOKED", "SLOW_ORIGIN_DENIED", "REVOKED", "UNRESOLVABLE_EVIDENCE", "IDEMPOTENCY_CONFLICT"]);` |
| E200 | Invariante o configuración: idempotency conflict | `IDEMPOTENCY_CONFLICT` | 40 | `const REFUSED = new Set(["DENIED", "EVIDENCE_DENIED", "EVIDENCE_REVOKED", "SLOW_ORIGIN_DENIED", "REVOKED", "UNRESOLVABLE_EVIDENCE", "IDEMPOTENCY_CONFLICT"]);` |
| E201 | Contrato o método: transversal encargo service | `TransversalErrandService` | 43 | `export class TransversalErrandService implements ErrandService {` |
| E202 | Contrato o método: propose | `propose` | 46 | `async propose(raw: CognitiveIdentity, input: Input): Promise<Errand> {` |
| E203 | Invariante o configuración: encargo origin denegado | `ERRAND_ORIGIN_DENIED` | 48 | `if (identity.actorId !== identity.owner ¦¦ identity.purpose !== "chat") throw Error("ERRAND_ORIGIN_DENIED");` |
| E204 | Contrato o método: leer | `read` | 63 | `async read(identity: CognitiveIdentity, errandId: string) { return this.d.storage.read(cognitiveIdentitySchema.parse(identity), errandId); }` |
| E205 | Contrato o método: listar for thread | `listForThread` | 64 | `async listForThread(identity: CognitiveIdentity, threadId: string) { return this.d.storage.listForThread(cognitiveIdentitySchema.parse(identity), threadId); }` |
| E206 | Contrato o método: advance | `advance` | 67 | `async advance(tenantId: string, limit = 20): Promise<number> {` |
| E207 | Invariante o configuración: encargo stale estado | `ERRAND_STALE_STATE` | 74 | `} catch (error) { if (!(error instanceof Error && error.message === "ERRAND_STALE_STATE")) errors.push(error); }` |
| E208 | Invariante o configuración: transversal encargos incomplete | `TRANSVERSAL_ERRANDS_INCOMPLETE` | 76 | `if (errors.length) throw new AggregateError(errors, "TRANSVERSAL_ERRANDS_INCOMPLETE");` |
| E209 | Contrato o método: paso | `step` | 79 | `private async step(identity: CognitiveIdentity, errand: Errand): Promise<boolean> {` |
| E210 | Contrato o método: close | `close` | 113 | `private async close(identity: CognitiveIdentity, errand: Errand, receiptId: string ¦ null, state: "completed" ¦ "failed" ¦ "cancelled" ¦ "denied", text: string, extra = ""): Promis` |
| E211 | Contrato o método: tell | `tell` | 124 | `private async tell(identity: CognitiveIdentity, errand: Errand): Promise<Errand> {` |
| E212 | Invariante o configuración: encargo assignee | `ERRAND_ASSIGNEE` | 125 | `if (errand.assignee.kind !== "human") throw Error("ERRAND_ASSIGNEE");` |
| E213 | Invariante o configuración: encargo message ámbito | `ERRAND_MESSAGE_SCOPE` | 127 | `if (message.tenantId !== identity.tenantId ¦¦ message.fromActorId !== identity.actorId ¦¦ message.toActorId !== errand.assignee.actorId) throw Error("ERRAND_MESSAGE_SCOPE");` |
| E214 | Contrato o método: change | `change` | 130 | `private async change(identity: CognitiveIdentity, previous: Errand, patch: Partial<Pick<Errand, "state" ¦ "receiptId">>): Promise<Errand> {` |
| E215 | Invariante o configuración: encargo illegal transition | `ERRAND_ILLEGAL_TRANSITION` | 131 | `if (patch.state && !NEXT[previous.state].includes(patch.state)) throw Error("ERRAND_ILLEGAL_TRANSITION");` |
| E216 | Invariante o configuración: encargo recibo requerido | `ERRAND_RECEIPT_REQUIRED` | 132 | `if (patch.state === "completed" && !patch.receiptId) throw Error("ERRAND_RECEIPT_REQUIRED");` |