import { Capacitor, registerPlugin } from "@capacitor/core";
import { apiUrl } from "./api-url";
import { demoRequest } from "../demo/router";
import { DEMO_TOKEN, DEMO_TENANT_ID, isDemoToken } from "../demo/tenant";

export const demoEnabled = import.meta.env?.VITE_PUBLIC_DEMO !== "false";

const AUTH_KEY = "agente_auth";
const nativeSession = import.meta.env?.VITE_ANDROID_BUILD === "true";
let nativeSessionRaw: string | null = null;
interface SessionVaultPlugin {
  read(): Promise<{ value?: string }>;
  write(options: { value: string }): Promise<void>;
  clear(): Promise<void>;
}
const sessionVault = registerPlugin<SessionVaultPlugin>("SessionVault");
let persistence: Promise<boolean> = Promise.resolve(true);
let restored = false;

function requireNativeVault() {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android" ||
      !Capacitor.isPluginAvailable("SessionVault")) throw new Error("Almacén seguro no disponible");
}

// Preserve mutation order: a delayed write must never follow a later logout.
function persistNativeSession(raw: string | null, revision: number) {
  persistence = persistence.then(async () => {
    try {
      requireNativeVault();
      if (raw === null) await sessionVault.clear();
      else await sessionVault.write({ value: raw });
      return true;
    } catch {
      // A failed replacement must not leave the previous account on disk.
      try { await sessionVault.clear(); } catch { /* still fail closed in memory */ }
      if (revision === sessionRevision && nativeSessionRaw !== null) {
        nativeSessionRaw = null;
        notifySessionChange();
      }
      return false;
    }
  });
}

/** Explicit auth operations wait for the corresponding queued mutation. */
export async function flushSessionPersistence(): Promise<void> {
  if (nativeSession && !(await persistence)) {
    throw new ApiError(503, "No se pudo confirmar el almacenamiento seguro de la sesión");
  }
}

/** Run once before mounting React; /me still verifies identity on startup. */
export async function restoreNativeSession(): Promise<void> {
  if (!nativeSession || restored) return;
  restored = true;
  const revision = sessionRevision;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    requireNativeVault();
    const result = await Promise.race([
      sessionVault.read(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Session vault timeout")), 5000);
      }),
    ]);
    if (revision !== sessionRevision) return;
    if (typeof result.value === "string") {
      nativeSessionRaw = result.value;
      if (!getSession()) {
        nativeSessionRaw = null;
        persistNativeSession(null, revision);
      }
    }
  } catch {
    if (revision === sessionRevision) {
      nativeSessionRaw = null;
      persistNativeSession(null, revision);
    }
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
// Discard credentials persisted by earlier internal APK builds.
if (nativeSession && typeof localStorage !== "undefined") localStorage.removeItem(AUTH_KEY);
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
}
export function captureSession(){
  observeStorage();
  const session=getSession(),revision=sessionRevision;
  const isCurrent=()=>{
    const current=getSession();
    return revision===sessionRevision&&current?.token===session?.token&&current?.mode===session?.mode&&current?.tenantId===session?.tenantId;
  };
  return {session,revision,isCurrent,assertCurrent(){
    if(!isCurrent())throw new ApiError(409,"La sesión cambió durante la consulta");
  }};
}
function validTenant(value:unknown):value is string{
  return typeof value==="string"&&value.length>0&&value.length<=100&&value.trim()===value&&!value.includes(":")&&!/[\u0000-\u001f\u007f]/.test(value);
}
export function getSession():AuthSession|null{
  const raw=nativeSession ? nativeSessionRaw : localStorage.getItem(AUTH_KEY);
  if(!raw)return null;
  try{
    const parsed=JSON.parse(raw);
    if(typeof parsed?.token!=="string"||!parsed.token||!["sample","live"].includes(parsed.mode))return null;
    if (!demoEnabled && (parsed.mode !== "live" || isDemoToken(parsed.token))) return null;
    if(isDemoToken(parsed.token))return parsed.mode==="sample"?{token:DEMO_TOKEN,mode:"sample",tenantId:DEMO_TENANT_ID}:null;
    return {token:parsed.token,mode:parsed.mode,...(validTenant(parsed.tenantId)?{tenantId:parsed.tenantId}:{})};
  }catch{return null;}
}
export function setSession(session:AuthSession):void{
  if (!demoEnabled && (session.mode !== "live" || isDemoToken(session.token))) {
    throw new ApiError(403, "Este sitio requiere una sesión real.");
  }
  const tenantId=isDemoToken(session.token)?DEMO_TENANT_ID:session.tenantId;
  if(!session.token||!["sample","live"].includes(session.mode)||(isDemoToken(session.token)&&session.mode!=="sample")||
    (tenantId!==undefined&&!validTenant(tenantId)))throw new ApiError(409,"Sesión inválida");
  const serialized = JSON.stringify({token:session.token,mode:session.mode,...(tenantId?{tenantId}:{})});
  if (nativeSession) nativeSessionRaw = serialized;
  else localStorage.setItem(AUTH_KEY, serialized);
  notifySessionChange();
  if (nativeSession) persistNativeSession(serialized, sessionRevision);
}
/** Only call with tenant returned by authenticated server /me or login.
 * Never adopt a response header from a workspace as the selected company. */
