# Residuales de CORE 01–10 (copia literal de los informes en `main`)

> Fuente: `docs/campaigns/core-20/*.md` en `main` `de7378c3`. Copiado literal para que ningún
> agente pierda detalle. Muchos pueden estar resueltos por trabajo posterior: **verifica cada uno
> contra el código actual antes de tocarlo**.

## 01-REVISION-INDEPENDIENTE


### Residuales accionables
| ID | Prioridad | Evidencia y discontinuidad | Cierre requerido |
|---|---|---|---|
| R01 | P0 | app.ts:206–224: authorizeEffect convierte error de users.getById en null; solo deniega usuario presente e inactivo. Una membership existente puede permitir un usuario inexistente o lectura fallida. | Denegar identidad ausente, inactiva o no verificable en composición gobernada. Separar compatibilidad sample/session explícita; probar usuario borrado, DB fallida y membership residual. |
| R02 | P0 | actions.ts:161,698–705: authorizeEffect opcional y fallback a owner cuando no se recuperan firmantes. app.ts lo inyecta, pero el contrato no garantiza autoridad ni procedencia de la firma en toda composición. | Exigir puerto en composición gobernada; derivar aprobadores del registro durable ligado al digest, nunca sustituir una firma perdida por owner. Probar firmantes vacíos, inválidos, revocados y múltiples firmas. |
| R03 | P0 | actions.ts:459–465 valida revision v2 solo al decidir; propuestas antiguas quedan exceptuadas. En 695–711 se revalida conexión y autoridad, se parsea contenido y CAS por status/hash, pero no se observa nueva comprobación del digest revisado. | Revalidar digest y recibo de aprobación inmediatamente antes de reservar/despachar, incluidas acciones diferidas; migrar o exigir nueva aprobación de legacy no verificable. Probar alteración posterior a aprobación sin cambiar hash y cambio de target/version. |
| R04 | P0 | actions.ts:780–783 put final incondicional frente a reconciler. Ya reconocido como dependencia 03. | CAS/fence del intento y settlement atómico con recibo; no sobrescribir unknown ni repetir efecto. Integrar con 03, no crear otra cola. |
| R05 | P0 | kernel/lifecycle.ts:48–50,83–102 verifica máximo 20 tenants configurados; lista vacía deja auditChainValid=true. app.ts:348–357 init asíncrono solo avisa; 590–595 health-deep solo marca ok=false si unavailable. writeReady no es fence. | Distinguir no verificado de válido. Admission fence por tenant para mutaciones/efectos cuando evidencia obligatoria no es confiable; readiness agregado honesto, recuperación explícita y alcance de verificación. No bloquear lectura diagnóstica. Coordinar 19. |
| R06 | P0 integración | governed-command-map.ts BINDINGS=[]; app.ts:411 execute devuelve WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING. El rechazo es seguro, pero ningún comando completa el circuito. | Mantener deny-by-default; implementar al menos un comando real mediante capability/runtime existente, con permiso específico, contrato, revisión, receipt y auditoría. Dependencias 04/12/17; no llamar module.handle directamente. |
| R07 | P1 | kernel/kernel.ts:77–80,156–159 transacción y lock opcionales. app.ts:331–332 los inyecta correctamente. Informe reconoce caché StoreTurnStore TTL 1s que puede servir turno revertido. | Contrato de composición gobernada exige ambos puertos; cache update/invalidation postcommit o rollback-safe. Test rollback seguido de lectura y dos instancias concurrentes. |
| R08 | P1 | Snapshot v2 mejora roundtrip; informe reconoce truncación a 200 y ausencia de cursor. No se ha certificado restauración completa ni integridad de cadena histórica. | Export paginado consistente, manifest/hash global, rechazo de snapshot incompleto para restore completo, aislamiento y replay sin efecto. No confundir snapshot de grafo con backup de empresa. Dependencia 19. |
| R09 | P0 integración | PDP humano sigue defaultPolicies y tenantAccess; withRead/withWrite no se convierten en guardián de rutas humanas. Informe original K16 clasificación de campos no cerrada por patchsets. | Inventario de rutas/acciones/fields por actor y tenant; probar policy efectiva, clasificación desconocida y redacción. No imponer LLM ni gateway universal; usar servicios autorizados existentes. Dependencias 02/13/17. |
| R10 | P1 | kernelConfigSource=env declara honestamente fuente, no implementa configuración por tenant. | Determinar policy de configuración por tenant y versión efectiva; si necesaria, resolver durable con validación y fail-closed. No considerar etiqueta health como implementación. |
| R11 | P0 certificación | Informe Claude declara PGlite 1431 pass/8 fail, Cognition V2 66 pass; sin PG real, browser ni CI remoto. | Reproducir suite en clon completo, explicar cada fallo, PG17 con rol restringido y dos tenants, concurrencia real y regresión de circuitos. Evidencia por SHA y entorno. |


