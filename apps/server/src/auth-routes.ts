// EVENTBUS_AUTH_EMIT_V1
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { getConnInfo } from "@hono/node-server/conninfo";
import { type Context, Hono } from "hono";
import { z } from "zod";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import { AppError } from "./errors.ts";
import { backgroundFailure } from "./log.ts";
import type { EventBus } from "./engine/events/index.ts";
import { RateLimiter } from "./rate-limit.ts";
import { type User, type UserService, userRoleSchema, userSetupSchema } from "./users.ts";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");

/** Ventanas anti fuerza bruta del login: 20 intentos por IP y 5 por email cada 5 minutos. */
const LOGIN_ATTEMPTS_PER_IP = 20;
const LOGIN_ATTEMPTS_PER_EMAIL = 5;
const LOGIN_WINDOW_MS = 5 * 60 * 1000;

function clientAddress(c: Context): string {
  const forwarded = c.req.header("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  try {
    return getConnInfo(c as unknown as Context).remote.address ?? "local";
  } catch {
    // app.request() en los tests no pasa por el servidor de Node: no hay direccion remota.
    return "local";
  }
}

const createUserSchema = z.object({
  email: z.email({ message: "El email no tiene un formato valido" }),
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(120, "El nombre no puede superar 120 caracteres"),
  password: z
    .string()
    .min(8, "La contrasena debe tener al menos 8 caracteres")
    .max(200, "La contrasena no puede superar 200 caracteres"),
  role: userRoleSchema.default("user"),
  setup: userSetupSchema.partial().optional(),
});

const updateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(120, "El nombre no puede superar 120 caracteres")
    .optional(),
  role: userRoleSchema.optional(),
  active: z.boolean().optional(),
  setup: userSetupSchema.partial().optional(),
  password: z
    .string()
    .min(8, "La contrasena debe tener al menos 8 caracteres")
    .max(200, "La contrasena no puede superar 200 caracteres")
    .optional(),
});

export interface AuthRouteOptions {
  config?: Config;
  /**
   * Se ejecuta despues de un login correcto para preparar el workspace del usuario
   * (en modo sample siembra sus datos de ejemplo). Nunca puede tumbar el login.
   */
  afterLogin?: (owner: string) => Promise<void>;
  /** TENANT_SWITCH_PRINCIPAL_V1 - resolver real con la empresa destino elegida. */
  previewTenantSwitch?: (owner: string, tenantId: string) => Promise<
    | { ok: true; principal: { tenantId: string } }
    | { ok: false; status: 403 | 503; code: string; message: string }>;
  /**
   * USER_COMPANIES_V1 - empresas a las que el usuario puede entrar ahora:
   * memberships vigentes de empresas no suspendidas ni dadas de baja. Alimenta
   * el selector de empresa; no concede acceso (switch-tenant vuelve a decidir).
   */
  listCompanies?: (owner: string) => Promise<Array<{ tenantId: string; role: string; displayName: string }>>;
}

