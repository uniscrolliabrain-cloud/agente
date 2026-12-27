// Qué recuerdos puede dejar un hecho ya ocurrido. Lo comparten la memoria, la experiencia y su proyección.
import type { SystemEvent } from "../../events/types.ts";
import { payloadSchemas } from "../../events/schemas.ts";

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
    default: return [];
  }
}
