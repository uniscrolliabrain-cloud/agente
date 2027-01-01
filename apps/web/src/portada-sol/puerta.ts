// Cuándo se enseña la portada de elmundodesol.agntiapro.com y cómo se entra desde ella a El Mundo.

import type { AuthUser, LoginResponse } from "../api/auth";
import { setSession } from "../api/client";
import { txt, txtDato } from "../i18n";

export const SOL_HOST = "elmundodesol.agntiapro.com",
  ESPACIO = "juego";
/** Marca del aparato que ya entró por la puerta de El Mundo: al abrir sin sesión vuelve a ver su portada. */
export const MARCA_MUNDO = "agntia.puerta.mundo";
const leeMarca = (): boolean => {
  try {
    return localStorage.getItem(MARCA_MUNDO) === "1";
  } catch {
    return false;
  }
};
/** En su dominio sale siempre que no haya sesión. En los demás, solo para verla (?portada=sol), con ?puerta=mundo o si ya entró por aquí. */
export const esPuertaSol = (
  { hostname, search }: { hostname: string; search: string },
  marca = leeMarca(),
): "puerta" | "muestra" | null => {
  const p = new URLSearchParams(search);
  return hostname === SOL_HOST
    ? "puerta"
    : p.get("portada") === "sol"
      ? "muestra"
      : p.get("puerta") === "mundo"
        ? "puerta"
        : marca && p.get("acceso") !== "1"
          ? "puerta"
          : null;
};

async function pide<T>(path: string, token: string | null, body?: unknown): Promise<T> {
  const r = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const dicho = (await r.json().catch(() => ({}))) as { error?: unknown };
  if (!r.ok)
    throw new Error(
      typeof dicho.error === "string" ? txtDato(dicho.error) : txt("No se ha podido entrar. Inténtalo de nuevo."),
    );
  return dicho as T;
}
/**
 * La misma entrada de siempre, pero la sesión se guarda cuando ya se sabe que es de El Mundo:
 * así no asoma antes la otra empresa de quien tenga las dos.
 */
export async function entraEnElMundo(direccion: string, clave: string): Promise<void> {
  const quien = direccion.trim();
  const dentro = await pide<LoginResponse>("/api/auth/agntia/entrar", null, { direccion: quien, clave })
    // Las cuentas antiguas entran con su email entero.
    .catch((primero: unknown) => {
      if (!quien.includes("@")) throw primero;
      return pide<LoginResponse>("/api/auth/login", null, { email: quien, password: clave }).catch(() => {
        throw primero;
      });
    });
  const yo = await pide<AuthUser>("/api/auth/me", dentro.token);
  let token = dentro.token;
  if (yo.tenantId !== ESPACIO) {
    if (!yo.companies?.some((c) => c.tenantId === ESPACIO)) {
      await pide("/api/auth/logout", token, {}).catch(() => undefined);
      throw new Error(txt("Esa cuenta es de AgntiaPro, pero no de El Mundo. Entra por la web de siempre."));
    }
    token = (await pide<{ token: string }>("/api/auth/switch-tenant", token, { tenantId: ESPACIO })).token;
  }
  localStorage.setItem("agente_user", JSON.stringify({ ...yo, tenantId: ESPACIO }));
  try {
    localStorage.setItem(MARCA_MUNDO, "1");
  } catch {
    /* sin almacenamiento, la sesión sigue igual */
  }
  if (esPuertaSol(window.location) === "muestra") window.history.replaceState(null, "", window.location.pathname);
  setSession({ token, mode: dentro.mode ?? "live", tenantId: ESPACIO });
}
