import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { signupRequestSchema, signupVerificationSchema } from "../../../packages/domain/src/signup.ts";
import { ResendClient } from "../../../packages/integrations/src/resend.ts";
import { bootstrapAgency } from "../../../scripts/lib/agency-bootstrap.ts";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import type { EventBus } from "./engine/events/bus.ts";
import { AppError } from "./errors.ts";
import { RateLimiter } from "./rate-limit.ts";
import { publishStarterTeam } from "./signup-publication.ts";
import { UserService, hashPassword } from "./users.ts";

const tokenKind = "signup-tokens";
const hour = 60 * 60 * 1000;
const codeDigest = (salt: string, value: string) => createHash("sha256").update(salt).update(value).digest("hex");
const generateCode = () => String(randomInt(1_000_000)).padStart(6, "0");
const matchesCode = (salt: string, expected: string, value: string) =>
  timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(codeDigest(salt, value), "hex"));

interface PendingSignup {
  id: string;
  version: 2;
  email: string;
  recovery: string;
  name: string;
  organization: string;
  passwordHash: string;
  salt: string;
  accessDigest?: string;
  recoveryDigest: string;
  expiresAt: number;
  attempts: number;
}

export const starterTenantSource = "verified-signup-v1";
export const isStarterTenantId = (id: string) => /^org-[a-f0-9]{32}$/.test(id);
export const publicSignupEnabled = (config: Config, db: Store) =>
  process.env.SIGNUP_ENABLED === "true" && config.authProvider === "session" && !db.recordsRls && process.env.MULTI_TENANT_SHARED !== "true";

export function signupRoutes({ db, config, users, bus, onTenantCreated }: {
  db: Store;
  config: Config;
  users: UserService;
  bus: EventBus;
  onTenantCreated: (tenantId: string) => Promise<void>;
}) {
  const app = new Hono();
  const signupLimiter = new RateLimiter(5, hour);
  const verifyLimiter = new RateLimiter(25, hour);
  const mailboxLimiter = new RateLimiter(3, hour);
  const deliveryLimiter = new RateLimiter(60, hour);
  const configured = () => {
    if (!publicSignupEnabled(config, db)) {
      throw new AppError("El registro no está disponible en este momento", 503);
    }
  };
  const sender = () => new ResendClient({ apiKey: config.resendApiKey, from: process.env.SIGNUP_EMAIL_FROM?.trim() || config.emailFrom });

  app.post("/signup", async (c) => {
    configured();
    c.header("Cache-Control", "no-store");
    const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!signupLimiter.take(ip).allowed) throw new AppError("Demasiadas solicitudes. Inténtalo más tarde.", 429);
    const body = signupRequestSchema.parse(await c.req.json());
    const separateAccessCode = body.email !== body.recovery;
    const challenge = randomBytes(32).toString("base64url");
    const response = { ok: true, challenge, separateAccessCode };
    // Same response for an existing account, without sending mail or replacing its password.
    if (await users.getByEmail(body.email)) return c.json(response);
    for (const address of new Set([body.email, body.recovery])) {
      if (!mailboxLimiter.take(address).allowed) throw new AppError("Demasiadas solicitudes. Inténtalo más tarde.", 429);
    }
    if (!deliveryLimiter.take("signup").allowed) throw new AppError("Demasiadas solicitudes. Inténtalo más tarde.", 429);
    const mail = sender();
    if (!mail.configured) throw new AppError("Correo de confirmación no disponible", 503);
    const recoveryCode = generateCode();
    let accessCode: string | undefined;
    if (separateAccessCode) {
      do { accessCode = generateCode(); } while (accessCode === recoveryCode);
    }
    const salt = randomBytes(32).toString("hex");
    const pending: PendingSignup = {
      id: challenge, version: 2, email: body.email, recovery: body.recovery,
      name: body.name, organization: body.organization, passwordHash: await hashPassword(body.password), salt,
      recoveryDigest: codeDigest(salt, `recovery:${recoveryCode}`),
      ...(accessCode ? { accessDigest: codeDigest(salt, `access:${accessCode}`) } : {}),
      expiresAt: Date.now() + 10 * 60 * 1000, attempts: 0,
    };
    const send = (to: string, kind: "access" | "recovery", code: string) => {
      const label = kind === "access" ? "acceso" : "recuperación";
      return mail.send({ to, subject: `AgntiaPro · Código de ${label}`, idempotencyKey: `signup-${kind}-${challenge}`,
        html: `<p>Tu código de ${label} es <strong>${code}</strong>.</p><p>Caduca en 10 minutos. Si no pediste una cuenta, ignora este correo.</p>`,
        text: `Tu código de ${label} es ${code}. Caduca en 10 minutos. Si no pediste una cuenta, ignora este correo.` });
    };
    // Bound opportunistic cleanup to signup records from this protocol.
    await db.rawQuery(`DELETE FROM records WHERE owner=$1 AND kind=$2 AND id IN (
      SELECT id FROM records WHERE owner=$1 AND kind=$2 AND data->>'version'='2'
      AND data->>'expiresAt' <= $3 LIMIT 30
    )`, ["system", tokenKind, String(Date.now())]);
    await db.put("system", tokenKind, pending);
    try {
      await send(body.recovery, "recovery", recoveryCode);
      if (accessCode) await send(body.email, "access", accessCode);
    } catch {
      await db.remove("system", tokenKind, challenge);
      throw new AppError("No se pudo enviar el código. Inténtalo de nuevo.", 503);
    }
    return c.json(response);
  });

  app.post("/verify", async (c) => {
    configured();
    c.header("Cache-Control", "no-store");
    const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!verifyLimiter.take(ip).allowed) throw new AppError("Demasiados intentos. Inténtalo más tarde.", 429);
    const { challenge, recoveryCode, accessCode } = signupVerificationSchema.parse(await c.req.json());
    const tenantId = await db.transaction(async tx => {
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`signup-challenge:${challenge}`]);
      const pending = await tx.get<PendingSignup>("system", tokenKind, challenge);
      if (!pending || pending.version !== 2) return null;
      if (pending.expiresAt <= Date.now() || pending.attempts >= 5) {
        await tx.remove("system", tokenKind, challenge);
        return null;
      }
      const recoveryGood = matchesCode(pending.salt, pending.recoveryDigest, `recovery:${recoveryCode}`);
      const accessGood = !pending.accessDigest || (accessCode && matchesCode(pending.salt, pending.accessDigest, `access:${accessCode}`));
      if (!recoveryGood || !accessGood) {
        await tx.put("system", tokenKind, { ...pending, attempts: pending.attempts + 1 });
        return null;
      }
      const scopedUsers = new UserService(tx);
      const user = await scopedUsers.createVerifiedSignup({
        email: pending.email, name: pending.name, passwordHash: pending.passwordHash,
        recoveryEmail: pending.recovery,
      });
      if (!user) {
        await tx.remove("system", tokenKind, challenge);
        return null;
      }
      const id = `org-${randomUUID().replaceAll("-", "")}`;
      await bootstrapAgency(tx, config, user.id, {
        tenantId: id, displayName: pending.organization, businessSchema: { entities: [] },
      }, { ownerEmail: user.email, status: "complete", signupSource: starterTenantSource });
      await publishStarterTeam(tx, id, user.id, bus);
      await tx.remove("system", tokenKind, challenge);
      return id;
    });
    if (!tenantId) throw new AppError("Código inválido o caducado", 422);
    await onTenantCreated(tenantId);
    return c.json({ ok: true, tenantId });
  });
  return app;
}