## 01-kernel-autoridad

Estado: **terminado**. Los 10 patchsets implementados, probados y verificados. No fusionado en `main`.

### Residuales y decisiones

- **PDP para humanos**: el PDP sigue cargando solo `defaultPolicies()`; los humanos se autorizan con `tenantAccess`. Un mapa rol→política humano es decisión de producto (aspectos 02/17).
- **`withRead`/`withWrite`** no se convierten en guardián de rutas humanas; el CAS con `expected={}` de `withWrite` (A30 del audit del 5-dic) queda para el aspecto 13, donde `AssignmentService` es su único consumidor.
- **Caché de turnos** de `StoreTurnStore` (TTL 1 s) puede servir un turno abierto revertido durante ese segundo; impacto acotado, no corregido.
- **Snapshot**: tope de 200 turnos con `truncated: true`; paginación por cursor pendiente (aspecto 19). `/snapshot-by-tenant/:tenantId` queda limitado al tenant de la petición; ampliar a lectura cross-tenant requiere decisión del fundador.
- **Health**: verifica los tenants de `COGNITION_V2_TENANTS`; sin bloqueo de escrituras por `writeReady` (decisión de producto).
- **Comandos de workspace**: el mapa cerrado está vacío y el ejecutor inyectado responde `WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING`; poblarlo requiere capabilities con ejecutor real (aspectos 04 y 12).
- **Settlement de `ActionService`** (K15, `put` final sin CAS frente al reconciler) se aborda en el aspecto 03.
- **Hallazgo inexacto detectado en otro informe**: 14-O02 afirma que `createGoal` no pasa `title`/`description`; sí los pasa. Lo vacío son `desiredState` y `successCriteria`.


## 02-identidad-aislamiento

Estado: **4 patchsets aplicados (P0 A parcial, B, C, D).** P0 E (RLS completo) y P1 F/G quedan pendientes. No fusionado en `main`.

### Decisiones y residuales

- **Lápida y no borrado físico:** se conservan datos y memberships por retención y auditoría; el borrado de datos es un proceso de operador aparte (pendiente, aspecto 12/19). Recrear un ID dado de baja requiere una decisión explícita (409 hoy).
- **Usuario sin registro:** `USER_ACTIVE_GUARD_V1` solo deniega cuentas existentes con `active: false`. Denegar identidades ausentes en composición gobernada es el residual R01 del aspecto 01 (frontera de efecto), no se mezcla aquí.
- **Literal `laia` como supervisora** (`notifications-stream.ts`, `service.ts`): es una decisión de diseño con tests que la afirman. No es alcanzable por sesiones humanas (los IDs de usuario son UUID). Revisarla en los aspectos 07/13; no se ha tocado.
- **Enlaces v1:** los de navegador y ficheros se regeneran en cada listado y caducan en 15 minutos, así que no hace falta migrarlos; en multiempresa se pide refrescar.
- **Pendiente del informe:**
  - P0 E: RLS real en `records` con `tenant_id`, backfill, roles separados y `SET LOCAL` en todas las tablas. Es una decisión de producto frente al despliegue aislado por cliente.
  - P1 F: descubrimiento de tenants del worker con cursor y reparto justo (T10). Va con el aspecto 03.
  - P1 G: habilitación cognitiva por instalación. Va con los aspectos 12 y 15.
  - T09: inventario de `rawQuery`/`select` privilegiados.
  - T14: suspensión durante el refresh de Google.
  - T16: aislamiento de volúmenes entre réplicas.
  - T17: inventario de cachés de RAG, navegador y ordenador.
