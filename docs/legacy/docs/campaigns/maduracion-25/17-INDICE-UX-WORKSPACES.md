# Índice UX y workspaces

181 entradas de 18 archivos. Extracción estática de símbolos y estados, títulos de búsqueda por descomposición léxica, pendientes de traducción semántica completa. No certifica funcionamiento. Archivos no recuperados: ninguno. Tests NOT_RUN. Sin modificaciones de código.

## apps/web/src/components/ChatPanel.tsx

Blob: `bcb10883712f61d41beef7dfb9b2c073d8acad63`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U1 | Componente, contrato o función: upload for chat | `uploadForChat` | 21 | `async function uploadForChat(file: File): Promise<ChatAttachment> {` |
| U2 | Componente, contrato o función: chat state | `ChatState` | 26 | `interface ChatState {` |
| U3 | Componente, contrato o función: props | `Props` | 45 | `interface Props {` |
| U4 | Componente, contrato o función: greeting for | `greetingFor` | 51 | `function greetingFor(name?: string): string {` |
| U5 | Componente, contrato o función: chat panel | `ChatPanel` | 88 | `export default function ChatPanel({ chat, userName }: Props) {` |
| U6 | Estado de interfaz: seed | `seed` | 89 | `const [seed, setSeed] = useState("");` |

## apps/web/src/components/SidebarV2.tsx

Blob: `134b4b965446f00ccb48d03fa1e52318fb228fb1`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U7 | Componente, contrato o función: app view | `AppView` | 40 | `export type AppView = "today" ¦ "chat" ¦ "tasks" ¦ "documents" ¦ "projects" ¦ "control-center" ¦ "memory" ¦ "users" ¦ "team" ¦ "workspace" ¦ "centro-mando" ¦ "w` |
| U8 | Componente, contrato o función: props | `Props` | 42 | `interface Props {` |
| U9 | Componente, contrato o función: nav entry | `NavEntry` | 93 | `type NavEntry = { id: AppView; label: string; icon: typeof MessageSquareText };` |
| U10 | Componente, contrato o función: measure chats max | `measureChatsMax` | 101 | `function measureChatsMax(top: HTMLElement, panel: HTMLElement) {` |
| U11 | Componente, contrato o función: read pinned threads | `readPinnedThreads` | 110 | `function readPinnedThreads(): string[] {` |
| U12 | Componente, contrato o función: read chat order | `readChatOrder` | 119 | `function readChatOrder(): string[] {` |
| U13 | Componente, contrato o función: sidebar v2 | `SidebarV2` | 150 | `export default function SidebarV2({` |
| U14 | Estado de interfaz: chats over | `chatsOver` | 195 | `const [chatsOver, setChatsOver] = useState(false);` |
| U15 | Estado de interfaz: pinned | `pinned` | 209 | `const [pinned, setPinned] = useState<string[]>(() => readPinnedThreads());` |
| U16 | Estado de interfaz: chat order | `chatOrder` | 210 | `const [chatOrder, setChatOrder] = useState<string[]>(() => readChatOrder());` |
| U17 | Componente, contrato o función: toggle pin | `togglePin` | 221 | `const togglePin = (id: string) =>` |
| U18 | Componente, contrato o función: save chat order | `saveChatOrder` | 224 | `const saveChatOrder = (ids: string[]) => {` |
| U19 | Componente, contrato o función: reorder chats | `reorderChats` | 235 | `const reorderChats = (ids: string[]) => {` |
| U20 | Componente, contrato o función: move chat to top | `moveChatToTop` | 244 | `const moveChatToTop = (id: string) => {` |
| U21 | Componente, contrato o función: chat rank | `chatRank` | 250 | `const chatRank = (id: string) => {` |
| U22 | Componente, contrato o función: pin rank | `pinRank` | 254 | `const pinRank = (id: string) => {` |
| U23 | Estado de interfaz: rail tip | `railTip` | 287 | `const [railTip, setRailTip] = useState<{ label: string; x: number; y: number } ¦ null>(null);` |
| U24 | Componente, contrato o función: show tip | `showTip` | 288 | `const showTip = (label: string) => (event: MouseEvent<HTMLElement>) => {` |
| U25 | Componente, contrato o función: hide tip | `hideTip` | 293 | `const hideTip = () => setRailTip(null);` |
| U26 | Componente, contrato o función: pin tip | `pinTip` | 297 | `const pinTip = (label: string, el: HTMLElement) => {` |
| U27 | Componente, contrato o función: open from rail | `openFromRail` | 303 | `const openFromRail = (id: AppView) => {` |

