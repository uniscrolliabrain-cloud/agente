// TRANSVERSAL_V3_PORTS (MT00, 2026-12-16) - puertos CONGELADOS de la campaña.
// Cada carril implementa exactamente un puerto en su propia carpeta y lo prueba
// contra este contrato con dobles. El orquestador (AG11) solo conoce estas
// interfaces. La composición real está en compose.ts.
import type { CognitiveIdentity } from "../../../../../packages/domain/src/cognition-v2.ts";
import type {
  ContextBridge,
  ConversationalIntent,
  Errand,
  HumanAvailability,
  HumanMessage,
  InterlocutorCandidate,
  InterlocutorPresentation,
  InterlocutorRef,
  InterlocutorResolution,
  ThreadInterlocutorState,
  TransferDecision,
  TransferProposal,
  TransferReceipt,
  TransversalBusEvent,
  TransversalDelivery,
  TurnOrchestration,
} from "../../../../../packages/domain/src/transversal.ts";

/** AG01 - quién puede ser interlocutor en esta empresa para este humano. */
export interface InterlocutorDirectory {
  /** Perfiles digitales activos y autorizados + humanos del tenant visibles para el actor. */
  list(identity: CognitiveIdentity): Promise<InterlocutorCandidate[]>;
  /** Nombres, nombres de pila, oficios y alias con los que se puede pedir a alguien. */
  names?(identity: CognitiveIdentity): Promise<string[]>;
  /** Resuelve una mención ("Marcos", "la publicista", "Juan") sin red ni LLM. */
  resolve(identity: CognitiveIdentity, mention: string): Promise<InterlocutorResolution>;
}

/** AG02 - qué pide el humano en este turno (léxico primero, JEV si hace falta). */
export interface IntentClassifier {
  classify(identity: CognitiveIdentity, input: {
    text: string;
    current: InterlocutorRef;
    /** Nombres y alias del directorio, para el léxico. */
    names: readonly string[];
    signal?: AbortSignal;
  }): Promise<ConversationalIntent>;
}

/** AG03 - el kernel decide. Nunca un modelo. */
export interface TransferAuthority {
  decide(identity: CognitiveIdentity, proposal: TransferProposal): Promise<TransferDecision>;
}

/** AG04 - estado durable del interlocutor del hilo (solo el runtime escribe). */
export interface ThreadInterlocutorStore {
  read(identity: CognitiveIdentity, threadId: string): Promise<ThreadInterlocutorState>;
  /** Aplica una decisión `allowed`; idempotente por proposalId; `stale` si la revisión cambió. */
  apply(identity: CognitiveIdentity, proposal: TransferProposal, decision: Extract<TransferDecision, { status: "allowed" }>): Promise<TransferReceipt>;
  history(identity: CognitiveIdentity, threadId: string, limit: number): Promise<TransferReceipt[]>;
}

/** AG05 - continuidad autorizada entre interlocutores. */
export interface ContextBridgeBuilder {
  build(identity: CognitiveIdentity, input: {
    threadId: string;
    receipt: TransferReceipt;
    budgetBytes: number;
  }): Promise<ContextBridge>;
  /** Texto del segmento de datos para el prompt de Fast (no instrucciones). */
  render(bridge: ContextBridge): string;
}

/** AG06 - qué ve el humano en el chat en cada fase real. */
export interface InterlocutorPresenter {
  present(input: {
    threadId: string;
    proposal: TransferProposal | null;
    phase: InterlocutorPresentation["phase"];
    target: InterlocutorCandidate | null;
    decision: TransferDecision | null;
    receipt: TransferReceipt | null;
  }): InterlocutorPresentation;
  /** Evento AG-UI listo para emitir: { type: "CUSTOM", name, value }. */
  toAgUi(presentation: InterlocutorPresentation): { type: "CUSTOM"; name: string; value: InterlocutorPresentation };
}

/** AG08 - encargos entre profesionales ("dile a Ana que..."). */
export interface ErrandService {
  propose(identity: CognitiveIdentity, input: {
    threadId: string;
    originRunId: string;
    from: InterlocutorRef;
    assignee: InterlocutorRef;
    instruction: string;
    bridge: ContextBridge | null;
  }): Promise<Errand>;
  read(identity: CognitiveIdentity, errandId: string): Promise<Errand | null>;
  listForThread(identity: CognitiveIdentity, threadId: string): Promise<Errand[]>;
}

/** AG09 - resultados que llegan aunque el humano haya cambiado de interlocutor. */
export interface DeliveryInbox {
  record(identity: CognitiveIdentity, delivery: TransversalDelivery): Promise<TransversalDelivery>;
  unread(identity: CognitiveIdentity, limit: number): Promise<TransversalDelivery[]>;
  markRead(identity: CognitiveIdentity, deliveryId: string): Promise<boolean>;
}

/** AG10 - comunicación con humanos del tenant, incluso desconectados. */
export interface HumanChannel {
  availability(identity: CognitiveIdentity, actorId: string): Promise<HumanAvailability>;
  send(identity: CognitiveIdentity, input: {
    toActorId: string;
    text: string;
    idempotencyKey: string;
    draftedBy: InterlocutorRef | null;
  }): Promise<HumanMessage>;
  inbox(identity: CognitiveIdentity, limit: number): Promise<HumanMessage[]>;
  markRead?(identity: CognitiveIdentity, messageId: string): Promise<HumanMessage | null>;
}

/** Emisor del bus. En el cableado se conecta al EventBus real; en tests, un doble. */
export interface TransversalEventSink {
  emit(identity: CognitiveIdentity, name: TransversalBusEvent, payload: Record<string, unknown>): Promise<void>;
}

/** Reloj e ids inyectables para que todo sea determinista en tests. */
export interface TransversalClock {
  now(): Date;
  id(prefix: string): string;
}

/** Todo lo que el orquestador (AG11) necesita. */
export interface TransversalPorts {
  directory: InterlocutorDirectory;
  classifier: IntentClassifier;
  authority: TransferAuthority;
  threads: ThreadInterlocutorStore;
  bridge: ContextBridgeBuilder;
  presenter: InterlocutorPresenter;
  errands: ErrandService;
  deliveries: DeliveryInbox;
  humans: HumanChannel;
  events: TransversalEventSink;
  clock: TransversalClock;
  /** Quién atiende un hilo sin transferencias (LAIA si está publicada; si no, Fast por defecto). */
  home?(identity: CognitiveIdentity): Promise<InterlocutorRef>;
}

/** AG11 - el único punto que el runtime llamará en cada turno humano. */
export interface TransversalOrchestrator {
  orchestrateTurn(identity: CognitiveIdentity, turn: {
    threadId: string;
    runId: string;
    text: string;
    /** Persona elegida a mano en el selector (si la hay); prevalece como petición explícita. */
    selectedPersonaId?: string;
    /** Elección explícita de la web: selector o botón de aclaración. */
    selected?: InterlocutorRef;
    /** UN_CHAT_POR_AGENTE_V1 - de quién es este chat según el servidor. Ausente: conversación antigua, como siempre. */
    agent?: string;
    /** Cada fase sale hacia el chat cuando ocurre, no al final del turno. */
    emit?: (presentation: InterlocutorPresentation) => void;
    signal?: AbortSignal;
  }): Promise<TurnOrchestration>;
}