- **No ejecutado:** PostgreSQL real con rol restringido, browser E2E y CI remoto.


## 03-runtime-durable

Estado: **4 patchsets aplicados** (P0 A parcial, P0 C parcial, P0 D parcial, P1 E parcial). No fusionado en `main`.

### Residuales (no tocados en este aspecto)

- **R03, handler no cooperativo:** retiene el lease y el slot. Hace falta un deadline de adaptador y aislamiento; va con los aspectos 04 y 16.
- **R04, scheduler:** `tick()` espera a que termine el lote (`Promise.all`); falta desacoplar el descubrimiento de la ejecución. Es un cambio de concurrencia con riesgo propio y conviene probarlo con Postgres real y varios workers.
- **R09, cuotas:** no hay reserva atómica de cuota por tenant/owner ni reparto justo entre workers. Va con el aspecto 02 (T10) y el 19.
- **R12, observabilidad del run:** `runs.startedAt` ya está corregido. Queda que, si falla la escritura de `runMeta`, la entrada sigue en `active` y el lease se retiene hasta caducar.
- **R13/R14, reintento y conciliación de claims:** `retry_safe` no se programa y falta un reconciliador de claims con evidencia del proveedor. Es el P0 B completo y depende de los aspectos 04, 05, 10 y 16.
- **R16, mantenimiento multiempresa:** recuperar sin scope explícito de tenant. Coordinarlo con el aspecto 02.
- **R17, SOP:** se emite el evento antes del checkpoint (posible duplicado tras un crash).
- **R19, cancelación con efecto en vuelo:** falta un estado explícito.
- **R20, DLQ:** `reset` crea un taskId nuevo.
- **R22, eventos:** `task.created` y `run-event` van fuera de transacción. Va con el aspecto 08 (outbox).
- **P1 F:** cobertura de adaptadores gobernados. Va con los aspectos 04, 05, 16 y 18.
- **No ejecutado:** Postgres real con dos workers y dos tenants, y kill de proceso en cada punto de crash.


## 04-capacidades

Estado: **4 patchsets aplicados** (P0 A parcial, P0 B parcial, P1 E parcial, C16). No fusionado en `main`.

### Residuales (no tocados)

- **P0 C, resultados de lectura tipados (C17):** el plan genérico descarta el resultado de una lectura. Hace falta un contrato de resultado con presupuesto y enlace explícito de outputs a inputs. Es diseño de runtime y se coordina con los aspectos 05 y 08.
- **P0 D, alias de acciones y aprobación de un solo uso (C19, C21):** `action:<kind>` frente a los composites `send_email`/`create_calendar_event`, y aprobación consumida por CAS en un único claim. Es un gate obligatorio antes de añadir un handler externo. Va con los aspectos 01, 03 y 16.
- **C08, catálogo contextual:** el planner recibe IDs sin cruzar con handler, rol ni conexión.
- **C12/C13, cobertura del puente:** el puente declara contratos con entradas y salidas vacías. De los 20 de bootstrap, 8 no tienen wrap en `tool-executors`.
- **Esquemas de entrada:** C16 (resto de coerciones `String(...)` en los executors) y C23 (idempotencia real por adapter).
- **C04, digest de contrato:** en modo tenant la selección no fija el digest del contrato; un upgrade del registro cambia su significado sin subir versión.
- **C22/C27:** clasificación real de efectos, y compensación ligada al contrato y al recibo.
- **P1 F/G/H:** reconciliación de FRACTAL, AGNTES e hijos (aspecto 15), comandos de workspace por el runtime (aspecto 17) y observabilidad (aspecto 19).
- **Decisión pendiente:** ID canónico para las operaciones de varios workspaces (por ejemplo `stripe.refund.issue`). Hoy no están en el catálogo plano.


