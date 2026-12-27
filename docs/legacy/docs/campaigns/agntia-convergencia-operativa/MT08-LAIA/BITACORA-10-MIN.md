# Bitácora empresarial de LAIA — actualización cada diez minutos

Decisión del fundador, 22 diciembre 2026: LAIA actualiza la bitácora empresarial cada diez minutos para alimentar la evolución de interfaces y notificaciones. Diseño pendiente de implementación.

## Circuito
Cada diez minutos, mediante el scheduler/runtime existente, consultar cambios desde el último corte confirmado: tareas, eventos, recibos, oportunidades, encargos, cobros acreditados, decisiones, documentos y actividad profesional. Generar síntesis cognitiva con referencias a hechos, avances, bloqueos, próximas acciones y aprendizajes. Persistir entrada versionada y cursor de lectura mediante contratos existentes. No inventar actividad si no hay cambios; registrar corte sin novedades. No crear otro scheduler ni otro almacén de verdad.

## Disciplina
Una ejecución por ventana lógica, idempotencia, exclusión de ejecuciones solapadas, recuperación del cursor tras interrupción y reconciliación de cortes pendientes. No perder acontecimientos ni duplicar notificaciones. La síntesis no modifica estados de negocio ni autoriza efectos. Los eventos críticos y las proyecciones deterministas pueden actualizar interfaces inmediatamente, sin esperar diez minutos. LAIA complementa, no bloquea, la operación. Notificaciones externas solo por autoridad y canales configurados.

## UX
Timeline empresarial viva, resumen de novedades, actividad por profesional, avances de objetivos, decisiones pendientes y enlaces a registros canónicos. Mostrar hora del último corte, cobertura, estado de actualización y ausencia de novedades. Notificaciones internas por cambio relevante, deduplicadas por evento y destinatario; no emitir una alerta por cada corte vacío. No inventar porcentajes. Claude debe consumir proyecciones y bitácora, no crear estados empresariales paralelos.

## Pendiente
Verificar scheduler, eventos, store, notificaciones y contratos nativos; concretar horario activo, comportamiento nocturno, recuperación OPPO suspendido y coste de inferencia. Cadencia de diez minutos fijada por fundador; horario no decidido. Tests NOT_RUN. No automatización activada ni código modificado.
