# Integración VIVA01–VIVA12

Fecha del entorno 29 de noviembre de 2026. Rama `integration/viva-codex`. Base `7048c9b8d699c589c808e9a8c2daf5d1e09f6320`, tip de main observado al inicio. Baseline histórica declarada en VIVA `ffb10b943a9550a483124969f861d2347ffea944`. Checkout de integración en `/workspace/viva-integracion` y checkout de verificación congelado en `/workspace/viva-verificacion`. El checkout de partida `/workspace/agente` se conservó.

## Macroturno 0 · refs y baseline

Node.js 24.22.3, pnpm 11.19.0 mediante Corepack, instalación frozen-lockfile. Se leyó la entrega final de VIVA01, protocolo, visión, distribución, contraste, auditorías y ledger, y los planes 06 y handoffs 08 de las ramas. El inventario por ruta se guarda en `inventory.tsv` y las copias de las fuentes en el directorio de evidencia.

| Rama | HEAD recuperado | Commits propios frente a main | Merge de integración |
| --- | --- | ---: | --- |
| viva/01-baseline | c448b530 | 16 | 087c0cea |
| viva/02-observability | 0a7b6f16 | 17 | 4f656936 |
| viva/03-cognitive-evidence | ea00f153 | 9 | 22339dcc |
| viva/04-slow-observer | d5278500 | 16 | 3109cd2d |
| viva/05-fast-agents | eb0020fe | 7 | b7f4adbb |
| viva/06-owner-compiler | b7783f2a | 10 | 166be61f |
| viva/07-domains | 52be8eda | 9 | 9eaa224f |
| viva/08-propagation | 5aefc549 | 6 | 745982c6 |
| viva/09-sop-factory | 89180026 | 10 | 0e11718b |
| viva/10-verticals | 889be9fd | 4 | 9eb5ac3b |
| viva/11-served-views | ea585049 | 6 | 7835a760 |
| viva/12-dogfooding | 1c59dd6e | 6 | 2e1f7545 |

Las doce ramas estaban un commit detrás de main y los doce heads son ancestros de la integración. No hubo cambios de kernel, paquetes de workspaces, configuración histórica de clientes ni lockfile frente a la base. Se conservó el dossier de Juan incorporado en main.

| Comando de baseline | Resultado |
| --- | --- |
| pnpm install --frozen-lockfile | 0 |
| pnpm typecheck | 0 |
| pnpm verify:slice --only smoke | 0 |
| pnpm infra:readiness | 0 |
| pnpm audit:idempotency | 0 |
| pnpm --filter @agente/web build | 0 |
| pnpm --filter @agente/ui-lab build | 0 |
| pnpm test | 1 · 1195 total, 1164 PASS, 1 FAIL, 25 SKIP, 5 TODO |
| pnpm gate | 1 · 9/10, con 1190 total, 1159 PASS, 1 FAIL, 25 SKIP, 5 TODO |
| Typecheck separado de Web y UI Lab | 0 / 0 |

Fallo de baseline reproducido en `tests/trans02-human-journal.test.ts`. La aserción contaba todos los eventos de Cognition como si solo existiera el evento humano. El flujo emitió un evento humano y un evento de prompt, con un solo run y una sola inferencia. El commit `da6b6f58` comprobó los dos tipos exactos y preservó las aserciones de cardinalidad y llamada.

## Macroturnos de integración

- **VIVA01–05.** Se guardaron ambos handoffs 08 bajo nombres de campaña y se conservó un índice. Los auto-merges de `app.ts` y `runtime.ts` quedaron revisados por contrato. Typecheck y 12 pruebas focales pasaron. `185fa147` fijó la composición tipada de Observer con el lector y ligó el run al ID y digest del perfil Fast. La revocación corta la entrega de eventos y el recibo. `fadc9b78` sirvió contenido humano y de LAIA solo para el actor autorizado, con `Cache-Control: no-store`. El contrato de Observer continúa limitado a metadatos. `4647429d` contabiliza resultados terminales de egress con CAS, incluidas cancelación no cooperativa y revocación, sin almacenar contenido.
- **VIVA06–09.** `0e11718b` compuso la resolución estricta de bundles, el runner de capacidades y PatternCatalog/Compiler en el mismo AgentService. Typecheck y el lote focal corregido de provisioning, SOP, ontología y runtime outcome pasaron con 34 pruebas. Una ejecución anterior con rutas de prueba inexistentes halló 28 casos. Se repitió con las rutas correctas. `d87099f5` añadió escritura de bundles por el owner durable, CAS y revisiones atómicas. `184d9426` conectó la compilación SOP a un endpoint de propuestas inactivas con membresía efectiva y sin publicar ni ejecutar.
- **VIVA10–12.** Lote focal de 37 pruebas pasó sobre el árbol ya integrado. El SDK vendorizado declara un token de un uso y un `delegation_id` devuelto. La equivalencia con el ID de grant padre permanece pendiente de contrato. `d33ffd8f`, `3c5e3f00` y `47409206` conectaron invalidación de vistas, SSE y subidas a la sesión, incluida restauración del mismo token tras logout. `56b4ae6c` aplicó la misma resolución de vista a ambas rutas, sin servir datos por defecto ante un intent desconocido.

