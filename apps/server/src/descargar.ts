// La página /descargar de El Mundo: manda al APK firmado de Android si está publicado y, si no, explica cómo instalar la web en cada aparato.
import { type Context, Hono } from "hono";

export const NOMBRE_MUNDO = "El Mundo de Sol";
/** Donde se publican las versiones del APK (repositorio público). */
const VERSIONES = "https://api.github.com/repos/uniscrolliabrain-cloud/agente/releases?per_page=20";

export type Aparato = "android" | "iphone" | "ordenador";

/** El aparato sale de lo que el navegador dice de sí mismo; si no se sabe, es un ordenador. */
export function aparatoDe(ua: string): Aparato {
  if (/iPhone|iPad|iPod/i.test(ua)) return "iphone";
  if (/Android/i.test(ua)) return "android";
  return "ordenador";
}

/** Saca la dirección del primer APK publicado en las versiones (sin borradores). */
export function apkDeVersiones(versiones: unknown): string | null {
  if (!Array.isArray(versiones)) return null;
  for (const v of versiones) {
    if (!v || typeof v !== "object" || (v as { draft?: boolean }).draft) continue;
    const assets = (v as { assets?: unknown }).assets;
    if (!Array.isArray(assets)) continue;
    for (const a of assets) {
      const x = a as { name?: unknown; browser_download_url?: unknown };
      if (
        typeof x.name === "string" &&
        x.name.toLowerCase().endsWith(".apk") &&
        typeof x.browser_download_url === "string" &&
        x.browser_download_url.startsWith("https://")
      )
        return x.browser_download_url;
    }
  }
  return null;
}

let guardado: { at: number; url: string | null } | null = null;
/** Mira si hay APK firmado publicado. Si GitHub no contesta o falla, se sigue por el navegador. */
export async function apkPublicado(fetchFn: typeof fetch = fetch, ahora = Date.now()): Promise<string | null> {
  if (guardado && ahora - guardado.at < 5 * 60_000) return guardado.url;
  try {
    const r = await fetchFn(VERSIONES, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent:": "AgntiaPro-ElMundo",
        "User-Agent": "AgntiaPro-ElMundo",
      },
      signal: AbortSignal.timeout(4000),
    });
    const url = r.ok ? apkDeVersiones(await r.json()) : null;
    guardado = { at: ahora, url };
    return url;
  } catch {
    guardado = { at: ahora, url: null };
    return null;
  }
}

const TEXTOS = {
  es: {
    titulo: "Descargar El Mundo de Sol",
    h1: "Lleva El Mundo a tu móvil",
    intro: "En un toque. Para entrar, usa tu cuenta de El Mundo.",
    bajar: "Descargar la app",
    apkNota: "APK firmado para Android.",
    androidSinApk: "Todavía no hay APK publicado. Instálala desde este navegador:",
    pasosAndroid:
      "En Chrome toca el menú ⋮ (arriba a la derecha) y «Instalar aplicación» o «Añadir a pantalla de inicio».",
    instalar: "Instalar la app",
    iphone: "Para añadirla en iPhone:",
    paso1: "Toca Compartir (el cuadrado con la flecha) en Safari.",
    paso2: "Toca «Añadir a pantalla de inicio» y luego «Añadir».",
    ordenador: "En el ordenador, instálala desde el navegador:",
    pasoOrdenador:
      "En Chrome o Edge pulsa el icono de instalar de la barra de direcciones, o el menú ⋮ › «Instalar aplicación».",
    abrir: "Abrir El Mundo",
    nota: "Para entrar hace falta tu cuenta de El Mundo.",
  },
  fr: {
    titulo: "Télécharger El Mundo de Sol",
    h1: "Emporte El Monde sur ton téléphone",
    intro: "En un geste. Pour entrer, utilise ton compte El Mundo.",
    bajar: "Télécharger l'application",
    apkNota: "APK signé pour Android.",
    androidSinApk: "Il n'y a pas encore d'APK publié. Installe-la depuis ce navigateur :",
    pasosAndroid:
      "Dans Chrome, touche le menu ⋮ (en haut à droite) puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
    instalar: "Installer l'application",
    iphone: "Pour l'ajouter sur iPhone :",
    paso1: "Touche Partager (le carré avec la flèche) dans Safari.",
    paso2: "Touche « Sur l'écran d'accueil » puis « Ajouter ».",
    ordenador: "Sur ordinateur, installe-la depuis le navigateur :",
    pasoOrdenador:
      "Dans Chrome ou Edge, clique l'icône d'installation dans la barre d'adresse, ou le menu ⋮ › « Installer l'application ».",
    abrir: "Ouvrir El Mundo",
    nota: "Pour entrer, il faut ton compte El Mundo.",
  },
} as const;

