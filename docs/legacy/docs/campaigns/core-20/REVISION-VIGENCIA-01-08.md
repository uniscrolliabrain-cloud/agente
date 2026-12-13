# Revisión de vigencia 01–08 frente a main — 2026-12-08
Main ffe920a75e34e75f0876e9cb5f841a9346fc8b2b; core-08 36b3cf39687945cc9b3fa467e22f05983e3e0f5a; base histórica 6d2bb09f68293108e7ab8cef8fc7299931b7d676. Comparación API: 64 ahead / 18 behind. Revisión estática de inventarios de cambios y cruces focales, no certificación exhaustiva de cada patchset ni merge simulado.

## Decisión por aspecto
| Aspecto | Vigencia preliminar | Acción |
|---|---|---|
| 01 (10 PS) | Conservar; app.ts compartido, chat-history tiene corrección de firma idéntica en ambas líneas | Deduplicar firma; preservar PEP, transacción, lock y autoridad; integrar runtime híbrido sin cambiar alcance fullTenants. Mantener residuales revisión independiente. |
| 02 (4 PS) | Conservar; bootstrap nuevo usa setMembership/addMembership y registro adminUserId | Probar founder con varias memberships, owner canónico, suspensión, selección y rebootstrap; no confundir owner de almacenamiento con actor humano. |
| 03 (4 PS) | Sin solapamiento directo de worker/actions/service/db en main | Conservar; ejecutar SOPs de academias y liquidación concurrente con identidades distintas. |
| 04 (4 PS) | Sin solapamiento directo registry/executor | Conservar; verificar catálogo real de SOPs instalados directamente por bootstrap, sin conceder grants por publicación de persona. |
| 05 (6 PS) | Sin solapamiento directo scheduler/SOP routes | Conservar; bootstrap escribe SOPs directamente y omite existentes, comprobar versiones, digest, activación y rebootstrap idempotente. |
| 06 (3 PS) | slow.ts y ruta sin solapamiento directo | Conservar intención; ejecutar pruebas y verificar activación de runtime híbrido y cuota por tenant. No ampliar allowlist. |
| 07 (4 PS) | Requiere adaptación confirmada | Ver R01–R03; no integrar literalmente parser actual. |
| 08 (3 PS) | Sin solapamiento directo StoreQuery/event routes | Conservar intención; probar owner canónico distinto del actor, dos empresas y SSE bajo principal real; auth fresca residual. |

## Hallazgos accionables
R01 P0: core-07 PS01 exige threadId y runId en RUN_FINISHED. Main engine/conversation.ts emite RUN_FINISHED con runId únicamente en camino de tarea; chat híbrido conserva V1 sin persona. El parser nuevo rechazaría un éxito real. Corregir contrato del productor o aceptar ausencia de threadId en terminal cuando runId coincide y el inicio está correlacionado; rechazar threadId explícitamente ajeno. Probar ambos caminos V1/V2 y error tras delta. No relajar exigencia de terminal.
R02 P0: main app.ts incorpora COGNITION_V2_PERSONA_TENANTS, unión de runtime tenants, fullTenants y health diferenciado; runtime.ts incorpora servesPersona y enabledForRequest. Preservar todos esos cambios al integrar PEP/kernel/autoridad y filtro Fast. Revisar selección no autorizada y fallback V1; no cambiar política sin decisión.
R03 P0: main api/chat.ts, useChat.ts y ChatPanelUX.tsx incorporan personaId, selector y ventana de 16 mensajes. Integrar conjuntamente con parser, limpieza de errores y sendDisabled. Verificar que cambiar persona no pierde borrador ni atribuye respuesta previa al nuevo profesional. Mantener branding/CSS de main.
R04 P1: chat-history.ts misma firma saveChatTurn corregida en ambas líneas; no duplicar. tests/code-proxy.test.ts también compartido, requiere comparación puntual aún pendiente.
R05 P0 gate: bootstrapAgency escribe memberships, registro owner, memorias, SOPs y activación; comprobar contra core-02/04/05, sin reescribir datos reales ni ejecutar bootstrap en producción. Usar fixtures sintéticos. No se ha demostrado incompatibilidad concreta en estos aspectos.
R06 P0 gate: suite 06–08 no ejecutada; 01–05 resultados históricos no certifican combinación con main. Revisar tests nuevos, typecheck, regresiones y browser.

## Integración propuesta
No merge a main ni modificación funcional en esta revisión. Crear rama temporal de convergencia desde core-08, incorporar main fijado, resolver cruces conservando ambas semánticas. Ejecutar git merge-tree o merge en clon temporal para identificar conflictos reales; no afirmar que los siete archivos compartidos son siete conflictos. Revisar tests/code-proxy. Ejecutar suites completas y tests agency-bootstrap, company-folders, persona-chat-web-hybrid, persona-chat-web-hybrid-academias, whatsapp-pilot-provision, core-01–08 y Cognition V2. Validar tres empresas sintéticas con cinco profesionales cada una, founder/admin multiempresa, owner propio, miembro no autorizado, persona ajena, V1 sin persona, V2 persona publicada/activada, SOP y evento aislado, revocación durante stream. Probar PG restringido antes de certificar RLS. No usar secretos, proveedores ni datos reales. Repetir comparación antes de cierre de 20.
## Límites
Inventario de archivos completo según respuesta compare; inspección focal de seis cruces, bootstrap y rutas de conversación; no revisión hunk por hunk de los 38 patchsets, ni ejecución, ni acceso a producción. La vigencia de intención no implica aplicabilidad automática ni certificación. No se han leído archivos de humanos reales.