## apps/web/src/components/TopBarV2.tsx

Blob: `7d9eb21798b4d9f640ff82dd83f4acfd0b2a959f`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U28 | Componente, contrato o función: props | `Props` | 6 | `interface Props {` |
| U29 | Componente, contrato o función: top bar v2 | `TopBarV2` | 25 | `export default function TopBarV2({` |
| U30 | Estado de interfaz: open | `open` | 38 | `const [open, setOpen] = useState(false);` |
| U31 | Estado de interfaz: switching | `switching` | 39 | `const [switching, setSwitching] = useState<string ¦ null>(null);` |
| U32 | Estado de interfaz: switch error | `switchError` | 40 | `const [switchError, setSwitchError] = useState<string ¦ null>(null);` |
| U33 | Componente, contrato o función: close | `close` | 45 | `const close = (event: MouseEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };` |
| U34 | Componente, contrato o función: escape | `escape` | 46 | `const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };` |
| U35 | Componente, contrato o función: choose | `choose` | 51 | `const choose = async (tenantId: string) => {` |

## apps/web/src/components/CommandPalette.tsx

Blob: `b2d707e6ada35caa514f9ce3e3832d389dc22eef`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U36 | Componente, contrato o función: props | `Props` | 11 | `interface Props {` |
| U37 | Componente, contrato o función: option | `Option` | 18 | `interface Option {` |
| U38 | Componente, contrato o función: command palette | `CommandPalette` | 26 | `export default function CommandPalette({ open, onClose, onSelectView, onNewChat }: Props) {` |
| U39 | Componente, contrato o función: scoped palette | `ScopedPalette` | 30 | `function ScopedPalette({open,onClose,onSelectView,onNewChat}:Props){` |
| U40 | Estado de interfaz: query | `query` | 32 | `const [query, setQuery] = useState("");` |
| U41 | Estado de interfaz: search state | `searchState` | 33 | `const [searchState,setSearchState]=useState<"idle"¦"loading"¦"ready"¦"failed">("idle");` |
| U42 | Estado de interfaz: found | `found` | 36 | `const [found, setFound] = useState<{ q: string; hits: ReturnType<typeof validateHits> }>({ q: "", hits: [] });` |
| U43 | Componente, contrato o función: handle cancel | `handleCancel` | 54 | `const handleCancel = (e: Event) => {` |
| U44 | Componente, contrato o función: close | `close` | 62 | `const close = () => {` |
| U45 | Componente, contrato o función: can navigate | `canNavigate` | 127 | `const canNavigate=(view:AppView)=>session.isCurrent()&&(isSyntheticWorkspace()¦¦isSpaceConnected(view)¦¦isPilotSpace(view,isRealSession(session.session),import.` |

## apps/web/src/components/ApprovalModal.tsx