## 05-sops

Estado: **6 patchsets aplicados** (P0 A parcial, P0 D parcial, P0 E parcial, P1 G parcial). No fusionado en `main`.

### Residuales (no tocados)

- **P0 B, Pattern Factory productiva (S06–S09):** `PatternDraftStore.prepare`, `stageApprovedPattern` y `activateApprovedPattern` siguen sin endpoint ni aprobación real. Además `stageApprovedPattern` escribe con `Store` crudo (`owner` sin prefijo de tenant) mientras la admisión lee los SOPs con `TenantScopedStore`: hay que unificarlo al montarlo. Replay de activación tras ACK perdido.
- **S10, revisiones inmutables y rollback:** historial por versión, puntero de revisión activa y política para tareas en curso. PS-03 solo impide sobrescrituras ciegas y sube la versión.
- **S13, procedencia en published:** distinguir SOP instalado por el compilador de un SOP creado por CRUD. Un POST sigue pudiendo crear `active:true` (lo usan los scripts de provisión).
- **S21/S22, aprobación intermedia:** fijar `actionId + step + digest` en un solo checkpoint, conciliar propuestas huérfanas y revalidar el fence en Actions. Gate antes de habilitar `prepare_*` en gobernado.
- **S23, control:** el segundo CAS de cancel puede reintroducir `pending` limpiados.
- **S27, calendario:** zona horaria, `nextDueAt`, catchup/skip y occurrence id. `every:7m` sigue siendo módulo del minuto.
- **S30, autoridad del programador:** en modo gobernado `createTask` exige rol y principal; los disparadores no los aportan (fallan cerrado). Falta una delegación de programación revocable.
- **S31, correo:** cursor de proveedor, dedupe por cuenta/generación y `seenMessageIds` con tope 1000.
- **S03, referencias tipadas:** `missing/null/empty` y objetos convertidos a string en la interpolación.
- **S24–S26, skills:** pin de manifest/hash/wheels, instalación atómica y versionada, marketplace sin instalación real.
- **S34, pipelines; S36/S37, cierre cognitivo** (`closeSopTurn` sin consumidor); **S04/S05**, metadatos empresariales y validación única de la definición.
- Precondición de PS-03 con resolución de milisegundos: dos revisiones en el mismo ms comparten `updatedAt`.


## 06-cognicion

Estado: implementación parcial publicada; pendiente de validación ejecutable. No fusionar.

### Residuales
L03/L05/L06/L07/L09: productor selectivo durable, bootstrap longitudinal y origen tipado; no montar bridge con verifier permisivo.
L11/L13/L15/L21/L22/L23: backlog, fairness, lease total, shutdown con prueba de no despacho, separación preflight/dispatch, breaker distribuido, cuota y estado de espera visible. No duplicar TaskWorker.
L17: segmento faltante es hipótesis; verificar manifest antes de cambiar. L18: digest fresco y carrera revocación/commit.
L20/L34: egress y registro exacto de prompt. L26: plazo de classifier. L30/L31/L32/L33: recibos empresariales, handoff operativo, contexto profesional y aprendizaje. L35/L36: estado individual y readiness.
L01/L02/L08/L10/L12/L14/L16/L25/L27/L28/L29: preservar protecciones y certificar integración; no quitar shared RLS gate ni añadir tenants.
L24 histórico: outputs inválidos previamente guardados requieren política de retención/limpieza; no se migran datos aquí.
Dependencias 01/02/03/04/05/07/08/09/10/11/12/13/16/19/20. Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica.
No se ejecutaron pruebas, typecheck, despliegues ni proveedores. No declarar aspecto terminado.


