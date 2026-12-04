# Macroauditoría funcional ACTORS — corte 29 noviembre 2026
Fuente auditada: be4db95e55b6a9b7e4a381b924b797256013fdcd. Rama de entrega: campaign/actors-fractal-consolidation. El snapshot auditado es distinto de la base ACTORS; no implica merge.
## Cobertura
34 contratos individuales: 217 declaraciones, 216 IDs distintos, refund.issue repetido. Inventario adjunto con ruta por módulo. 37 módulos exportados (34 generales + 3 ACME). Alcance nominal 106 = 34 + 18 app principal + 54 meta-apps. Confirmadas 18 secciones de cada CompanyApp, CodeApp, ObservabilityApp; app principal pendiente reconciliar (13 entradas base y 2 condicionales observadas). Launcher menciona 35 apps. No se han auditado todas las subsecciones, comandos, queries, vistas, eventos ni wiring.
## Fuentes
- packages/workspaces/MANIFEST.yaml, src/index.ts y contratos individuales.
- apps/ui-lab/src/registry.tsx, apps-launcher/workspaces/scenarios.ts, WorkspaceDemo.tsx.
- apps/ui-lab/src/company-v2/CompanyApp.tsx, code-v1/CodeApp.tsx, observability-v1/ObservabilityApp.tsx.
- apps/web/src/App.tsx; packages/domain/src/taxonomy.ts y actions.ts.
- apps/ui-lab/docs/agntia-demo/03-compilacion-y-dataset/BLUEPRINT-ONTOLOGICO-OPERACIONAL.md y 02-vision-founder/RESPUESTA-FOUNDER-VERBATIM.md.
## Ontología
Nueve dominios: dirección, comercial, marketing, operaciones, ingeniería, atención, finanzas/gestoría, personas, seguridad/cumplimiento. 18 taxonomías de compilación, 15 familias activas y 16 verbos universales; reutilizar enums existentes, no extender kernel aquí. Identificador existente bank.reconcile prevalece sobre propuesta finance.bank.reconcile.
## Distribución propuesta
LAIA conocimiento holístico y comunicación; Marcos operaciones y procedimientos; Antonio economía; Juan gestoría; Ana personas; Pedro ingeniería, seguridad y creatividad. K1 existencia, K2 explicación, K3 interpretación, K4 procedimiento, K5 especialización. No son permisos. Catálogo único, proyecciones por actor para prompts/RAG/updates, sin duplicar fuentes.
## SOPs candidatos (no ejecutables)
Captación: crm.upsert_lead, crm.qualify, crm.create_opportunity, email.compose, calendar.create.
Implantación: crm.upsert_company, project.allocate, work.create, document.link, portal.invite.
Facturación: invoice.create_draft, invoice.issue, payment.register, bank.reconcile.
Incorporación: employee.create, onboarding.start, principal.create, role.assign, onboarding.complete.
Soporte: ticket.create, ticket.assign, ticket.escalate, ticket.resolve, customer.timeline.
Auditoría: risk.register, control.assign, evidence.attach, review.schedule, compliance.overview.
Requieren contratos, políticas, aprobaciones, idempotencia, compensaciones y pruebas. Slow propone, kernel autoriza, runtime orquesta, Fast/LAIA comunica.
## Hallazgos
YAML scaffold frente a contratos implemented: no equivale a operación verificada. refund.issue requiere contraste semántico. assistant.approve_action no concede autoaprobación. Vistas demo canAct vacío, tenant interfaz-demo no fusionar automáticamente. No inferir autoridad por conocimiento. Próximo: app principal, meta-apps, subcomponentes, crosswalk ontológico, inventario SOP, dossiers knowledge por actor y actualización RAG.
