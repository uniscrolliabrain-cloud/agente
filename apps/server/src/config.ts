import { ownService, type OwnService } from "./own-speech.ts";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { DEFAULT_TENANT_ID } from "./kernel/tenancy/default-resolver.ts";

if (existsSync(".env")) process.loadEnvFile(".env");
process.env.DO_NOT_TRACK ??= "1";
process.env.COPILOTKIT_TELEMETRY_DISABLED ??= "true";

// The CopilotKit runtime resolves "google/ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦" models from GOOGLE_API_KEY and every
// OpenAI-compatible endpoint from OPENAI_API_KEY plus OPENAI_BASE_URL. Aliasing here keeps a
// single source of truth for the provider keys, so GEMINI_API_KEY and OPEN_ROUTER_API_KEY are
// enough on their own and existing OPENAI_*/GOOGLE_* values always win.
const blank = (value?: string) => !value?.trim();
if (blank(process.env.GOOGLE_API_KEY) && !blank(process.env.GEMINI_API_KEY))
  process.env.GOOGLE_API_KEY = process.env.GEMINI_API_KEY?.trim();
if (blank(process.env.OPENAI_API_KEY) && !blank(process.env.OPEN_ROUTER_API_KEY)) {
  process.env.OPENAI_API_KEY = process.env.OPEN_ROUTER_API_KEY?.trim();
  process.env.OPENAI_BASE_URL ??= "https://openrouter.ai/api/v1";
}
// ENV_ALIASES_V1 - Doppler publica varios secretos con el nombre del proveedor
// (WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID) y el repo los lee con el
// nombre corto. Sin esta traduccion el secreto existe y la app dice que falta.
// Se normaliza al nombre canonico una sola vez, al importar config, para que
// todos los lectores posteriores (rutas, worker, scripts) lo vean igual.
function aliasEnv(target: string, ...sources: string[]): void {
  if (!blank(process.env[target])) return;
  for (const source of sources) {
    if (!blank(process.env[source])) {
      process.env[target] = process.env[source]!.trim();
      return;
    }
  }
}
aliasEnv("WHATSAPP_TOKEN", "WHATSAPP_ACCESS_TOKEN");
aliasEnv("WHATSAPP_PHONE_ID", "WHATSAPP_PHONE_NUMBER_ID");
aliasEnv("WHATSAPP_BUSINESS_ACCOUNT_ID", "WHATSAPP_WABA_ID");
aliasEnv("GEMINI_API_KEY", "GOOGLE_API_KEY");
aliasEnv("EMAIL_FROM", "RESEND_FROM", "RESEND_FROM_EMAIL");

