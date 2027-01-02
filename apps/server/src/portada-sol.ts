// Lo propio de elmundodesol.agntiapro.com: el título, la foto al compartirlo y el nombre al instalarlo. La app y la entrada son las de siempre.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { MiddlewareHandler } from "hono";

/**
 * PORTADA_SOL_V1 - otra puerta a la misma aplicación. Aquí no se decide quién entra: eso sigue
 * en la sesión. La portada la pinta el navegador (`apps/web/src/portada-sol/`).
 */
export const SOL_HOST = "elmundodesol.agntiapro.com";
export const SOL_ORIGIN = `https://${SOL_HOST}`;
const NOMBRE = "El Mundo de Sol", FRASE = "Juegos, manga, música y dos que no duermen nunca.";

/** La página de la app con el nombre de esta puerta. Si index.html cambia, lo que no encaje se queda como estaba. */
export function paginaSol(html: string): string {
  return html
    .replace("<title>AgntiaPro</title>", `<title>${NOMBRE}</title>\n    <meta name="description" content="${FRASE}" />\n    <meta name="robots" content="noindex" />`)
    .replace('name="theme-color" content="#f5f4f7"', 'name="theme-color" content="#08070f"')
    .replace('name="application-name" content="AgntiaPro"', `name="application-name" content="${NOMBRE}"`)
    .replace('name="apple-mobile-web-app-title" content="AgntiaPro"', `name="apple-mobile-web-app-title" content="${NOMBRE}"`)
    .replace('property="og:title" content="AgntiaPro"', `property="og:title" content="${NOMBRE}"`)
    .replace("https://app.agntiapro.com/agntiapro-compartir.jpg", `${SOL_ORIGIN}/elmundo-compartir.jpg`)
    .replace('<div id="mo-boot"', '<div id="mo-boot" data-dark=""');
}

const MANIFIESTO = JSON.stringify({
  id: "/", name: NOMBRE, short_name: NOMBRE, lang: "es", start_url: "/", scope: "/", display: "standalone",
  background_color: "#08070f", theme_color: "#08070f",
  icons: [
    { src: "/agntiapro-icon.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/app-icons/agntia-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/app-icons/agntia-maskable.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});

export function portadaSol(webDist: string | undefined): MiddlewareHandler {
  return async (c, next) => {
    const host = (c.req.header("host") ?? "").toLowerCase().replace(/:\d+$/, "");
    if (host !== SOL_HOST || !webDist || (c.req.method !== "GET" && c.req.method !== "HEAD")) return next();
    if (c.req.path === "/") return c.html(paginaSol(readFileSync(join(webDist, "index.html"), "utf8")));
    if (c.req.path === "/manifest.webmanifest") return c.body(MANIFIESTO, 200, { "Content-Type": "application/manifest+json" });
    if (c.req.path === "/robots.txt") return c.text("User-agent: *\nDisallow:\n");
    return next();
  };
}
