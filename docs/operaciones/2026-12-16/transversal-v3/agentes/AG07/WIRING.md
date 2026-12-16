# AG07 — cableado propuesto
Base documental main 410be41a. Patch construido sobre contenido leído de rama AG07; no generado con git diff ni validado con git apply. Revisar antes de aplicar.
- useChat.ts: carga getThread, estado de sesión, callback SSE (161-190), persona de siguiente turno y selector manual.
- ChatPanelUX.tsx: selector (89/95) y línea accesible antes de MessageListUX.
- El backend debe devolver transversalInterlocutor (ThreadInterlocutorState validado, únicamente tenant/actor autorizado y bandera activa) en GET thread. Ausencia conserva comportamiento legacy. El contrato de endpoint no existe aún en los archivos leídos: coordinar en convergencia. No usar localStorage ni assignedTo.
- El patch es parcial: no resuelve el distinguo selección explícita de asistente (undefined) frente a ausencia, ni petición manual vs persona confirmada en el request. Resolver con AG11 antes de activar: backend debe distinguir selección explícita de continuidad, mantener validación de persona y no reenviar selección histórica como orden. No inventar campos de request.
- Botones clarify quedan deshabilitados hasta disponer de selección inequívoca por ID autorizada; no enviar nombre ambiguo. Humanos no se convierten en personaId.
- Cancelación/error: reconciliar snapshot durable antes de siguiente turno cuando el stream se interrumpe; no considerar el patch completo hasta hacerlo. Evitar línea connecting residual.
- Bandera: backend TRANSVERSAL_V3 + allowlist; snapshot presente actúa como señal cliente. Sin snapshot no se consume presentación. No desplegar hasta certificar.
- Pruebas posteriores: 18 tests del carril, contrato, typecheck, ownership previo a cableado, E01/E02/E04/E06/E07/E09, recarga, sesión nueva, selección manual, aclaración, cancelación, revocación, tenant ajeno y flag apagada.