export interface OpcionesDescarga {
  aparato: Aparato;
  apk: boolean;
  idioma?: "es" | "fr";
}

/** La página pública de descarga. No lleva cuentas, nombres ni contraseñas. */
export function paginaDescargar({ aparato, apk, idioma = "es" }: OpcionesDescarga): string {
  const t = TEXTOS[idioma],
    instalar = (aparato === "android" && !apk) || aparato === "ordenador";
  const cuerpo =
    aparato === "android"
      ? apk
        ? `<a class="b" href="/descargar/apk">${t.bajar}</a><p class="n">${t.apkNota}</p>`
        : `<p>${t.androidSinApk}</p><button class="b" id="instalar" type="button" hidden>${t.instalar}</button><p class="n">${t.pasosAndroid}</p>`
      : aparato === "iphone"
        ? `<p>${t.iphone}</p><ol><li>${t.paso1}</li><li>${t.paso2}</li></ol>`
        : `<p>${t.ordenador}</p><button class="b" id="instalar" type="button" hidden>${t.instalar}</button><p class="n">${t.pasoOrdenador}</p>`;
  const guion = instalar
    ? `<script>(function(){var b=document.getElementById("instalar");if(!b)return;var o=null;addEventListener("beforeinstallprompt",function(e){e.preventDefault();o=e;b.hidden=false;});b.addEventListener("click",function(){if(!o)return;o.prompt();o=null;b.hidden=true;});addEventListener("appinstalled",function(){b.hidden=true;});})();</script>`
    : "";
  return `<!doctype html>
<html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#08070f"><title>${t.titulo}</title><link rel="manifest" href="/descargar/manifest.webmanifest"><style>
*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px 18px;background:radial-gradient(70% 45% at 50% 0,#2a1160 0,transparent 75%),#08070f;color:#fff4e0;font:500 17px/1.5 Manrope,system-ui,sans-serif}
main{width:min(100%,460px);display:grid;gap:16px;text-align:center;justify-items:center}h1{margin:0;font-size:30px;line-height:1.1;font-weight:800}p{margin:0;color:#b9b3cc}.b{display:inline-flex;align-items:center;justify-content:center;min-height:56px;padding:0 26px;border:0;border-radius:14px;background:#ffa928;color:#1b0f00;font:inherit;font-size:19px;font-weight:800;text-decoration:none;cursor:pointer}.b[hidden]{display:none}.n{font-size:15px}ol{margin:0;padding-left:22px;text-align:left;display:grid;gap:10px}a.otra{color:#fff4e0;font-weight:700;text-underline-offset:3px;padding:12px}.nota{font-size:14px}
</style></head><body><main><h1>${t.h1}</h1><p>${t.intro}</p>${cuerpo}<a class="otra" href="/?puerta=mundo">${t.abrir}</a><p class="nota">${t.nota}</p></main>${guion}</body></html>`;
}

const MANIFIESTO = JSON.stringify({
  id: "/?acceso=1&puerta=mundo",
  name: NOMBRE_MUNDO,
  short_name: "El Mundo",
  lang: "es",
  start_url: "/?acceso=1&puerta=mundo",
  scope: "/",
  display: "standalone",
  background_color: "#08070f",
  theme_color: "#08070f",
  icons: [
    { src: "/agntiapro-icon.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/app-icons/agntia-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/app-icons/agntia-maskable.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});

/** Rutas de /descargar. `apk` se puede cambiar en las pruebas para no salir a internet. */
export function descargarRoutes(apk: () => Promise<string | null> = apkPublicado) {
  const app = new Hono();
  const pagina = async (c: Context) => {
    const u = new URL(c.req.url),
      pedido = (u.searchParams.get("l") ?? "").toLowerCase();
    const idioma =
      pedido === "fr" || (!pedido && (c.req.header("accept-language") ?? "").toLowerCase().startsWith("fr"))
        ? "fr"
        : "es";
    const html = paginaDescargar({
      aparato: aparatoDe(c.req.header("user-agent") ?? ""),
      apk: Boolean(await apk()),
      idioma,
    });
    return c.html(html, 200, { "Cache-Control": "no-cache" });
  };
  app.get("/descargar", pagina);
  app.get("/descargar/", pagina);
  app.get("/descargar/apk", async (c) => {
    const url = await apk();
    if (!url) return c.redirect("/descargar");
    c.header("Cache-Control", "no-store");
    return c.redirect(url);
  });
  app.get("/descargar/manifest.webmanifest", (c) =>
    c.body(MANIFIESTO, 200, { "Content-Type": "application/manifest+json", "Cache-Control": "no-store" }),
  );
  return app;
}
