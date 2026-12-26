# Estado de ejecución

Base de implementación `65e8d748b23c938147676e5b98e1b1fdef03a213`. Convergencia incorporada de `main@dcc97e7a3980e40b80ffdf422c0aef23a9de771a`. SHA de ingeniería certificado en CI `b62bd4f7c9d168415fa73050b0a2ed698056a105`. 001–015 verificados con datos sintéticos. 016–020 tienen herramientas, pruebas automáticas donde corresponde y verificación física pendiente.

| Paso | Estado | Commit o referencia | Evidencia y siguiente paso |
|---|---|---|---|
| 001 | VERIFICADO | `f40468ca9f1e028302be1a855f2d20db9f42bd37` | PG17 PASS (156254775932), PG18 PASS (156254776157); RLS y Cognition ejecutados con éxito; [run 50639033339](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639033339). |
| 002 | VERIFICADO | `1f52afe300793c7520a0ce2c47aea22202d71bae` | PG17 y PG18: 20/20 cada uno, 0 skips (13 RLS + 5 Cognition + 2 fixture); [run 50639287541](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639287541); typecheck NOT_RUN. |
| 003 | VERIFICADO | `7d2078e0ca09107275afbdc957ca6a4484fa69cc` | PG17/18: 2 controles PASS, 4 TODO fallidos previstos (socket, TCP local, DSN inválido, manifiesto); [run 50639510442](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639510442). |
| 004 | VERIFICADO | `81ddd86` | Dos fallos previstos reproducidos en modo estricto y como TODO en PG17 y PG18. Se corrigen en 009. |
| 005 | VERIFICADO | `637591f` + `f46b287` | Diagnóstico y esquema verificados con rol restringido en PG17/18; fixture separado del CI general. Evidencias del corte abajo. |
| 006 | VERIFICADO | `cb5231df32e183166d524e4d8c2c5ce768f7e9dd` | PG17/18 34 PASS cada uno, 0 skips, 2 TODO previstos de 009; [run 50640626799](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50640626799); typecheck NOT_RUN. |
| 007 | VERIFICADO | `65a8d3bd8bb5dee13ee8a1049f08ed91d37af508` | PG17/18 36 PASS cada uno, 0 skips, 2 TODO previstos; [run 50640881472](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50640881472); typecheck NOT_RUN. |
| 008 | VERIFICADO | `09b657c959ad24d958d50b601524de797bbbec49` | PG17/18 37 PASS cada uno, 2 TODO previstos, 0 skips; dump, catálogo/datos, autenticación fallida y herramienta ausente PASS; [run 50641304041](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50641304041). |
| 009 | VERIFICADO | `12987e728772805e900d5d593fc0146395500cd4` | PG17/18 42 PASS cada uno, 0 TODO, 0 skips; [run 50642004514](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50642004514). |
| 010 | VERIFICADO | `8d5933c` + `166275e` | Matriz PG17/PG18, typecheck, interrupción, retención y bloqueo verificados. El ensayo real en OPPO sigue pendiente. |
| 011 | VERIFICADO | `23710d9fa1f8db5f54143be671a2d0e3c09f161e` | PG17/18 46 PASS cada uno, sin FAIL/SKIP/TODO; [CI 50644234450](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50644234450). |
| 012 | VERIFICADO | `30303d53ea636a75f0414410ff96461964b5c975` | PG17/18 46 PASS cada uno, sin FAIL/SKIP/TODO; [CI 50646915694](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50646915694). |
| 013 | VERIFICADO | `4e58da325f804ea440476560405a35e27ef731a5` | PG17/18 47 PASS cada uno, sin FAIL/SKIP/TODO; [CI 50647880801](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50647880801). |
| 014 | VERIFICADO | `157ae87ed92c57643a81858251be56064047fd22` | PG17/18 48 PASS cada uno, sin FAIL/SKIP/TODO; [CI 50648729635](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50648729635). |
| 015 | VERIFICADO EN CI | `b62bd4f` | Inspección de solo lectura y arranque acotado con datos sintéticos. Sesión normal, chat de muestra y estados pendientes intactos. |
| 016–020 | PENDIENTE | — | Preparación autorizada antes del corte; ejecución real bloqueada |

Al completar un paso añade una fila individual con `IMPLEMENTADO`, `VERIFICADO` o `BLOQUEADO`. El commit que contiene la fila puede identificarse con asunto y ruta, sin autorreferenciar su SHA. En la entrega externa registra el SHA exacto y los runs, comandos, resultados `PASS/FAIL/SKIP/NOT_RUN`, bloqueo concreto y siguiente paso. Un fallo previsto de caracterización debe identificarse como tal, incluyendo la prueba y la aserción exactas.