## Estado de aceptación por campaña

| VIVA | Evidencia de integración | Pendiente para cerrar |
| --- | --- | --- |
| 01 | G0, doce heads, superficies compartidas y commits reversibles identificados | Aprobación final del owner |
| 02 | Cola, aislamiento, lifecycle y exporter OTLP integrados. Dashboard declarativo | Sentry y validación operativa del colector y dashboard |
| 03 | Evidencia privada de turno, prompt, snapshot, recibo y contenido humano/LAIA | Correlación durable de Slow, kernel, bus, grafo y vistas en el mismo expediente |
| 04 | Binding tipado a evidencia, admisión, cuota, revocación y Gemini mediante transporte configurado | Gestión de consentimiento, corpus, persistencia de conversación y aplicación de ingeniería independiente |
| 05 | Selección y revisión de perfil Fast, deduplicación y corte por revocación | Roster canónico reconciliado, espacios y chat de Equipo |
| 06 | Preflight de owner existente y provisioning reanudable con fixtures | Contraste de manifest empresarial aprobado, OAuth del owner efectivo y caso real de instalación |
| 07 | Selección de capacidades versionada y auditable, con modo estricto preservado como opt-in | Instancias ontológicas y dominios desde manifest gobernado y cobertura de todos los caminos de ejecución |
| 08 | Proyector y grafo revalidan referencias y revocación | Trazabilidad de propagación end-to-end hacia consumidores y activación por tenant |
| 09 | Compilador y ejecución existente conservados. Propuesta HTTP inactiva | Aprobación ligada al digest, historial de patrones y publicación transaccional en runtime |
| 10 | Lectura gobernada del SDK con transporte sintético y validación de contrato | Autoridad padre real, broker autorizado y wiring completo a CapabilityRunner |
| 11 | Vistas autorizadas y frescura/ausencia explícitas, caché de sesión invalidada | Inventario confirmado de 18 y paridad visual del clon en UI Lab |
| 12 | Barreras de sesión en API, SSE y subidas y regresión offline | Traslado del clon, recorrido owner y aceptación del piloto autorizado |

Landing y el material del fundador respaldan LAIA, Marcos, Antonio, Pedro, Ana y Juan como candidatos. La plantilla instalada y Equipo representan roles y actores mediante otras fuentes. No se convirtieron esos nombres en grants ni en asignaciones de personas.

El shell web declara 16 variantes de `AppView`, el clon de UI Lab define nueve overrides y el catálogo de previews actual tiene 27 entradas. `apps/ui-lab/docs/IMPLEMENTATION.md` documentó 18 previews en `08b0a488`. El blob de ese commit enumera exactamente: `full-app`, `landing`, `studio`, `brand`, `topbar`, `kpi`, `chat`, `knowledge`, `centro`, `today`, `tasks`, `documents`, `projects`, `team`, `users`, `comunicaciones`, `control` y `operations`. Es la fuente candidata más fuerte por fecha y cardinalidad, pero mezcla componentes, landing, vistas retiradas de la navegación demo y el shell completo. La meta-app de Observabilidad tiene un conjunto diferente de 18, excluido por la visión canónica. Hace falta confirmar si la unidad a trasladar es el catálogo histórico o una lista de espacios empresariales con datos servidos. No se ejecutaron credenciales reales, proveedores, despliegues ni aprovisionamiento de producción.

## Verificación suplementaria y regresiones observadas

