# Convergencia chat-editable — entrega a Freebuff

Base congelada de main: aa1e398e05b6692b6e7fb831bc22a67286044891.
Origen de campaña: 522eb0004bb5cc41b7faa240552658f199c989ab.
Rama de integración: convergencia/chat-editable. No merge ni deploy.

## Incorporado
- 16 archivos nuevos de la campaña, incluyendo nueve pruebas unitarias escritas.
- Rutas de revisiones, API, tipos, useChat y siete superficies visuales (principal, lateral/móvil y UX V2).
- Integración selectiva con los cambios transversales de la base; no se sustituyeron indiscriminadamente archivos compartidos.
- Recibo de respuesta emitido después del commit durable en CognitionV2Runtime (945b653e).
- Fences de Slow para propuestas response_edit sin verificador. Capacidad no publicada y ejecutor no registrado intencionadamente.

## Pendiente de implementación, no solo certificación
- La admisión agéntica todavía devuelve awaiting_evidence_binding. Montar resolución autorizada de la revisión y de la instrucción humana en la cola Slow, enlazar la UI, validar de nuevo en publicación/ejecución y registrar el ejecutor únicamente después de verificar todo el circuito.
- Voz bidireccional contextual: reutilizar engine/voice-v2 (consentimiento, sesión, coordinator y shared Fast); enlazar la revisión concreta sin convertir texto cliente en autoridad. speech-recognition.ts y ResponseActions son dictado/lectura, no una sesión bidireccional.
- Guardia de borrador al cambiar hilo o identidad; comprobar propagación de editResponse y revisiones en App y workspaces alternativos (Code, Mi Empresa, Observabilidad).
- Revisar y reconciliar con main más reciente cuando se realice la convergencia global.

## Freebuff
El fundador ha reservado la ejecución de pruebas para el final de las campañas. No se ha ejecutado typecheck, tests, build, navegador ni auditorías. No calificar como PASS. Seguir HANDOFF.md, ejecutar primero typecheck y pruebas específicas, después gate integral y E2E multiempresa. No activar edición agéntica sin verificación de procedencia, aprobación y replay. No desplegar ni fusionar esta rama por separado sin autorización.

Estado: integración del editor manual candidata; IA y voz contextual incompletas.
