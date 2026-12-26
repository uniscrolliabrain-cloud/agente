// DIRECTORIO_VIVO_V1 - quién hay en el equipo, de qué sabe, en qué está hoy y qué ha terminado. Todo sale del registro de
// profesionales y de su ficha ya preparada, la misma que lee cada uno de sí mismo. Solo lectura y solo a quien puede hablarles.
import { localTime } from "../../spoken.ts";
import { z } from "zod";
import type { Store } from "../../../db.ts";
import type { TenantScopedStore } from "../../../db-tenant.ts";
import { runInTenantScope } from "../../../tenant-scope.ts";
import type { ChatToolset } from "../../chat-tool.ts";
import { DOSSIER_KIND, identitiesOf, NAMES, PROFESSIONALS, professionalOf, talkIdOf, today, type Dossier } from "./professional-brief.ts";
import { storyDayOn } from "./professional-days.ts";
import type { PersonaRegistry } from "./registry.ts";

export async function teamToolset(db: Store | TenantScopedStore, registry: Pick<PersonaRegistry, "get" | "canStartWork">, scope: { tenantId: string; actorId: string }, owner: string,
  signal: AbortSignal, personaId = "agntia-laia", now = () => new Date()): Promise<ChatToolset | null> {
  if (scope.actorId !== owner) return null;
  const self = professionalOf(personaId), people = PROFESSIONALS.filter((p) => talkIdOf(registry, scope.tenantId, p, owner));
  if (people.length < 2) return null;
  return {
    tools: [{ name: "quien_es_quien", description: "El equipo de profesionales: de qué se ocupa cada uno, qué procesos sabe hacer, en qué está hoy y qué ha terminado. Úsala para saber a quién pedir algo o qué hace un compañero. Solo lectura.",
      parameters: z.object({}), execute: async () => {
        signal.throwIfAborted();
        const at = now(), day = today(at), hour = `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`;
        return runInTenantScope(scope, async () => ({ hora: hour, equipo: await Promise.all(people.map(async (p) => {
          const persona = identitiesOf(p).map((id) => registry.get(scope.tenantId, id)?.persona).find((x) => x), d = await db.get<Dossier>(owner, DOSSIER_KIND, p);
          const turno = d?.plan ? storyDayOn(d.plan.start, day) : 0, sprints = (d?.plan?.sprints ?? []).filter((s) => s.day === turno).sort((a, b) => a.time.localeCompare(b.time));
          const agenda = d?.day === day ? d.agenda : [];
          return { nombre: NAMES[p], ...(p === self ? { eres_tu: true } : {}), se_ocupa_de: persona?.role ?? "",
            ...(d?.procedures.length ? { sabe_hacer: d.procedures.filter((x) => x.activo).map((x) => x.nombre) } : {}),
            ...(sprints.length ? { previsto_hoy: sprints.map((s) => `${s.time} ${s.title}`) } : agenda.length ? { previsto_hoy: agenda.map((a) => `${a.hora} ${a.tarea}${a.marcada_hecha ? " (marcada hecha)" : ""}`) } : {}),
            ...(d?.work.length ? { trabajos_registrados: d.work.slice(0, 5).map((w) => ({ trabajo: w.trabajo, estado: w.estado, cuando: localTime(w.cuando) })) } : {}) };
        })), di: "Lo previsto no está hecho: solo consta como hecho lo que aparece en trabajos_registrados." }));
      } }],
    instructions: " Si preguntan quién puede encargarse de algo, o qué hace o ha hecho un compañero, mira quien_es_quien antes de contestar.",
  };
}
