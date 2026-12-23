// COMPOSIO_PERSONAL_V1 - la clave personal de Composio (`ck_`), la que se usa en
// Claude Code o Codex. No vale para la API de proyectos: entra por
// connect.composio.dev y ve las cuentas que su duena ya tiene conectadas.
//
// Aqui solo se usan tres operaciones fijas: mirar la conexion, pedir el enlace y
// reenviar una peticion al proveedor. Su catalogo no llega al modelo.
//
// Misma regla de resultado que composio.ts: una escritura sin confirmar queda
// DESCONOCIDA y nunca se repite.
import { gunzipSync } from "node:zlib";
import { AppError, OutcomeUnknownError } from "../../domain/src/errors.ts";
import type { ComposioAccount, ProxyRequest, ProxyResponse } from "./composio.ts";

const URL_MCP = "https://connect.composio.dev/mcp";
const TIMEOUT_MS = 30_000;
/** Lo que cabe en una respuesta de su sandbox, con margen, y cuantas se piden como mucho. */
const PART = 36_000, MAX_PARTS = 12;

export const isPersonalKey = (key: string) => key.startsWith("ck_");

export class ComposioPersonalClient {
  readonly personal = true;
  constructor(private readonly options: { apiKey: string; fetch?: typeof fetch }) {}

  private async tool(name: string, args: unknown, effect = false, signal?: AbortSignal): Promise<any> {
    const lost = () => effect ? new OutcomeUnknownError("Composio no confirmó el resultado") : new AppError("No se pudo hablar con Composio", 502);
    const timeout = AbortSignal.timeout(TIMEOUT_MS);
    let response: Response, text: string;
    try {
      response = await (this.options.fetch ?? fetch)(URL_MCP, {
        method: "POST", redirect: "error",
        headers: { "x-consumer-api-key": this.options.apiKey, "content-type": "application/json", accept: "application/json, text/event-stream" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      text = await response.text();
    } catch { throw lost(); }
    if (response.status === 401 || response.status === 403) throw new AppError("Composio no acepta la llave configurada", 502);
    if (!response.ok) {
      if (response.status >= 500) throw lost();
      throw new AppError(`Composio rechazó la petición (${response.status})`, 502);
    }
    try {
      const messages = /^\s*\{/.test(text) ? [text] : text.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5));
      const reply = messages.map((m) => JSON.parse(m)).find((m) => m?.id === 1);
      const data = JSON.parse(reply.result.content.find((c: any) => c?.type === "text").text);
      if (reply.result.isError || data?.successful !== true) throw new Error("sin confirmar");
      return data.data;
    } catch { throw lost(); }
  }

  private async connection(toolkit: string, action: "list" | "add"): Promise<any> {
    return (await this.tool("COMPOSIO_MANAGE_CONNECTIONS", { toolkits: [{ name: toolkit, action }] }))?.results?.[toolkit];
  }

  /** La cuenta que Composio usa por defecto, si hay alguna activa. */
  async active(toolkit: string): Promise<ComposioAccount | null> {
    const accounts = (await this.connection(toolkit, "list"))?.accounts;
    const live = (Array.isArray(accounts) ? accounts : []).filter((a: any) => typeof a?.id === "string" && String(a.status).toLowerCase() === "active");
    const chosen = live.find((a: any) => a.is_default) ?? live[0];
    return chosen ? { id: chosen.id, status: "ACTIVE", toolkit } : null;
  }

  async authorize(toolkit: string): Promise<string> {
    const url = (await this.connection(toolkit, "add"))?.redirect_url;
    if (typeof url !== "string" || !url.startsWith("https://")) throw new AppError("Composio no devolvió el enlace. Conecta la cuenta en su web y vuelve a intentarlo.", 502);
    return url;
  }

  async proxy(request: ProxyRequest): Promise<ProxyResponse> {
    const effect = request.method !== "GET";
    const parameters = [
      ...Object.entries(request.query ?? {}).map(([name, value]) => ({ name, value, type: "query" })),
      ...Object.entries(request.headers ?? {}).map(([name, value]) => ({ name, value, type: "header" })),
    ];
    const data = await this.tool("COMPOSIO_PROXY_EXECUTE", {
      toolkit_slug: "github", endpoint: request.endpoint, method: request.method, parameters,
      ...(request.body === undefined ? {} : { body: request.body }),
    }, effect, request.signal);
    // Una respuesta grande llega recortada, con el resto en un archivo de su sandbox.
    const file = data?.remote_file_info?.file_path;
    const seen = file === undefined ? data : data?.results?.[0]?.response?.data_preview;
    const status = seen?.status;
    if (!Number.isInteger(status)) {
      if (effect) throw new OutcomeUnknownError("Composio no confirmó el resultado");
      throw new AppError("Respuesta de Composio no válida", 502);
    }
    if (effect && status >= 500) throw new OutcomeUnknownError("El proveedor no confirmó el resultado");
    // De una escritura basta el resumen: ya se sabe que se hizo.
    if (file === undefined || effect) return { status, data: seen.data };
    return { status, data: await this.whole(file, request.signal) };
  }

  /** El archivo entero, comprimido y por partes. Nunca devuelve algo a medias. */
  private async whole(file: unknown, signal?: AbortSignal): Promise<unknown> {
    if (typeof file !== "string" || !/^\/mnt\/files\/[\w./-]+$/.test(file) || file.includes("..")) throw new AppError("Respuesta de Composio no válida", 502);
    const packed = `jq -c '.results[0].response.data.data' '${file}' | gzip -9n | base64 -w0`;
    const run = async (command: string) => String((await this.tool("COMPOSIO_REMOTE_BASH_TOOL", { command }, false, signal))?.stdout ?? "");
    const [size, first = ""] = (await run(`o=$(${packed}); echo \${#o}; printf %s "$o" | head -c ${PART}`)).split("\n");
    const total = Number(size), parts = Math.ceil(total / PART);
    if (!Number.isInteger(total) || total <= 0) throw new AppError("Respuesta de Composio no válida", 502);
    if (parts > MAX_PARTS) throw new AppError("Es demasiado grande para abrirlo desde el chat.", 422);
    // Cada parte se calcula del original: dos lecturas a la vez no se mezclan.
    const rest = await Promise.all(Array.from({ length: parts - 1 }, (_, i) => run(`${packed} | tail -c +${(i + 1) * PART + 1} | head -c ${PART}`)));
    const all = [first, ...rest].map((p) => p.trim()).join("");
    try {
      if (all.length !== total) throw new Error("incompleto");
      return JSON.parse(gunzipSync(Buffer.from(all, "base64"), { maxOutputLength: 32 * 1024 * 1024 }).toString("utf8"));
    } catch { throw new AppError("Composio devolvió la respuesta incompleta.", 502); }
  }
}
