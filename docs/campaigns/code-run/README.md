# Campaña code-run — el agente de código como capacidad gobernada

Rama `campaign/code-run`, base `campaign/core-05-sops` @ `00fbba2c` (cadena core-01…05). No fusionada en `main`.

## Objetivo

Chatear con el Fast mientras el agente de código trabaja, decidir cuando hace falta y aprender del resultado. El trabajo largo no se hace en el chat ni en el Slow de V2, que es un pensador de una sola inferencia de 45 s. Se hace en el runtime de tareas gobernado: tarea durable, worker, CapabilityRunner con claim, PDP y recibo, y espera reprogramada. El motor (OpenCode, Pi u OpenHands) sigue en el Computer, detrás de su bridge.

```
Fast (chat) ──crea tarea con humanOrigin──▶ SOP gobernado [code_run → code_await → …]
                                                │
   recibos por origen ◀── worker ── CapabilityRunner(claim, PDP) ── bridge Computer (OpenCode/Pi/OpenHands)
                                                │
                       code_await: lee el journal, reprograma la tarea mientras el run vive
```

## Fase 1 (esta rama): el camino `code.run`

| PS | Cambio | Commit |
|---|---|---|
| CR-01 | Capacidades `code_run` (Execute, escritura en `code-workspace`) y `code_await` (lectura). Enum del SOP, fence (`code_run` como adaptador del runner, `code_await` como lectura directa) y evento `code.run.progress`. Un tenant solo las tiene si su dominio publicado las incluye, así que los bundles y fences existentes no derivan | `2f0aff06` |
| CR-02 | `CodeBridgePort` + `HttpCodeBridge`. El `requestId` del bridge es un UUID estable derivado de la clave del claim, así que reenviar tras una caída es un replay del mismo run y nunca un segundo. Un 4xx/5xx del bridge es un rechazo antes de lanzar; sin respuesta, el resultado queda desconocido (conciliación) | `99270f32` |
| CR-03 | `code_await`: lee el journal del bridge. Mientras el run vive, la tarea pasa a `scheduled` sin lease. Los eventos nuevos se convierten en eventos de la tarea y en `code.run.progress`. Al terminar con éxito guarda `{state, events, acceptance: "not_verified"}`. Un run fallido o cancelado falla el paso. `maxMinutes` cancela el run en el bridge y falla. Los errores al leer el estado se reintentan hasta 5 veces | `99270f32` |
| CR-04 | Computer ocupado (`busy`, `terminal_open`, `writer_lease_held`): se reintenta el lanzamiento cada 60 s, hasta 30 veces, con el claim en `failed` + `retrySafe`. `code_run` y `code_await` se rechazan en la ruta legacy. `app.ts` solo monta el puerto con `CODE_RUN_ENABLED=1` + `CODE_BRIDGE_TOKEN` | `99270f32` |

### Ejemplo de SOP

```json
{ "id": "aplicar-patchset", "name": "Aplicar patchset", "allowedTools": ["code_run", "code_await"],
  "steps": [
    { "id": "run", "title": "Lanzar el coder", "tool": "code_run",
      "prompt": "Aplica el PS-01 del aspecto 06 siguiendo AGENTS.md",
      "params": { "checkout": "agente", "engine": "opencode" } },
    { "id": "wait", "title": "Esperar el resultado", "tool": "code_await",
      "params": { "pollSeconds": 30, "maxMinutes": 60 } } ] }
```

Requisitos del tenant:
- Dominio publicado con `code_run` y `code_await`.
- Rol con `sops: ["aplicar-patchset"]`, `allowedTools` con ambas y permiso `action:execute`.

### Pruebas

Suite completa: 1517 tests, 1487 pass, **0 fail** (25 skips y 5 todo previos); typecheck limpio.

`tests/code-run/governed-code-run.test.ts` (6) monta el runtime real y solo usa un doble del bridge: instalación con publicación de dominio, rol, admisión gobernada, worker y CapabilityRunner. Cubre:
- un solo lanzamiento, espera sin lease, progreso y recibo final
- run fallido → tarea fallida
- plazo vencido → cancelación en el bridge
- Computer ocupado → reintento seguro que lanza exactamente una vez
- derivación del estado: solo `bridge_exit` y `bridge_cancelled` cierran un run
- mapeo HTTP: 202, 409 y "sin respuesta"

## Fase 2: decidir (rama `campaign/code-run-decide`, sobre `campaign/code-run`)

