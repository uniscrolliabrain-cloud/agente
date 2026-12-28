# Auditoría Muse — SOPs, ejecución, triggers y alarmas

2026-12-28. Solo lectura, sin ejecutar nada.

Bien cerrado: outcome honesto (`execution/outcome.ts`, incertidumbre nunca retry-safe); claim durable con fence CAS en capability-runner, reautorización en el límite del efecto; SOP con pin versión/digest, checkpoint validado, allowlist fail-closed, profundidad ≤4; paso opcional tolera fallo seguro, nunca incertidumbre; worker con lease, heartbeat que no resucita, dead-letter idempotente; triggers cron/email idempotentes por bucket/messageId; alarma reserva durable antes de despertar.

Hallazgos:
- **SOP-01 Alta CONFIRMED**: dos semánticas de aprobación según versión. Procedure v2 con paso requiresApproval se rechaza en puerta; SOP v1 entra delegando en aprobación por paso. Migrar un SOP cambia su régimen de autoridad sin señal.
- **SOP-02 Media**: aprobación de paso capability consumible en reintentos hasta validación del runner; caducidad no verificada (PARTIAL).
- **SOP-03 Media CONFIRMED**: trigger cron sin catch-up (servidor parado en ese minuto = disparo perdido), horarios UTC sin zona del tenant, `lastFiredAt` escrito después de crear tarea.
- **SOP-04 Media**: trigger email marca visto con cap 1000; rotación puede re-disparar viejos.
- **SOP-05 Media PARTIAL**: incertidumbre repartida en tarea failed+reconciliationRequired, claim outcome_unknown y acciones; sin estado unknown ni cola única.
- **SOP-06 Media CONFIRMED**: paso legacy sin claim: reinicio tras efecto y antes de checkpoint reejecuta el paso entero. La protección depende de SOP publicado/strict.
- **ALM-01 Alta CONFIRMED**: alarma sin reconciliación tras reinicio; conversación guardada solo al final; efectos sin receipt ni aviso si el proceso muere.
- **ALM-02 Media**: despertar manual no idempotente entre procesos.
- **TRG-01 Media PARTIAL**: sin trigger SOP por evento empresarial localizado (NOT FOUND).

Receipts: claim done con receipt estructurado es el único receipt de efecto trazado; pasos legacy sin receipt por paso. NOT TESTED: ejecución real, idempotencyKey de trigger siempre respetada, dos procesos simultáneos.