### 003 · Reproducción estricta

`TERMUX_REQUIRE_NATIVE_BACKUP=1 pnpm exec tsx --import ./tests/setup.ts --test tests/termux-native-backup.test.ts`

El Store selecciona pg.Pool con databaseUrl presente; databaseMode clasifica loopback y DSN inválido como embedded. El manifiesto atribuye recuperación a PGlite. La prueba no conecta a ninguna DB ni modifica datos reales. CI ejecuta los casos TODO (fallo previsto hasta 006), además de controles positivos.

### 004 · Reproducción estricta

`TERMUX_REQUIRE_DOCUMENT_BACKUP=1 pnpm exec tsx --import ./tests/setup.ts --test tests/termux-native-backup.test.ts`

Fallos previstos: `global backup preserves each tenant document at its original relative path` (missing debe ser []); `global backup manifest counts both tenant files and legacy file` (manifest.bytes debe sumar los tres archivos). Controles: legacy preservado, raíz ajena excluida y backup por tenant aislado con inventario. No cambia código productivo.

### 005 · Diagnóstico

`pnpm exec tsx scripts/termux-db-status.ts` usa readConfig y createPool, BEGIN READ ONLY, límites de sentencia/bloqueo, ROLLBACK y cierre. No inicializa esquema ni consulta contenidos. La salida no incluye DSN, usuario, host o ruta. CI comprueba TCP con rol restringido; socket real queda pendiente del móvil.


### Corte Codex 005

- SHA recibido `637591ff50f5be4f14dfe77fdc733e913fceb123`. [CI de origen](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639771485) verde en las dos versiones. Fuera del workflow dedicado, `CI=true` activaba dos tests de PostgreSQL que fallaban al faltar la URL.
- SHA certificado `f46b287462387973f25f49cafa84f40bdbbaced6`. [CI PG17 y PG18](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50640154715) PASS. Cada job ejecutó 26 PASS, cero fallos, cero skips y seis TODO con fallo previsto. Incluye rol restringido real, transacción de lectura y esquema idéntico antes y después; usuario, membresía, conversación, archivo e aislamiento se verificaron contra el Store existente.
- `pnpm typecheck` PASS. Suite focal con `CI=true` y sin fixture, 11 PASS, dos SKIP de PostgreSQL y seis TODO esperados. Con la opción de fixture obligatorio y sin URL, ambos casos PostgreSQL rechazaron la configuración como se esperaba.
- `TERMUX_REQUIRE_NATIVE_BACKUP=1 TERMUX_REQUIRE_DOCUMENT_BACKUP=1 pnpm exec tsx --import ./tests/setup.ts --test tests/termux-native-backup.test.ts` dio cuatro PASS y seis fallos previstos reproducidos: cuatro de clasificación/manifiesto y dos de documentos. El código de backup se corrige en 006–009.
- Socket real y prueba en OPPO NOT_RUN. Siguiente 006.

### 006 · Motor y cobertura

`pnpm exec tsx --import ./tests/setup.ts --test tests/termux-native-backup.test.ts tests/backup-restore.test.ts`. Socket y TCP nativos conservan `mode=external`, `engine=postgres`, `coverage=none`, `dumpIncluded=false`; PGlite conserva `embedded` y copia filesystem cuando hay bytes. DSN inválido falla antes de crear destino. No se implementa dump ni restore nativo; 004 continúa TODO hasta 009. CLI/scheduler no anuncian backup completo. Prueba real Android NOT_RUN.

### 007 · Rutas

CLI usa readConfig().dataDir; fuentes/destinos se resuelven con ancestros reales. Se rechazan origen igual o contenido en destino, destinos dentro de postgres/files/tenants/session-signing-key, alias symlink y restore solapado. El directorio DATA_DIR/backups sigue permitido para copia global; antes de un restore filesystem desde ese directorio debe copiarse el backup a una ubicación independiente. Restore nativo bloqueado hasta 011. Diagnóstico solo expone nombres lógicos de raíces; no ruta absoluta ni clúster nativo. Pruebas en cwd distinto y DATA_DIR sintético; CI pendiente.

### 008 · Dump lógico

`pnpm backup:create --out DIR` usa el CLI existente, con dump explícito para PostgreSQL nativo. `pg_dump` y `pg_restore` del mismo major, spawn sin shell, pgpass temporal 0600, timeout 120s, salida de errores saneada. CI usa clientes del contenedor de cada versión, montaje de RUNNER_TEMP y red host; comprueba catálogo y datos sintéticos, fallo de autenticación y herramienta ausente. No se publica manifiesto si falla el dump. No acredita restore ni consistencia SQL+archivos; 009/010/011 pendientes. La vía periódica no ejecuta dump.