- PostgreSQL 17.12, distribución verificada por SHA-512, escuchó exclusivamente en un socket Unix privado. Los 11 archivos con `COGNITION_TEST_POSTGRES_URL` se ejecutaron en bases aisladas. Los diez primeros pasaron y el replay nativo reprodujo la aserción antigua de un solo evento. `761537e6` verifica los dos tipos y compara el journal antes y después del rollback. Resultado consolidado con su reejecución: 34 PASS. Los dos casos adicionales con `TEST_DATABASE_URL` pasaron sobre el candidato, total 36 PASS. Se detuvo el servidor.
- Una ejecución provisional del gate detectó una aserción ACME que usaba la hora de render como frescura de la fuente. `2a75885e` conserva tenant y procedencia, mantiene sin fecha una fuente desconocida y marca la vista conservadoramente como no fresca. El mismo commit reutiliza las constantes de tenant reservado para que la auditoría pase con cero ocurrencias prohibidas sin cambiar el guard. El lote ACME y Observer pasó 11/11. La ejecución provisional se solapó con ediciones y se conserva únicamente para diagnóstico. En el primer candidato congelado `4647429d`, el gate confirmó 9/10 y una aserción restante sobre `stale`. `5e895786` corrige solo esa prueba y pasó 9/9 pruebas focales de vistas. El árbol de aplicación es idéntico entre ambos SHAs.
- Pruebas suplementarias offline: 4/4 de OTLP y estructura del dashboard con transporte inyectado, 1/1 de perfil Fast autorizado, persistido y revocado durante stream, 2/2 de sesión web y 1/1 de preflight/reanudación del owner sintético. El último caso conservó UUID, binding OAuth simulado y tenant primario.
- Una primera ejecución C15, previa al gate general, devolvió 2 por reporte ausente. La secuencia de verificación definitiva pone primero el productor del reporte.

### Gates de aplicación sobre `4647429d`

| Comando | Resultado |
| --- | --- |
| Typecheck de Web y UI Lab | 0 / 0 |
| pnpm build:server | 0 |
| pnpm --filter @agente/web build | 0 |
| pnpm --filter @agente/ui-lab build | 0 |
| pnpm verify:slice | 0 · 5/5 |
| pnpm infra:readiness | 0 · contrato offline |
| pnpm infra:readiness:test | 0 · 12/12 |
| pnpm test:cognition-v2 | 0 · 62 PASS, 9 SKIP |
| pnpm gate | 1 · 9/10, 1179 PASS, 1 FAIL, 25 SKIP, 5 TODO |
| pnpm gate:cognition-v2 | 1 · leyó evidencia del SHA y devolvió NO_GO |

### Gate del candidato de revisión

SHA evaluado `5e8957865e0a50a3d43ee343fef7e2e32fbdbf02`. Árbol limpio al inicio y al final. `pnpm gate` devolvió 0 con los diez pasos aprobados. TAP registró 1210 pruebas, 1180 PASS, 0 FAIL, 25 SKIP y 5 TODO. El SHA-256 del log de pruebas es `5e1dbf2dbf7cfb901ff3712437bec1996d9219472d143563439996b5e07024e9`.

`pnpm gate:cognition-v2` validó el reporte y sus hashes con `repositoryGateOk: true`, devolvió 1 y dejó `decision: NO_GO` y `certification: NOT_CERTIFIED`. Los pendientes de aceptación del gate son C05 (ablación y escala), C08 (sandbox, consentimiento y costes), C13 (voz y ACK físico), C14 (broker y delegaciones reales) y C15 (RLS en entorno objetivo, SLO, canary y aprobación). La prueba de RLS local con PostgreSQL cubre el comportamiento en el clúster efímero.

Evidencia original en `artifacts/gate/report.json`, `artifacts/gate/logs/` y `artifacts/cognition-v2/acceptance.json` del checkout de integración. Para volver a verificar el reporte con C15, usar el SHA evaluado. Este informe se añadió en un commit posterior exclusivamente documental.

### Dependencias de cierre identificadas

