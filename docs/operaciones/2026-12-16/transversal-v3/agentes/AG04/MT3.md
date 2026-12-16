# AG04 — MT3
- bf10d30f: canonicalización, digest de propuesta y decisión, conflicto de idempotencia, rechazo de primera revisión obsoleta sin insertar fila.
- 8952f7cd: pruebas negativas adicionales.
- NOT_RUN: typecheck, ownership ejecutable, tests de carril y contrato, latencia, Postgres y RLS real. Excepción autorizada por fundador.
- Pendientes de integración: revalidación de actor y persona por autoridad real inmediatamente antes de apply; el puerto congelado no permite comprobar revocación por sí solo ni recibe AbortSignal. No se inventa una autoridad paralela. El bus postcommit es best effort, no outbox durable; una caída puede perder la notificación, no el estado ni el recibo. Falta certificar recuperación y RLS con rol restringido. El esquema MT3 sustituye el borrador MT2 no desplegado; si se hubiera instalado el borrador, necesita migración explícita de columnas de recibo.
- MT4: documentar construcción, cableado y pruebas de integración. No se ha modificado main ni contratos congelados.
