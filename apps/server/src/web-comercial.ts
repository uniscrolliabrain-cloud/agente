import type { MiddlewareHandler } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";

/**
 * WEB_COMERCIAL_V1 - www.agntiapro.com es la web comercial y app.agntiapro.com la aplicación.
 * Las dos salen de este mismo servidor. Con el dominio comercial solo se entregan la portada,
 * lo legal y sus imágenes: ni la API ni la aplicación responden ahí.
 */
export const WEB_ORIGIN = "https://www.agntiapro.com";
export const APP_ORIGIN = "https://app.agntiapro.com";
const APEX = "agntiapro.com";
const WWW = "www.agntiapro.com";

const LEGACY_LEGAL: Record<string, string> = {
  "/aviso-legal.html": "aviso-legal",
  "/privacidad.html": "privacidad",
  "/terminos.html": "terminos",
  "/cookies.html": "cookies",
  "/transparencia-ia.html": "transparencia-ia",
  "/confianza.html": "confianza-seguridad",
};
const PAGES = new Set(["/", "/legal", "/legal/"]);
const FILES = /^\/(?:sitio\/assets\/[\w.-]+|landing\/[\w.-]+|agntiapro-(?:icon\.png|apple\.png|compartir\.jpg)|favicon\.ico)$/;
/** Las entradas a la app que vivían en www siguen valiendo: llevan a la pantalla de acceso. */
const entersApp = (path: string, query: URLSearchParams) =>
  path === "/login" || path === "/acceso" || path.startsWith("/api/auth/oauth/") || (path === "/" && query.get("acceso") === "1");

export function webComercial(webDist: string | undefined): MiddlewareHandler {
  const files = webDist ? serveStatic({ root: webDist }) : undefined;
  const page = webDist ? serveStatic({ root: webDist, path: "sitio/index.html" }) : undefined;
  return async (c, next) => {
    const host = (c.req.header("host") ?? "").toLowerCase().replace(/:\d+$/, "");
    if (host !== WWW && host !== APEX) return next();
    const url = new URL(c.req.url);
    c.header("X-Content-Type-Options", "nosniff");
    c.header("X-Frame-Options", "DENY");
    c.header("Referrer-Policy", "strict-origin-when-cross-origin");
    c.header("Strict-Transport-Security", "max-age=31536000");
    c.header("Cache-Control", "no-cache");
    if (c.req.method !== "GET" && c.req.method !== "HEAD") return c.json({ error: "Not found" }, 404);
    if (entersApp(url.pathname, url.searchParams)) return c.redirect(`${APP_ORIGIN}/?acceso=1`, 302);
    if (host === APEX) return c.redirect(`${WEB_ORIGIN}${url.pathname}${url.search}`, 301);
    const legal = LEGACY_LEGAL[url.pathname];
    if (legal) return c.redirect(`/legal#${legal}`, 302);
    if (url.pathname === "/robots.txt") return c.text("User-agent: *\nAllow: /\n");
    const missing = async () => {};
    if (PAGES.has(url.pathname)) {
      const response = await page?.(c, missing);
      return response ?? c.text("La web vuelve en un momento.", 503);
    }
    if (FILES.test(url.pathname)) {
      const response = await files?.(c, missing);
      if (response) {
        response.headers.set("Cache-Control", url.pathname.startsWith("/sitio/assets/") ? "public, max-age=31536000, immutable" : "public, max-age=86400");
        return response;
      }
    }
    return c.html(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>No está aquí · AgntiaPro</title><body style="font:18px/1.5 system-ui;margin:20vh auto;max-width:26em;padding:0 24px"><p>Esta página no existe.</p><p><a href="/">Volver a AgntiaPro</a></p>`, 404);
  };
}
