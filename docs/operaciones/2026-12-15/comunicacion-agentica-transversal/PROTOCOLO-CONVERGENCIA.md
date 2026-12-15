# Convergencia
CONV01: recepción de commits y recibos, mapa de archivos y equivalencias.
CONV02: reconciliar hunks compartidos con dueños, conservar concurrentes, verificar composición.
CONV03: integrar identidad, cognición, autoridad, runtime, Store y RLS sin quitar barreras.
CONV04: integrar comunicación, canales, UI, conectores y replay; comprobar escenarios locales.
CONV05: typecheck/build, suites focales y globales, PG17 desechable si autorizado, concurrencia, seguridad, revocación, replay y fallos.
CONV06: ejecutar escenarios de aceptación con evidencia por SHA; proveedores reales solo con cuentas/destinos autorizados, separar fixtures y efectos reales. Emitir GO/NO_GO por escenario y global, pendientes, comandos, resultados, rollback. No merge ni deploy sin autorización. No confundir CI histórico o ACK con efecto.

## R2 vigente
MT00 previo a toda ejecución. CONV01–04 distribuidos durante las primeras cuatro rondas; AG12 entrega composición en las seis rondas. En cada punto: candidato SHA, contratos, equivalencias, prueba productor-consumidor, regresión y bloqueos; integración serializada, no esperar todos los agentes si no hay dependencia. CONV05–06 tras ronda 6: pruebas y certificación. E12 se evalúa por separado en infraestructura de comunicación y disponibilidad empresarial real; fixture no acredita proveedor. Mantener NO_GO donde falte evidencia.