// VISTAS_CHAT_V1 - lo que un profesional ha enseñado en una conversación. Se guarda la petición, no
// los datos: al abrir el chat se vuelven a leer con los permisos de ese momento.
import { createHash } from "node:crypto";
import { z } from "zod";
import { AppError } from "../../errors.ts";
import { runInTenantScope } from "../../tenant-scope.ts";
import type { ViewEnvelope } from "../../../../../packages/domain/src/view-envelope.ts";
import { professionalOf, type Professional } from "../agents/personas/professional-brief.ts";
import type { ChatToolset } from "../chat-tool.ts";
import { availableViews, readView, type ViewDb, type ViewId, type ViewScope } from "./catalog.ts";

export const CHAT_VIEWS_KIND = "chat-views";
/** `messageId` es el mensaje de la persona al que responde: la vista va después de esa respuesta. */
interface ChatView { id: string; threadId: string; messageId: string; person: Professional; view: ViewId; filters: Record<string, unknown>; createdAt: string }
export interface ServedChatView { id: string; messageId: string; person: Professional; envelope: ViewEnvelope; empty: string | null }
export type AuthorizeRead = (scope: ViewScope) => Promise<boolean>;

const SHOWN = 8;
const FILTERS = z.object({
  profesional: z.string().max(40).nullish(), dia: z.string().max(10).nullish(), dias: z.number().nullish(), estado: z.string().max(40).nullish(),
  ultimos_dias: z.number().nullish(), nombre: z.string().max(120).nullish(), texto: z.string().max(120).nullish(), sin_movimiento_dias: z.number().nullish(),
}).catchall(z.unknown());

export async function viewToolset(db: ViewDb, scope: ViewScope, authorize: AuthorizeRead, turn: { threadId: string; messageId: string; personaId?: string }, signal: AbortSignal): Promise<ChatToolset | null> {
  const person = professionalOf(turn.personaId ?? "agntia-laia");
  if (!person || !turn.messageId) return null;
  const views = await availableViews(db, scope);
  return {
    tools: [{
      name: "show_view",
      description: `Enseña a la persona, dentro de la conversación, una vista con los datos reales de su empresa. Tú eliges la vista y los filtros; la app trae los datos y los dibuja. Vistas: ${views.map((v) => `${v.id}: ${v.hint}`).join(". ")}. Solo lectura.`,
      parameters: z.object({ vista: z.enum(views.map((v) => v.id) as [ViewId, ...ViewId[]]), filtros: FILTERS.default({}) }),
      execute: async (raw) => {
        signal.throwIfAborted();
        try {
          const asked = z.strictObject({ vista: z.string(), filtros: z.unknown().optional() }).safeParse(raw);
          if (!asked.success || !views.some((v) => v.id === asked.data.vista)) return { error: "Elige una de las vistas de la lista." };
          const { empty, summary, filters } = await readView(db, scope, authorize, asked.data.vista, asked.data.filtros);
          if (empty) return { mostrada: false, di: empty };
          signal.throwIfAborted();
          // Una por respuesta: si vuelve a elegir, vale la última.
          const id = createHash("sha256").update(JSON.stringify([scope.tenantId, scope.owner, turn.threadId, turn.messageId])).digest("hex").slice(0, 32);
          await runInTenantScope({ tenantId: scope.tenantId, actorId: scope.owner }, () => db.put(scope.owner, CHAT_VIEWS_KIND,
            { id, threadId: turn.threadId, messageId: turn.messageId, person, view: asked.data.vista as ViewId, filters, createdAt: new Date().toISOString() } satisfies ChatView));
          return { mostrada: true, resumen: summary, di: "La persona ya lo ve debajo de tu respuesta. Coméntalo en una o dos frases, sin repetir la lista entera." };
        } catch (error) { signal.throwIfAborted(); return { error: error instanceof AppError ? error.message : "No se ha podido leer. No inventes los datos." }; }
      },
    }],
    instructions: "\nENSEÑAR: puedes enseñar una vista con datos reales en la conversación (show_view). Úsala si la persona pide ver algo o si se entiende mejor viéndolo; como mucho una por respuesta. " +
      "Los nombres y las cifras salen de lo que devuelve: no inventes ninguno ni escribas tablas a mano. Di que se lo has puesto solo si acaba de contestar que está mostrada; saber el dato no es enseñarlo. No nombres la herramienta.\n",
  };
}

/** Lo enseñado en una conversación, con los datos de ahora. Lo que ya no se puede leer no aparece. */
export async function viewsOf(db: ViewDb, scope: ViewScope, authorize: AuthorizeRead, threadId: string): Promise<ServedChatView[]> {
  const saved = (await db.list<ChatView>(scope.owner, CHAT_VIEWS_KIND, { limit: 500 })).filter((v) => v.threadId === threadId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(-SHOWN);
  const served = await Promise.all(saved.map(async (v) => {
    try {
      const { envelope, empty } = await readView(db, scope, authorize, v.view, v.filters, { id: v.id });
      return { id: v.id, messageId: v.messageId, person: v.person, envelope, empty };
    } catch { return null; }
  }));
  return served.filter((v): v is ServedChatView => v !== null);
}