- VIVA09 debe conservar el motor SOP. `PatternCompiler` produce una propuesta inactiva. `BuildApplier` admite también objetos en `ready_for_review` y aplica con escrituras separadas. La ruta nueva conserva la compilación como lectura. Antes de conectarla a publicación, se requiere una aprobación vinculada al digest y las revisiones, con revalidación y transición atómica de estado. Reutilizar el pipeline de builds solo si esas propiedades se verifican en su entrada.
- VIVA10 tiene un puerto defensivo de solo lectura. El contrato del SDK no prueba que `delegation_id` de respuesta equivalga a `grantId` del padre. Requiere contrato del relay, PDP y broker del entorno autorizado antes de conectar el despacho real.
- VIVA11–12 requieren decidir los 18 elementos y asociar cada uno a su módulo o contrato de datos. Nunca activar un preview que fuerce `DEMO_TOKEN` en el shell empresarial como comprobación de conexión real.
- G5 queda sujeto también al manifiesto de Agntia Demo, la cuenta owner real confirmada por canal privado, pruebas de proveedores autorizadas y aprobación operativa. Las pruebas de RLS con rol restringido se ejecutaron en PostgreSQL efímero y ya aportan evidencia independiente de PGlite.

## Reproducción y reversión

Desde un checkout limpio del SHA evaluado, fijar Node >=22.6, Corepack pnpm 11.19.0 y ejecutar instalación congelada. Ejecutar `pnpm gate` antes de `pnpm gate:cognition-v2`, ya que C15 valida el reporte y sus logs del mismo SHA. Ejecutar también `pnpm verify:slice`, `pnpm infra:readiness`, `pnpm infra:readiness:test` y los tres builds. Ejecutar el caso web de sesión con `pnpm exec tsx --import ./tests/setup.ts --test apps/web/tests/viva12-session-boundary.test.ts`. Ejecutar las suites de PostgreSQL en un clúster efímero y base distinta por archivo. No usar una base compartida para fixtures que crean y eliminan schemas y roles.

Como la integración está aislada, se puede seleccionar el SHA de base o el checkpoint de cualquier macroturno. Si se necesita revertir un merge conservando la rama de integración, usar un revert con el primer padre en una rama de rollback y recertificar las dependencias posteriores. Las columnas nuevas del run son opcionales y aditivas. Mantenerlas durante un rollback de código conserva evidencia existente. El modo de bundles estrictos y el transporte de Observer requieren su configuración explícita.

## Macroturno VIVA03 · vínculo del prompt Fast al turno privado

Código evaluado en `649eaa4c8f8540c13f2a4acb4b323ec782402a37`. El lector de `/api/cognition-v2/turn-evidence` recupera el evento de prompt Fast del bus durable desde el run que contiene el evento humano. La consulta liga empresa, actor, run, evento de entrada, prompt y snapshot. Valida el tipo, ID, correlación y payload contra el schema canónico. La API devuelve el vínculo como `fastPromptEvent` y conserva su cabecera `Cache-Control: no-store`. El contrato de egress de Observer conserva los campos anteriores.

Si existe un sobre de prompt retenido, el digest debe coincidir para marcar el vínculo como `verified`. Si el TTL deja disponible solo el evento, el vínculo se marca `event_only`. Una revocación directa del evento humano, prompt, evento de prompt o snapshot impide devolver el vínculo. La evidencia acredita el renderizado registrado en el bus. La respuesta completada conserva su recibo independiente de consumidor servidor.

El lote focal de journal, prompt y Observer tuvo 11 PASS, 0 FAIL y 1 SKIP de PostgreSQL. Se ejecutó aparte el journal con PostgreSQL 17.12 local y socket Unix privado, con 7 PASS y 0 SKIP. También pasó la prueba nativa suplementaria que verifica el vínculo y lo revoca. Se usaron proveedores simulados y el clúster efímero se detuvo.

Slow persiste su propio `jobId` y el kernel guarda ese ID como `sourceOperationId` al capturar el resultado. El trabajo existente carece de una referencia persistida al turno humano. Para extender el expediente, el punto de unión es la admisión del job Slow con un vínculo autorizado y durable al turno de origen, independiente de las referencias card/memory del prompt. Desde ese job se pueden validar sus receipts y la propuesta registrada por el kernel. Las vistas aceptan identificadores aportados por el cliente para resolver la solicitud. Para acreditarlas como evidencia de un turno necesitan un vínculo autorizado y una emisión durable del servidor.

Gate del SHA evaluado: 10/10, 1180 PASS, 0 FAIL, 25 SKIP y 5 TODO. C15 validó el reporte del mismo SHA con `repositoryGateOk: true` y mantuvo `NO_GO` para la certificación operativa.
