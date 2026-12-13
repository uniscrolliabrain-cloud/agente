# Inventario de procedimientos candidatos
36 familias, 121 declaraciones referenciadas, 96 restantes explícitas. Referencias comprobadas contra inventario, no contratos de ejecución. Las listas son conjuntos no secuencias; aprobar/rechazar son ramas excluyentes. refund.issue ambiguo entre Stripe y Shopify, no resolver por nombre. assistant.send_message no autoriza ejecución. No activar workflow ni SOP por conocimiento.
- candidate-001 Captación y cualificación — marcos, laia: crm.upsert_lead, crm.qualify, crm.create_opportunity
- candidate-002 Seguimiento comercial — laia, marcos: email.search, crm.log_activity, email.compose, email.send
- candidate-003 Atención por WhatsApp — laia: messaging.read, messaging.link_identity, messaging.send
- candidate-004 Gestión de reuniones — laia, ana: calendar.check_availability, calendar.create, calendar.add_participant
- candidate-005 Implantación cliente — marcos: crm.upsert_company, project.allocate, work.create, portal.invite
- candidate-006 Gestión documental — juan, marcos: document.upload, document.classify, document.link
- candidate-007 Facturación — antonio, juan: invoice.create_draft, invoice.issue, payment.register
- candidate-008 Conciliación — antonio: bank.import_statement, bank.reconcile, bank.flag_discrepancy
- candidate-009 Cierre tesorería — antonio: treasury.list_transactions, treasury.cash_position, treasury.close_period
- candidate-010 Compras — marcos, antonio: purchase.request, purchase.approve, purchase.send, purchase.receive
- candidate-011 Rentabilidad — antonio: project.read, time.log, profitability.read
- candidate-012 Atención incidencias — laia, marcos: ticket.create, ticket.assign, ticket.escalate, ticket.resolve
- candidate-013 Firma contractual — juan: envelope.prepare, envelope.send, envelope.read
- candidate-014 Revisión automatización — pedro, marcos: workflow.read, workflow.list_executions
- candidate-015 Revisión procedimiento — marcos: sop.read, sop.pending_steps
- candidate-016 Incorporación personal — ana, pedro: employee.create, onboarding.start, principal.create, role.assign, onboarding.complete
- candidate-017 Ausencias — ana: employee.read, leave.approve, leave.reject
- candidate-018 Gastos — antonio, juan: expense.submit, expense.receipt_attach, expense.approve, expense.reject
- candidate-019 Cobros y disputas — antonio: payment.list, dispute.open, dispute.resolve
- candidate-020 Diseño de marca — pedro: brief.create, design.generate, asset.export
- candidate-021 Publicación editorial — pedro, laia: post.compose, post.schedule, post.publish, post.metrics.collect
- candidate-022 Preparación pedido — marcos: order.read, stock.reserve, order.fulfill
- candidate-023 Posventa — laia: customer.timeline, conversation.open, conversation.route, conversation.close
- candidate-024 Inventario — marcos: stock.list, stock.low_alerts, stock.transfer
- candidate-025 Mantenimiento — marcos, pedro: asset.registry, maintenance.open, maintenance.schedule, inspection.record, maintenance.complete
- candidate-026 Producción — marcos: production.plan, production.start, production.consume, production.record_output, production.close
- candidate-027 Auditoría controles — pedro, juan: risk.register, control.assign, evidence.attach, review.schedule, compliance.overview
- candidate-028 Revisión accesos — pedro, ana: principal.list, access.matrix, access.revoke
- candidate-029 Entrega documental — marcos, juan: case.timeline, document.share, case.update
- candidate-030 Actualización conocimiento — marcos, laia: search.knowledge, knowledge.read, page.update
- candidate-031 Investigación traza — pedro: trace.read, run.flag, cost.by_agent
- candidate-032 Gestión tablero — marcos: board.list, card.create, card.assign, card.move
- candidate-033 Seguimiento objetivos — laia, antonio: objective.list, objective.progress, objective.update_kr
- candidate-034 Validación registros — marcos: dataset.list_records, dataset.filter_records, dataset.update_record
- candidate-035 Devolución comercial — antonio, marcos: order.return_register, refund.issue
- candidate-036 Consulta asistente — laia: assistant.list_conversations, assistant.send_message
## Diseño obligatorio
Trigger, schemas, precondiciones, ramas, aprobación vinculada a efectos, idempotencia, reconciliación, compensación, evidencia y pruebas. Skills son implementaciones verificadas, patrones reutilizables y pipelines composiciones gobernadas; no crear nuevos contratos runtime. Ejemplo seguimiento: comprobar respuesta previa, deduplicar, preparar borrador, aprobación, enviar, reconciliar timeout antes de reintentar, registrar recibo. No ejecutar desde actor. No pruebas del repo ejecutadas.
