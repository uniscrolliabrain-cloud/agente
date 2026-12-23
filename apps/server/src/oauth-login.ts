// OAUTH_LOGIN_V1 - entrar con Google o GitHub.
//
// Por que existe: hasta ahora el unico acceso era email+contrasena creado por
// ADMIN_EMAIL/ADMIN_PASSWORD, o `AUTH_PROVIDER=supabase` a medias. Para uso real
// (la agencia y sus clientes) el login tiene que ser el de la cuenta que la
// persona ya usa.
//
// Flujo, identico en los dos proveedores:
//   1. GET /api/auth/oauth/<provider>/start  -> 302 al proveedor con `state`.
//   2. GET /api/auth/oauth/<provider>/callback?code&state
//      -> canjea el code, lee el email, encuentra o crea el usuario y emite una
//         sesion igual que /api/auth/login.
//   3. Devuelve una pagina minima que escribe la sesion en localStorage y
//      vuelve al panel. El panel ya guarda `agente_auth` y `agente_user`,
//      asi que no hay que tocar el cliente.
//
// OAUTH_ALLOWED_EMAILS - si esta definida (lista separada por comas), solo esos
// emails pueden entrar. Es la barandilla para un deployment abierto a internet:
// sin ella, cualquiera con cuenta de Google crearia un usuario.

import { createHash, randomBytes, randomUUID } from "node:crypto";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import {capabilityScopeMode} from "./engine/capabilities/registry.ts";
// ACME_OWNER_BINDING_V1 - el owner del demo acme se reconoce por su login de
// GitHub y queda atado a ese tenant al entrar desde cualquier dispositivo.
import { bindCanonicalOwner, isCanonicalOwnerEmail } from "./canonical-owner.ts";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import { TenantService } from "./engine/tenant.ts";
import { AppError } from "./errors.ts";
import { backgroundFailure } from "./log.ts";
import type { UserService } from "./users.ts";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");

type ProviderId = "google" | "github";

interface ProviderIdentity {
  email: string;
  /** Identidad del proveedor, para atar cuentas sin depender del email. */
  login?: string;
  subject?: string;
}

interface ProviderDefinition {
  authorizeUrl: string;
  tokenUrl: string;
  scope: string;
  clientId: () => string | undefined;
  clientSecret: () => string | undefined;
  /** Devuelve el email verificado (y la identidad) o null si no se puede. */
  identityFromToken: (accessToken: string) => Promise<ProviderIdentity | null>;
}

const PROVIDERS: Record<ProviderId, ProviderDefinition> = {
  google: {
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scope: "openid email profile",
    clientId: () => process.env.GOOGLE_CLIENT_ID,
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET,
    identityFromToken: async (accessToken) => {
      const res = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
        headers: { authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) return null;
      const body = (await res.json()) as { email?: string; email_verified?: boolean; sub?: string };
      if (!body.email) return null;
      // OAUTH_EMAIL_VERIFIED_STRICT_V1 - se exige `true`, no "distinto de
      // false": si Google omitiera el campo, un email sin verificar pasaria.
      if (body.email_verified !== true) return null;
      return {
        email: body.email.toLowerCase().trim(),
        ...(body.sub ? { subject: body.sub } : {}),
      };
    },
  },
  github: {
    authorizeUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    scope: "read:user user:email",
    clientId: () => process.env.GITHUB_CLIENT_ID,
    clientSecret: () => process.env.GITHUB_CLIENT_SECRET,
    identityFromToken: async (accessToken) => {
      const headers = {
        authorization: `Bearer ${accessToken}`,
        accept: "application/vnd.github+json",
        "user-agent": "agente",
      };
      // OAUTH_GITHUB_VERIFIED_EMAIL_V1 - el email del perfil publico no prueba
      // propiedad de la direccion. La unica fuente valida es /user/emails, que
      // exige el scope `user:email` y distingue `verified`. Antes se aceptaba el
      // del perfil sin comprobarlo.
      const emails = await fetch("https://api.github.com/user/emails", { headers });
      if (!emails.ok) return null;
      const list = (await emails.json()) as Array<{ email: string; primary: boolean; verified: boolean }>;
      const chosen = list.find((e) => e.primary && e.verified) ?? list.find((e) => e.verified);
      if (!chosen?.email) return null;
      // ACME_OWNER_BINDING_V1 - el login y el id de GitHub identifican al owner
      // del demo aunque su email verificado cambie entre dispositivos.
      const profile = await fetch("https://api.github.com/user", { headers });
      const me = profile.ok
        ? ((await profile.json()) as { id?: number; login?: string })
        : null;
      return {
        email: chosen.email.toLowerCase().trim(),
        ...(me?.login ? { login: me.login } : {}),
        ...(typeof me?.id === "number" ? { subject: String(me.id) } : {}),
      };
    },
  },
};

