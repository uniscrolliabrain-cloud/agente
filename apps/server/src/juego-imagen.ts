// Las imágenes que hacen Maya y Gonzo en el espacio de juegos: un filtro para menores, un tope por persona y día y nada más que dibujos.
//
// MAYA_IMAGEN_V1 - usa la misma herramienta del chat de Agntia (`crear-tools.ts`) y su mismo tope de gasto del día. No abre los vídeos.
import { z } from "zod";
import { CREACIONES, crearToolset } from "./crear-tools.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { fold } from "./engine/search/analyzer.ts";
import type { ChatToolset } from "./engine/chat-tool.ts";
import type { CreaConIa } from "./estudio-app.ts";
import { cuida } from "./juego-cuidado.ts";

export const IMAGENES_AL_DIA = 8;
/** El modelo describe la imagen casi siempre en inglés. Aquí va lo que `cuida` deja pasar al hablar y no debe salir en un dibujo. */
const NO_INGLES = /\b(nudes?|nudity|naked|nsfw|sexy|sexual\w*|lingerie|underwear|panties|bikinis?|topless|shirtless|breasts?|cleavage|erotic\w*|porn\w*|hentai|seductive|sensual|kissing|gore|gory|bloody|blood|dismember\w*|decapitat\w*|beheaded|corpses?|torture\w*|suicid\w*|self harm|hanging (him|her|them)self|drugs?|cocaine|heroin|marijuana|cannabis|cigarettes?|vape|vaping|drunk|alcohol|beer|vodka|whisky|nazis?|swastika|hitler|terrorist\w*|school shooting)\b/;
const NO_ESPANOL = /\b(sangre|sangriento|decapitad\w*|descuartiz\w*|cadaver(es)?|tortura\w*|drogas?|cocaina|marihuana|porros?|cigarr\w*|tabaco|borrach\w*|cerveza|nazis?|esvastica|hitler|terrorista\w*|sin ropa|bikini)\b/;
const NO_FRANCES = /\b(sanglante?s?|ensanglante\w*|nue?s?|deshabille\w*|lingerie|soutien gorge|cadavres?|drogues?|cigarettes?|alcool|biere|ivres?|croix gammee|terroristes?)\b/;
export function dibujable(descripcion: string): boolean {
  const t = fold(descripcion).replace(/[^a-z0-9]+/g, " ");
  return !cuida(descripcion) && !NO_INGLES.test(t) && !NO_ESPANOL.test(t) && !NO_FRANCES.test(t);
}
const PARA_MENORES = " Family-friendly illustration suitable for children, everyone fully clothed, no real people, no text.";

type Args = Parameters<typeof crearToolset>;
export function imagenesDeMaya(sitio: Args[0], ia: CreaConIa, scope: Args[2], owner: string, turn: { threadId: string; messageId: string }, signal: AbortSignal, did: Args[6], coste: Args[7], ahora = Date.now): ChatToolset | null {
  const suave: CreaConIa = { dibuja: (e) => ia.dibuja({ ...e, descripcion: e.descripcion + PARA_MENORES }), filma: () => Promise.reject(new Error("aquí no se hacen vídeos")) };
  const base = crearToolset(sitio, suave, scope, owner, { ...turn, personaId: "agntia-laia" }, signal, did, coste)?.tools.find((t) => t.name === "crear_imagen");
  if (!base) return null;
  const parameters = z.object({ descripcion: z.string().trim().min(3).max(1200).describe("Lo que se tiene que ver, con detalle y en inglés. Dibujos, nunca personas reales"), forma: z.enum(["1:1", "16:9", "9:16"]).default("1:1") });
  return { instructions: "", tools: [{ name: "crear_imagen", description: "Hace un dibujo nuevo cuando te lo piden.", parameters, execute: async (raw) => {
    const leido = parameters.safeParse(raw); if (!leido.success) return { error: "Falta decir qué se tiene que ver." };
    if (!dibujable(leido.data.descripcion)) return { error: "Eso no se puede dibujar aquí. Dilo con naturalidad y propón otra idea." };
    const hoy = new Date(ahora()).toISOString().slice(0, 10), hechas = (await (sitio.db as TenantScopedStore).list<{ id: string; estado: string; createdAt: string }>(owner, CREACIONES, { limit: 500 })).filter((c) => c.estado !== "fallo" && c.createdAt.startsWith(hoy)).length;
    if (hechas >= IMAGENES_AL_DIA) return { error: `Hoy ya van ${IMAGENES_AL_DIA} dibujos, que es el tope. Mañana se puede seguir.` };
    const r = await base.execute({ ...leido.data, modelo: "flux" }) as { error?: string };
    return r.error ? r : { en_marcha: true, di: `Se está dibujando y saldrá solo debajo de tu respuesta. No digas que ya está hecho. Le quedan hoy ${IMAGENES_AL_DIA - hechas - 1}.` };
  } }] };
}