Blob: `de39270df7aa4b42c6f595f079eec71ce7e11b32`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U46 | Componente, contrato o función: props | `Props` | 10 | `interface Props {` |
| U47 | Componente, contrato o función: approval modal | `ApprovalModal` | 16 | `export default function ApprovalModal({ taskId, onClose, onChanged }: Props) {` |
| U48 | Estado de interfaz: active | `active` | 18 | `const [active, setActive] = useState(session.isCurrent);` |
| U49 | Componente, contrato o función: invalidate | `invalidate` | 20 | `const invalidate = () => { if (!session.isCurrent()) { setActive(false); setAction(null); setReconcileNote(""); } };` |
| U50 | Estado de interfaz: action | `action` | 25 | `const [action, setAction] = useState<ActionProposal ¦ null>(null);` |
| U51 | Estado de interfaz: error | `error` | 26 | `const [error, setError] = useState<string ¦ null>(null);` |
| U52 | Estado de interfaz: busy | `busy` | 27 | `const [busy, setBusy] = useState(false);` |
| U53 | Estado de interfaz: reconcile note | `reconcileNote` | 30 | `const [reconcileNote, setReconcileNote] = useState("");` |
| U54 | Componente, contrato o función: decide | `decide` | 62 | `const decide = async (decision: "approve" ¦ "deny") => {` |
| U55 | Componente, contrato o función: reconcile | `reconcile` | 80 | `const reconcile = async (outcome: "executed" ¦ "not_executed") => {` |

## apps/web/src/components/MessageList.tsx

Blob: `b7ea58d716b66dcdb5d94bd30fdbf62aeff072b5`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U56 | Componente, contrato o función: props | `Props` | 11 | `interface Props {` |
| U57 | Componente, contrato o función: message list | `MessageList` | 27 | `export default function MessageList({ responseRevisions, onEdit, messages, streaming, streamBuf, tools, onQuickAction, beforeMessages, afterMessage }: Props) {` |

## apps/web/src/components/MessageBubble.tsx

Blob: `71001d5f86ca34c9016ba49990e914aa98bcf30c`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U58 | Componente, contrato o función: props | `Props` | 14 | `interface Props {` |
| U59 | Componente, contrato o función: message bubble | `MessageBubble` | 23 | `function MessageBubble({ revision, onEdit, message, onQuickAction }: Props) {` |
| U60 | Estado de interfaz: copied | `copied` | 26 | `const [copied, setCopied] = useState(false);` |
| U61 | Componente, contrato o función: copy | `copy` | 29 | `const copy = async () => {` |

## apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx

Blob: `994d09a8c230737182e1dcba60eb9d6bd8270187`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U62 | Componente, contrato o función: props | `Props` | 12 | `interface Props {` |
| U63 | Componente, contrato o función: speech recognition like | `SpeechRecognitionLike` | 25 | `interface SpeechRecognitionLike {` |
| U64 | Componente, contrato o función: speech window | `SpeechWindow` | 41 | `interface SpeechWindow extends Window {` |
| U65 | Componente, contrato o función: chat composer ux | `ChatComposerUX` | 46 | `export default function ChatComposerUX({ onSend, onCancel, streaming, sendDisabled = false, threadId = null, seed, onSeedConsumed, upload, onDelegateCode }: Pro` |
| U66 | Estado de interfaz: delegating | `delegating` | 47 | `const [delegating, setDelegating] = useState(false);` |
| U67 | Estado de interfaz: value | `value` | 48 | `const [value, setValue] = useState("");` |
| U68 | Estado de interfaz: listening | `listening` | 49 | `const [listening, setListening] = useState(false);` |
| U69 | Estado de interfaz: voice error | `voiceError` | 50 | `const [voiceError, setVoiceError] = useState<string ¦ null>(null);` |
| U70 | Componente, contrato o función: end voice | `endVoice` | 83 | `const endVoice = () => {` |
| U71 | Componente, contrato o función: deliver | `deliver` | 92 | `const deliver = () => {` |
| U72 | Componente, contrato o función: submit | `submit` | 101 | `const submit = () => {` |
| U73 | Componente, contrato o función: start voice | `startVoice` | 109 | `const startVoice = () => {` |
| U74 | Componente, contrato o función: delegate | `delegate` | 168 | `const delegate = async () => {` |

## apps/web/src/api/chat.ts

