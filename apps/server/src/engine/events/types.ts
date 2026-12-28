export const SYSTEM_EVENT_TYPES = [
  "task.created",
  "task.status_changed",
  "task.completed",
  "task.failed",
  "task.waiting_input",
  "task.waiting_approval",
  "task.controlled",
  "sop.step_started",
  "sop.step_completed",
  "sop.step_skipped",
  "sop.failed",
  "action.proposed",
  "action.approved",
  "action.denied",
  "action.executed",
  "action.failed",
  "action.outcome_unknown",
  "monitor.check",
  "monitor.changed",
  "monitor.failed",
  "system.startup",
  "actor.activation.changed",
  "system.error",
  "system.maintenance",
  "system.google_disconnected",
  "auth.login",
  "auth.login_failed",
  // A2_EVENTS_V1 - undo diferido y cancelacion de acciones.
  "action.deferred",
  "action.cancelled",
  // EVENTS_V2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â business graph, policy, state machine, agent runtime, context.
  "entity.created",
  "entity.updated",
  "entity.deleted",
  "relation.created",
  "relation.deleted",
  "policy.evaluated",
  "policy.denied",
  "state.changed",
  "state.transition_denied",
  "agent.runtime_spawned",
  "agent.runtime_completed",
  "agent.runtime_failed",
  "context.assembled",
  // VERIFICATION_EVENT_V1
  // WORKSPACE_EVENTS_V1 - eventos declarados por los 34 workspaces.
  // Email
  "email.received", "email.sent", "email.thread.linked", "email.label.applied",
  // Messaging
  "whatsapp.message.received", "whatsapp.message.sent", "whatsapp.identity.linked",
  // CRM
  "lead.created", "opportunity.created", "opportunity.stage.changed", "sales.activity.logged",
  // Invoicing
  "invoice.drafted", "invoice.issued", "invoice.paid", "invoice.voided", "expense.recorded",
  // Documents
  "document.uploaded", "document.classified", "document.linked", "document.archived",
  // Calendar
  "calendar.event.created", "calendar.event.rescheduled", "calendar.event.cancelled",
  // Work
  "workitem.created", "workitem.assigned", "workitem.completed", "workitem.blocked",
  // Assistant
  "assistant.run.started", "assistant.run.completed", "assistant.tool.invoked",
  // Data
  "dataset.record.created", "dataset.record.updated",
  // Objectives
  "objective.created", "keyresult.updated", "objective.closed",
  // Treasury
  "bank.transaction.imported", "bank.transaction.reconciled", "bank.discrepancy.detected",
  // Purchases
  "purchase.requested", "purchase.order.approved", "purchase.order.received",
  // Projects
  "resource.allocated", "time.logged", "budget.adjusted",
  // Tickets
  "ticket.created", "ticket.assigned", "ticket.resolved", "ticket.escalated",
  // Signature
  "envelope.prepared", "envelope.sent", "envelope.signed", "envelope.completed",
  // Workflows
  "workflow.executed", "workflow.failed", "workflow.completed",
  // SOPs
  "sop.started", "sop.step.completed", "sop.completed", "sop.aborted",
  // Employees
  "employee.created", "leave.approved", "leave.rejected", "attendance.recorded",
  // Onboarding
  "position.opened", "onboarding.started", "onboarding.completed", "employment.closed",
  // Expenses
  "expense.submitted", "expense.approved", "expense.rejected", "expense.receipt.attached",
  // Payments
  "payment.succeeded", "payment.failed", "refund.issued", "dispute.opened",
  // Design
  "brief.created", "design.generated", "asset.exported", "asset.published",
  // Social
  "post.composed", "post.scheduled", "post.published", "post.metrics.collected",
  // Commerce
  "order.created", "order.fulfilled", "order.returned", "inventory.synced",
  // Posventa
  "conversation.opened", "conversation.routed", "conversation.closed",
  // TRANSVERSAL_V3
  "transversal.transfer.decided", "transversal.errand.updated", "transversal.delivery.created", "transversal.human_message.sent",
  // FICHAS_V1
  "ficha.changed",
  // APPS_QUE_CUENTAN_V1
  "agent.did",
  // Inventory
  "stock.received", "stock.issued", "stock.transferred", "stock.adjusted", "stock.low",
  // Maintenance
  "asset.registered", "maintenance.opened", "maintenance.completed", "inspection.recorded",
  // Manufacturing
  "production.planned", "production.started", "production.output.recorded", "production.closed",
  // Compliance
  "risk.registered", "control.assigned", "evidence.attached", "review.scheduled",
  // Identity
  "principal.created", "role.assigned", "access.revoked", "policy.updated",
  // Portal
  "portal.invited", "request.submitted", "case.updated", "document.shared",
  // Wiki
  "page.created", "page.updated", "page.archived",
  // Observability
  "run.recorded", "span.recorded", "evaluation.submitted",
  // Kanban
  "board.created", "card.created", "card.moved", "card.archived",
  // WS_EVENTS_TYPES_FIX_V1
  "verification.executed",
  "verification.disagreement",
  // EVENTS_TYPES_TURN_OPENED_SCHEMA_V1
  "kernel.turn.opened",
  "kernel.thought.action",
  "kernel.thought.response",
  "kernel.thought.reflection",
  "kernel.thought.critic",
  "kernel.thought.delegation",
  // EVENTBUS_BUILD_APPLIED_TYPE_V1
  "build.applied",
  // EVENTS_MESSAGE_EDITED_V1 - edicion de mensaje en chat.
  "message.edited",
  // COGNITION_CARD_EVENTS_V1 - tarjeta del slow creada e inyectada en contexto.
  "ui.representation.published",
  "sop.pattern.activated",
  "cognition.v2.turn.admitted",
  "cognition.v2.record.proposed",
  "cognition.v2.source.revoked",
  "cognition.v2.slow.status",
  "cognition.v2.prompt.rendered",
  "cognition.card.created",
  "cognition.card.injected",
  // CODE_RUN_GOVERNED_V1 - progreso de un run de codigo gobernado (code_await).
  "code.run.progress",
  // KERNEL_OPERATION_EVENT_V1 - decisiones de la puerta del kernel (aditivo).
  "kernel.operation.decided",
] as const;