### 009 · Integridad

GLOBAL_BACKUP_V2 incluye `tenants/<id>/files`, legacy, clave de sesión y dump cuando procede; excluye backups de tenants. Inventario determinista de rutas, tamaños y SHA256 (incluye directorios vacíos); rechazo de enlaces y rutas no válidas; permisos 0700/0600. Verificador detecta ausencias, alteraciones y entradas extra; restore filesystem V2 lo exige, legacy no adquiere cobertura nueva. Clave TOKEN_ENCRYPTION_KEY se conserva aparte sin valor en manifest. Consistencia conjunta no certificada hasta 010; restauración nativa pendiente 011. CI pendiente.

### 010 · Coordinación

`TERMUX_BACKUP_GUARD=1 pnpm backup:create --maintenance --out DIR` exige registro local vacío y censo SQL sin otras sesiones antes y después. Los tres entrypoints registran escritores cuando el guard está activado y rechazan arranque durante backup. No detiene procesos automáticamente. Staging privado, verificación y rename en mismo filesystem, lock por raíz, sin reemplazo de destino ni poda automática global (decisión conservadora hasta política de recuperación certificada). Fallo de dump conserva copia previa y limpia staging propio; crash abrupto puede dejar lock/registro que requiere revisión manual. Consistencia sigue not_certified incluso con censo positivo porque el preparador y Widget reales no se han inspeccionado en el dispositivo y pueden existir escritores no enrolados. No afirmar parada global ni certificar backup del OPPO; 016 pendiente. Pruebas fixture con escritor activo, sesión SQL activa, reintento y copia previa. Corte 010: CI, typecheck, pruebas focales, revisar carrera de registros y coste de disco.


### Corte Codex 010

- [CI del relevo](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50642323867) PASS en PG17 y PG18 para `8d5933c0120099c90894e6b27c96a1da846b0d06`.
- SHA certificado `166275edd088e4211e3e449c608d3e20080fc161`. [CI final](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50643097337), jobs PG17 y PG18 con 45 PASS cada uno, sin fallos, skips ni TODO. Pruebas focales locales 27 PASS y 3 SKIP cubiertos por la matriz dedicada. `pnpm typecheck` PASS.
- Clasificación y DATA_DIR efectivo verificados. Dump lógico real en ambas versiones con datos sintéticos, catálogo válido y SHA-256. Documentos de dos empresas, raíces legacy, rechazo de enlaces y detección de alteración comprobados. Los clientes PostgreSQL reciben exclusivamente el entorno necesario y el pgpass privado. El dump se genera una sola vez en el staging de destino.
- El bloqueo enfrenta el comienzo del backup y el registro de los entrypoints opt-in. CI cubre arranque bloqueado, registro ocupado, sesión SQL ajena, SIGTERM y reintento. El staging interrumpido se limpia y la copia publicada previa conserva su inventario. Un fallo abrupto como SIGKILL puede dejar marcas de mantenimiento que requieren comprobación local antes de retirarlas.
- La poda del scheduler está limitada a sus propias copias filesystem antiguas de igual motor y cobertura en `DATA_DIR/backups/automatic`. Conserva dumps lógicos, copias manuales y la nueva copia, y una copia vacía no dispara poda. El scheduler no ejecuta pg_dump. Espacio y coste reales en Android NOT_RUN.
- El manifiesto mantiene `consistency: not_certified`. El censo SQL y el registro opt-in no cubren escritores externos que no sigan el protocolo. Coordinación con Widget y consistencia conjunta en el OPPO NOT_RUN. Siguiente 011, restore en un destino separado.

### 011 · Restauración aislada

`RESTORE_DATABASE_URL` privado apunta a una base local vacía `agntia_restore_*`. `pnpm exec tsx scripts/restore.ts --from DIR --target-data-dir NEW_DIR --plan` valida origen, destino, inventario, catálogo, versión y conexión sin escribir; sustituir `--plan` por `--execute` para ejecutar. DATABASE_URL y DATA_DIR siguen apuntando a la instalación activa. Requiere mismo major de servidor, nombre distinto, ruta nueva, `pg_restore --single-transaction --exit-on-error --no-owner --no-privileges`. La zona de ensayo solo se marca disponible después de SQL y archivos; no arranca backend. No se eliminan bases ni destinos fallidos automáticamente. La comprobación de carrera y fallo parcial continúa en 012. CI/typecheck NOT_RUN al publicar; OPPO NOT_RUN.