Blob: `4c4c640de78a33c47b84776093de6c1cb4221f26`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U75 | Componente, contrato o función: workspace reference hint | `WorkspaceReferenceHint` | 14 | `export type WorkspaceReferenceHint = {workspaceId: string; viewId: string; entityId?: string};` |
| U76 | Componente, contrato o función: run input | `RunInput` | 16 | `export interface RunInput {` |
| U77 | Componente, contrato o función: stream chat | `streamChat` | 34 | `export async function streamChat(` |
| U78 | Componente, contrato o función: stream for session | `streamForSession` | 60 | `async function streamForSession(` |

## apps/web/src/api/chat-navigation.ts

Blob: `5cbe50bfe91056a2bb10271ef07337caed38e9d8`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U79 | Componente, contrato o función: chat navigation context | `ChatNavigationContext` | 3 | `export interface ChatNavigationContext {` |
| U80 | Componente, contrato o función: snapshot chat navigation | `snapshotChatNavigation` | 12 | `export function snapshotChatNavigation(context: ChatNavigationContext): ChatNavigationContext {` |

## apps/web/src/workspaces/registry.ts

Blob: `bef42a288b38641d754c51560468fa00b609e08c`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U81 | Componente, contrato o función: workspace family | `WorkspaceFamily` | 3 | `export type WorkspaceFamily =` |
| U82 | Componente, contrato o función: workspace frontend entry | `WorkspaceFrontendEntry` | 14 | `export interface WorkspaceFrontendEntry {` |
| U83 | Componente, contrato o función: workspace entries | `WORKSPACE_ENTRIES` | 22 | `export const WORKSPACE_ENTRIES: readonly WorkspaceFrontendEntry[] = [` |
| U84 | Componente, contrato o función: get workspace | `getWorkspace` | 60 | `export function getWorkspace(id: string): WorkspaceFrontendEntry ¦ undefined {` |
| U85 | Componente, contrato o función: list by family | `listByFamily` | 64 | `export function listByFamily(family: WorkspaceFamily): readonly WorkspaceFrontendEntry[] {` |

## apps/web/src/workspaces/documents-explorer/LiveDocumentsExplorer.tsx

Blob: `50291b006da1f21531522212e93204bec5d9d72d`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U86 | Componente, contrato o función: live documents explorer | `LiveDocumentsExplorer` | 12 | `export default function LiveDocumentsExplorer(){` |
| U87 | Componente, contrato o función: scoped documents | `ScopedDocuments` | 16 | `function ScopedDocuments(){` |
| U88 | Estado de interfaz: request | `request` | 18 | `const [request,setRequest]=useState<{cursor:DocumentCursor¦null;revision:number}>({cursor:null,revision:0});` |
| U89 | Estado de interfaz: state | `state` | 19 | `const [state,setState]=useState<"loading"¦"ready"¦"error">("loading"),[error,setError]=useState("");` |
| U90 | Estado de interfaz: scope | `scope` | 20 | `const [scope,setScope]=useState("Inicio"),[query,setQuery]=useState(""),[format,setFormat]=useState(""),[sort,setSort]=useState<"recent"¦"name"¦"size">("recent"` |
| U91 | Estado de interfaz: loaded | `loaded` | 35 | `const [loaded,setLoaded]=useState<{key:string;content:Read<DocumentContent>}¦null>(null);` |
| U92 | Componente, contrato o función: active | `active` | 43 | `const active=()=>!controller.signal.aborted&&session.isCurrent();` |
| U93 | Componente, contrato o función: refresh | `refresh` | 53 | `const refresh=()=>{setRows([]);setSelected(null);setCursor(null);setState("loading");setRequest(old=>({cursor:null,revision:old.revision+1}));};` |
| U94 | Componente, contrato o función: nav | `nav` | 57 | `const nav=()=>scopes.map(([label,Icon])=><button key={label} aria-current={scope===label?"page":undefined} onClick={()=>{setScope(label);setSelected(null);if(la` |

