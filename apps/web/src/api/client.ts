import { demoRequest } from "../demo/router";
import { DEMO_TOKEN, DEMO_TENANT_ID, isDemoToken } from "../demo/tenant";
import { txt, txtDato } from "../i18n";

export const demoEnabled = import.meta.env?.VITE_PUBLIC_DEMO !== "false";

export function isPersonalBrowser(): boolean {
  return import.meta.env?.DEV === true && typeof window !== "undefined" &&
    window.location.origin === "http://127.0.0.1:5173";
}

const AUTH_KEY = "agente_auth";
let sessionRevision = 0;
const sessionListeners = new Set<() => void>();

function notifySessionChange() {
  sessionRevision += 1;
  for (const listener of sessionListeners) listener();
}

// One listener per browser tab, not one revision increment per subscriber.
const observedWindows=new WeakSet<EventTarget>();
function observeStorage(){
  if(typeof window==="undefined"||observedWindows.has(window))return;
  observedWindows.add(window);
  window.addEventListener("storage",event=>{
    if(event.key===null||event.key===AUTH_KEY)notifySessionChange();
  });
}
observeStorage();
export function subscribeToSessionChanges(listener:()=>void){
  observeStorage();
  sessionListeners.add(listener);
  return ()=>{sessionListeners.delete(listener);};
}
export function getSessionRevision(){return sessionRevision;}
export interface AuthSession {
  token:string;
  mode:"sample"|"live";
  tenantId?:string;
  personal?:true;
}
export function captureSession(){
  observeStorage();
  const session=getSession(),revision=sessionRevision;
  const isCurrent=()=>{
    const current=getSession();
    return revision===sessionRevision&&current?.token===session?.token&&current?.mode===session?.mode&&current?.tenantId===session?.tenantId;
  };
  return {session,revision,isCurrent,assertCurrent(){
    if(!isCurrent())throw new ApiError(409,txt("La sesión cambió durante la consulta"));
  }};
}
function validTenant(value:unknown):value is string{
  return typeof value==="string"&&value.length>0&&value.length<=100&&value.trim()===value&&!value.includes(":")&&!/[\u0000-\u001f\u007f]/.test(value);
}
export function getSession():AuthSession|null{
  const raw=localStorage.getItem(AUTH_KEY);
  if(!raw)return null;
  try{
    const parsed=JSON.parse(raw);
    if(typeof parsed?.token!=="string"||!parsed.token||!["sample","live"].includes(parsed.mode))return null;
    const personal = parsed.personal === true && isPersonalBrowser() && !isDemoToken(parsed.token);
    if (!demoEnabled && (isDemoToken(parsed.token) || (parsed.mode !== "live" && !personal))) return null;
    if(isDemoToken(parsed.token))return parsed.mode==="sample"?{token:DEMO_TOKEN,mode:"sample",tenantId:DEMO_TENANT_ID}:null;
    return {token:parsed.token,mode:parsed.mode,...(validTenant(parsed.tenantId)?{tenantId:parsed.tenantId}:{}),...(personal?{personal:true as const}:{})};
  }catch{return null;}
}
export function setSession(session:AuthSession):void{
  const personal = session.personal === true && isPersonalBrowser() && !isDemoToken(session.token);
  if (!demoEnabled && (isDemoToken(session.token) || (session.mode !== "live" && !personal))) {
    throw new ApiError(403, txt("Este sitio requiere una sesión real."));
  }
  const tenantId=isDemoToken(session.token)?DEMO_TENANT_ID:session.tenantId;
  if(!session.token||!["sample","live"].includes(session.mode)||(isDemoToken(session.token)&&session.mode!=="sample")||
    (tenantId!==undefined&&!validTenant(tenantId)))throw new ApiError(409,txt("Sesión inválida"));
  localStorage.setItem(AUTH_KEY,JSON.stringify({token:session.token,mode:session.mode,...(tenantId?{tenantId}:{}),...(personal?{personal:true}:{})}));
  notifySessionChange();
}
/** Only call with tenant returned by authenticated server /me or login.
 * Never adopt a response header from a workspace as the selected company. */
export function bindSessionTenant(captured:ReturnType<typeof captureSession>,tenantId:unknown){
  captured.assertCurrent();
  const session=captured.session;
  if(!session)return;
  if(isDemoToken(session.token))return;
  if(!validTenant(tenantId)){
    if(session.tenantId)setSession({...session,tenantId:undefined});
    return;
  }
  if(session.tenantId!==tenantId)setSession({...session,tenantId});
}

/** El tenant demo se reconoce por su token: no hay otro estado que limpiar. */
export function isDemoSession(): boolean {
  return isDemoToken(getSession()?.token);
}

/** SESION_REAL_V1 - empresa resuelta y cuenta real, también en el modo personal del teléfono.
 * Solo decide qué se pide; quien autoriza cada lectura es el servidor. */
