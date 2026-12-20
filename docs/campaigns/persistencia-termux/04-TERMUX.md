# Bloque 4 · Verificación en Android

## 016 · Adaptar las herramientas al Termux existente

- **Lee** `scripts/termux-personal.mjs`, `docs/manual/06-CONFIGURACION.md`, `scripts/termux-db-status.ts` y el circuito backup/restore. El Widget y el preparador instalados viven en el dispositivo y se contrastan con el founder.
- **Edita** solo la compatibilidad necesaria y documenta los comandos de comprobación, backup y ensayo. Comprueba binarios termux, directorio efectivo y socket local. Mantén la base `agntia_local`, puerto 55433 en el socket actual, acceso por sesión y Node nativo. Evita depender de datos de Descargas, Docker, PRoot, GitHub runner móvil o Doppler CLI.
- **Comprueba** en fixture que no se reescribe `.env` ni se rota la clave local o el token personal. En Android usa diagnóstico de lectura, `/api/health` y `/api/health-deep`. Si el GPT no ve el móvil, registra `NOT_RUN` para ese tramo.
- **Entrega** comandos contrastados, salida saneada u observación pendiente. Siguiente 017.

## 017 · Medir el presupuesto del móvil

- **Lee** `apps/server/src/db.ts`, `apps/server/src/index.ts`, `apps/server/src/engine/worker.ts`, el diagnóstico 005 y `scripts/observe/chat-sonda.ts` si encaja con el uso local.
- **Edita** la sonda de diagnóstico únicamente si falta una medición. Registra RAM, conexiones y actividad en reposo y durante un chat corto. Si hay observación SQL disponible, separa adquisición de conexión, primera respuesta y escrituras. Anota los flags efectivos de API, tareas y Cognition con estado, sin valores sensibles. Mantén apagados los trabajadores que no hacen falta para esta primera prueba.
- **Comprueba** el presupuesto efectivo antes de sugerir valores de pool. Cualquier ajuste debe corresponder a una medición y hacerse en el perfil local, con repetición de la sonda. Ausencia de pg_stat_statements o extensiones se registra; no se instala para forzar un resultado.
- **Entrega** mediciones o `NOT_RUN`, configuración aplicada si corresponde y forma de revertirla. Siguiente 018.

## 018 · Hacer una copia real privada

- **Lee** el CLI certificado en 010 y el procedimiento Termux 016. Identifica el destino privado y el espacio disponible.
- **Ejecuta con el founder** el backup en Termux, con escritores parados y PostgreSQL disponible por socket. Guarda dump, archivos y manifiesto. Guarda fuera del teléfono una copia cifrada y el material local necesario para recuperación, incluyendo claves de cifrado donde correspondan. Tras el backup, reanuda el Widget normal y comprueba health.
- **Comprueba** fecha, versión, integridad, legibilidad del dump y tamaño útil con salida saneada. La copia cifrada y su clave quedan bajo control del founder. No adjuntes outputs crudos, dumps, archivos o claves al repo ni al chat.
- **Entrega** recibo con éxito/fallo y resumen agregado, sin rutas ni identidades privadas. Siguiente 019.

## 019 · Restaurar la copia real en paralelo

- **Lee** 011–015 y el recibo 018. Planifica base de ensayo nueva y `DATA_DIR` temporal nuevo, distintos de los activos. Comprueba espacio y versión de herramientas.
- **Ejecuta con el founder** el restore contra el destino de ensayo. Primero verifica SQL y archivos sin arrancar el runtime y conservando el aislamiento de egress. Mantén los efectos pendientes para reconciliación, sin reproducirlos.
- **Comprueba** por conteos agregados y con inspección local del founder que existen la cuenta, la empresa, al menos un hilo y su archivo si estaba en la copia. Compara sus referencias e integridad y comprueba que la instalación habitual sigue entrando.
- **Entrega** recibo de restore aislado, resultado de verificaciones y cualquier residual. Siguiente 020.

## 020 · Probar acceso personal y respuesta después de restaurar

- **Lee** `scripts/termux-personal.mjs`, los recibos 018/019 y los límites de ensayo 015. Prepara la prueba con la instalación habitual protegida de cualquier confusión de puertos o datos.
- **Ejecuta con el founder** el acceso al ensayo restaurado por el lanzador personal y comprueba una conversación recuperada. Si es necesario alternar los servicios por sus puertos de loopback, para temporalmente la instalación habitual y usa configuración de ensayo separada. Mantén desactivados los efectos y proveedores ajenos. Cuando esté acreditado el control de salidas, usa únicamente OpenRouter de desarrollo para un mensaje sintético a LAIA. Reinicia de forma controlada y verifica el mensaje guardado.
- **Comprueba** que la app habitual vuelve a estar accesible por el Widget y que conserva sus hilos. Si el entorno no puede aislar el ensayo, conserva la verificación SQL y deja login, modelo o reinicio como pendientes, según corresponda.
- **Corte Codex** 016–020. Validar SHA, evidencia real de backup y restore, login, respuesta, reinicio y retorno al perfil habitual. Los tests de GitHub no sustituyen la comprobación en el OPPO. Registrar el cierre en el ledger. Integrar en `main` únicamente con autorización posterior del founder.
