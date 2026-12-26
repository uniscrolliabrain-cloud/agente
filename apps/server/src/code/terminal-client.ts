// CODE_TERMINALS_V1 - el puente habla con el proceso de los terminales por su socket.
// Solo recibe datos: un terminal comprometido no puede hacer que el puente ejecute nada.
import { request } from "node:http";
import { Readable } from "node:stream";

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
