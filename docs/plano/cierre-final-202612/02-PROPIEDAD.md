# Dueños, fronteras y contratos

## AG1 — Runtime consumidor, capacidades y Pattern Factory
C1/C7/C8 y A13, runtime fuera de las piezas reservadas a Claude, pruebas de equivalencia de SOPs existentes; persistencia operativa de aplicación.

Zona: engine/learning/observer.ts, engine/execution/pattern-*, adaptadores de paquetes no reservados por Claude, tests/capacidades y pruebas runtime. service.ts, worker.ts, db*.ts, registry.ts, package-loader.ts y todo engine/execution compartido: reserva y autorización previa del dueño; no editar las piezas K1–K6.

## AG2 — Cognición, conocimiento y aprendizaje
C2/C3/C10/C11, Fast/Slow, 46 mecanismos y 13 skills, memoria, RAG, grafo, productor C4; interpretación, no ejecución ni contabilidad operativa.

Zona: engine/cognition/v2/*, engine/context, engine/rag.ts, engine/memory.ts, engine/feedback/*, cognition-v2-routes.ts y rag-routes.ts. runtime.ts y contratos cognitivos solo AG2; port representación: AG2 backend, AG5 UI. PDP/authz y C4 pertenecen a Claude.

## AG3 — Empresa, organización, objetivos y agenda
C9, A11/A12/A16, B03/B04/B05, A20 PS3, dogfooding de definiciones, proyecciones y persistencia empresarial.

Zona: packages/domain/src/company-*, business/company-schema-store.ts, engine/agents/personas/* salvo screen-reader y port voz acordado, scripts/lib/viva-* y agency-bootstrap, build-applier, business/graph, form-builder, workspace/generator y clientes/<tenant> definiciones. assignments/service.ts, service.ts, scheduler y db-tenant: solicitar reserva; autoridad/políticas Claude.

## AG4 — Chat, voz, Code, Computer y Observer
B09/B10/A10/A15/A19/A21, continuidad, SSE, consentimiento, aislamiento, UX de Code; no configuración de proveedores.

Zona: apps/server/src/code/*, apps/computer/*, computer.ts, engine/voice-v2/*, voice-routes.ts, engine/observer/*, apps/web/src/workspaces/code-v1/*, chat-stream.ts y componentes chat/voz. runtime.ts es AG2; App.tsx y app.ts montaje coordinado, AG5 superficies generales.

## AG5 — Representación, workspaces y circuitos de producto
A17 consumidor, A18/B07, vistas empresariales, UX, dogfooding funcional y QA; no recrear backend de autoridad.

Zona: apps/web/src excepto Code/chat/voz de AG4; workspaces, componentes Equipo/Hoy/Programación/Evolución, connected-spaces, visual-composition, engine/workspaces, engine/views y pruebas UI. Backend cognitivo de representación AG2; App.tsx y app.ts compartidos reservados.

## Reserva de Claude (no editar)
Kernel, authz/PDP, authority, C4/C5/C6, actions.ts, contratos y diseño K1–K6, intérprete genérico, sop.ts/sop-executor/sop-fence, capability-runner, registro y extracción base/Google mientras Claude los trabaje. El diseño externo vive en plano/diseno-nucleo-autoridad@e94a6099. Confirmar con Claude rutas exactas actuales; toda duda se considera reservada. AG1 prueba y consume, nunca crea otra puerta. service.ts/worker.ts, app.ts, db.ts/db-tenant.ts/db-rls.ts, tenant-scope.ts, engine/events/schemas.ts, packages/domain/index.ts y App.tsx son calientes; un único escritor por tramo con reserva registrada, y si Claude está tocando el fichero no se edita sin acuerdo. No modificar schemas existentes incompatible; aditivo/versionado.

| Productor | Consumidor | Entrega |
|---|---|---|
| Claude | AG1/2/3/4/5 | K1–K6, C4/C5/C6/C7, recibos y política |
| AG1 | AG2/3/5 | contratos efectivos C1/C8, receipt de aprendizaje, SOPs existentes |
| AG2 | AG3/4/5 | C2/C3/C10/C11, perfiles cognitivos y representación backend |
| AG3 | AG1/2/4/5 | C9, publicación, identidad profesional, agenda/objetivos |
| AG4 | AG1/2/5 | sandbox autorizado, chat/voz/Code/Observer |
| AG5 | Todos | circuitos UI, QA y hallazgos de integración |

Un puerto no montado queda denegado/unavailable. Fixtures no son autorización ni prueba de conexión real. El coordinador resuelve conflictos por dueño; no elegir ours/theirs indiscriminadamente.

## Revisión 2 — 2026-12-12
Leer [UPDATE-KERNEL.md](UPDATE-KERNEL.md), vinculante. C4/C5, procedure v2, task operation, package-tools y puente Slow presentes. No reconstruir. Conservar 35 MT, ledgers y reservas. K-REV01 listado pendiente, Claude dueño. Distinguir admisión de efecto confirmado; riesgos K-REC02/03/K-SEC04/K-C8-05 requieren pruebas. No activar producción.