// OAUTH_STATE_COOKIE_V1 - cookie que ata el `state` al navegador que inicio el
// flujo. Se limita a la ruta de OAuth y es HttpOnly: el JS del panel no la ve.
const STATE_COOKIE = "om_oauth_binding";
const STATE_COOKIE_PATH = "/api/auth/oauth";

function allowedEmails(): Set<string> | null {
  const raw = process.env.OAUTH_ALLOWED_EMAILS?.trim();
  if (!raw) return null;
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.length > 0),
  );
}

/** OAUTH_ACCOUNT_ALIASES_V1 - otro correo de la misma persona abre su cuenta de siempre en vez de crear una vacia.
 * Lo decide el operador ("otro@x.com=principal@x.com", separados por coma); solo se aplica a correos verificados por
 * el proveedor. Una entrada mal escrita detiene el arranque: nunca se adivina a que cuenta entra alguien. */
export function accountAliases(raw = process.env.OAUTH_ACCOUNT_ALIASES): ReadonlyMap<string, string> {
  const email = /^[^\s@=,]+@[^\s@=,]+\.[^\s@=,]+$/;
  const aliases = new Map<string, string>();
  for (const entry of (raw ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)) {
    const [from, to, ...rest] = entry.split("=").map((e) => e.trim());
    if (!from || !to || rest.length || !email.test(from) || !email.test(to) || from === to || aliases.has(from))
      throw new Error("OAUTH_ACCOUNT_ALIASES_INVALID");
    aliases.set(from, to);
  }
  if ([...aliases.values()].some((to) => aliases.has(to))) throw new Error("OAUTH_ACCOUNT_ALIASES_INVALID");
  return aliases;
}

/** Escapa texto para incrustarlo dentro del HTML de la pagina de retorno. */
function htmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// OAUTH_GOOGLE_PREFLIGHT_V1 - Google valida `client_id` + `redirect_uri` ANTES
// de pedir credenciales: si el URI no esta dado de alta, el usuario aterriza en
// la pagina de error de Google ("Error 400: redirect_uri_mismatch") sin ninguna
// pista de que hay que tocar la consola. Se pregunta antes de redirigir y, si
// Google lo va a rechazar, se explica aqui que falta y con que cadena exacta.
// GitHub no se comprueba: valida despues del login, asi que su respuesta sin
// sesion no distingue "bien configurado" de "mal configurado".
const PREFLIGHT_TTL_MS = 5 * 60 * 1000;
const preflightCache = new Map<string, { ok: boolean; reason: string | null; at: number }>();

/** El `authError` es un protobuf en base64url; sus tramos imprimibles lo explican. */
function decodeAuthError(raw: string): string {
  try {
    const buf = Buffer.from(raw.replace(/-/g, "+").replace(/_/g, "/"), "base64");
    const parts = buf.toString("utf8").match(/[\x20-\x7e]{8,}/g) ?? [];
    return parts.join(" ").slice(0, 400);
  } catch {
    return raw.slice(0, 200);
  }
}

/**
 * Pregunta a Google si aceptaria la ida y vuelta, sin seguir el redirect.
 * Ante un fallo de red devuelve `ok` para no bloquear un login que quiza si
 * funcionaria: la comprobacion es una mejora del mensaje, no un permiso.
 */
