// Cierra al apagar las conexiones de avisos en directo, que no acaban nunca solas.
import type { IncomingMessage, Server, ServerResponse } from "node:http";

/** PARADA_RAPIDA_V1 - `server.close()` deja de aceptar visitas y espera a las abiertas. Cada pestaña tiene una de avisos
 * sin final, así que siempre se agotaba la espera (10 s) y Cloudflare daba error mientras tanto. Solo se cortan esas
 * (GET y event-stream): el navegador vuelve a conectar solo. Una respuesta del chat va por POST y sigue teniendo su margen. */
export function trackLiveStreams(server: Server): () => void {
  const open = new Set<ServerResponse>();
  let closing = false;
  // Delante de Hono: una ruta sin esperas contesta en cuanto llega la petición.
  server.prependListener("request", (req: IncomingMessage, res: ServerResponse) => {
    if (req.method !== "GET") return;
    // Hono pasa las cabeceras directamente a writeHead, y entonces getHeader no las conoce.
    const write = res.writeHead;
    res.writeHead = function (this: ServerResponse, ...args: unknown[]) {
      const headers = args.find((a) => typeof a === "object" && a !== null && !Array.isArray(a)) as Record<string, unknown> | undefined;
      const type = Object.entries(headers ?? {}).find(([name]) => name.toLowerCase() === "content-type")?.[1] ?? res.getHeader("content-type");
      if (String(type ?? "").startsWith("text/event-stream")) { open.add(res); res.once("close", () => open.delete(res)); }
      return write.apply(res, args as Parameters<typeof write>);
    } as typeof res.writeHead;
  });
  return () => {
    if (closing) return;
    closing = true;
    // Una petición que aún no había contestado puede abrir su stream después: se repasa mientras dure la parada.
    // Una conexión que ya ha contestado tampoco debe alargarla.
    const sweep = () => { for (const res of open) res.destroy(); server.closeIdleConnections(); };
    sweep();
    setInterval(sweep, 250).unref();
  };
}
