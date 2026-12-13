# AG6 / MT03 — Convergencia causal y evidencia operacional
Estado: implementación parcial, no certificada. Rama biopsia-31-ag6.
## Cambios
- a67c8f8bda67efa4b78609ce7afdf3e746acbc37: suscripción explícita tenant/owner y diagnóstico de excepciones síncronas/asíncronas. Live dispatch no es ACK durable.
- d0c1ac4431191244354a3873dd111fa10159e8af: SSE usa identidad compuesta, límite local de ocho streams por tenant/owner, snapshot declara cobertura local. No garantiza cuota distribuida ni revocación en sesión.
- a0e1d756064d62bfff498aa0326bfd71482c66f1: consumidor audit deja de insertar hash ficticio en audit-entries; proyección idempotente por evento en bus-audit-observations, identidad y procedencia explícitas. El consumidor legacy conserva allowlist de owners; montaje efectivo no comprobado. No borrar históricos: revisar antiguas filas bus-audit-* con coordinador antes de verificar cadena.
- 96ebed841b90e54a1ffbcf51cd64c76f71b37b88: secuencia segura positiva en append, cursor relativo estrictamente monotónico y comprobación del scope en lectura.
- 320e2209cfaf7a1421147a4150614f3086010ed6: operational-facts filtra tenant lógico además del prefijo físico, identifica resultados como reports retenidos, no prueba de efecto externo.
- 55845c7d3072034483368f35494afaef24c6eb49: preserva callbacks que devuelven valores y captura rechazo de promesas.
## Recuperación y coordinación
DurableProjector existente en cognition/v2/storage.ts ya implementa lease/fence, inbox digest, ACK y cursor transaccional para cognition_v2_events; conservar (AG5), no duplicar infraestructura. service.ts monta kernel turn/thought y audit live; audit dispone de durableTenants para excluir tenants con proyección durable. Turn/thought siguen best-effort, no se afirma recuperación completa. Coordinador/AG5/AG8 deben comprobar si esos eventos llegan al journal V2 antes de cablear nuevos consumidores en DurableProjector; si no, diseñar bridge con identidad estable, no saltar huecos. No se modificaron esos archivos reservados. Eventos accepted no equivalen a ejecución: etiquetas de hechos distinguen evidencia, pero no se certifica todos los productores terminales (AG4).
## Riesgos y pruebas pendientes
API GitHub: seis commits y lectura remota de cinco blobs finales, sin ejecución de pruebas/typecheck/CI. BIO-22 continúa plantilla, adenda REV3 sin cambios; lectura integral de 29 biopsias no completada, informe arqueológico reciente no recuperado. Pruebas requeridas: dos tenants mismo owner, callback que rechaza, stream límite y cleanup, replay cursor repetido, observación duplicada, caída entre dispatch/ACK, rollback de dedupe MT01 y migración RLS MT02. Migración de audit requiere marcador explícito y validación de históricos; no desplegar perfil RLS sin coordinación. Hunk severidad HTTP 5xx sigue en MT02. No merge ni deploy.
## Cierre
14 commits de código en tres MT (3+5+6); tres informes centrales. Candidato a convergencia con revisión de integridad, no certificación productiva.
