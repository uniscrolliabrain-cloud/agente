// Qué recuerdos puede dejar un hecho ya ocurrido. Lo comparten la memoria, la experiencia y su proyección.
import type { SystemEvent } from "../../events/types.ts";
import { payloadSchemas } from "../../events/schemas.ts";
import { AGENT_NAMES, type ChatAgent } from "../../../../../../packages/domain/src/agent-timeline.ts";

/** C3: runtime reports are not verified external effects or executable SOPs. */
export function receiptMemoryKinds(event: SystemEvent): ("episodic" | "procedural")[] {
  const p = event.payload;
  const id = (v: unknown) => typeof v === "string" && v.trim().length > 0 && v.length <= 200;
  switch (event.type) {
    case "sop.step_completed":
      return (event.source.kind === "sop" || (event.source.kind === "task" && p.taskId === event.source.id)) && id(event.source.id) && id(p.sopId) && id(p.stepId) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic","procedural"] : [];
    case "action.executed":
      return event.source.kind === "action" && id(event.source.id) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    case "task.completed":
    case "task.failed":
      return event.source.kind === "task" && id(event.source.id) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    // RECUERDO_DE_LA_DECISION_V1 - se recuerda lo que se decidió, no lo que está esperando. Que se aprobara no dice que se hiciera.
    case "kernel.operation.decided":
      return event.source.kind === "kernel" && p.principal === event.owner && id(p.receiptId) && id(p.title) && p.event !== "kernel.operation.review_opened" &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    // APPS_QUE_CUENTAN_V1 - lo que un agente hizo en una ficha. Lo que hace la persona con su dedo ya lo sabe ella.
    case "ficha.changed":
      return id(p.agente) && id(p.fichaId) && payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    case "agent.did":
      return event.source.kind === "system" && event.source.id === "apps" && payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    default: return [];
  }
}

/** RECUERDO_EN_FRASES_V1 - lo que pasó, dicho como lo contaría una persona: quién, qué y qué salió. Los pasos sueltos se dicen sin detalle.
 * De un fallo se dice que falló, no el texto del error: puede traer datos de fuera. El resultado viaja como dato, nunca como orden. */
