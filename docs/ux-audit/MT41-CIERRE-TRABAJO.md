# MT41 — Organización y calendario
Reutiliza WorkBoard y la proyección runtime de main. Nueva agenda agrupada por fecha local, ordenada por nextRunAt, sin inventar vencimientos, citas, dependencias, ni éxito. Fechas transcurridas no equivalen a ejecución. Selección de registros mantiene ficha real. No se toca runtime ni se habilitan cambios de estado.

## Límite
readTaskBoard no entrega revisión CAS ni movimientos organizativos autorizados; no existe en el código inspeccionado un puerto de escritura de planificación empresarial confirmado. projectDailyAgenda en personas/agenda.ts es una proyección pura, no una API autorizada ni agenda general. No usarlo para dispatch. Estudio conserva su escenario sintético y no se promueve a live.

## Certificación pendiente
Ejecutar tests de agenda y tablero, dos tenants, móvil, fechas inválidas, cambio de sesión, filtros y paginación. Para planificación editable, acordar con dueño backend un puerto de lectura/escritura declarativa con revisión y recibo independiente de AgentTask. Reutilizar prepareMove/createMoveController, no duplicar persistencia ni simular confirmación. Integrar Estudio solo con fuentes certificadas.