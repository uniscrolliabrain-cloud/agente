# Bloque 3 · Restauración aislada

## 011 · Restaurar a destino nuevo

- **Lee** `scripts/restore.ts`, `apps/server/src/backup.ts` y el formato generado en 009. El script histórico restaura al directorio de trabajo de la app; el recorrido nuevo debe exigir destinos explícitos.
- **Edita** la vía nativa del CLI existente. Planifica y valida dump, manifiesto, versión, rutas y credenciales antes de escribir. Exige una base nueva/vacía y `DATA_DIR` nuevo, ambos distintos de los activos. Valida server/socket, puerto y nombre de base efectivos. Ejecuta `pg_restore` con parada ante error; usa transacción única si es compatible con los flags adoptados. Restaura archivos en zona privada y marca el destino disponible solo después de comprobar ambos.
- **Comprueba** origen intacto y restauración en otra base frente a los jobs PG17/18. Prueba base ya existente con datos, colisión de directorios y ausencia de manifiesto. Mantén intacto el recorrido legacy autorizado.
- **Entrega** uso exacto de plan y ejecución, y prueba que verifica origen y destino. Siguiente 012.

## 012 · Probar fallo parcial y repetición

- **Lee** las pruebas del 011 y `tests/trans04-tenant-backup.test.ts`.
- **Edita** validadores y pruebas de restauración. Cubre dump truncado, archivo alterado, ruta fuera de raíz o enlace peligroso, error tras restaurar SQL pero antes de publicar archivos y destino renombrado entre comprobación y escritura. Guarda estado explícito de fallo en el destino de ensayo. Un reintento usa un destino limpio u operación de recuperación explícita.
- **Comprueba** que el origen y cualquier destino ya válido conservan sus bytes y filas. Registra qué residuos temporales dejó cada caso sin eliminaciones automáticas de otros destinos.
- **Entrega** pruebas adversas y comportamiento documentado al fallar. Siguiente 013.

## 013 · Recuperar identidad, empresa, conversación y archivo

- **Lee** el fixture del 002, `users.ts`, `engine/tenant.ts`, `threads-routes.ts`, `files.ts` y los tests de autenticación, con rutas bajo `apps/server/src/`.
- **Edita** el test de restauración de extremo a extremo. Lee el usuario y la membresía en el destino, emite una sesión normal de fixture, abre la conversación por su ruta vigente y descarga el documento. Compara dueño, tenant, IDs y bytes. Comprueba que pedir otra empresa con esa sesión queda denegado. Mantén las claves sintéticas separadas del dump.
- **Comprueba** que el caso falla si se omite una pieza SQL o se restituye el archivo incorrecto. Usa solo credenciales y adjuntos ficticios.
- **Entrega** evidencia de identidad, permisos, conversación y archivo recuperados. Siguiente 014.

## 014 · Recuperar Cognition, secuencias y recibos

- **Lee** `apps/server/src/engine/cognition/v2/storage.ts`, `tests/cognition-v2-postgres.test.ts` y el fixture del 002.
- **Edita** un recorrido pequeño de fixture que use el instalador normal y cree un evento con secuencia, cursor, referencia o proyección y un recibo desde los puertos existentes. Tras restaurar, comprueba los vínculos, progreso y continuidad de la secuencia. Añade la cobertura de una tabla transversal únicamente si el fixture ya la activa por su montaje oficial.
- **Comprueba** que truncar el journal o perder el cursor rompe la prueba. El backup abarca tablas instaladas reales; el test registra cuáles fueron ejercitadas sin afirmar que todas están activas en Termux.
- **Entrega** prueba focal con identificación de los invariantes recuperados. Siguiente 015.

## 015 · Contener efectos durante el ensayo

- **Lee** `apps/server/src/index.ts` (`recoverInterruptedActions`), `apps/server/src/db.ts`, `apps/server/src/actions.ts`, ambos entrypoints de workers y los flags existentes.
- **Edita** el circuito de ensayo, no la lógica ordinaria del runtime. Comienza con comprobaciones SQL de lectura. Para probar rutas, usa un proceso de ensayo con Workers, programación, conectores salientes y canales deshabilitados y salida de red bloqueada según el entorno. Contrasta qué caminos de arranque todavía escriben o recuperan tareas. Si el montaje normal inicia recuperación automática, no lo apuntes al restore real hasta acreditar que está contenido. Conserva estados pendientes para reconciliación observada.
- **Comprueba** con una intención aprobada o interrumpida de fixture y un proveedor espía: cero despachos, cero requeue general y estados de recuperación reportados. Comprueba que no se muta el origen de la copia.
- **Corte Codex** 011–015. Ejecutar PG17/18, pruebas de autenticación, persistencia, Cognition y efectos, más typecheck y arquitectura pertinentes. Acreditar restauración aislada antes de pasar a un backup real. Siguiente 016.
