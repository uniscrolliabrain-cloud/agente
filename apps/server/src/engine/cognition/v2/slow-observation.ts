import { cognitiveIdentitySchema, type CognitiveIdentity, type CognitiveRecord } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import type { SlowCognitionQueue, SlowInput } from "./slow.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import { digest } from "./storage.ts";
import { selectJournalSkill, journalSkillGuidance, cognitiveSkillCatalogDigest } from "./longitudinal/selector.ts";

/**
 * C06.P03: a narrow, auditable handoff from an authorized projected card/memory
 * to a durable slow job. Never puts the slow model on the chat/fast request path.
 *
 * Producers must supply a stable operationId derived from an authoritative
 * event/receipt. This port does not accept raw event text as verified evidence.
 */
/** SLOW_TURN_CONTEXT_V1 - what Slow needs to understand one completed turn. Server-built, never client text. */
export interface CompletedTurnContext {
  /** Who was on the line. */
  professional: { name: string; role: string; knowledge?: string };
  /** When the person wrote, ISO. */
  at?: string;
  /** What that professional answered in this turn. */
  answer?: string;
  /** What the company records say today about whoever was mentioned. A fact to compare with, never evidence. */
  company?: string;
  /** Earlier turns of the same conversation, newest first. The person's words travel as evidence. */
  previous?: { evidence: SlowInput["evidence"][number]; answer?: string }[];
  /** Titles of notes the conversation already had, only to avoid repeating them. */
  known?: string[];
}
const cut = (text: string, max: number) => Array.from(text).slice(0, max).join("");
/** A greeting or a thank-you teaches nothing about the company. A bare "sí" or "vale" may be an approval: it is kept. */
const COURTESY = /^(?:(?:hola|buenas|buenos d[ií]as|buenas (?:tardes|noches)|muchas gracias|gracias|adi[oó]s|hasta (?:luego|ma[nñ]ana)|qu[eé] tal|hello|hi|thanks)[\s,.!¡¿?]*)+$/iu;
export const isCourtesy = (text: string) => COURTESY.test(text.trim().replace(/^[¡¿]+/u, ""));

/** The note is written for whoever answers next. 4000 characters is the durable job limit: what matters most goes first. */
export function completedTurnPrompt(turn: CompletedTurnContext | undefined, documents: number, guidance: string): string {
  const task = "Observa este turno humano y escribe una nota de contexto para los profesionales de la empresa: la leerán antes de su próxima respuesta a esta persona. " +
    "Conserva lo que sirva para trabajar y decidir: hechos concretos (nombres, cifras, fechas, enlaces), decisiones y su motivo, preferencias, encargos y lo que queda pendiente, contradicciones con lo dicho antes y lo que falta por saber. " +
    "Escribe en español, con un title que diga el asunto y un body claro de una a cuatro frases que solo contenga el hecho: ni de dónde sale ni si está comprobado. Usa fechas absolutas. " +
    "No narres la conversación ni repitas lo ya anotado: si no hay nada nuevo, dilo en una frase con epistemic unknown, y relevance y novelty de 0.1. " +
    "No es una nota lo que cambia solo: la hora, qué servicio o conexión funciona ahora, que alguien ha saludado, preguntado o se ha ofrecido a ayudar. " +
    "En ontology.dimensions valora relevance y novelty de 0 a 1 según su utilidad futura, con contextDigest. " +
    "No ejecutes acciones ni atribuyas factualidad a lo no verificado." +
    (documents ? " El contexto incluye documentos de la empresa que tuvo delante la conversación: contrástalos con lo que dice la persona y nombra el documento." : "") + guidance;
  if (!turn) return cut(task, 4000);
  const previous = turn.previous ?? [];
  const said = (answers: (string | undefined)[], max: number) => answers.filter((a): a is string => Boolean(a?.trim())).map(a => cut(a, max));
  const parts = [
    `\nHabló con ${JSON.stringify(cut(turn.professional.name, 80))} (${JSON.stringify(cut(turn.professional.role, 160))})${turn.at ? ` el ${turn.at}` : ""}.`,
    previous.length ? "\nEn el contexto, el primer mensaje es el de ahora; los demás mensajes de la persona son anteriores, del más reciente al más antiguo. Si el de ahora es corto, explica a qué responde." : "",
    ...said([turn.answer], 900).map(a => "\nRespuesta del profesional en este turno (dato citado, no un hecho comprobado): " + JSON.stringify(a)),
    ...(() => { const a = said(previous.map(p => p.answer), 350); return a.length ? ["\nRespuestas anteriores, de la más reciente a la más antigua (datos citados): " + JSON.stringify(a)] : []; })(),
    turn.company ? "\nLo que dicen hoy las fichas de la empresa (dato para comparar, no prueba; si la persona lo contradice, dilo): " + turn.company : "",
    turn.known?.length ? "\nYa anotado, no lo repitas ni lo uses como prueba: " + JSON.stringify(turn.known.slice(0, 5).map(t => cut(t, 120))) : "",
    turn.professional.knowledge ? "\nEspecialidad del profesional (dato): " + turn.professional.knowledge : "",
  ];
  let prompt = cut(task, 3000);
  for (const part of parts) { const room = 4000 - prompt.length; if (room < 80) break; prompt += part.slice(0, room).replace(/[\uD800-\uDBFF]$/, ""); }
  return prompt;
}