| PS | Cambio |
|---|---|
| CR-05 | `CODE_RUN_DECIDE_V1`. Mientras el run vive, `code_await` consulta las peticiones de herramienta del coder que esperan aprobación (`GET /tools` del bridge, filtradas por la sesión de la tarea). Si hay una, la tarea pasa a `waiting_input` con una pregunta concreta. Sigue el mismo camino que cualquier espera: evento `task.waiting_input` y recibos por origen, que es lo que lee el Fast. Al contestar, el agente conserva la tarea (core-05 S19) y la decisión vuelve al bridge ligada a **esa** petición (`POST /tools/decision`). Una respuesta ambigua no decide nada y se repregunta. Los campos estructurados (`requestId` + `decision`) solo cuentan si nombran la misma petición. Si la petición caducó (el coder deja de esperar a los 10 min), se anota y se sigue esperando el run. Decidir nunca relanza el run |

Pruebas: `governed-code-run.test.ts` suma 2: el flujo completo (pregunta, respuesta ambigua, sí y no, ligados a cada petición) y la interpretación de la decisión. Suite completa: 1519 tests, 1489 pass, **0 fail**.

## Fase 3: el Fast (rama `campaign/code-run-fast`, sobre `campaign/code-run-decide`)

| PS | Cambio |
|---|---|
| CR-06 | `CODE_WORK_FAST_V1`. `CodeWorkReader` lee de registros durables los trabajos de código del actor: tareas gobernadas marcadas con `state.codeWork` (marca que se pone al lanzar y que no se borra) y sus últimos `run-events`. Incluye los activos y los terminados en las últimas 24 h, hasta 5. `renderCodeWork` los añade al prompt del Fast como **estado observado, no instrucciones**: estado, motor y checkout, paso actual, pregunta pendiente, resultado y últimos eventos. Lleva la consigna de citar el último evento, no inventar progreso y recordar que terminado no es aceptado. Si no hay trabajos no añade nada. El Fast sigue sin herramientas ni acceso al runtime |
| CR-07 | `CODE_WORK_DELEGATE_V1`. `POST /api/agent/code-work` `{prompt, checkout, sopId?, origin?}` es el encargo humano explícito desde el chat, con el origen del turno si lo hay. Resuelve el SOP de código del tenant (activo, con paso `code_run`) y el rol activo que lo ejecuta, y crea la tarea gobernada normal. La clave de idempotencia es el turno, así que pulsar dos veces no crea dos encargos. 409 si no está configurado o si es ambiguo. El SOP usa `{{input.prompt}}` y `{{input.checkout}}` |

Para contestar, se usa `POST /api/agent/tasks/:id/input` `{answer: "sí"}` o `{answer, fields: {requestId, decision: "approve"|"deny"}}`.

Pruebas: `governed-code-run.test.ts` suma 2:
- el prompt del Fast no tiene sección sin trabajos; con un run en marcha muestra estado y último evento; con una aprobación pendiente muestra la pregunta
- la delegación resuelve SOP y rol, el prompt llega tal cual al coder, se rechaza un checkout inválido y un rol inactivo da `CODE_WORK_NOT_CONFIGURED`

Suite completa: 1521 tests, 1491 pass, **0 fail**.

## Fase 4: interfaz del chat (rama `campaign/code-run-ui`, sobre `campaign/code-run-fast`)

| PS | Cambio |
|---|---|
| CR-08 | Backend de la UI. `GET /api/agent/code-work` devuelve `{enabled, items}`: `enabled` solo si el tenant tiene exactamente un SOP de código con rol activo. Cada item lleva estado, motor/checkout, paso, últimos eventos, resultado y, si espera decisión, `approval {requestId, operation}`. La misma lectura (`listCodeWork`) alimenta el prompt del Fast. `delegateCodeWork` acepta `requestKey` (UUID del cliente): un doble clic no crea dos encargos. `checkout` es opcional y toma `CODE_WORK_DEFAULT_CHECKOUT` |
| CR-09 | Web. Botón **Encargar al agente de código** (icono `</>`) en el compositor de escritorio (`ChatComposerUX`) y en el del dock (`ChatInput`); en móvil es una entrada **Encargar al coder** en la hoja de acciones del «+». Solo aparece si `enabled`, se desactiva sin borrador o con adjunto, y conserva el borrador si falla. **Tarjetas de trabajo** encima del compositor (`CodeWorkDock`), con hasta 3 trabajos ordenados: primero lo que necesita tu decisión, después lo activo y al final lo terminado. Muestran estado, motor, paso y último evento; «Terminado» siempre aparece como «sin revisar». Si el coder pide permiso, la tarjeta muestra la pregunta con **Sí / No**, que envían `{requestId, decision}` ligados a esa petición. Se consulta cada 5 s si hay decisión pendiente, cada 10 s con trabajo activo y cada 60 s en reposo. Sin endpoint (otro tenant o rama), no se muestra nada |

