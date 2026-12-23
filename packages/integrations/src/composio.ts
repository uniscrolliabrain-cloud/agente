// COMPOSIO_V1 - cuentas externas conectadas a traves de Composio (API v3.1).
//
// Composio guarda el token de la cuenta: aqui solo se conocen referencias. Las
// llamadas usan `tools/execute/proxy`, que reenvia la peticion a la API del
// proveedor con la cuenta conectada; no se importa su catalogo de herramientas.
//
// Regla de resultado (la misma que Google y Resend): un 4xx es rechazo
// definitivo; un 5xx o un fallo de red en una escritura deja el resultado
// DESCONOCIDO, porque el proveedor pudo aceptarla. Nunca se reintenta aqui.
import { AppError, OutcomeUnknownError } from "../../domain/src/errors.ts";

const BASE = "https://backend.composio.dev/api/v3.1";
const TIMEOUT_MS = 30_000;

export interface ComposioAccount {
  id: string;
  status: string;
  toolkit: string;
}
export interface ProxyRequest {
  accountId: string;
  userId: string;
  method: "GET" | "POST" | "PUT" | "PATCH";
  /** URL absoluta de la API del proveedor. */
  endpoint: string;
  query?: Record<string, string>;
  headers?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
}
export interface ProxyResponse {
  status: number;
  data: unknown;
}

export class ComposioClient {
  constructor(private readonly options: { apiKey: string; fetch?: typeof fetch }) {}

  private async call(method: string, path: string, body?: unknown, effect = false, signal?: AbortSignal): Promise<{ status: number; data: any }> {
    const timeout = AbortSignal.timeout(TIMEOUT_MS);
    let response: Response, text: string;
    try {
      response = await (this.options.fetch ?? fetch)(BASE + path, {
        method,
        headers: { "x-api-key": this.options.apiKey, "content-type": "application/json" },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      text = await response.text();
    } catch {
      if (effect) throw new OutcomeUnknownError("Composio no confirmó el resultado");
      throw new AppError("No se pudo hablar con Composio", 502);
    }
    let data: unknown;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (response.ok) return { status: response.status, data };
    if (effect && response.status >= 500) throw new OutcomeUnknownError("Composio no confirmó el resultado");
    if (response.status === 401 || response.status === 403) throw new AppError("Composio no acepta la llave configurada", 502);
    throw new AppError(`Composio rechazó la petición (${response.status})`, response.status === 404 ? 404 : 502);
  }

  /** Configuracion OAuth propia de la app; se crea una sola vez y luego se reutiliza. */
  async authConfig(toolkit: string, name: string, scopes: string[]): Promise<string> {
    const query = new URLSearchParams({ toolkit_slug: toolkit, search: name, limit: "50" });
    const { data } = await this.call("GET", `/auth_configs?${query}`);
    const found = (Array.isArray(data?.items) ? data.items : []).find((item: any) => item?.name === name && item?.status === "ENABLED");
    if (typeof found?.id === "string") return found.id;
    const created = await this.call("POST", "/auth_configs", {
      toolkit: { slug: toolkit },
      auth_config: { type: "use_composio_managed_auth", name, credentials: { scopes } },
    });
    const id = created.data?.auth_config?.id;
    if (typeof id !== "string") throw new AppError("Composio no devolvió la configuración", 502);
    return id;
  }

  /** Enlace donde la persona autoriza la cuenta en la pagina del proveedor. */
  async link(authConfigId: string, userId: string, callbackUrl: string): Promise<{ url: string; accountId: string }> {
    const { data } = await this.call("POST", "/connected_accounts/link", {
      auth_config_id: authConfigId, user_id: userId, callback_url: callbackUrl,
    });
    if (typeof data?.redirect_url !== "string" || !data.redirect_url.startsWith("https://") || typeof data?.connected_account_id !== "string")
      throw new AppError("Composio no devolvió el enlace", 502);
    return { url: data.redirect_url, accountId: data.connected_account_id };
  }

  async account(id: string): Promise<ComposioAccount> {
    const { data } = await this.call("GET", `/connected_accounts/${encodeURIComponent(id)}`);
    return { id, status: String(data?.status ?? ""), toolkit: String(data?.toolkit?.slug ?? "") };
  }

  /** Retira la cuenta en Composio y pide revocar el permiso en el proveedor. */
  async remove(id: string): Promise<void> {
    try { await this.call("DELETE", `/connected_accounts/${encodeURIComponent(id)}?revoke_on_delete=true`); }
    catch (error) { if (!(error instanceof AppError && error.status === 404)) throw error; }
  }

  async proxy(request: ProxyRequest): Promise<ProxyResponse> {
    const parameters = [
      ...Object.entries(request.query ?? {}).map(([name, value]) => ({ name, value, type: "query" })),
      ...Object.entries(request.headers ?? {}).map(([name, value]) => ({ name, value, type: "header" })),
    ];
    const effect = request.method !== "GET";
    const { data } = await this.call("POST", "/tools/execute/proxy", {
      connected_account_id: request.accountId, user_id: request.userId,
      endpoint: request.endpoint, method: request.method, parameters,
      ...(request.body === undefined ? {} : { body: request.body }),
    }, effect, request.signal);
    const status = data?.status;
    if (!Number.isInteger(status)) {
      if (effect) throw new OutcomeUnknownError("Composio no confirmó el resultado");
      throw new AppError("Respuesta de Composio no válida", 502);
    }
    if (effect && status >= 500) throw new OutcomeUnknownError("El proveedor no confirmó el resultado");
    return { status, data: data.data };
  }
}