## apps/web/src/workspaces/documents-explorer/DocumentsExplorer.tsx

Blob: `9909977883f92d8b60ce1c5319a0e54175a083aa`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U95 | Componente, contrato o función: documents explorer | `DocumentsExplorer` | 13 | `export default function DocumentsExplorer(){const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);return isSynthe` |
| U96 | Componente, contrato o función: demo documents | `DemoDocuments` | 14 | `function DemoDocuments(){` |
| U97 | Estado de interfaz: panel | `panel` | 16 | `const [panel,setPanel]=useState<"filters"¦"new"¦"actions"¦"upload"¦null>(null),[name,setName]=useState(""),[target,setTarget]=useState<string¦null>(null);` |
| U98 | Estado de interfaz: expanded | `expanded` | 17 | `const [expanded,setExpanded]=useState<string[]>([]),[checked,setChecked]=useState<string[]>([]),[destination,setDestination]=useState("f0");` |
| U99 | Estado de interfaz: closing | `closing` | 19 | `const [closing,setClosing]=useState(false);` |
| U100 | Componente, contrato o función: close | `close` | 21 | `const close=()=>{if(closing)return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setPanel(null);e.setPreview(null);return;}setClosing(true);` |

## apps/web/src/product/documents/projection.ts

Blob: `9d7f35289b50b61748b6788681c7e1c214a8d253`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U101 | Componente, contrato o función: project document | `projectDocument` | 3 | `export function projectDocument(row:DocumentRow):DocumentItem{` |

## apps/web/src/workspaces/knowledge-v1/KnowledgeWorkspace.tsx

Blob: `61111291fa3b257a8437862884bd32c0eed7cb88`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U102 | Componente, contrato o función: nav icon | `NavIcon` | 19 | `function NavIcon({name}:{name:string}){` |
| U103 | Componente, contrato o función: app nav view | `AppNavView` | 31 | `type AppNavView="today"¦"apps"¦"documents"¦"projects"¦"team"¦"formation";` |
| U104 | Componente, contrato o función: knowledge workspace | `KnowledgeWorkspace` | 32 | `export default function KnowledgeWorkspace(_props:{onNavigate?:(view:AppNavView)=>void}={}){return isSyntheticWorkspace()?<DemoKnowledge/>:<KnowledgeHome/>;}` |
| U105 | Componente, contrato o función: knowledge tab | `KnowledgeTab` | 35 | `type KnowledgeTab=(typeof KNOWLEDGE_TABS)[number][0];` |
| U106 | Componente, contrato o función: knowledge home | `KnowledgeHome` | 36 | `function KnowledgeHome(){` |
| U107 | Estado de interfaz: tab | `tab` | 37 | `const [tab,setTab]=useState<KnowledgeTab>(()=>{const v=localStorage.getItem("agntia_kw_tab");return v==="buscar"¦¦v==="memoria"?v:"mediateca";});` |
| U108 | Componente, contrato o función: demo knowledge | `DemoKnowledge` | 44 | `function DemoKnowledge(){` |
| U109 | Estado de interfaz: pages | `pages` | 45 | `const [pages,setPages]=useState(initial),[id,setId]=useState("home"),[open,setOpen]=useState(true),[width,setWidth]=useState(70),[expanded,setExpanded]=useState` |
| U110 | Componente, contrato o función: go | `go` | 49 | `const go=(next:string)=>{if(next!==id)setHistory(xs=>[...xs,id]);setId(next);setEditingHome(false);setMenu(false);setView("page");setQuery("");setOpen(false);};` |
| U111 | Componente, contrato o función: update | `update` | 50 | `const update=(patch:Partial<Page>)=>setPages(xs=>xs.map(p=>p.id===page.id?{...p,...patch}:p));` |
| U112 | Componente, contrato o función: add | `add` | 51 | `const add=(kind:Block["kind"])=>{update({blocks:[...page.blocks,{id:crypto.randomUUID(),kind,text:kind==="heading"?"Nuevo encabezado":""}]});setMenu(false);};` |
| U113 | Componente, contrato o función: create | `create` | 52 | `const create=()=>{const next=crypto.randomUUID();setPages(xs=>[...xs,{id:next,parent:page.id,title:"Nueva página",author:"Equipo",blocks:[]}]);setExpanded(xs=>[` |
| U114 | Componente, contrato o función: toggle favorite | `toggleFavorite` | 59 | `const toggleFavorite=(target:string)=>setFavorites(xs=>xs.includes(target)?xs.filter(x=>x!==target):[...xs,target]);` |