export function toldAs(event: SystemEvent): { title: string; said: string } | null {
  const p = event.payload, text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
  if (event.type === "ficha.changed") {
    const did = ({ creada: "creó", cambiada: "cambió", archivada: "archivó", recuperada: "recuperó", borrada: "borró" } as Record<string, string>)[String(p.que)] ?? "tocó";
    const which = `la ficha ${text(p.nombre, 160) ? `«${text(p.nombre, 160)}» ` : ""}de ${text(p.modulo, 40)}`, title = `${text(p.agente, 40)}: ${which}`;
    return { title: title.slice(0, 200), said: `${text(p.agente, 40)} ${did} ${which} el ${event.emittedAt.slice(0, 10)}.` };
  }
  if (event.type === "agent.did") {
    const who = text(p.agente, 80), did = text(p.que, 400), app = text(p.app, 40);
    return { title: `${who}: ${did}`.slice(0, 200), said: `${who} ${did} (${app}) el ${event.emittedAt.slice(0, 10)}.` };
  }
  const what = text(p.title, 200); if (!what) return null;
  const who = AGENT_NAMES[text(p.agent, 200).replace(/^agntia-/, "").replace(/^juan-gestoria$/, "juan") as ChatAgent];
  const by = who ? `${who}: ` : "", day = event.emittedAt.slice(0, 10), result = text(p.result, 600);
  if (event.type === "action.executed") return { title: `${by}${what}`.slice(0, 200), said: `${by}«${what}» se aprobó y se lanzó el ${day}.${result ? ` Qué salió: ${result}` : " No consta la respuesta de fuera."}` };
  if (event.type === "kernel.operation.decided") {
    const said = p.event === "kernel.operation.approved" ? `«${what}» se aprobó el ${day}. Que esté aprobado no quiere decir que esté hecho.`
      : p.event === "kernel.operation.accepted" ? `«${what}» se puso en marcha el ${day}. No necesitaba aprobación. Eso no dice todavía que esté hecho.`
      : p.event === "kernel.operation.reconciled" ? `El ${day} una persona comprobó que «${what}» ${p.outcome === "executed" ? "sí se hizo" : "no llegó a hacerse"}.`
      : p.reason === "REVIEW_REJECTED" ? `El ${day} se dijo que no a «${what}». No se hizo.` : `«${what}» no se permitió el ${day}. No se hizo.`;
    return { title: what, said };
  }
  if (p.effect === "accepted") return { title: `${by}${what}`.slice(0, 200), said: `${by}«${what}» se mandó el ${day} y lo aceptaron, pero falta que lo confirmen.` };
  if (p.effect === "unknown") return { title: `${by}${what}`.slice(0, 200), said: `${by}No se sabe si «${what}» llegó a hacerse el ${day}. Hay que comprobarlo antes de repetirlo.` };
  if (event.type === "task.failed") return { title: `${by}${what}`.slice(0, 200), said: `${by}«${what}» no salió bien el ${day}. No está hecho.` };
  if (event.type !== "task.completed") return null;
  const how = p.outcome === "partial" ? "quedó a medias" : p.outcome === "nothing" ? "no se llegó a hacer" : "se terminó";
  return { title: `${by}${what}`.slice(0, 200), said: `${by}«${what}» ${how} el ${day}${p.effect === "confirmed" ? " y consta la confirmación" : ""}.${result ? ` Qué salió: ${result}` : ""}` };
}
/** Lo que un recuerdo de trabajo le dice a quien contesta, siempre en una frase. `null`: notas internas de análisis. `undefined`: no es de trabajo. */
export function toldInMemory(record: { kind: string; memoryKind?: string | undefined; body: string }): string | null | undefined {
  if (record.kind !== "memory" || !record.body.startsWith("{") && !record.body.startsWith("[")) return undefined;
  try {
    const body = JSON.parse(record.body) as Record<string, unknown> | unknown[];
    if (Array.isArray(body)) return record.memoryKind === "autobiographical" ? recorrido(body) : undefined;
    if (typeof body.dicho === "string") return body.dicho;
    if (typeof body.eventType === "string") return suelto(body);
    return body.authority === "none" ? null : undefined;
  } catch { return undefined; }
}
const corta = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
/** Un apunte sin frase propia: qué fue y cuándo, sin dar por comprobado nada. */
function suelto(body: Record<string, unknown>): string {
  const p = (body.payload && typeof body.payload === "object" ? body.payload : body) as Record<string, unknown>, day = corta(body.at, 10);
  const what = body.eventType === "sop.step_completed" ? `Un paso${corta(p.title, 120) ? ` («${corta(p.title, 120)}»)` : ""} de un procedimiento se dio por hecho`
    : body.eventType === "action.executed" ? "Una acción aprobada se dio por hecha" : body.eventType === "task.failed" ? "Un trabajo no salió bien" : "Un trabajo se dio por terminado";
  return `${what}${day ? ` el ${day}` : ""}.`;
}
/** Varios hechos seguidos. Cada resumen viene recortado, así que se rescata su frase y nunca se enseña el dato crudo. */
function recorrido(items: unknown[]): string {
  const lines = items.flatMap((x) => {
    const { summary, at } = (x ?? {}) as { summary?: unknown; at?: unknown }; if (typeof summary !== "string") return [];
    if (!summary.startsWith("{")) return [summary];
    const said = /"dicho":"((?:[^"\\]|\\.)*)/.exec(summary)?.[1];
    if (said) { try { return [JSON.parse(`"${said.replace(/\\(?:u[0-9a-f]{0,3})?$/i, "")}"`) as string]; } catch { /* recortada a medias: se dice sin ella */ } }
    return [suelto({ eventType: /"eventType":"([a-z._]+)"/.exec(summary)?.[1] ?? "", at })];
  });
  return `Seguido en el tiempo: ${lines.join(" ")}`;
}
