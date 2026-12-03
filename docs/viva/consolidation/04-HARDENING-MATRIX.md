# Matriz transversal de hardening
Severidad P0 = riesgo de efecto no autorizado, fuga o corrupción; P1 = pérdida de evidencia, disponibilidad o integridad funcional; P2 = deuda no bloqueante demostrada. Hipótesis hasta reproducir. Cualquier P0 abierto bloquea certificación.
| Riesgo | IDs | Prueba adversarial | Aceptación |
|---|---|---|---|
| Tenant/owner confundidos | C02-H01 C06-H04 C08-H06 | A/B, sesión sin tenant, worker sin scope, conexión reciclada | 403/deny sin lectura/escritura cruzada |
| Identidad falsa o draft activo | C01-H01/H02 C02-H08 | alias, hash alterado, homónimo, draft | rechazo, cuarentena preservada |
| Autoridad implícita | C01-H03 C04-H03 C05-H01 C06-H01 | manager/K5/Fast sin permiso | cero dispatch |
| Aprobación manipulada/revocada | C02-H02/H03 C06-H02 C08-H03 | digest, expiración, CAS, revocación concurrente | transición rechazada o semántica de frontera demostrada |
| SOP/bundle obsoleto | C02-H04 C03-H01 C05-H03 | cambiar revisión entre plan y efecto | revalidación, no dispatch indebido |
| Doble efecto | C06-H03/H05 C05-H05 | dos workers, crash antes/después, ack perdido | claim único, incierto no reintentado |
| Publicación parcial | C02-H05/H07 C07-H02 C08-H03 | fallo tras staging y antes de commit | rollback sin evento fantasma |
| Registro/proyección divergente | C02-H06 C07-H03/H04 | duplicado, reinicio, cursor, revocación | convergencia durable |
| Causalidad/retención | C04-H02 C07-H05/H06 C08-H05 | evento ausente, digest alterado, origen cruzado | abstención y evidencia explícita |
| Inyección documental | C04-H01/H04 | Markdown hostil, contexto revocado | datos no instrucciones, sin escalada |
| Ontología ambigua | C03-H02/H03 C08-H01/H02/H04 | alias, ciclo, truncamiento | determinismo o abstención |
| Fuga visual | C08-H06/H07/H08 | logout/cambio tenant y respuesta tardía | no dato anterior, demo identificado |
| Egress Observer | C09-H03/H04/H05 | consentimiento revocado, corpus ajeno | metadata por defecto, no salida no autorizada |
| Telemetría pierde/duplica | C09-H01/H02 | cola llena, abort ignorado, partial success | contabilidad y límites explícitos |
| Build/wiring incompleto | C06-H06 C10-H01 | arrancar dist sin árbol fuente | arranque real o fallo cerrado |
| Integración ficticia | C10-H02/H03/H04/H05 | proveedor fake falla, replay, reinicio | evidencia reproducible, NO_GO si incompleto |
## Método de prueba
Usar barreras controladas para carreras, no sleeps como garantía. DB temporal real para transacciones/RLS/CAS; mocks solo para frontera externa. Afirmar ausencia de efectos con contador/registro durable, no solo status HTTP. Guardar evidencia redactada, no secretos. Para cada fallo registrar precondición, operación, esperado, observado, SHA, severidad y patch. No relajar políticas para pasar tests.