#### Corrección 011

El puerto publicado del servicio Docker (55432) no coincide con el puerto PostgreSQL interno (5432). La comparación directa era incorrecta para TCP. Se verifica nombre de base autenticado, transporte, nombre distinto del activo y coherencia de puerto/dirección internos cuando ambos DSN usan el mismo endpoint cliente. Para socket Unix se conserva igualdad estricta del puerto. No se relaja el prefijo de recuperación ni la exigencia de base vacía. CI inicial 5 PASS/1 FAIL en suite Termux por job; no ejecutar 012 hasta CI verde de la corrección.

### 012 · Fallos parciales

Valida rutas declaradas en inventario; rechaza dump truncado, documento alterado, traversal y enlaces. Captura identidad dev/ino del padre, destino y staging, revalida antes de SQL y publicación, no escribe recibos ni limpia staging si la identidad cambió. Pruebas inyectan desplazamiento antes de SQL y fallo después de SQL; se conserva `.restore-incomplete` y `.restore-failed` con fase/estado SQL cuando el directorio original sigue disponible; no `.restore-ready`. El destino fallido no se reutiliza automáticamente; nuevo DB vacío y nuevo directorio para reintento. Se conserva origen y destino válido del 011; dos DB adicionales sintéticas. La comprobación de identidad reduce carreras pero no equivale a operaciones atómicas dirfd/openat frente a un proceso hostil. CI/typecheck pendientes; OPPO NOT_RUN.

### 013 · Identidad y recuperación funcional

Se conserva el directorio del fixture 002 tras parar app y Store. El dump incluye los datos originales y archivo real sintético. Se restaura en `agntia_restore_identity`; se comparan filas SQL antes de inicializar Store, usuario/membresía, login normal, auth/me, thread y mensajes, metadata y SHA256 de descarga, denegación de tenant ajeno y cambio de empresa. Controles negativos sustituyen bytes y retiran metadata únicamente en destino; se repone después. Se comprueba origen SQL, bytes e inventario del backup intactos. Config sample y montaje in-process sin agent.start; contención completa de efectos queda en 015, no arrancar copia real. CI/typecheck pendientes.

### 014 · Cognition

Fixture 002 reutilizado con `prepareCognitionStorage`, `DurableEventSink` y `DurableProjector`. Dos eventos sintéticos, cursor en 1, recibo committed con digest y proyección local transaccional en records; restore a `agntia_restore_cognition`. Compara tablas nativas antes de inicialización y estado de proyección; controles negativos de journal truncado y cursor ausente dentro de transacciones revertidas. Reanudación con fence creciente, procesa solo pendiente, replay idempotente y nuevo evento en secuencia 3; verifica recibos, vínculo con log primario y proyecciones. Origen y backup intactos. Tablas ejercitadas: cognition_v2_events, cognition_v2_sequences, cognition_v2_cursors, cognition_v2_inbox y records (system-events y proyección sintética). No acredita todas las tablas/módulos de Cognition, ni activación real en OPPO. No inicia workers ni proveedores. CI/typecheck pendientes.

### 015 · Contención de efectos

El arranque normal de index.ts ejecuta recoverInterruptedActions y recoverInterruptedTasks incluso con TASK_WORKER_ENABLED=false, registra listeners, alertas, consumidores y deferred.tick; worker-entry recupera y arranca agent sin ese flag, cognition-worker-entry ejecuta runCognitionWorkers. createApp monta un temporizador runtimeSweep. Por ello no se usa ningún entrypoint normal para inspección de restore real. El helper de ensayo `apps/server/src/restore-inspection.ts` usa Client, BEGIN READ ONLY, marca de disponibilidad y nombre local agntia_restore_*; reporta agregados por estado sin contenido. En fixture separado se restaura acción executing con intento vencido, aprobación, acción scheduled y tarea running; se comparan filas antes de inicialización. Solo en copia sintética se ejecuta ActionService.reconcileDispatchIntents con proveedor espía y fetch bloqueado; verifica outcome_unknown, recibo reconciled, no requeue ni despacho, scheduled/running intactos, repetición idempotente y origen intacto. No se monta API para esta prueba. ALLOW_NETWORK=0 del setup bloquea proveedores conocidos, no constituye aislamiento OS; fetch se bloquea totalmente durante reconciliación, no acredita todos los transportes ni rutas. Para ensayo real mantener inspección SQL read-only y no arrancar runtime hasta acreditar aislamiento de red y composición. Corte 015 pendiente de CI/typecheck, auth, arquitectura y efectos. OPPO NOT_RUN.