export interface Config {
  autonomousTenant?: string;
  mode: "sample" | "live";
  port: number;
  host: string;
  publicUrl: string;
  dataDir: string;
  databaseUrl?: string;
  /**
   * DSN separado y de solo lectura para las consultas `query_business` de los SOPs. Si no se
   * define, se usa DATABASE_URL, que tambien guarda los datos de la propia app: por eso el
   * requisito de GRANT SELECT con un rol propio esta documentado en README/.env.example.
   */
  businessDatabaseUrl?: string;
  accessKey?: string;
  encryptionKey?: string;
  model?: string;
  modelFallback?: string;
  agentBackend: "sample" | "model" | "agui";
  agentUrl?: string;
  agentToken?: string;
  googleClientId?: string;
  googleClientSecret?: string;
  googleRedirectUri: string;
  workerUrl?: string;
  workerToken?: string;
  taskWorkerEnabled?: boolean;
  // CONFIG_AUDIT_V1 — trazabilidad (F6).
  auditTrailEnabled: boolean;
  recordHistoryEnabled: boolean;
  computerEnabled?: boolean;
  computerImage?: string;
  computerSize?: { memoryMb?: number; cpus?: number; pids?: number };
  computerDeploymentId?: string;
  whatsappApiKey?: string;
  whatsappBaseUrl?: string;
  whatsappInstance?: string;
  // CONFIG_CHANNELS_V1 - canales con credencial propia (email, voz, Meta).
  // Todos opcionales: sin credencial el adaptador responde 503 honesto y nunca
  // simula un envio. Los valores llegan por Doppler, no por .env.
  resendApiKey?: string;
  /** Cuentas externas conectadas a traves de Composio. */
  composioApiKey?: string;
  elevenLabsApiKey?: string;
  /** VOZ_PROPIA_V1 - servicios de voz y dictado de este servidor. */
  ownVoice?: OwnService;
  /** AGNTIA_RENDER_V1 - el motor 3D de esta máquina. */
  ownRender?: OwnService;
  ownEar?: OwnService;
  /** Voz y cara de LAIA mientras no se elijan otras en Ajustes. */
  anamApiKey?: string;
  anamAvatarId?: string;
  simliApiKey?: string;
  /** Otra cara propia de Simli, además de la de muestra. */
  simliFaceId?: string;
  emailFrom?: string;
  vapiApiKey?: string;
  vapiAssistantId?: string;
  whatsappMeta: {
    token?: string;
    phoneId?: string;
    businessAccountId?: string;
    verifyToken?: string;
    appSecret?: string;
    graphVersion: string;
  };
  stripeApiKey?: string;
  backupIntervalHours?: number;
  backupRetentionDays?: number;
  // QUOTA_PER_SPEED_V1 - cuotas separadas por velocidad.
  // CONFIG_QUOTA_PER_SPEED_V1
  quotaPerSpeed?: {
    fastCallsPerHour: number;
    slowCallsPerHour: number;
  };
  /** DEFERRED_ACTION_CONFIG_V1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â configuraciÃƒÆ’Ã‚Â³n de undo diferido.
   *  Ver: docs/audits/06-aprobaciones-acciones/miniaudit.md. */
  // CONFIG_DEFERRED_ACTION_V1
  deferredAction?: {
    /** ms de ventana para deshacer una aprobaciÃƒÆ’Ã‚Â³n. Default 8000. */
    windowMs: number;
    /** Importe a partir del cual se exige doble firma. null = nunca. */
    dualAt: number | null;
  };
  /** TIMEOUTS_CONFIG_V1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â timeouts configurables por tool.
   *  Ver: docs/audits/03-resiliencia/miniaudit.md ("Timeouts inconsistentes"). */
  // CONFIG_TOOL_TIMEOUTS_V1
  toolTimeouts?: {
    llmFirstByteMs: number;
    llmGlobalMs: number;
    googleHttpMs: number;
    computerCommandMs: number;
    computerClientMs: number;
    whatsappSendMs: number;
    stripeHttpMs: number;
    browserNavMs: number;
  };
  allowedOrigins: string[];
  // CONFIG_AUTH_PROVIDER_V1 - proveedor de auth (Campana 2b anade Supabase).
  authProvider: "session" | "supabase";
  personalSession?: { email: string; launchKey: string; tenantId?: string };
  // CONFIG_SUPABASE_JWT_V1 - verificacion criptografica del JWT.
  // `jwtSecret` (SUPABASE_JWT_SECRET) habilita HS256; `supabaseUrl` habilita
  // JWKS (RS256/ES256), que es lo que usa Supabase hoy. Si no hay ninguna de
  // las dos, el middleware rechaza todo en vez de aceptar tokens sin firma.
  supabaseUrl?: string;
  supabaseJwtSecret?: string;
  supabaseJwtAudience: string;
  // CONFIG_AUTHZ_V1 - authzEnabled y fieldClassificationEnabled solo false en sample.
  authzEnabled: boolean;
  fieldClassificationEnabled: boolean;
  policyCacheTtlMs: number;
}

export function required(name: string, message: string, value = process.env[name]): string {
  if (!value?.trim()) throw new Error(message);
  return value.trim();
}

/** Primary model specifier: explicit MODEL, else GEMINI_MODEL served as "google/<model>". */
function readModel(): string | undefined {
  const explicit = process.env.MODEL?.trim();
  if (explicit) return explicit;
  const gemini = process.env.GEMINI_MODEL?.trim();
  return gemini ? `google/${gemini.replace(/^google\//, "")}` : undefined;
}