async function googleRedirectPreflight(
  clientId: string,
  redirectUriValue: string,
): Promise<{ ok: boolean; reason: string | null }> {
  const key = `${clientId}|${redirectUriValue}`;
  const hit = preflightCache.get(key);
  if (hit && Date.now() - hit.at < PREFLIGHT_TTL_MS) return { ok: hit.ok, reason: hit.reason };

  const url = new URL(PROVIDERS.google.authorizeUrl);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUriValue);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", PROVIDERS.google.scope);

  let result: { ok: boolean; reason: string | null } = { ok: true, reason: null };
  try {
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(4000) });
    const location = res.headers.get("location") ?? "";
    const authError = new URL(location, "https://accounts.google.com").searchParams.get("authError");
    if (authError) result = { ok: false, reason: decodeAuthError(authError) };
  } catch {
    return { ok: true, reason: null };
  }
  preflightCache.set(key, { ...result, at: Date.now() });
  return result;
}

export function oauthLoginRoutes(
  db: Store,
  users: UserService,
  config: Config,
  sharedTenants?: TenantService,
) {
  const app = new Hono();
  const tenants = sharedTenants ?? new TenantService(db, config);
  const scopeMode=capabilityScopeMode();
  const aliases = accountAliases();

  const redirectUri = (provider: ProviderId) =>
    `${config.publicUrl.replace(/\/$/, "")}/api/auth/oauth/${provider}/callback`;

  app.get("/:provider/start", async (c) => {
    const provider = c.req.param("provider") as ProviderId;
    const def = PROVIDERS[provider];
    if (!def) throw new AppError("Proveedor de login no soportado", 404);
    const clientId = def.clientId();
    if (!clientId) throw new AppError(`Falta configurar ${provider} para login (client id)`, 503);

    if (provider === "google") {
      const target = redirectUri(provider);
      const check = await googleRedirectPreflight(clientId, target);
      if (!check.ok) {
        backgroundFailure(`oauth ${provider} preflight`, new Error(check.reason ?? "rechazado"));
        return c.html(
          page(
            "Google no tiene registrada esta vuelta",
            `El URI <code>${htmlEscape(target)}</code> no esta autorizado en el cliente OAuth ` +
              `<code>${htmlEscape(clientId)}</code>.<br><br>` +
              "Anadelo en Google Cloud Console &rarr; APIs y servicios &rarr; Credenciales &rarr; " +
              "ese cliente &rarr; &laquo;URI de redireccionamiento autorizados&raquo;.<br><br>" +
              `<small style="color:#6b7280">Google: ${htmlEscape(check.reason ?? "")}</small>`,
          ),
          503,
        );
      }
    }

    const state = randomBytes(24).toString("base64url");
    // OAUTH_STATE_BINDING_V1 - el `state` se ata al navegador que inicia el
    // flujo. Sin esto, un atacante empieza el login con SU cuenta y hace que la
    // victima abra el callback: la sesion resultante es la del atacante sobre el
    // navegador de la victima (login CSRF / fijacion de sesion).
    const binding = randomBytes(32).toString("base64url");
    await db.put("system", "oauth-login-state", {
      id: digest(state),
      provider,
      binding: digest(binding),
      createdAt: new Date().toISOString(),
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
    setCookie(c, STATE_COOKIE, binding, {
      path: STATE_COOKIE_PATH,
      httpOnly: true,
      sameSite: "Lax",
      secure: config.publicUrl.startsWith("https://"),
      maxAge: 10 * 60,
    });

    const url = new URL(def.authorizeUrl);
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri(provider));
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", def.scope);
    url.searchParams.set("state", state);
    if (provider === "google") {
      url.searchParams.set("access_type", "offline");
      url.searchParams.set("prompt", "select_account");
    }
    return c.redirect(url.toString(), 302);
  });

  app.get("/:provider/callback", async (c) => {
    const provider = c.req.param("provider") as ProviderId;
    const def = PROVIDERS[provider];
    if (!def) throw new AppError("Proveedor de login no soportado", 404);

    const url = new URL(c.req.url);
    const providerError = url.searchParams.get("error");
    if (providerError) {
      return c.html(page("Acceso cancelado", `El proveedor devolvio: ${htmlEscape(providerError)}`), 400);
    }
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state) return c.html(page("Acceso invalido", "Faltan parametros de OAuth."), 400);

    const stateId = digest(state);
    const binding = getCookie(c, STATE_COOKIE);
    deleteCookie(c, STATE_COOKIE, { path: STATE_COOKIE_PATH });
    // OAUTH_STATE_ATOMIC_CONSUME_V1 - `take` es DELETE ... RETURNING: solo un
    // callback puede canjear el state. Antes era get + remove, asi que dos
    // peticiones simultaneas con el mismo state pasaban las dos.
    const stored = await db.take<{ provider: string; binding?: string; expiresAt: number }>(
      "system",
      "oauth-login-state",
      stateId,
    );
    if (!stored) return c.html(page("Acceso invalido", "Estado de OAuth desconocido o ya usado."), 400);
    if (stored.provider !== provider) return c.html(page("Acceso invalido", "Proveedor no coincide."), 400);
    if (typeof stored.expiresAt === "number" && stored.expiresAt < Date.now()) {
      return c.html(page("Acceso caducado", "Vuelve a intentarlo."), 400);
    }
    if (!binding || !stored.binding || digest(binding) !== stored.binding) {
      return c.html(
        page("Acceso invalido", "El acceso se inicio en otro navegador. Vuelve a intentarlo."),
        400,
      );
    }

    const clientId = def.clientId();
    const clientSecret = def.clientSecret();
    if (!clientId || !clientSecret) {
      throw new AppError(`Falta configurar ${provider} para login (client id/secret)`, 503);
    }

    const tokenRes = await fetch(def.tokenUrl, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri(provider),
      }).toString(),
    });
    if (!tokenRes.ok) {
      const detail = await tokenRes.text().catch(() => "");
      backgroundFailure(`oauth ${provider} token`, new Error(`${tokenRes.status}: ${detail.slice(0, 200)}`));
      return c.html(page("No se pudo completar el acceso", "El proveedor rechazo el codigo."), 502);
    }
    const tokenBody = (await tokenRes.json()) as { access_token?: string; error_description?: string };
    const accessToken = tokenBody.access_token;
    if (!accessToken) {
      return c.html(page("No se pudo completar el acceso", htmlEscape(tokenBody.error_description ?? "Sin token.")), 502);
    }

    const identity = await def.identityFromToken(accessToken);
    if (!identity) {
      return c.html(page("Sin email verificado", "La cuenta no expone un email verificado."), 403);
    }
    const email = identity.email;

    // OAUTH_ALLOWLIST_ALL_USERS_V1 - la lista se aplica tambien a cuentas que ya
    // existen. Antes `&& !existing` dejaba entrar a cualquier usuario creado
    // antes de activar la lista, que es justo lo que la lista debia impedir.
    // El acceso con contrasena de ADMIN_EMAIL sigue como break-glass.
    const allow = allowedEmails();
    const accountEmail = aliases.get(email) ?? email;
    const existing = await users.getByEmail(accountEmail);
    if (allow && !(allow.has(email) && allow.has(accountEmail))) {
      return c.html(page("Cuenta no autorizada", `El email ${htmlEscape(email)} no esta en la lista de acceso.`), 403);
    }

    // Un alias solo lleva a una cuenta que ya existe; nunca crea ninguna.
    if (!existing && accountEmail !== email) return c.html(page("Cuenta no aprovisionada", "Contacta con el administrador."), 403);
    let user = existing;
    if (!user && scopeMode!=="legacy")return c.html(page("Cuenta no aprovisionada","Contacta con el administrador."),403);
    if (!user) {
      // El primer usuario del deployment entra como admin; el resto, como user.
      const isFirst = (await users.list()).length === 0;
      user = await users.create({
        email,
        name: email.split("@")[0] ?? email,
        // Contrasena aleatoria e inutilizable: la identidad la da el proveedor.
        password: randomBytes(32).toString("base64url"),
        role: isFirst ? "admin" : "user",
        authProviderId: `${provider}:${email}`,
      }).catch(async (error) => {
        // Carrera de dos callbacks simultaneos: si ya existe, se usa.
        const again = await users.getByEmail(email);
        if (again) return again;
        throw error;
      });
    }
    if (!user.active) {
      return c.html(page("Cuenta desactivada", "Contacta con el administrador."), 403);
    }

    // The verified canonical GitHub email binds the existing owner to Agntia.
    // ACME is no longer a login destination; its historical data stays isolated.
    if (scopeMode === "legacy" && provider === "github" && isCanonicalOwnerEmail(identity.email)) {
      await bindCanonicalOwner(db, tenants, { id: user.id, email: user.email });
    }
    // OAuth authenticates; it never creates, replaces or elevates tenant membership.
    // The existing-owner installer / approved migration owns the canonical binding.
    // Do not redirect a login to historical ACME merely because a login name matches.
    if(scopeMode!=="legacy"){
      const primary=await db.get<{id:string;tenantId:string}>(user.id,"tenant-membership","default");
      if(!primary||primary.id!=="default"||!primary.tenantId||primary.tenantId==="acme"||
        !await tenants.findMembership(user.id,primary.tenantId)||(await tenants.tenantState(primary.tenantId)).suspended)
        return c.html(page("Empresa no disponible","Se requiere una empresa instalada y autorizada."),403);
    }

    const token = randomBytes(32).toString("base64url");
    await db.put("system", "sessions", {
      id: digest(token),
      owner: user.id,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    const payload = {
      token,
      mode: config.mode,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        setup: user.setup,
      },
    };
    return c.html(sessionPage(payload));
  });

  return app;
}

