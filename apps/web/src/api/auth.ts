import { apiUrl } from "./api-url";
import { DEMO_TOKEN, DEMO_TENANT_ID } from "../demo/tenant";
import { demoUser } from "../demo/fixtures";
import { ApiError, apiFetch, captureSession, clearSession, isDemoSession, setSession, bindSessionTenant, flushSessionPersistence } from "./client";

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
  createdAt?: string;
}

export interface LoginResponse {
  token: string;
  mode: "sample" | "live";
  user: AuthUser;
}

const USER_KEY = "agente_user";

export async function loginWithCredentials(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const pending=captureSession();
  const res = await fetch(apiUrl("/api/auth/login"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      typeof body?.error === "string" ? body.error : "Email o contrasena incorrectos",
    );
  }
  const data = (await res.json()) as LoginResponse;
  // El modo lo manda el servidor: forzarlo a "live" hacia que el badge del header mintiera
  // en un deployment sample.
  pending.assertCurrent();
  setSession({ token: data.token, mode: data.mode ?? "live", ...(data.user.tenantId?{tenantId:data.user.tenantId}:{}) });
  const authenticated=captureSession();
  await flushSessionPersistence();
  authenticated.assertCurrent();
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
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

export async function logoutServer(): Promise<void> {
  const pending=captureSession();
  const request=apiFetch("/api/auth/logout",{method:"POST",realAuth:true});
  // Invalidate immediately: no private data can survive a slow logout.
  if(pending.isCurrent()){clearSession();localStorage.removeItem(USER_KEY);}
  await Promise.all([
    request.catch(() => { /* servidor no disponible: se mantiene el cierre local */ }),
    flushSessionPersistence(),
  ]);
}

export async function me(): Promise<AuthUser> {
  const pending=captureSession();
  const user=await apiFetch<AuthUser>("/api/auth/me",{realAuth:true,...(pending.session?.tenantId?{headers:{"X-Tenant-Id":pending.session.tenantId}}:{})});
  if(!user||typeof user.id!=="string"||!user.id)throw Error("Identidad de sesión inválida");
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
  if (!session || session.mode !== "live" || isDemoSession()) throw new ApiError(403, "La demo no cambia de empresa");
  const result = await apiFetch<{ ok: boolean; tenantId: string; token: string }>("/api/auth/switch-tenant", {
    method: "POST",
    body: { tenantId },
  });
  if (!result?.ok || result.tenantId !== tenantId || typeof result.token !== "string" || !result.token)
    throw new ApiError(409, "El servidor no confirmó el cambio de empresa");
  setSession({ token: result.token, mode: "live", tenantId });
  const switched=captureSession();
  await flushSessionPersistence();
  switched.assertCurrent();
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