export function authRoutes(
  db: Store,
  users: UserService,
  options: AuthRouteOptions = {},
  bus?: EventBus,
) {
  // `ctx` lo deja el middleware de auth de app.ts con el tenant resuelto.
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId?: string } } }>();
  // RATE_LIMIT_TENANT_WIRE_V1 - limite por IP + por email + por tenant.
  // El takeForTenant ya existe en RateLimiter. Cuando el login sea por tenant
  // (subdominio o campo), se usa ese mÃ©todo en vez de take.
  const ipLimiter = new RateLimiter(LOGIN_ATTEMPTS_PER_IP, LOGIN_WINDOW_MS);
  const emailLimiter = new RateLimiter(LOGIN_ATTEMPTS_PER_EMAIL, LOGIN_WINDOW_MS);

  const issueLoginSession = async (user: User) => {
    const personal = options.config?.personalSession;
    const tenantId = personal?.tenantId ?? options.config?.autonomousTenant;
    if (tenantId) {
      if ((personal?.email && user.email !== personal.email) || !user.active)
        throw new AppError("Cuenta ajena al perfil personal", 403);
      const decision = await options.previewTenantSwitch?.(user.id, tenantId);
      if (!decision) throw new AppError("No se pudo comprobar la empresa de la instalación", 503);
      if (!decision.ok || decision.principal.tenantId !== tenantId) {
        const status = !decision.ok ? decision.status : 403;
        throw new AppError("La cuenta no tiene acceso a la empresa de la instalación", status);
      }
    }
    const token = randomBytes(32).toString("base64url");
    await bus?.emit("system", "auth.login", { kind: "auth", id: user.id }, {
      userId: user.id,
    });
    await db.put("system", "sessions", {
      id: digest(token),
      owner: user.id,
      ...(tenantId ? { tenantId } : {}),
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    if (options.afterLogin) {
      try {
        await options.afterLogin(user.id);
      } catch (error) {
        // Un workspace de ejemplo que falla no puede impedir entrar.
        backgroundFailure(`login bootstrap for ${user.id}`, error);
      }
    }

    return {
      token,
      mode: options.config?.mode ?? "live",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        setup: user.setup,
        ...(user.idioma ? { idioma: user.idioma } : {}),
        ...(tenantId ? { tenantId } : {}),
      },
    };
  };

  // POST /api/auth/login -> { token, user, mode }
  app.post("/login", async (c) => {
    const body = z
      .object({ email: z.email(), password: z.string().min(1).max(200) })
      .parse(await c.req.json());
    const emailKey = `email:${body.email.toLowerCase().trim()}`;
    const keys = [`ip:${clientAddress(c)}`, emailKey];
    const limiters = [ipLimiter, emailLimiter];
    for (let i = 0; i < keys.length; i += 1) {
      const verdict = limiters[i].take(keys[i]);
      if (!verdict.allowed) {
        c.header("Retry-After", String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))));
        throw new AppError("Demasiados intentos de acceso. Prueba otra vez en unos minutos.", 429);
      }
    }

    // AUTH_RATE_LIMIT_TENANT_V1
    const user = await users.verifyCredentials(body.email, body.password);
    if (!user) {
      // AUTH_LOGIN_TENANT_CONTEXT_V1
      await bus?.emit("system", "auth.login_failed", { kind: "auth", id: "login" }, {
        email: body.email.toLowerCase().trim().slice(0, 300),
      });
      throw new AppError("Email o contrasena incorrectos", 401);
    }
    ipLimiter.reset(keys[0]);
    emailLimiter.reset(emailKey);

    return c.json(await issueLoginSession(user));
  });

  // The Termux launcher holds the credential. Loopback and Origin alone do not authenticate a local client.
  const personal = options.config?.personalSession;
  if (personal && options.config) {
    const host = new URL(options.config.publicUrl).host;
    app.post("/personal", async (c) => {
      let peer: string | undefined;
      try { peer = getConnInfo(c as unknown as Context).remote.address; } catch { /* No trusted socket. */ }
      if (peer !== "127.0.0.1" || c.req.header("host") !== host ||
          c.req.header("origin") !== "http://127.0.0.1:5173" ||
          c.req.header("forwarded") || c.req.header("x-forwarded-host")) {
        throw new AppError("Acceso personal disponible solo desde Termux local", 403);
      }
      const key = c.req.header("authorization")?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
      if (!key || !timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(personal.launchKey, "hex"))) {
        throw new AppError("Abre el chat desde Termux para iniciar la sesión personal", 401);
      }
      const user = await users.getByEmail(personal.email);
      if (!user || user.active !== true) throw new AppError("La cuenta personal local falta o está desactivada", 403);
      return c.json(await issueLoginSession(user));
    });
  }

  // POST /api/auth/register -> solo si la DB no tiene usuarios. Crea el primer admin
  // sin pasar por ADMIN_EMAIL/ADMIN_PASSWORD en .env. Despues, 409 siempre.
  app.post("/register", async (c) => {
    const existing = await users.list();
    if (existing.length > 0)
      throw new AppError("Ya hay usuarios en esta instalacion. Pide al admin que te cree cuenta.", 409);
    const body = z
      .object({
        email: z.email({ message: "Email invalido" }),
        name: z.string().trim().min(1).max(120),
        password: z.string().min(8).max(200),
      })
      .parse(await c.req.json());
    const user = await users.create({ ...body, role: "admin" });
    const token = randomBytes(32).toString("base64url");
    await db.put("system", "sessions", {
      id: digest(token),
      owner: user.id,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    if (options.afterLogin) {
      try {
        await options.afterLogin(user.id);
      } catch (error) {
        backgroundFailure(`register bootstrap for ${user.id}`, error);
      }
    }
    return c.json(
      {
        token,
        mode: options.config?.mode ?? "live",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          setup: user.setup,
          ...(user.idioma ? { idioma: user.idioma } : {}),
        },
      },
      201,
    );
  });

  // POST /api/auth/logout
  // AUTH_ROUTES_LOGOUT_INVALIDATE_V1
  app.post("/logout", async (c) => {
    const auth = c.req.header("authorization");
    if (auth?.startsWith("Bearer ")) {
      await db.remove("system", "sessions", digest(auth.slice(7)));
    }
    return c.json({ ok: true });
  });

  // SWITCH_TENANT_ENDPOINT_V1 — cambia el tenant activo del usuario.
  // Valida que el usuario tiene membership en el tenantId solicitado, y
  // devuelve un nuevo JWT con tenantId en el payload. El cliente debe
  // guardar el nuevo token y usarlo en futuras requests.
  // En clone-por-cliente, el usuario solo tiene una membership; si
  // tenantId no coincide, 403.
  // Sesion opaca (no JWT) con la empresa elegida; mismo formato que /login.
  const issueTenantSession = async (owner: string, tenantId: string) => {
    const token = randomBytes(32).toString("base64url");
    await db.put("system", "sessions", { id: digest(token), owner, expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, tenantId, renewed: true }); // CUENTA_AGNTIA_V1: cambiar de empresa no es volver a identificarse.
    return token;
  };
  app.post("/switch-tenant", async (c) => {
    const owner = c.get("owner");
    const account = await users.getById(owner);
    if (!account || account.active !== true || account.id !== owner) throw new AppError("Usuario no disponible", 403);
    const body = z.object({ tenantId: z.string().min(1).max(100) }).parse(await c.req.json());
    if (options.previewTenantSwitch) {
      if (!/^[a-z0-9-]{1,64}$/.test(body.tenantId)) throw new AppError("tenantId invalido", 422);
      const decision = await options.previewTenantSwitch(owner, body.tenantId);
      if (!decision.ok) throw new AppError(decision.message, decision.status, { code: decision.code });
      if (decision.principal.tenantId !== body.tenantId) throw new AppError("tenant mismatch", 403, { code: "TENANT_MISMATCH" });
      return c.json({ ok: true, tenantId: body.tenantId, token: await issueTenantSession(owner, body.tenantId) });
    }
    if (options.config?.mode === "live") throw new AppError("Tenant switch authority unavailable", 503);
    // Composicion sin resolver (routers aislados): comportamiento previo.
    // Resolver el tenantId activo actual del owner.
    const currentTenantId = await db
      .get<{ tenantId: string }>(owner, "tenant-membership", "default")
      .then((r) => r?.tenantId ?? null)
      .catch(() => null);
    if (currentTenantId === null) {
      throw new AppError("SWITCH_TENANT_ENDPOINT_V1: el usuario no tiene membership", 403);
    }
    if (!/^[a-z0-9-]{1,64}$/.test(body.tenantId)) {
      throw new AppError("tenantId invalido", 422);
    }
    // SWITCH_TENANT_MULTI_V1 - un usuario puede pertenecer a varias empresas
    // (kind user-tenants). Antes solo se aceptaba el tenant unico de
    // membership, asi que la agencia podia tener su tenant pero el panel nunca
    // podia cambiar a el sin reescribir la membership a mano.
    const memberships = await db
      .list<{ tenantId?: string }>(owner, "user-tenants")
      .catch(() => []);
    const allowed = new Set<string>();
    for (const membership of memberships) {
      if (typeof membership.tenantId === "string" && membership.tenantId.length > 0) {
        allowed.add(membership.tenantId);
      }
    }
    if (currentTenantId) allowed.add(currentTenantId);
    if (!allowed.has(body.tenantId)) {
      throw new AppError(
        "SWITCH_TENANT_ENDPOINT_V1: el usuario no tiene membership en " + body.tenantId,
        403,
      );
    }
    return c.json({ ok: true, tenantId: body.tenantId, token: await issueTenantSession(owner, body.tenantId) });
  });

  // GET /api/auth/me -> usuario autenticado actual
  // AUTH_ME_RATE_LIMIT_V1
  app.get("/me", async (c) => {
    const user = await users.getById(c.get("owner"));
    if (!user) throw new AppError("Usuario no encontrado", 404);
    // SESSION_TENANT_NOTICE_V1 - la empresa con la que el middleware atendio
    // esta peticion. La UI etiqueta la sesion con esto, nunca con el token.
    const tenantId = c.get("ctx")?.tenantId ?? null;
    const companies = options.listCompanies ? await options.listCompanies(user.id) : undefined;
    return c.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      setup: user.setup,
      ...(user.idioma ? { idioma: user.idioma } : {}),
      tenantId,
      ...(companies ? { companies } : {}),
    });
  });

  // PATCH /api/auth/me -> cambiar nombre y/o contrasena del propio usuario
  app.patch("/me", async (c) => {
    const me = await users.getById(c.get("owner"));
    if (!me || me.active !== true) throw new AppError("Usuario no disponible", 403);
    const body = z
      .object({
        name: z
          .string()
          .trim()
          .min(1, "El nombre es obligatorio")
          .max(120, "El nombre no puede superar 120 caracteres")
          .optional(),
        currentPassword: z.string().min(1).max(200).optional(),
        newPassword: z
          .string()
          .min(8, "La contrasena debe tener al menos 8 caracteres")
          .max(200, "La contrasena no puede superar 200 caracteres")
          .optional(),
      })
      .parse(await c.req.json());

    if (body.newPassword) {
      if (!body.currentPassword)
        throw new AppError("Falta la contrasena actual", 422, {
          currentPassword: "Introduce tu contrasena actual",
        });
      const ok = await users.verifyCredentials(me.email, body.currentPassword);
      if (!ok)
        throw new AppError("Contrasena actual incorrecta", 403, {
          currentPassword: "Contrasena actual incorrecta",
        });
    }

    const updated = await users.update(me.id, {
      ...(body.name ? { name: body.name } : {}),
      ...(body.newPassword ? { password: body.newPassword } : {}),
    });
    return c.json({
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      setup: updated.setup,
      ...(updated.idioma ? { idioma: updated.idioma } : {}),
    });
  });
  // GET /api/auth/users -> solo admin
  app.get("/users", async (c) => {
    const me = await users.getById(c.get("owner"));
    if (!me || me.active !== true || me.role !== "admin") throw new AppError("Solo admin", 403);
    const all: User[] = await users.list();
    return c.json(
      all.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        active: u.active,
        setup: u.setup,
        createdAt: u.createdAt,
      })),
    );
  });

  // POST /api/auth/users -> crear usuario (solo admin)
  app.post("/users", async (c) => {
    const me = await users.getById(c.get("owner"));
    if (!me || me.active !== true || me.role !== "admin") throw new AppError("Solo admin", 403);
    const body = createUserSchema.parse(await c.req.json());
    const user = await users.create(body);
    return c.json(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        active: user.active,
        setup: user.setup,
      },
      201,
    );
  });

  // PATCH /api/auth/users/:id -> editar usuario (solo admin)
  app.patch("/users/:id", async (c) => {
    const me = await users.getById(c.get("owner"));
    if (!me || me.active !== true || me.role !== "admin") throw new AppError("Solo admin", 403);
    const id = c.req.param("id");
    const raw = await c.req.json<{ role?: string; active?: boolean }>();
    if (id === me.id && raw.role === "user")
      throw new AppError("No puedes quitarte el rol admin a ti mismo", 409);
    if (id === me.id && raw.active === false)
      throw new AppError("No puedes desactivar tu propia cuenta", 409);
    const body = updateUserSchema.parse(raw);
    const updated = await users.update(id, body);
    return c.json({
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      active: updated.active,
      setup: updated.setup,
    });
  });

  // DELETE /api/auth/users/:id (solo admin)
  app.delete("/users/:id", async (c) => {
    const me = await users.getById(c.get("owner"));
    if (!me || me.active !== true || me.role !== "admin") throw new AppError("Solo admin", 403);
    if (c.req.param("id") === me.id) throw new AppError("No puedes borrarte a ti mismo", 409);
    await users.remove(c.req.param("id"));
    return c.json({ ok: true });
  });

  // GET /api/auth/users/:id/tasks -> ultimas tareas del usuario (solo admin)
  app.get("/users/:id/tasks", async (c) => {
    const me = await users.getById(c.get("owner"));
    if (!me || me.active !== true || me.role !== "admin") throw new AppError("Solo admin", 403);
    const target = await users.getById(c.req.param("id"));
    if (!target) throw new AppError("Usuario no encontrado", 404);
    const limit = Math.min(Number(c.req.query("limit") ?? "20") || 20, 100);
    // KEYSET_CURSOR â€” paginacion real. El cliente pasa el updatedAt + id de la ultima
    // fila recibida para pedir la siguiente pagina.
    const cursorUpdatedAt = c.req.query("cursorUpdatedAt") || undefined;
    const cursorId = c.req.query("cursorId") || undefined;
    const [page, total] = await Promise.all([
      db.listPaged<Record<string, unknown>>(target.id, "tasks", {
        limit,
        ...(cursorUpdatedAt && cursorId ? { cursorUpdatedAt, cursorId } : {}),
      }),
      db.count(target.id, "tasks"),
    ]);
    const last = page[page.length - 1];
    const nextCursor = page.length === limit && last
      ? { updatedAt: last.updatedAt, id: (last.data as { id: string }).id }
      : null;
    const tasks = page.map(({ data: t }) => ({
      id: t.id,
      title: t.title,
      kind: t.kind,
      status: t.status,
      updatedAt: t.updatedAt,
      createdAt: t.createdAt,
      attempts: t.attempts,
      result: t.result,
      error: t.error,
    }));
    return c.json({ userId: target.id, total, tasks, nextCursor });
  });

  return app;
}