#### Corrección 015
CI 50649553459: FAIL PG17/18 por ERR_MODULE_NOT_FOUND en import relativo del helper. Corregido nivel de ruta; nueva ejecución pendiente. No avanzar 016 hasta verificar corte.

### 016 · preparar diagnóstico Termux
Preparación publicada; CI/typecheck NOT_RUN; OPPO NOT_RUN. Procedimiento en ENSAYO-OPPO.md. No se acredita ejecución real.

### 017 · preparar medición de presupuesto local
Preparación publicada; CI/typecheck NOT_RUN; OPPO NOT_RUN. Procedimiento en ENSAYO-OPPO.md. No se acredita ejecución real.

### 018 · preparar backup privado real
Preparación publicada; CI/typecheck NOT_RUN; OPPO NOT_RUN. Procedimiento en ENSAYO-OPPO.md. No se acredita ejecución real.

### 019 · preparar restore paralelo
Preparación publicada; CI/typecheck NOT_RUN; OPPO NOT_RUN. Procedimiento en ENSAYO-OPPO.md. No se acredita ejecución real.

### 020 · preparar aceptación y retorno al perfil habitual
Preparación publicada; CI/typecheck NOT_RUN; OPPO NOT_RUN. Procedimiento en ENSAYO-OPPO.md. No se acredita ejecución real.

### Certificación acumulada 01
CI 50663281471 verde, 49 PASS por versión. HEAD 020 no disparó workflow por filtro paths. Ampliado filtro a cuatro scripts nuevos y gate typecheck en rama de campaña. Evidencia acumulada pendiente; OPPO NOT_RUN.

### Certificación acumulada 02
CI 50667092743: FAIL en typecheck PG17/18, TS7022 en tests/termux-persistence.test.ts:482; suites posteriores NOT_RUN. Se añade anotación explícita de tipo al evento recuperado. Nueva validación pendiente.

### Certificación acumulada 03
SHA 0ef447fccef21ea1d335db19ef7f20434231794f; CI 50668196368 SUCCESS PG17 y PG18, typecheck y cuatro suites verdes. Evidencia sintética exclusivamente; scripts Android y aislamiento real pendientes de ensayo. No autoriza arranque de copia real ni merge.


### Cierre de ingeniería

- Código certificado `b62bd4f7c9d168415fa73050b0a2ed698056a105`. [GitHub Actions 50670917071](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50670917071) verde. PG17 y PG18 ejecutaron cada uno 13 pruebas de RLS, cinco de Cognition, diez de persistencia/restore y 22 de backup. Cero fallos, skips o TODO por versión.
- `pnpm typecheck` pasó en CI y local, incluido worker. `pnpm --filter @agente/web typecheck` pasó local. La configuración efectiva de TypeScript incluye preflight, presupuesto, verificación, inspección, diagnóstico y lanzador de ensayo. Arquitectura y contratos locales 44 PASS. Focal local 38 PASS, siete SKIP de PostgreSQL cubiertos en la matriz dedicada.
- Restauración serializada por base mediante lock de sesión. El cliente ejecuta el dump desde staging privado, comparado con el inventario verificado. Se rechazan bases que contienen rutinas o tipos, y `--target-data-dir` sin acción explícita. Marcador final atado al nombre de la base. CI verificó destinos concurrentes, corrupción, fallos parciales, reintento, aislamiento multitenant, documentos, Cognition y efectos.
- Entrypoints habituales rechazan nombres de base de recuperación o marcas de ensayo. El arranque local dedicado reutiliza la API, permite operaciones acotadas de sesión, lecturas y chat de muestra, y deja fuera el scheduler, Runtime Sweep, workers y ejecución de efectos. CI verificó las rutas permitidas y denegadas, la respuesta de muestra y los estados pendientes intactos. La ejecución del lanzador por el socket y la UI del OPPO quedan pendientes. No se certifica aislamiento de red del sistema operativo ni OpenRouter sobre la copia real.
- Preflight y presupuesto rechazan perfiles ajenos al socket local. CI verificó los caminos de rechazo, consultas reales de presupuesto y los CLI de integridad e inspección contra un restore sintético. Se conserva el acceso personal, los flags y los proveedores de la instalación habitual. No se fusionó a main ni se cambió infraestructura.
- Verificación física individual 016 preflight, 017 presupuesto, 018 backup, 019 restore y 020 UI/consulta/reinicio: NOT_RUN. Comandos y límites en [Ensayo OPPO](ENSAYO-OPPO.md).