/** Pagina de error minima (fuera del panel: el usuario aun no tiene sesion). */
function page(title: string, message: string): string {
  return `<!doctype html><html lang="es"><meta charset="utf-8">
<title>${htmlEscape(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<body style="font-family:system-ui,sans-serif;background:#0b0d12;color:#e8eaf0;display:grid;place-items:center;height:100vh;margin:0">
<div style="max-width:460px;text-align:center">
<h1 style="font-size:20px;margin:0 0 12px">${htmlEscape(title)}</h1>
<p style="color:#9aa3b2;margin:0 0 20px">${message}</p>
<a href="/" style="color:#7c9cff">Volver al acceso</a>
</div></body></html>`;
}

/**
 * Escribe la sesion en localStorage con las mismas claves que usa el panel
 * (`agente_auth`, `agente_user`) y vuelve a la raiz. Asi el login social no
 * necesita ningun cambio en el cliente.
 */
function sessionPage(payload: {
  token: string;
  mode: string;
  user: { id: string; email: string; name: string; role: string; setup: unknown };
}): string {
  const auth = JSON.stringify({ token: payload.token, mode: payload.mode });
  const user = JSON.stringify(payload.user);
  // `<\/script>` evita cerrar el bloque sialguna cadena contiene esa secuencia.
  const safe = (json: string) => json.replace(/</g, "\\u003c");
  return `<!doctype html><html lang="es"><meta charset="utf-8">
<title>Entrando...</title>
<body style="font-family:system-ui,sans-serif;background:#0b0d12;color:#e8eaf0;display:grid;place-items:center;height:100vh;margin:0">
<p>Entrando en Agntia Pro...</p>
<script>
try {
  localStorage.setItem("agente_auth", ${safe(JSON.stringify(auth))});
  localStorage.setItem("agente_user", ${safe(JSON.stringify(user))});
} catch (e) {
  document.body.textContent = "No se pudo guardar la sesion en este navegador.";
}
location.replace("/");
</script>
<noscript>Activa JavaScript para entrar.</noscript>
</body></html>`;
}