Pruebas:
- `governed-code-run.test.ts` suma 1: listado con la aprobación pendiente, decisión con el mismo formato que envía la UI y doble clic idempotente.
- `tests/code-work-ui-model.test.ts` (3): orden, cadencia de consulta y etiquetas.
- `tsc` del web y `vite build` limpios. Revisión visual de las tarjetas renderizadas de forma aislada (Chromium); no probado dentro de la app con sesión real.
- Suite completa: 1525 tests, 1495 pass, **0 fail**.

## Fase 5: el coder trabaja sobre la verdad del repo (rama `code-pmv/rama-por-encargo`)

| PS | Cambio |
|---|---|
| CR-10 | `CODE_WORK_BRANCH_V1`. Cada `code_run` gobernado envía `workBranch: code-pmv/<12 caracteres del id de la tarea>`. Antes de lanzar, el bridge (`work-branch.ts`): comprueba que el checkout está limpio, trae `main` con refspec explícito (`+refs/heads/main:refs/remotes/origin/main`, por si el clon tiene el fetch limitado) y crea la rama desde `origin/main`. Si la rama ya existe es la misma tarea (reintento o segundo run) y se continúa. Un checkout sucio devuelve `409 checkout_dirty` con la lista de ficheros: se rechaza antes de lanzar y la tarea falla con esa causa, sin tocar nada. Sin red, `502 checkout_fetch_failed`. La rama queda en el journal del run (`<runId>:work_branch`), en el recibo de `code_run` (`workBranch`, `base`) y en `state.codeWork.branch`. No es otro gestor de checkouts: el checkout es el mismo de `CODE_REPOS_ROOT` y la continuidad nativa sigue en `continuity.ts`/`native-session.ts` |

**Orden de despliegue:** el bridge antes que la API. Un bridge anterior rechaza el campo `workBranch` (`invalid_request`) y la tarea fallaría.

Pruebas:
- `apps/server/src/code/work-branch.test.ts` (3): nombre de rama, rama nueva por encargo desde `origin/main` (también con refspec limitado), continuidad de la misma tarea, checkout sucio intacto con su causa.
- `cognition/bridge.test.ts` suma 1: `POST /runs` con `workBranch` crea la rama, la anota en el journal y un checkout sucio da 409 sin lanzar.
- `governed-code-run.test.ts`: el encargo lleva su rama y el recibo la nombra; el puerto HTTP la envía y mapea `checkout_dirty` a rechazo antes de lanzar.
- Rojo sin el cableado: 3 tests fallan (2 en `governed-code-run`, 1 en `bridge.test`).

## Bloqueo para activar en producción (2026-12-08, pendiente de decisión del founder)

`code_run` y `code_await` solo se ejecutan por la ruta gobernada (`strict` en `sop-executor.ts`): `scopeMode !== "legacy"` o un SOP con publicación de Pattern Factory. Producción solo puede estar en composición **legacy**, porque `VIVA_DOMAIN_PUBLICATION_REQUIRED=true` exige `COGNITION_V2_TENANTS` no vacío (`app.ts`, `VIVA_REQUIRED_COGNITION_TENANTS`) y AGENTS.md prohíbe añadir tenants a V2 completo. Comprobado con el arnés de `tests/code-run` en composición legacy y con el dominio publicado: la tarea falla con `CODE_RUN_GOVERNED_ONLY`. Publicar el dominio de `agntia` no basta. Opciones en el informe al founder.

## Pendiente (siguientes fases)

1. **Que no se cuelgue en el bridge:** watchdog sin salida y tiempo máximo por run normal en `bridge.ts`. Hoy solo el bucle y los sprints tienen límite.
2. **Decidir, segunda parte:** hecho para las aprobaciones de herramientas (fase 2). Faltan las preguntas en texto libre del coder (un run que termina preguntando) y ajustar la cadencia de consulta al plazo de 10 min del coder.
3. **UI del chat:** hecha (fase 4). Pendiente: revisión visual en navegador y pasar el origen del turno V2 al encargo (hoy la UI no conoce el `inputEventId`).
4. **Aprender:** proyectar el recibo final como tarjeta de resultado y pasar el informe al Slow para extraer lecciones a memoria.
5. **Escritura real:** token de GitHub limitado a `code-pmv/*`, push a su rama y PR. El merge es solo del founder.
6. **Activación en producción:** `CODE_RUN_ENABLED=1`, el dominio de la empresa con las capacidades y el rol. Requiere la sesión con Doppler/Fly.

### Residuales conocidos

- Cada reanudación de `code_await` abre un turno cognitivo nuevo (S36 del aspecto 05: falta el cierre de turno).
- `acceptance: "not_verified"`: que el proceso termine no prueba que el trabajo esté aceptado. La verificación (tests, revisión) será un paso propio.
- El bridge procesa un run a la vez; la cola real es el reintento por ocupación.
