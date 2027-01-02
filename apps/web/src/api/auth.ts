import { DEMO_TOKEN, DEMO_TENANT_ID } from "../demo/tenant";
import { demoUser } from "../demo/fixtures";
import { ApiError, apiFetch, captureSession, clearSession, isDemoSession, isPersonalBrowser, setSession, bindSessionTenant } from "./client";
import { aplicaIdiomaDeCuenta, txt, txtDato, type Idioma } from "../i18n";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user";
  /** SESSION_TENANT_NOTICE_V1 - empresa resuelta por el servidor para esta sesion. */
  tenantId?: string | null;
  /** USER_COMPANIES_V1 - empresas activas a las que puede entrar (selector). */
  companies?: { tenantId: string; role: string; displayName: string }[];
  active?: boolean;
  setup: { sopIds: string[]; allowedTools: string[]; greeting: string };
  /** IDIOMA_CUENTA_V1 - idioma guardado en la cuenta; si falta, el del aparato. */
  idioma?: Idioma;
  createdAt?: string;
}

export interface LoginResponse {
  token: string;
  mode: "sample" | "live";
  user: AuthUser;
}

const USER_KEY = "agente_user";

export function loginWithCredentials(email: string, password: string): Promise<LoginResponse> {
  return startLogin("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

/** CUENTA_V1 - dirección @ del dominio y contraseña propias. */
export const loginWithAgntia = (direccion: string, clave: string) => startLogin("/api/auth/agntia/entrar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ direccion, clave }) });
const FIRST = "agntia_primera_vez", FIRST_MS = 20 * 60 * 1000;
/** Primera vez con esta dirección: se apunta cuál quiere y, al volver de Google, se abre su cuenta para crearla. */
export function rememberFirstTime(direccion: string): void { try { localStorage.setItem(FIRST, JSON.stringify({ direccion: direccion.trim().toLowerCase(), at: Date.now() })); } catch { /* sin memoria se crea desde Ajustes */ } }
/** La dirección pedida, una sola vez. Vacía si no puso ninguna; nulo si no viene de ahí. */
export function takeFirstTime(): string | null {
  try { const saved = JSON.parse(localStorage.getItem(FIRST) ?? "null") as { direccion?: unknown; at?: unknown } | null; localStorage.removeItem(FIRST); return saved && typeof saved.direccion === "string" && typeof saved.at === "number" && Date.now() - saved.at < FIRST_MS ? saved.direccion : null; } catch { return null; }
}
/** La clave del enlace va detrás de #: no viaja al servidor ni queda en sus registros. */
export const inviteToken = () => new URLSearchParams(window.location.hash.slice(1)).get("estrenar") ?? "";
export async function readInvitation(token: string): Promise<{ direccion: string; nombre: string }> {
  const res = await fetch("/api/auth/agntia/enlace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) }), body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof body?.error === "string" ? txtDato(body.error) : txt("No se ha podido comprobar el enlace"));
  return body;
}
export async function acceptInvitation(token: string, clave: string): Promise<LoginResponse> {
  const done = await startLogin("/api/auth/agntia/estrenar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, clave }) });
  window.history.replaceState(null, "", window.location.pathname);
  return done;
}

export function isPersonalEntry(): boolean {
  return isPersonalBrowser() && new URLSearchParams(window.location.search).get("personal") === "1";
}

let personalLogin: Promise<LoginResponse> | undefined;
export function openPersonalSession(): Promise<LoginResponse> | undefined {
  if (!isPersonalEntry()) return;
  if (personalLogin) return personalLogin;
  const launchKey = new URLSearchParams(window.location.hash.slice(1)).get("personal");
  if (launchKey === null) return;
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  personalLogin = startLogin("/api/auth/personal", {
    method: "POST",
    headers: { Authorization: `Bearer ${launchKey}` },
  }, true).finally(() => { personalLogin = undefined; });
  return personalLogin;
}

async function startLogin(path: string, request: RequestInit, personal = false): Promise<LoginResponse> {
  const pending = captureSession();
  const res = await fetch(path, request);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      typeof body?.error === "string" ? txtDato(body.error) : txt("Email o contrasena incorrectos"),
    );
  }
  const data = (await res.json()) as LoginResponse;
  // El modo lo manda el servidor: forzarlo a "live" hacia que el badge del header mintiera
  // en un deployment sample.
  pending.assertCurrent();
  if (personal) personalLogin = undefined;
  setSession({ token: data.token, mode: data.mode ?? "live", ...(data.user.tenantId?{tenantId:data.user.tenantId}:{}), ...(personal ? { personal: true } : {}) });
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  if (aplicaIdiomaDeCuenta(data.user.idioma)) location.reload();
  return data;
}

/**
 * DEMO_TENANT_LOGIN_V1 - entra al tenant sintetico "Interfaz".
 * Escribe la misma sesion que un login real, con un token marcado: apiFetch,
 * el chat y las subidas lo detectan y responden desde fixtures.
 */
export async function loginDemo(): Promise<LoginResponse> {
  const session = { token: DEMO_TOKEN, mode: "sample" as const,tenantId:DEMO_TENANT_ID };
  setSession(session);
  localStorage.setItem(USER_KEY, JSON.stringify(demoUser));
  return { ...session, user: demoUser };
}

function stopBrowserNotices(): void {
  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    void navigator.serviceWorker.getRegistration("/").then(async registration => {
      await (await registration?.pushManager.getSubscription())?.unsubscribe();
    }).catch(() => undefined);
  }
}

export async function logoutServer(): Promise<void> {
  const pending=captureSession();
  const request=apiFetch("/api/auth/logout",{method:"POST",realAuth:true});
  stopBrowserNotices();
  // Invalidate immediately: no private data can survive a slow logout.
  if(pending.isCurrent()){clearSession();localStorage.removeItem(USER_KEY);}
  try {
    await request;
  } catch {
    /* ignorar errores de logout */
  }
}

export async function me(): Promise<AuthUser> {
  const pending=captureSession();
  const user=await apiFetch<AuthUser>("/api/auth/me",{realAuth:true,...(pending.session?.tenantId?{headers:{"X-Tenant-Id":pending.session.tenantId}}:{})});
  if(!user||typeof user.id!=="string"||!user.id)throw Error(txt("Identidad de sesión inválida"));
  bindSessionTenant(pending,user.tenantId);
  return user;
}

/**
 * USER_COMPANIES_V1 - cambia la empresa de la sesion real. El servidor decide
 * con el mismo resolver que la peticion siguiente (membership vigente, empresa
 * activa) y emite una sesion nueva para esa empresa. Nunca en la demo publica.
 */
export async function switchCompany(tenantId: string): Promise<void> {
  const { session } = captureSession();
  if (!session || (session.mode !== "live" && !session.personal) || isDemoSession()) throw new ApiError(403, txt("La demo no cambia de empresa"));
  const result = await apiFetch<{ ok: boolean; tenantId: string; token: string }>("/api/auth/switch-tenant", {
    method: "POST",
    body: { tenantId },
  });
  if (!result?.ok || result.tenantId !== tenantId || typeof result.token !== "string" || !result.token)
    throw new ApiError(409, txt("El servidor no confirmó el cambio de empresa"));
  stopBrowserNotices();
  setSession({ ...session, token: result.token, tenantId });
}

export function cachedUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as AuthUser; } catch { return null; }
}

