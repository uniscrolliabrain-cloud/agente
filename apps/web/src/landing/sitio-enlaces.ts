/**
 * La misma web se ve en www.agntiapro.com (en la raíz) y, para probarla, en /sitio/ de la app o
 * de la antesala. «Acceso clientes» lleva siempre a la pantalla de entrada que le corresponde.
 */
export function siteLinks({ pathname }: { pathname: string }) {
  const trial = pathname === "/sitio" || pathname.startsWith("/sitio/");
  const base = trial ? "/sitio/" : "/";
  return {
    base,
    login: trial ? "/?acceso=1" : "https://app.agntiapro.com/?acceso=1",
    legal: pathname.replace(/\/+$/, "") === `${base}legal`,
  };
}
