# AG07 — MT1
Se crean los cuatro módulos del carril web y tests puros. Parser funcional; reductor, hook y vista son base de trabajo, no certificación funcional.
## Reutilización
- apps/web/src/api/chat-stream.ts:4 — AgUiEvent y lector SSE correlacionado.
- apps/web/src/hooks/useChat.ts:89,151,161-190 — selección y envío, consumo de eventos (referencias del diagnóstico MT00).
- apps/web/src/components/PersonaSelector.tsx — PersonaSelector, retratos HTTPS, aislamiento de sesión.
- packages/domain/src/transversal.ts — interlocutorPresentationSchema, INTERLOCUTOR_EVENT_NAME.
## Evidencia
- Ownership, typecheck, tests del carril y contrato: NOT_RUN. No hay checkout ejecutable; fundador autoriza continuar sin estas comprobaciones.
- Tests de transición marcados TODO hasta MT2. No se afirma que compilen.
- Rutas de escritura limitadas a apps/web/src/transversal/, tests/transversal/ag07/ y esta carpeta.
## Riesgos
- Las fases intermedias no tienen revisión; correlacionar propuesta y stream, sin inventar una revisión.
- La hidratación requiere estado confirmado del servidor; integrar en MT4 sin aplicar patch.
- La selección manual requiere distinguir ausencia de selección de elección explícita del asistente; resolver en cableado.
## Pendiente
MT2: transición real, retratos y opciones, documentación de uso. MT3: negativas. MT4: patch sin aplicar.