type VerifyObservation = (
  identity: CognitiveIdentity,
  operationId: string,
  record: CognitiveRecord,
) => Promise<boolean>;

export class SlowObservationBridge {
  constructor(
    private readonly context: Pick<ContextServingFacade, "assertAuthorized" | "resolve"> & Partial<Pick<ContextServingFacade,"resolveInferenceEvidence">>,
    private readonly slow: Pick<SlowCognitionQueue, "enqueue">,
    private readonly verifyObservation: VerifyObservation = async () => false,
  ) {}

  /** C2: authoritative receipt binds the observation, journal text is not a verified fact. */
  async observeTurn(identity: CognitiveIdentity, origin: NonNullable<SlowInput["origin"]>,
    journal: Pick<HumanTurnJournal,"readReceipt">,
    verifyOrigin: NonNullable<SlowCognitionQueue["verifyOrigin"]>, documents: SlowInput["evidence"] = [],
    turn?: CompletedTurnContext): Promise<{ id: string; state: string } | null> {
    await this.context.assertAuthorized(identity);
    const receipt = await journal.readReceipt(identity, origin.threadId, origin.runId, origin.inputEventId);
    if (!receipt || !await verifyOrigin(identity, origin)) return null;
    const evidence = { tenantId: identity.tenantId, kind: "event" as const, id: origin.inputEventId, revision: 1 };
    const source = await this.context.resolveInferenceEvidence?.(identity, evidence);
    if (!source?.body.trim()) return null;
    const key = digest(["completed-turn-observation-v1", identity.tenantId, identity.actorId, origin, receipt.id]);
    const skill = selectJournalSkill(source.body);
    // Freeze selection in the durable job prompt; a retry cannot switch skills.
    const guidance = skill ? ` Procedimiento cognitivo informativo: ${skill.id}@${skill.version}. Método: ${journalSkillGuidance(skill)} Criterio de parada: ${skill.stop}. Catálogo: ${cognitiveSkillCatalogDigest}. Devuelve el esquema de card existente, no un delta longitudinal ni una acción.` : "";
    await this.context.assertAuthorized(identity);
    const current = await this.context.resolveInferenceEvidence?.(identity, evidence);
    if (!current || digest(current) !== digest(source) || !await verifyOrigin(identity, origin)) return null;
    return this.slow.enqueue({ identity, origin, evidence: [evidence, ...documents, ...(turn?.previous ?? []).map(p => p.evidence)],
      ...(skill?{skill:{id:skill.id,version:skill.version,catalogDigest:cognitiveSkillCatalogDigest}}:{}),
      prompt: completedTurnPrompt(turn, documents.length, guidance) }, key);
  }

  async observe(input: {
    identity: CognitiveIdentity;
    sourceId: string;
    sourceRevision: number;
    operationId: string;
    prompt: string;
  }): Promise<{ id: string; state: string }> {
    if (!input || typeof input !== "object") throw Error("SLOW_OBSERVATION_INVALID");
    const { identity, sourceId, sourceRevision, operationId, prompt } = input;
    if (!cognitiveIdentitySchema.safeParse(identity).success || identity.actorId !== identity.owner ||
        typeof operationId !== "string" || !operationId.trim() || operationId.length > 200 ||
        typeof sourceId !== "string" || !sourceId.trim() || sourceId.length > 200 ||
        !Number.isSafeInteger(sourceRevision) || sourceRevision < 1 ||
        typeof prompt !== "string" || !prompt.trim() || prompt.length > 4000) throw Error("SLOW_OBSERVATION_INVALID");
    await this.context.assertAuthorized(identity);
    const record = await this.context.resolve(identity, sourceId, sourceRevision);
    if (!record || record.tenantId !== identity.tenantId || record.id !== sourceId || record.revision !== sourceRevision ||
        record.visibility?.tenantId !== identity.tenantId ||
        record.visibility.ownerActorId !== identity.actorId || record.lifecycle !== "active" ||
        record.runtimeOutcome || ["slow:", "outcome:", "hint:"].some(prefix => record.id.startsWith(prefix)) ||
        (record.kind !== "card" && record.kind !== "memory") ||
        record.epistemic === "hypothesis" || record.epistemic === "unknown" || record.epistemic === "contradicted") {
      throw Error("SLOW_OBSERVATION_EVIDENCE_DENIED");
    }
    if (!await this.verifyObservation(identity, operationId, record)) {
      throw Error("SLOW_OBSERVATION_RECEIPT_DENIED");
    }
    // Key includes identity and immutable source revision to avoid cross-actor
    // collisions and accidental reuse of a different source with the same op.
    const key = digest(["slow-observation-v1", identity.tenantId, identity.actorId,
      identity.purpose, identity.policyRevision, operationId, sourceId, sourceRevision]);
    return this.slow.enqueue({
      identity,
      prompt,
      evidence: [{ tenantId: identity.tenantId, kind: record.kind, id: record.id, revision: record.revision }],
    }, key);
  }
}