/**
 * Fallback model specifier: explicit MODEL_FALLBACK, else OPENROUTER_MODEL reached through the
 * OpenAI-compatible OpenRouter endpoint that the runtime builds from OPENAI_BASE_URL.
 */
function readModelFallback(): string | undefined {
  const explicit = process.env.MODEL_FALLBACK?.trim();
  if (explicit) return explicit;
  if (!process.env.OPEN_ROUTER_API_KEY?.trim()) return undefined;
  const model = process.env.OPEN_ROUTER_MODEL?.trim() || "deepseek/deepseek-v3.2";
  return `openai/${model}`;
}

export function readConfig(): Config {
  const mode = process.env.WORKSPACE_MODE ?? "sample";
  if (mode !== "sample" && mode !== "live")
    throw new Error("WORKSPACE_MODE must be sample or live");
  const backend = process.env.AGENT_BACKEND ?? (mode === "sample" ? "sample" : "model");
  if (backend !== "sample" && backend !== "model" && backend !== "agui")
    throw new Error("AGENT_BACKEND must be sample, model or agui");
  if (mode === "live" && backend === "sample")
    throw new Error("Live workspaces cannot use the sample agent");
  // PORT_VALIDATED ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â NaN en serve() da un error confuso. Fallamos temprano.
  const port = Number(process.env.PORT ?? 8787);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error(`PORT must be an integer from 1 to 65535; got "${process.env.PORT}"`);
  const publicUrl = process.env.PUBLIC_API_URL ?? `http://localhost:${port}`;
  const autonomousTenant = process.env.AGNTIA_AUTONOMOUS_TENANT?.trim() || undefined;
  if (autonomousTenant && (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(autonomousTenant) ||
      [DEFAULT_TENANT_ID, "system"].includes(autonomousTenant))) {
    throw new Error("AGNTIA_AUTONOMOUS_TENANT debe ser un identificador de empresa válido.");
  }
  const config: Config = {
    autonomousTenant,
    mode,
    port,
    host: process.env.HOST ?? "127.0.0.1",
    publicUrl,
    dataDir: resolve(process.env.DATA_DIR ?? ".agente"),
    databaseUrl: process.env.DATABASE_URL,
    // `||` y no `??`: al copiar .env.example la variable viene vacia y debe caer a
    // DATABASE_URL igual que si no estuviera.
    // BUSINESS_DATABASE_DEDICATED_V1 - antes caia a DATABASE_URL, que es la base
    // de la app: el SQL arbitrario de query_business corria con el rol de
    // escritura sobre las filas de todos los owners. Sin DSN dedicado no hay
    // SQL real; la consulta cae al dataset local del owner (campana 05).
    businessDatabaseUrl: process.env.BUSINESS_DATABASE_URL?.trim() || undefined,
    accessKey: process.env.AGENTE_ACCESS_KEY,
    encryptionKey: process.env.TOKEN_ENCRYPTION_KEY,
    model: readModel(),
    modelFallback: readModelFallback(),
    agentBackend: backend,
    agentUrl: process.env.AGENT_URL,
    agentToken: process.env.AGENT_TOKEN,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
    googleRedirectUri: `${publicUrl}/api/google/callback`,
    workerUrl: process.env.BROWSER_WORKER_URL,
    workerToken: process.env.WORKER_TOKEN,
    taskWorkerEnabled: process.env.TASK_WORKER_ENABLED !== "false",
    computerEnabled: process.env.COMPUTER_ENABLED === "true",
    computerImage: process.env.COMPUTER_IMAGE ?? "agente-computer:local",
    computerDeploymentId: process.env.COMPUTER_DEPLOYMENT_ID,
    computerSize: {
      memoryMb: process.env.COMPUTER_MEMORY_MB ? Number(process.env.COMPUTER_MEMORY_MB) : undefined,
      cpus: process.env.COMPUTER_CPUS ? Number(process.env.COMPUTER_CPUS) : undefined,
      pids: process.env.COMPUTER_PIDS ? Number(process.env.COMPUTER_PIDS) : undefined,
    },
    whatsappApiKey: process.env.WHATSAPP_API_KEY, // o EVOLUTION_API_KEY
    whatsappBaseUrl: process.env.WHATSAPP_BASE_URL, // ej: http://evolution:8080
    whatsappInstance: process.env.WHATSAPP_INSTANCE, // nombre de la instancia Evolution
    resendApiKey: process.env.RESEND_API_KEY?.trim() || undefined,
    composioApiKey: process.env.COMPOSIO_API_KEY?.trim() || undefined,
    elevenLabsApiKey: process.env.ELEVENLABS_API_KEY?.trim() || undefined,
    ownVoice: ownService(process.env.AGNTIA_VOZ_URL, process.env.AGNTIA_VOZ_KEY, process.env.AGNTIA_VOZ),
    ownRender: ownService(process.env.AGNTIA_RENDER_URL, process.env.AGNTIA_RENDER_KEY, process.env.AGNTIA_RENDER),
    ownEar: ownService(process.env.AGNTIA_OIDO_URL, process.env.AGNTIA_OIDO_KEY, process.env.AGNTIA_OIDO),
    anamApiKey: process.env.ANAM_API_KEY?.trim() || undefined,
    simliApiKey: process.env.SIMLI_API_KEY?.trim() || undefined,
    simliFaceId: process.env.SIMLI_FACE_ID?.trim() || undefined,
    anamAvatarId: process.env.ANAM_AVATAR_ID?.trim() || process.env.ANAM_AVATAR_ID_2?.trim() || undefined,
    emailFrom: process.env.EMAIL_FROM?.trim() || undefined,
    vapiApiKey: process.env.VAPI_API_KEY?.trim() || undefined,
    vapiAssistantId: process.env.VAPI_ASSISTANT_ID?.trim() || undefined,
    whatsappMeta: {
      token: process.env.WHATSAPP_TOKEN?.trim() || undefined,
      phoneId: process.env.WHATSAPP_PHONE_ID?.trim() || undefined,
      businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim() || undefined,
      verifyToken: process.env.WHATSAPP_VERIFY_TOKEN?.trim() || undefined,
      appSecret: process.env.WHATSAPP_APP_SECRET?.trim() || undefined,
      graphVersion: process.env.WHATSAPP_GRAPH_VERSION?.trim() || "v21.0",
    },
    stripeApiKey: process.env.STRIPE_API_KEY,
    backupIntervalHours: Number(process.env.BACKUP_INTERVAL_HOURS ?? "24") || 0,
    backupRetentionDays: Number(process.env.BACKUP_RETENTION_DAYS ?? "7") || 0,
    // CONFIG_QUOTA_DEDUP_V1 - quotaPerSpeed estaba duplicado.
    quotaPerSpeed: {
      fastCallsPerHour: Number(process.env.FAST_CALLS_PER_HOUR ?? "600"),
      slowCallsPerHour: Number(process.env.SLOW_CALLS_PER_HOUR ?? "60"),
    },
    deferredAction: {
      windowMs: Number(process.env.DEFERRED_ACTION_WINDOW_MS ?? "8000"),
      dualAt: process.env.DEFERRED_ACTION_DUAL_AT
        ? Number(process.env.DEFERRED_ACTION_DUAL_AT)
        : null,
    },
    // TIMEOUTS_CONFIG_V1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â valores por defecto conservadores. Cada uno
    // configurable por env para ajustar en producciÃƒÆ’Ã‚Â³n sin redeploy.
    toolTimeouts: {
      llmFirstByteMs: Number(process.env.LLM_FIRST_BYTE_MS ?? "45000"),
      llmGlobalMs: Number(process.env.LLM_GLOBAL_MS ?? "120000"),
      googleHttpMs: Number(process.env.GOOGLE_HTTP_MS ?? "30000"),
      computerCommandMs: Number(process.env.COMPUTER_COMMAND_MS ?? "30000"),
      computerClientMs: Number(process.env.COMPUTER_CLIENT_MS ?? "35000"),
      whatsappSendMs: Number(process.env.WHATSAPP_SEND_MS ?? "20000"),
      stripeHttpMs: Number(process.env.STRIPE_HTTP_MS ?? "20000"),
      browserNavMs: Number(process.env.BROWSER_NAV_MS ?? "20000"),
    },
    // ORIGINS_CLEAN ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ALLOWED_ORIGINS="" daba [""], que no matchea nada pero ocupa
    // un hueco en el Set. Filtramos vacios y hacemos trim.
    // CONFIG_ALLOWED_ORIGINS_CLEAN_V1
    allowedOrigins: (
      process.env.ALLOWED_ORIGINS ?? "http://localhost:8081,http://127.0.0.1:8081"
    )
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    authProvider: (process.env.AUTH_PROVIDER as "session" | "supabase") ?? "session",
    ...(process.env.SUPABASE_URL?.trim()
      ? { supabaseUrl: process.env.SUPABASE_URL.trim().replace(/\/+$/, "") }
      : {}),
    ...(process.env.SUPABASE_JWT_SECRET?.trim()
      ? { supabaseJwtSecret: process.env.SUPABASE_JWT_SECRET.trim() }
      : {}),
    supabaseJwtAudience: process.env.SUPABASE_JWT_AUD?.trim() || "authenticated",
    authzEnabled: mode === "sample" ? process.env.AUTHZ_ENABLED !== "false" : true,
    fieldClassificationEnabled: mode === "sample" ? process.env.FIELD_CLASSIFICATION_ENABLED !== "false" : true,
    policyCacheTtlMs: Number(process.env.POLICY_CACHE_TTL_MS ?? "60000") || 60000,
    // CONFIG_AUDIT_V1 — trazabilidad (F6).
    auditTrailEnabled: process.env.AUDIT_TRAIL_ENABLED !== "false",
    recordHistoryEnabled: process.env.RECORD_HISTORY_ENABLED === "true",
  };
  if (
    mode === "live" &&
    (!config.accessKey || config.accessKey.length < 24 || !config.encryptionKey)
  )
    throw new Error(
      "Live mode requires AGENTE_ACCESS_KEY (24+ characters) and TOKEN_ENCRYPTION_KEY (32-byte base64)",
    );
  if (mode === "sample" && !["127.0.0.1", "localhost", "::1"].includes(config.host))
    throw new Error("Sample workspace is local-only. HOST must be a loopback address.");
  const personalEmail = process.env.AGNTIA_PERSONAL_EMAIL?.trim().toLowerCase();
  const personalKey = process.env.AGNTIA_PERSONAL_LAUNCH_KEY?.trim();
  const personalTenant = process.env.AGNTIA_PERSONAL_TENANT?.trim();
  if (personalTenant && autonomousTenant && personalTenant !== autonomousTenant) {
    throw new Error("La empresa del modo personal debe coincidir con la de la instalación.");
  }
  if (personalEmail || personalKey || personalTenant) {
    if (process.env.NODE_ENV !== "development" || mode !== "sample" ||
        config.host !== "127.0.0.1" || config.authProvider !== "session" ||
        config.publicUrl !== `http://127.0.0.1:${port}` ||
        !config.allowedOrigins.includes("http://127.0.0.1:5173")) {
      throw new Error("Personal session requires the loopback development profile.");
    }
    if (!personalEmail || !/^[^\s@]+@[^\s@]+$/.test(personalEmail) || !personalKey || !/^[a-f0-9]{64}$/.test(personalKey)) {
      throw new Error("Invalid personal session configuration.");
    }
    if (personalTenant && (!/^[a-z0-9-]{2,64}$/.test(personalTenant) || [DEFAULT_TENANT_ID, "system"].includes(personalTenant))) {
      throw new Error("Invalid personal tenant");
    }
    config.personalSession = { email: personalEmail, launchKey: personalKey, ...(personalTenant ? { tenantId: personalTenant } : {}) };
  }
  return config;
}