export function isRealSession(session: AuthSession | null | undefined): session is AuthSession & { tenantId: string } {
  return Boolean(session?.tenantId && !isDemoToken(session.token) && (session.mode === "live" || session.personal === true));
}

/** Fixtures solo en la sesion demo publica; una sesion real usa su empresa. */
export function isSyntheticWorkspace(): boolean {
  // CONNECTED_SPACES_V1 - lo sintetico lo decide la sesion, no el build: la
  // sesion demo publica usa fixtures del navegador; una sesion real usa la API
  // de su empresa. Los espacios sin capa de datos real no se pintan en sesion
  // real (lib/connected-spaces.ts), asi que no hay fixtures mezclados.
  return isDemoSession();
}

export function clearSession(): void {
  localStorage.removeItem(AUTH_KEY);
  notifySessionChange();
}

let unauthorizedHandler: (() => void) | null = null;

/** La app registra aqui como reaccionar a un 401 (cerrar sesion y volver al login). */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

/**
 * Invalida la sesion local y avisa a la app. Todo 401 deberia pasar por aqui: antes solo
 * apiFetch limpiaba el token, asi que un 401 en el stream de chat o en la subida de ficheros
 * dejaba la sesion muerta en localStorage sin que la UI lo supiera.
 */
export function handleUnauthorized(): void {
  clearSession();
  unauthorizedHandler?.();
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface FetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Only real authentication verification/logout may bypass presentation fixtures. */
  realAuth?: boolean;
  /** Explicit read-only WhatsApp pilot; never available to a synthetic session. */
  realWhatsAppRead?: boolean;
  /** Explicit access to the authenticated CODE bridge. */
  realCode?: boolean;
  documentRevision?: string;
}

/** ESPERA_REINICIO_V1 - un 502 o más que no viene en JSON no es de la app: lo pone Cloudflare mientras se reinicia al
 * publicar. Una lectura se repite sola durante unos 20 segundos; lo que cambia algo no se repite nunca. */
const RESTART_WAITS_MS = [1000, 2000, 4000, 6000, 8000];
export const isRestarting = (res: Response): boolean => res.status >= 502 && !(res.headers.get("content-type") ?? "").includes("application/json");
async function fetchPatiently(path: string, init: RequestInit, waits = RESTART_WAITS_MS): Promise<Response> {
  for (let i = 0; ; i++) {
    const res = await fetch(path, init);
    if (!isRestarting(res) || (init.method ?? "GET") !== "GET" || i >= waits.length) return res;
    await res.body?.cancel();
    await new Promise<void>((done) => {
      const end = () => { clearTimeout(timer); init.signal?.removeEventListener("abort", end); done(); };
      const timer = setTimeout(end, waits[i]);
      init.signal?.addEventListener("abort", end);
      if (init.signal?.aborted) end();
    });
    init.signal?.throwIfAborted();
  }
}

