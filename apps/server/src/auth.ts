import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import { AppError } from "./errors.ts";
import { currentTenantScope } from "./tenant-scope.ts";

const digest = (value: string) => createHash("sha256").update(value).digest();

export class Auth {
  constructor(
    private readonly db: Store,
    private readonly config: Config,
    private readonly signingKey: string,
  ) {}

  validateAccessKey(accessKey?: string): void {
    if (
      this.config.mode === "live" &&
      (!accessKey ||
        !this.config.accessKey ||
        !timingSafeEqual(digest(accessKey), digest(this.config.accessKey)))
    )
      throw new AppError("Access key is incorrect", 401);
  }

  async session(accessKey?: string, ownerId: string = "local-user") {
    this.validateAccessKey(accessKey);
    const token = randomBytes(32).toString("base64url");
    await this.db.put("system", "sessions", {
      // AUTH_SESSION_ID_HEX_V1
      id: digest(token).toString("hex"),
      owner: ownerId,
      // AUTH_SESSION_TTL_ENV_V1
      expiresAt: Date.now() + (Number(process.env.SESSION_TTL_MS ?? "604800000") || 604800000),
    });
    return { token, mode: this.config.mode, ownerId };
  }

  async owner(authorization?: string) {
    if (!authorization?.startsWith("Bearer ")) throw new AppError("Sign in to Laia", 401);
    const session = await this.db.get<{ owner: string; expiresAt: number }>(
      "system",
      "sessions",
      digest(authorization.slice(7)).toString("hex"),
    );
    if (!session || typeof session.owner !== "string" || !session.owner ||
        !Number.isFinite(session.expiresAt) || session.expiresAt <= Date.now())
      throw new AppError("Session expired. Sign in again.", 401);
    await this.assertActiveAccount(session.owner);
    return session.owner;
  }

  /** Revalidate account existence on every opaque session or signed-link admission.
   * The access-key single-user compatibility session has no mandatory User row. */
  async assertActiveAccount(owner: string): Promise<void> {
    const record = await this.db.get<{ id: string; data: { id: string; active: boolean } }>("system", "users", owner);
    if (!record && owner === "local-user" && this.config.authProvider === "session") return;
    if (!record || record.id !== owner || record.data?.id !== owner || record.data.active !== true)
      throw new AppError("Account is inactive or no longer exists", 403);
  }

  // SESSION_TENANT_READ_V1 - el tenant que el usuario eligio en
  // /api/auth/switch-tenant. Sin esto la eleccion se guardaba en la sesion y
  // nadie la leia: el resolver seguia mirando la membership y el switch era
  // decorativo (la cabecera X-Tenant-Id no cambiaba nunca).
  async sessionTenant(authorization?: string): Promise<string | undefined> {
    if (!authorization?.startsWith("Bearer ")) return undefined;
    const session = await this.db.get<{ tenantId?: string; expiresAt: number }>(
      "system",
      "sessions",
      digest(authorization.slice(7)).toString("hex"),
    );
    return session && Number.isFinite(session.expiresAt) && session.expiresAt > Date.now() &&
      typeof session.tenantId === "string" && session.tenantId.length > 0
      ? session.tenantId
      : undefined;
  }

  // SIGNED_LINK_TENANT_V2 - el enlace lleva la empresa que lo emitio y la firma
  // la cubre (T04). Sin empresa (formato v1) solo se acepta donde existe el modo
  // single-tenant; en multiempresa se pide refrescar el enlace.
  sign(owner: string, path: string, tenantId: string | undefined = currentTenantScope()?.tenantId) {
    const expires = String(Date.now() + 15 * 60 * 1000);
    if (tenantId) {
      const signature = createHmac("sha256", this.signingKey)
        .update(`v2\n${owner}\n${tenantId}\n${path}\n${expires}`)
        .digest("hex");
      return `${this.config.publicUrl}${path}?owner=${encodeURIComponent(owner)}&tenant=${encodeURIComponent(tenantId)}&expires=${expires}&signature=${signature}`;
    }
    const signature = createHmac("sha256", this.signingKey)
      .update(`${owner}\n${path}\n${expires}`)
      .digest("hex");
    return `${this.config.publicUrl}${path}?owner=${encodeURIComponent(owner)}&expires=${expires}&signature=${signature}`;
  }

  /** Sello para un enlace que se manda por correo y no caduca. Va con su propio nombre delante: no sirve para abrir archivos. */
  seal(material: string): string { return createHmac("sha256", this.signingKey).update(`sello-v1\n${material}`).digest("hex"); }
  sealed(material: string, given: string): boolean { return /^[a-f0-9]{64}$/.test(given) && timingSafeEqual(Buffer.from(this.seal(material)), Buffer.from(given)); }

  verify(url: URL) {
    return this.verifySigned(url).owner;
  }

  verifySigned(url: URL): { owner: string; tenantId?: string } {
    const owner = url.searchParams.get("owner") ?? "";
    const tenantId = url.searchParams.get("tenant") ?? undefined;
    const expires = url.searchParams.get("expires") ?? "";
    const signature = url.searchParams.get("signature") ?? "";
    if (
      !owner ||
      !/^\d+$/.test(expires) ||
      !Number.isSafeInteger(Number(expires)) ||
      Number(expires) <= Date.now() ||
      !/^[a-f0-9]{64}$/.test(signature) ||
      (tenantId !== undefined && !/^[a-z0-9-]{1,64}$/.test(tenantId))
    )
      throw new AppError("Document link expired; refresh the workspace", 401);
    const material = tenantId !== undefined
      ? `v2\n${owner}\n${tenantId}\n${url.pathname}\n${expires}`
      : `${owner}\n${url.pathname}\n${expires}`;
    const expected = createHmac("sha256", this.signingKey).update(material).digest("hex");
    if (!timingSafeEqual(Buffer.from(expected), Buffer.from(signature)))
      throw new AppError("Invalid access link", 403);
    return tenantId !== undefined ? { owner, tenantId } : { owner };
  }
}

export async function createAuth(db: Store, config: Config) {
  await mkdir(config.dataDir, { recursive: true, mode: 0o700 });
  const path = join(config.dataDir, "session-signing-key");
  let key: string;
  try {
    key = await readFile(path, "utf8");
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
    key = randomBytes(32).toString("base64");
    await writeFile(path, key, { mode: 0o600, flag: "wx" });
  }
  // AUTH_KEY_ROTATION_V1 - si hay TOKEN_ENCRYPTION_KEY, guardamos y leemos la
  // clave de firma cifrada con AES-256-GCM. Si no, comportamiento previo
  // (texto plano en disco con permisos 0600).
  const encKey = process.env.TOKEN_ENCRYPTION_KEY?.trim();
  if (encKey) {
    const encPath = `${path}.enc`;
    try {
      const raw = await readFile(encPath, "utf8");
      // AUTH_VAULT_PATH_V1 - ruta corregida a 3 niveles.
      const { decryptSecret } = await import("../../../packages/integrations/src/vault.ts");
      key = decryptSecret(raw.trim(), encKey);
    } catch {
      const { encryptSecret } = await import("../../../packages/integrations/src/vault.ts");
      await writeFile(encPath, encryptSecret(key, encKey), { mode: 0o600, flag: "w" });
    }
  }
  return new Auth(db, config, key);
}