export async function listUsers(): Promise<AuthUser[]> {
  return apiFetch<AuthUser[]>("/api/auth/users");
}

export async function createUser(input: {
  email: string;
  name: string;
  password: string;
  role: "admin" | "user";
  setup?: Partial<AuthUser["setup"]>;
}): Promise<AuthUser> {
  return apiFetch<AuthUser>("/api/auth/users", { method: "POST", body: input });
}

export async function updateUser(
  id: string,
  patch: Partial<{
    name: string;
    role: "admin" | "user";
    active: boolean;
    setup: Partial<AuthUser["setup"]>;
    password: string;
  }>,
): Promise<AuthUser> {
  return apiFetch<AuthUser>(`/api/auth/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: patch,
  });
}

export async function deleteUser(id: string): Promise<void> {
  await apiFetch(`/api/auth/users/${encodeURIComponent(id)}`, { method: "DELETE" });
}


export interface UserTaskSummary {
  id: string;
  title: string;
  kind: string;
  status: string;
  updatedAt: string;
  createdAt: string;
  attempts: number;
  result?: string;
  error?: string;
}

export async function userTasks(
  id: string,
  limit = 20,
): Promise<{ userId: string; total: number; tasks: UserTaskSummary[] }> {
  return apiFetch(`/api/auth/users/${encodeURIComponent(id)}/tasks?limit=${limit}`);
}
export async function updateMe(input: {
  name?: string;
  currentPassword?: string;
  newPassword?: string;
}): Promise<AuthUser> {
  return apiFetch<AuthUser>("/api/auth/me", { method: "PATCH", body: input });
}