export function bindSessionTenant(captured:ReturnType<typeof captureSession>,tenantId:unknown){
  captured.assertCurrent();
  const session=captured.session;
  if(!session)return;
  if(isDemoToken(session.token))return;
  if(!validTenant(tenantId)){
    if(session.tenantId)setSession({token:session.token,mode:session.mode});
    return;
  }
  if(session.tenantId!==tenantId)setSession({...session,tenantId});
}

/** El tenant demo se reconoce por su token: no hay otro estado que limpiar. */
export function isDemoSession(): boolean {
  return isDemoToken(getSession()?.token);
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
  nativeSessionRaw = null;
  localStorage.removeItem(AUTH_KEY);
  notifySessionChange();
  if (nativeSession) persistNativeSession(null, sessionRevision);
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
}

export async function apiFetch<T = unknown>(path: string, options: FetchOptions = {}): Promise<T> {
  // DEMO_TENANT_V1 - el tenant demo responde desde fixtures en el navegador.
  const { session, assertCurrent } = captureSession();
  // Authenticated API requests must remain same-origin, canonical and relative.
  if(!path.startsWith("/api/")||/[\\#\u0000-\u0020\u007f]/.test(path)||new URL(path,"http://local.invalid").pathname!==path.split("?")[0])throw new ApiError(400,"Ruta API inválida");
  const { realAuth, realWhatsAppRead, realCode, ...requestOptions } = options;
  const authOnly = realAuth === true && (path === "/api/auth/me" && (options.method ?? "GET") === "GET" || path === "/api/auth/logout" && options.method === "POST");
  const waRead = realWhatsAppRead === true && (options.method ?? "GET") === "GET" &&
    /^\/api\/whatsapp\/(?:connection|(?:inbox|drafts)(?:\?cursor=[A-Za-z0-9_%.-]+)?)$/.test(path);
  if (realWhatsAppRead && (!waRead || !session || session.mode !== "live" || !session.tenantId || isDemoSession())) {
    throw new ApiError(403, "Lectura real de WhatsApp no autorizada");
  }
  const codeRoute = /^\/api\/code(?:\/|\?|$)/.test(path);
  const code = realCode === true && codeRoute && session?.mode === "live" && Boolean(session.tenantId) && !isDemoSession();
  if ((realCode || codeRoute) && !code) {
    throw new ApiError(403, "Acceso real a CODE no autorizado");
  }
  const diagnostic = /^\/api\/(?:observer|cognition-v2)(?:\/|\?|$)/.test(path);
  if (diagnostic && (!session?.tenantId || isSyntheticWorkspace())) {
    throw new ApiError(403, "Diagnóstico real no disponible en demo");
  }
  const operations = /^\/api\/operations(?:\/|\?|$)/.test(path);
  if (operations && (session?.mode !== "live" || !session.tenantId || isSyntheticWorkspace())) {
    throw new ApiError(403, "Operación real no disponible");
  }
  const scoped = operations || waRead || code || diagnostic || (!isDemoSession() && /^\/api\/(?:threads|projects|rag|files|tasks|actions|company|analytics|whatsapp|portfolio|documents|chat-sop-catalog|agent-personas)(?:\/|\?|$)/.test(path)) || (!isDemoSession() && /^\/api\/company(?:\/compilation-status)?(?:\?|$)/.test(path)) || (!isDemoSession() && /^\/api\/analytics\/overview(?:\?|$)/.test(path)) || /^\/api\/(?:workspaces(?:\/|\?|$)|views(?:\/|\?|$)|agent(?:\/|\?|$)|workspace(?:\?|$))/.test(path);
  const headers = new Headers(requestOptions.headers);
  options.signal?.throwIfAborted();
  const tenant = session?.tenantId;
  if (scoped) {
    const requested = headers.get("X-Tenant-Id");
    const queryTenants = new URL(path, "http://local.invalid").searchParams.getAll("tenantId");
    if ((requested !== null && requested !== tenant) || queryTenants.some(value=>value!==tenant)) {
      throw new ApiError(403, "Empresa solicitada no coincide con la sesión");
    }
  }
  if (isDemoSession() || (isSyntheticWorkspace() && !authOnly && !waRead && !code)) {
    const result = await demoRequest<T>(path, requestOptions).finally(assertCurrent);
    requestOptions.signal?.throwIfAborted();
    return result;
  }
  if (scoped && !tenant) throw new ApiError(403, "Empresa de sesión no resuelta");
  headers.set("Content-Type", "application/json");
  if (session?.token) headers.set("Authorization", `Bearer ${session.token}`);
  if (scoped && tenant) headers.set("X-Tenant-Id", tenant);

  const res = await fetch(apiUrl(path), {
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
    throw new ApiError(401, "Sesión expirada");
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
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
    throw new ApiError(res.status, detail, fields);
  }

  if(scoped&&res.headers.get("X-Tenant-Id")!==session?.tenantId)
    throw new ApiError(409,"Respuesta de empresa no verificada");
  const contentType = res.headers.get("content-type") ?? "";
  const result = res.status === 204 ? undefined : contentType.includes("application/json") ? await res.json().finally(assertCurrent) : await res.text().finally(assertCurrent);
  assertCurrent();
  options.signal?.throwIfAborted();
  return result as T;
}