export type SystemEventType = (typeof SYSTEM_EVENT_TYPES)[number];

export interface SystemEventSource {
  // EVENTS_BUS_EMIT_PERSONA_V1
  personaId?: string;
  // EVENTS_SOURCE_PERSONA_KIND_V1
  kind: "task" | "sop" | "action" | "monitor" | "system" | "auth" | "entity" | "relation" | "policy" | "state" | "agent" | "context" | "persona" | "kernel";
  id: string;
}

export interface SystemEvent<T = Record<string, unknown>> {
  id: string;
  schemaVersion: "1.0";
  tenantId: string;
  owner: string;
  type: SystemEventType;
  emittedAt: string;
  source: SystemEventSource;
  correlationId?: string;
  causationId?: string;
  // EVENTS_CAUSAL_ENVELOPE_V1 - campos aditivos del perfil causal-1. Los
  // lectores 1.0 anteriores los ignoran; `source.personaId` sigue siendo
  // presentacion y nunca sustituye al actor autenticado.
  actorId?: string;
  // EVENTS_ACTOR_PROVENANCE_V1 - procedencia del actor: un principal humano
  // autenticado o un principal de servicio con identidad propia. `personaId`
  // sigue siendo presentacion y nunca se promueve a actor.
  actorKind?: "human" | "service";
  causalKind?: "root" | "derived";
  /**
   * EVENTS_COMMIT_SEQUENCE_V1 - posicion durable por tenant asignada en el
   * append, bajo el lock del contador y en la misma transaccion que la fila.
   * Es el cursor de replay: refleja orden de commit, no de inicio. Ausente solo
   * en filas anteriores a la migracion (el store las numera al arrancar).
   */
  seq?: number;
  payload: T;
}

export interface EventFilter {
  type?: SystemEventType | SystemEventType[];
  since?: string;
  until?: string;
  limit?: number;
  sourceId?: string;
  projectId?: string;
  // EVENTS_SINCE_ID_V1 - polling incremental.
  sinceId?: string;
}

export interface EventAggregate {
  type: SystemEventType;
  count: number;
}

export interface EventSink {
  /** Optional trusted in-process port: proves the sink joins this store transaction. */
  sharesTransactionWith?(db:import("../../db.ts").Store|import("../../db-tenant.ts").TenantScopedStore):boolean;
  write(event: SystemEvent): Promise<void>;
}

export interface EventQuery {
  recent(owner: string, filter: EventFilter): Promise<SystemEvent[]>;
  aggregate(owner: string, hours: number): Promise<EventAggregate[]>;
  /**
   * EVENTS_PAGE_TENANT_V1 - pagina ascendente por tenant con filtros y cursor
   * aplicados en el store ANTES del limite. Devuelve `null` si el backend no
   * soporta la consulta, para conservar el camino historico.
   */
  pageTenant?(
    tenantId: string,
    filter: EventFilter,
    limit: number,
  ): Promise<SystemEvent[] | null>;
}