## apps/web/src/workspaces/agenda-v1/AgendaWorkspace.tsx

Blob: `be80e2ba98875f7f037e92769f9d426e747bbdd6`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U115 | Componente, contrato o función: tab | `Tab` | 14 | `type Tab = "semana" ¦ "pendientes";` |
| U116 | Componente, contrato o función: message of | `messageOf` | 15 | `const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : "No se ha podido completar. Inténtalo otra vez.");` |
| U117 | Componente, contrato o función: new id | `newId` | 16 | `export function newId(): string {` |
| U118 | Componente, contrato o función: face | `Face` | 24 | `export function Face({ person, size = 40 }: { person: Person; size?: number }) {` |
| U119 | Componente, contrato o función: task | `Task` | 32 | `function Task({ entry, showFace, busy, onOpen, onToggle, showDay }: { entry: Entry; showFace: boolean; busy: boolean; onOpen: () => void; onToggle: () => void; ` |
| U120 | Componente, contrato o función: agenda workspace | `AgendaWorkspace` | 49 | `export default function AgendaWorkspace(props: { onTalk: (person: string) => void }) {` |
| U121 | Componente, contrato o función: agenda | `Agenda` | 54 | `function Agenda({ onTalk }: { onTalk: (person: string) => void }) {` |
| U122 | Estado de interfaz: today | `today` | 55 | `const [today, setToday] = useState(() => keyOf(new Date()));` |
| U123 | Estado de interfaz: day | `day` | 56 | `const [day, setDay] = useState(today);` |
| U124 | Estado de interfaz: person | `person` | 57 | `const [person, setPerson] = useState<PersonId ¦ null>(null);` |
| U125 | Estado de interfaz: tab | `tab` | 58 | `const [tab, setTab] = useState<Tab>("semana");` |
| U126 | Estado de interfaz: data | `data` | 59 | `const [data, setData] = useState<AgendaWeek ¦ null>(null);` |
| U127 | Estado de interfaz: failed | `failed` | 60 | `const [failed, setFailed] = useState("");` |
| U128 | Estado de interfaz: notice | `notice` | 61 | `const [notice, setNotice] = useState("");` |
| U129 | Estado de interfaz: busy | `busy` | 62 | `const [busy, setBusy] = useState<string ¦ null>(null);` |
| U130 | Estado de interfaz: sheet | `sheet` | 63 | `const [sheet, setSheet] = useState<{ draft: AgendaDraft; item?: AgendaItem; date: string } ¦ null>(null);` |
| U131 | Estado de interfaz: file | `file` | 64 | `const [file, setFile] = useState(false);` |
| U132 | Componente, contrato o función: alive | `alive` | 66 | `const alive = useRef(true);` |
| U133 | Componente, contrato o función: days | `days` | 68 | `const days = useMemo(() => weekFrom(monday), [monday]);` |
| U134 | Componente, contrato o función: load | `load` | 72 | `const load = useCallback(async (signal?: AbortSignal) => {` |
| U135 | Componente, contrato o función: change | `change` | 81 | `const change = (apply: () => void) => withSceneTransition(() => flushSync(apply), body.current);` |
| U136 | Componente, contrato o función: put | `put` | 82 | `const put = (item: AgendaItem) => setData((d) => d && { ...d, items: [...d.items.filter((i) => i.id !== item.id), item] });` |
| U137 | Componente, contrato o función: all | `all` | 84 | `const all = useMemo(() => (data ? entriesFor(data.items, data.routines, days, null) : []), [data, days]);` |
| U138 | Componente, contrato o función: toggle | `toggle` | 93 | `async function toggle(entry: Entry) {` |
| U139 | Componente, contrato o función: prepare | `prepare` | 100 | `async function prepare() {` |
| U140 | Componente, contrato o función: add | `add` | 107 | `const add = (date = day) => setSheet({ date, draft: { id: newId(), person: person ?? "laia", title: "", date, time: "10:00", minutes: 60, category: "", priority` |
| U141 | Componente, contrato o función: open | `open` | 108 | `const open = (entry: Entry) => {` |
| U142 | Componente, contrato o función: save | `save` | 112 | `async function save(draft: AgendaDraft) {` |
| U143 | Componente, contrato o función: row | `row` | 117 | `const row = (e: Entry, showDay = false) => <Task key={e.key} entry={e} showFace={!person} showDay={showDay} busy={busy !== null} onOpen={() => open(e)} onToggle` |