## 07-fast

Estado: implementación parcial, no fusionar.

### Residuales
F03 readiness Fast, F02 matriz backend; F07 ownership hilo; F08/F10 selección profesional autorizada; F11/F12/F16 historial canónico y ventana; F14/F26/F27/F30/F31 recuperación durable, CAS y cancelación; F19 retención; F22/F23 revocación y backpressure; F25 entrega; F32/F33 borrado y cambio sesión; F35 contrato de admisión completo; F36/F37 adjuntos/SOP; F38–F45 puente operativo, recibos, representación y dossier; F46 voz. F05 demo es protección deliberada. Preservar Fast sin tools y no ampliar tenants. Dependencias 01–06, 08–14, 16–20.
La campaña no completa LAIA empresarial: falta puente de intención a propuesta/admisión, proyección factual y continuidad canónica. No confundir correcciones de transporte con inteligencia empresarial. Sin despliegues ni efectos externos.


## 08-eventos


### Residuales
B13/B14 dedupe factual transaccional, B05–B08 causalidad y contratos, B11 lock order, B12/B16/B21 commit unknown/notificaciones/retención, B15/B22–B37 consumidores durables, índices, lifecycle, readiness y reacciones; B38–B44 CAS grafo, relaciones, transición y atomicidad; B45–B53 proofs, revocación externa y presupuesto; B54/B55 outcome empresarial (revalidar cambios core-03), B56 memoria, B57 auth fresca y replay, B58 cliente, B59 agregados truncados/timeline, B60 relay. B20 fallback agregado limitado sigue pendiente. B19 recent sinceId mantiene semántica legacy por ID, no cursor de commit. No sustituir EventBus/DurableProjector ni crear otro broker. Dependencias 01–07,09–17,19–20. No pruebas, typecheck ni despliegue ejecutados.


## 09-memorias


### Residuales
M05/M13 ámbito profesional y working, M07 revisión/grants, M09/M61 aprendizaje de receipt real tras terminal, M63/M64 aprendizaje verificado e idempotente, M17–21 corrección y supresión integral, M29 upgrade longitudinal, M35 manifest, M39/M40 atención/Slow longitudinal (contrato transversal 10/11), M37 relevancia español, dedup legacy destructivo y otros lectores, M69 UI, M70 migración. No habilitar shared RLS ni crear almacenes. Mantener canon profesional separado de memoria y no conceder permisos por persona. No se modifican empresas ni despliegues.


## 10-ontologia


### Residuales
O06 categorías corroboradas sin receipt; O31/O33 accounting JEV; O39 receipt JEV; O46 verified_fact direct apply; O48 thought proof; O59 outcome negocio; O66 legacy card conflict (ruta inicial consultada 404, no cambio); O74 provenance/unidades; O77 egress; O80 idempotencia. Requieren contratos y consumidores reales, no nuevo motor. O21 ya resuelto en 06. No tocar clientes, main ni despliegues.


## CONVERGENCIA-01-10


### Certificación pendiente (Freebuff)
En clon completo: npx tsc --noEmit -p .; (cd apps/web && npx tsc --noEmit -p tsconfig.json); npx tsx --import ./tests/setup.ts --test --test-timeout=120000 --test-force-exit tests/core-{06,07,08,09,10}/*.test.ts (expandir en bash); npx tsx --import ./tests/setup.ts --test --test-timeout=30000 --test-force-exit "tests/**/*.test.ts"; build web y servidor según scripts. Repetir pruebas rojo/verde según informes de cada campaña; añadir pruebas de integración CodeWork, perfil, SSE revocación, replay y aislamiento PG. No activar tenants, proveedores, bootstrap real ni despliegues. Revisar reportes 06–10, no cambiar expectativas sin justificación. No se ejecutó typecheck ni tests aquí; no fusionar automáticamente ni presentar PASS. Esta integración es un candidato, no certificación.