export async function apiFetch<T = unknown>(path: string, options: FetchOptions = {}): Promise<T> {
  // DEMO_TENANT_V1 - el tenant demo responde desde fixtures en el navegador.
  const { session, assertCurrent } = captureSession();
  // Authenticated API requests must remain same-origin, canonical and relative.
  if(!path.startsWith("/api/")||/[\\#\u0000-\u0020\u007f]/.test(path)||new URL(path,"http://local.invalid").pathname!==path.split("?")[0])throw new ApiError(400,txt("Ruta API inválida"));
  const { realAuth, realWhatsAppRead, realCode, documentRevision, ...requestOptions } = options;
  const binary=documentRevision!==undefined;
  if(binary&&(!/^[a-f0-9]{64}$/.test(documentRevision)||!/^\/api\/documents\/[a-f0-9-]{36}\/content\?revision=[a-f0-9]{64}$/.test(path)||new URL(path,"http://local.invalid").searchParams.get("revision")!==documentRevision||!isRealSession(session)||(options.method??"GET")!=="GET"))throw new ApiError(403,txt("Lectura documental no autorizada"));
  const authOnly = realAuth === true && (path === "/api/auth/me" && (options.method ?? "GET") === "GET" || path === "/api/auth/logout" && options.method === "POST");
  const waRead = realWhatsAppRead === true && (options.method ?? "GET") === "GET" &&
    /^\/api\/whatsapp\/(?:connection|(?:inbox|drafts)(?:\?cursor=[A-Za-z0-9_%.-]+)?)$/.test(path);
  if (realWhatsAppRead && (!waRead || !isRealSession(session))) {
    throw new ApiError(403, txt("Lectura real de WhatsApp no autorizada"));
  }
  const codeRoute = /^\/api\/code(?:\/|\?|$)/.test(path);
  const code = realCode === true && codeRoute && session?.mode === "live" && Boolean(session.tenantId) && !isDemoSession();
  if ((realCode || codeRoute) && !code) {
    throw new ApiError(403, txt("Acceso real a CODE no autorizado"));
  }
  const diagnostic = /^\/api\/(?:observer|cognition-v2)(?:\/|\?|$)/.test(path);
  if (diagnostic && (!session?.tenantId || isSyntheticWorkspace())) {
    throw new ApiError(403, txt("Diagnóstico real no disponible en demo"));
  }
  const operations = /^\/api\/operations(?:\/|\?|$)/.test(path);
  if (operations && !isRealSession(session)) {
    throw new ApiError(403, txt("Operación real no disponible"));
  }
  const scoped = operations || waRead || code || diagnostic || (!isDemoSession() && /^\/api\/(?:notifications|threads|projects|rag|sops\/learning|files|tasks|actions|company|analytics|whatsapp|portfolio|documents|chat-sop-catalog|agent-personas|agenda|correo|hojas|libro|patrimonio|archivos|fichas|drive|perfil|cuenta|profesionales|leads|calls|modelos)(?:\/|\?|$)/.test(path)) || (!isDemoSession() && /^\/api\/company(?:\/compilation-status)?(?:\?|$)/.test(path)) || (!isDemoSession() && /^\/api\/analytics\/overview(?:\?|$)/.test(path)) || /^\/api\/(?:workspaces(?:\/|\?|$)|views(?:\/|\?|$)|agent(?:\/|\?|$)|workspace(?:\?|$))/.test(path);
  const headers = new Headers(requestOptions.headers);
  options.signal?.throwIfAborted();
  const tenant = session?.tenantId;
  if (scoped) {
    const requested = headers.get("X-Tenant-Id");
    const queryTenants = new URL(path, "http://local.invalid").searchParams.getAll("tenantId");
    if ((requested !== null && requested !== tenant) || queryTenants.some(value=>value!==tenant)) {
      throw new ApiError(403, txt("Empresa solicitada no coincide con la sesión"));
    }
  }
  if (isDemoSession() || (isSyntheticWorkspace() && !authOnly && !waRead && !code)) {
    const result = await demoRequest<T>(path, requestOptions).finally(assertCurrent);
    requestOptions.signal?.throwIfAborted();
    return result;
  }
  if (scoped && !tenant) throw new ApiError(403, txt("Empresa de sesión no resuelta"));
  headers.set("Content-Type", "application/json");
  if (session?.token) headers.set("Authorization", `Bearer ${session.token}`);
  if (scoped && tenant) headers.set("X-Tenant-Id", tenant);

  const res = await fetchPatiently(path, {
    ...requestOptions,
    headers,
    ...(scoped?{cache:"no-store" as const,redirect:"error" as const}:{}),
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  }).catch((error) => { assertCurrent(); throw error; });

  assertCurrent();
  options.signal?.throwIfAborted();
  if (res.status === 401) {
    // Un 401 sin Authorization no es una sesión caducada: es una llamada que se adelantó al
    // login (los hooks de arranque corren en paralelo con useAuth). Borrar el token ahí dejaba
    // la app rota hasta recargar.
    assertCurrent();
    if (session?.token) handleUnauthorized();
    throw new ApiError(401, txt("Sesión expirada"));
  }

  if (!res.ok) {
    let detail = isRestarting(res) ? txt("La app se está actualizando. Prueba otra vez en unos segundos.") : `HTTP ${res.status}`;
    let fields: Record<string, string> | undefined;
    try {
      const body = await res.json();
      if (typeof body?.error === "string") detail = body.error;
      if (body?.fields && typeof body.fields === "object") {
        fields = body.fields as Record<string, string>;
      }
    } catch {
      /* ignore body parse errors */
    }
    assertCurrent();
    throw new ApiError(res.status, detail.startsWith("HTTP ") ? detail : txtDato(detail), fields);
  }

  if(scoped&&res.headers.get("X-Tenant-Id")!==session?.tenantId)
    throw new ApiError(409,txt("Respuesta de empresa no verificada"));
  if(binary){
    if(res.headers.get("X-Document-Revision")!==documentRevision){await res.body?.cancel();throw new ApiError(409,txt("Revisión documental no verificada"));}
    const blob=await res.blob().finally(assertCurrent);
    options.signal?.throwIfAborted();
    if(blob.size>10*1024*1024)throw new ApiError(409,txt("Tamaño documental no verificado"));
    return blob as T;
  }
  const contentType = res.headers.get("content-type") ?? "";
  const result = res.status === 204 ? undefined : contentType.includes("application/json") ? await res.json().finally(assertCurrent) : await res.text().finally(assertCurrent);
  assertCurrent();
  options.signal?.throwIfAborted();
  return result as T;
}