## apps/web/src/workspaces/tasks-automations-v1/TasksAutomationsWorkspace.tsx

Blob: `fd668e379704554be83971fb77bbf3c97acdbe6a`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U144 | Componente, contrato o función: tasks automations workspace | `TasksAutomationsWorkspace` | 9 | `export default function TasksAutomationsWorkspace(){const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);return ` |
| U145 | Componente, contrato o función: live tasks | `LiveTasks` | 10 | `function LiveTasks(){const [mode,setMode]=useState<"tasks"¦"automation">("tasks");return <main className="ta-root"><header><small>MI EMPRESA / OPERACIONES</smal` |
| U146 | Componente, contrato o función: demo tasks | `DemoTasks` | 11 | `function DemoTasks(){const [mode,setMode]=useState<"tasks"¦"automation">("tasks");return <main className="ta-root"><header><small>MI EMPRESA / OPERACIONES · DEM` |

## apps/web/src/workspaces/company-v2/CompanyNotebook.tsx

Blob: `a82d57d7596586c6c1779f99564b0dd905e7a4d0`.

| ID | Concepto / pista léxica | Símbolo | Línea | Evidencia |
|---|---|---|---:|---|
| U147 | Componente, contrato o función: company notebook props | `CompanyNotebookProps` | 22 | `export interface CompanyNotebookProps {` |
| U148 | Componente, contrato o función: company notebook | `CompanyNotebook` | 46 | `export default function CompanyNotebook(props:CompanyNotebookProps) {` |
| U149 | Componente, contrato o función: scoped notebook | `ScopedNotebook` | 50 | `function ScopedNotebook({onClose,chat,tenantLabel,actorId,onOpenFullChat,onOpenSettings,onOpenWorkspaces,threads,activeThreadId,onSelectThread,onNewThread}:Comp` |
| U150 | Estado de interfaz: category id | `categoryId` | 54 | `const [categoryId,setCategoryId]=useState(companyCategories[0].id);` |
| U151 | Estado de interfaz: selection | `selection` | 55 | `const [selection,setSelection]=useState<Record<string,string>>({});` |
| U152 | Estado de interfaz: pages | `pages` | 57 | `const [pages,setPages]=useState<Record<string,PageHistory>>({});` |
| U153 | Estado de interfaz: saved | `saved` | 58 | `const [saved,setSaved]=useState<Record<string,{version:number;signature:string}>>({});` |
| U154 | Estado de interfaz: errors | `errors` | 59 | `const [errors,setErrors]=useState<Record<string,string>>({});` |
| U155 | Estado de interfaz: busy | `busy` | 60 | `const [busy,setBusy]=useState<Record<string,boolean>>({});` |
| U156 | Componente, contrato o función: inflight | `inflight` | 61 | `const inflight=useRef(new Set<string>());` |
| U157 | Estado de interfaz: retry | `retry` | 62 | `const [retry,setRetry]=useState(0);` |
| U158 | Estado de interfaz: initializing | `initializing` | 63 | `const [initializing,setInitializing]=useState(false);` |
| U159 | Estado de interfaz: initialization message | `initializationMessage` | 64 | `const [initializationMessage,setInitializationMessage]=useState("");` |
| U160 | Componente, contrato o función: initialization lock | `initializationLock` | 65 | `const initializationLock=useRef(false);` |
| U161 | Estado de interfaz: conflicts | `conflicts` | 66 | `const [conflicts,setConflicts]=useState<Record<string,boolean>>({});` |
| U162 | Estado de interfaz: recovering | `recovering` | 67 | `const [recovering,setRecovering]=useState<Record<string,boolean>>({});` |
| U163 | Estado de interfaz: dictation target | `dictationTarget` | 69 | `const [dictationTarget,setDictationTarget]=useState<DictationTarget¦null>(null);` |
| U164 | Estado de interfaz: rail | `rail` | 70 | `const [rail,setRail]=useState(false);` |
| U165 | Estado de interfaz: active panel | `activePanel` | 71 | `const [activePanel,setActivePanel]=useState<"exercises"¦"chats">("chats");` |
| U166 | Componente, contrato o función: close rail | `closeRail` | 75 | `const closeRail=()=>{setRail(false);requestAnimationFrame(()=>menuButton.current?.focus({preventScroll:true}));};` |
| U167 | Estado de interfaz: chat open | `chatOpen` | 78 | `const [chatOpen,setChatOpen]=useState(()=>!mobile);` |
| U168 | Estado de interfaz: example id | `exampleId` | 79 | `const [exampleId,setExampleId]=useState<string¦null>(null);` |
| U169 | Estado de interfaz: known | `known` | 102 | `const [known,setKnown]=useState<Record<string,number>>({});` |
| U170 | Componente, contrato o función: check | `check` | 107 | `const check=()=>readTeamKnowledge(c.signal).then(r=>{if(session.isCurrent())setKnown(Object.fromEntries(r.exercises.map(e=>[e.id,e.version])));}).catch(()=>{});` |
| U171 | Componente, contrato o función: save | `save` | 111 | `const save=async(pageId:string)=>{` |
| U172 | Componente, contrato o función: copy draft | `copyDraft` | 128 | `const copyDraft=()=>{` |
| U173 | Componente, contrato o función: recover | `recover` | 135 | `const recover=async()=>{` |
| U174 | Componente, contrato o función: warn | `warn` | 158 | `const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};` |
| U175 | Componente, contrato o función: initialize | `initialize` | 161 | `const initialize=async()=>{` |
| U176 | Componente, contrato o función: update history | `updateHistory` | 172 | `const updateHistory=(fn:(h:PageHistory)=>PageHistory)=>{` |
| U177 | Componente, contrato o función: edit page | `editPage` | 177 | `const editPage=(page:NotebookPage)=>updateHistory(h=>commitPage(h,page));` |
| U178 | Componente, contrato o función: insert voice | `insertVoice` | 179 | `const insertVoice=(destination:DictationTarget,text:string)=>{` |
| U179 | Componente, contrato o función: leave | `leave` | 188 | `const leave=(action:()=>void)=>{if(!unsaved¦¦window.confirm("Hay cambios sin guardar. ¿Salir y perder los borradores pendientes?"))action();};` |
| U180 | Componente, contrato o función: escape | `escape` | 193 | `function escape(event:KeyboardEvent){` |
| U181 | Componente, contrato o función: select exercise | `selectExercise` | 202 | `const selectExercise=(id:string)=>{` |