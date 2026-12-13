# AG6 / MT01 — Journal, dedupe y causalidad
Estado: implementación parcial, no certificada. Rama biopsia-31-ag6, base bd700a7e8e11d633ae3eaada9eca62ca020fcc6d.
## Cambios
- 29731a0988ac7c715f770c4f5d7792bddc80543e: EventBus reserva dedupe explícito mediante CAS de versión dentro de la misma transacción del StoreSink; elimina caché local y registro postcommit; clave física derivada de tenant/owner; rechaza sink no compartido.
- 537583a6fab519ab31b20c0dc9e13997e9cf96dd: StoreQuery.pageTenant rechaza cursor ambiguo, secuencias inválidas, no crecientes y límites incorrectos antes de entregar página.
- b60c6a1cc8e24728f99bbeda54750a20aa2ab717: versión requerida y límites de dedupe; duplicado no representa nueva escritura pendiente.
## Evidencia
BIO-30-007 (check-before/record-after) contrastado con bus.ts y CAS SQL db.ts. BIO-30-008 (replay) contrastado con sinks/store.ts. Store.nextSequence ya serializa contador por tenant y append en transacción: conservar. C05 cursor es referencia conceptual de observación; código pertenece a AG5/AG7, no recuperado. Mapa arqueológico y tres documentos referidos consultados, core-08-eventos sin commits exclusivos según anexo. No cherry-pick.
## Límites
29 informes disponibles recuperados y revisados selectivamente, BIO-22 todavía plantilla; lectura integral de todos no completada debido al volumen y límite de herramienta. Reconsultar próximo MT. No terminal conectado a checkout GitHub: pruebas y CI no ejecutados, solo lectura remota y contraste estático. Dedupe sigue siendo ventana acotada para ruido, no idempotencia causal ni exactly-once; transición de antigua fila lru a clave versionada pierde ventana histórica (no hechos). Transacción externa debe propagar fallo de reserva/append, no capturar y confirmar; verificar todos los callers y considerar guardia de rollback del Store (AG5). CAS usa revisión escalar para evitar semántica de contención JSONB. Validar carrera multiworker, rollback, expiración, tenant/owner, sink incompatible y secuencia no ordenada. No se afirma cierre completo.
## Residuales
MT02: replay por consumidor, ACK y auditoría; revisar identidad y cursores de subscribers, RLS de audit y consistencia de cadena. Wiring reservado no modificado; no merge ni deploy.
