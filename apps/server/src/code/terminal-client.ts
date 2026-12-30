// CODE_TERMINALS_V1 - el puente habla con el proceso de los terminales por su socket.
// Solo recibe datos: un terminal comprometido no puede hacer que el puente ejecute nada.
import { request } from "node:http";
import { Readable } from "node:stream";
import { TERMINAL_ID, type TerminalInfo } from "./terminals.ts";

export type TerminalRequest = (path: string, init?: { method?: "GET" | "POST"; body?: unknown; signal?: AbortSignal }) => Promise<Response>;

export function socketTerminalRequest(socketPath: string): TerminalRequest {
  return (path, init = {}) => new Promise((resolve, reject) => {
    const body = init.body === undefined ? undefined : JSON.stringify(init.body);
    const outgoing = request({
      socketPath, path, method: init.method ?? "GET", ...(init.signal ? { signal: init.signal } : {}),
      headers: { host: "terminal", ...(body === undefined ? {} : { "content-type": "application/json", "content-length": Buffer.byteLength(body) }) },
    }, (incoming) => {
      incoming.on("error", () => {});
      resolve(new Response(Readable.toWeb(incoming) as ReadableStream<Uint8Array>, {
        status: incoming.statusCode ?? 502, headers: { "content-type": incoming.headers["content-type"] ?? "application/json" },
      }));
    });
    outgoing.on("error", reject);
    outgoing.end(body);
  });
}

interface Lista { max: number; server: boolean; terminals: TerminalInfo[] }
/**
 * TERMINAL_SERVIDOR_V1 - el terminal del servidor vive en otro proceso, con su usuario, su carpeta y su llave.
 * Aqui se juntan los dos en una sola lista y cada orden va al suyo. Manda lo que diga el del servidor: lo que
 * llega del otro nunca se ensena como «Servidor».
 */
export function splitTerminalRequest(computer: TerminalRequest, server?: TerminalRequest): TerminalRequest {
  const home = new Map<string, TerminalRequest>();
  const learn = (id: string, host: TerminalRequest) => { if (home.size > 200) home.clear(); home.set(id, host); };
  const plain = (item: TerminalInfo): TerminalInfo => ({ ...item, target: "computer", name: /^Terminal \d{1,3}$/.test(item.name) ? item.name : "Terminal" });
  /** Sin respuesta del servidor no se adivina: una tecla no puede acabar en el terminal que no es. */
  const hostOf = async (id: string): Promise<TerminalRequest> => {
    const known = home.get(id);
    if (known) return known;
    if (!server) return computer;
    const response = await server(`/terminals/${id}`, { signal: AbortSignal.timeout(5_000) });
    await response.body?.cancel();
    if (!response.ok && response.status !== 404) throw Error("terminal_server_unknown");
    const host = response.ok ? server : computer;
    learn(id, host);
    return host;
  };
  return async (path, init = {}) => {
    const list = path === "/terminals", get = (init.method ?? "GET") === "GET";
    if (list && !get) return (init.body as { target?: unknown } | undefined)?.target === "server" && server ? server(path, init) : computer(path, init);
    if (!list) {
      const id = path.split("/")[2]?.split("?")[0] ?? "";
      if (!TERMINAL_ID.test(id)) return Response.json({ error: "terminal_closed" }, { status: 404 });
      const host = await hostOf(id), response = await host(path, init);
      if (response.status === 404 || path.endsWith("/close")) home.delete(id);
      return response;
    }
    const [mine, theirs] = await Promise.all([computer(path, init), server?.(path, init).catch(() => undefined)]);
    if (!mine.ok) { await theirs?.body?.cancel(); return mine; }
    const base = await mine.json() as Lista, admin = theirs?.ok ? await theirs.json() as Lista : undefined;
    if (!theirs?.ok) await theirs?.body?.cancel();
    const own = new Set(admin?.terminals.map((item) => item.id));
    for (const id of own) learn(id, server!);
    const others = base.terminals.filter((item) => !own.has(item.id)).map(plain);
    if (admin) for (const item of others) learn(item.id, computer);
    return Response.json({ ...base, server: admin?.server === true, terminals: [...others, ...admin?.terminals ?? []].sort((a, b) => a.createdAt.localeCompare(b.createdAt)) });
  };
}
