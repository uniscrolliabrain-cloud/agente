# R05 — Revisión 2 del paquete de convergencia

```yaml
report_id: R05
revision: 2
checkpoint_id: R05-rev2
scope: [C02, C03, C04, C05, C07]   # refinamiento, no avance de fase
observed_at: "2026-12-01 (UTC)"
status: READY — DECISIÓN REQUERIDA (C08 sigue sin autorizar)
design_revision: 99950378
base_sha: 8257d669
candidate: no creado
applied_patchsets: []
authorization: SOLICITADA, NO CONCEDIDA
code_writes: 0  (solo worktrees temporales de prueba)
next_node: phases/C08.md — BLOQUEADO
```

Esta revisión no avanza fases: **corrige R05 con medición nueva**. Cinco afirmaciones de R01–R05 quedaron refutadas al ejecutar lo que no se había ejecutado. Se listan explícitamente porque el valor de la campaña está en que la evidencia manda sobre el relato.

## 0. Correcciones a R05 (lo que la ronda I afirmó y no era cierto)

| Afirmación en R05 | Medición de esta revisión | Consecuencia |
|---|---|---|
| «AGNTES: 0 errores propios, hereda 9 de VIVA» | AGNTES tiene **16 errores**: 8 heredados de tests VIVA, 3 heredados de `src`, **3 propios** (tests `agntes-*`) | AGNTES no es ruido ajeno: tiene defectos propios |
| «VIVA: 9 errores, solo en tests» | VIVA tiene **21 errores** (6 en `src`, 15 en tests) | el "ruido de tests" también toca código de servidor |
| «FRACTAL reproduce el ruido de VIVA» | FRACTAL tiene **2 errores, ambos propios**, cero de VIVA | la herencia **no** es uniforme entre ramas |
| «245 personas en FRACTAL» | **24 familias de persona**, 243 dirs anidados, 25 identidades | la cifra 245 no es reproducible; ver §9 |
| «Sin PostgreSQL, G5/G6 fuera de alcance» | **PG 17.12 desechable operativo**; RLS, concurrencia, replay e idempotencia certificados | el bloqueo B-PG-01 **se cierra** |

Las cinco correcciones comparten una causa: se midió el *relato* de cada rama (sus ledgers, sus informes) antes que su *ejecución*. Esta revisión ejecuta.

## 1. Suites de AGNTES y FRACTAL (lo que pedía el punto 1)

Árboles aislados: `wt-a` = `integration/agntes @c8909181`, `wt-f` = `campaign/actors-fractal-consolidation @34b7db38`, `wt-v` = `integration/viva-codex @a56c0464`. `pnpm install --frozen-lockfile` OK en los tres. Ninguna rama fuente tocada.

### 1.1 AGNTES

| Medida | Resultado |
|---|---|
| `tsc --noEmit` | exit 2 — **16 errores en 9 archivos** |
| suite `tests/agntes-*.test.ts` | 27 archivos, **28 pruebas: 25 pass, 3 fail** |
| catálogo FRACTAL consumido desde AGNTES | `tests/fractal-*`, `viva-fractal-catalog`, `mixed-organization`: **12/12 pass** |

Los 3 fallos, con causa:

1. **G06.02** — `AGNTES_ORG_COMPOSITION_DIGEST`. El fixture usa `digest: "a"×64`, valor que ya no satisface `sha256(canonical([input,catalogDigest,profileRevisions]))`. El validador es correcto; el fixture quedó atrás cuando se endureció el contrato.
2. **G07** — espera `/AGNTES_ORG_INSTANCE_CHANGED/` pero recibe el mismo `AGNTES_ORG_COMPOSITION_DIGEST` del punto 1: **no es un segundo defecto, es el mismo fixture**. (G07 nunca llega a probar la revalidación de principal.)
3. **G38** — `VIDEO_OUTPUT_SCOPE` con una URL legítima. Defecto **real y de producción**: ver §2, causa K5.

Aportación exclusiva de AGNTES, verificada: compilador endurecido (pines de procedencia, alias, assignments, variante *candidate*), corpus profesional G01–G49, y el único consumo funcional del catálogo FRACTAL (12 drafts compilados, Juan en cuarentena, `authority: none`).

### 1.2 FRACTAL

| Medida | Resultado |
|---|---|
| `tsc --noEmit` | exit 2 — **2 errores, ambos propios** |
| `tests/actors/*.test.ts` | **18/18 pass**, exit 0 |
| suite completa | **NO COMPLETADA** (el proceso murió por límite de recursos del entorno) |

Los 2 errores propios:
- `apps/server/src/engine/observability/lifecycle.ts:23` — `{Authorization:string}|{Authorization?:undefined}` no es asignable a `Readonly<Record<string,string>>`.
- `apps/server/src/engine/observer/runtime-binding.ts:34` — TS2719: dos tipos con el mismo nombre, no relacionados (el "tipo duplicado" que aparece en las tres ramas).

Que FRACTAL compile con 2 errores propios y ninguno heredado es el hallazgo metodológico de esta revisión: **las ramas divergieron de verdad; no son tres copias del mismo ruido.**

Aportación exclusiva de FRACTAL, verificada: 25 identidades reconciliadas por ID nativo (nunca por nombre), 1 conflicto en cuarentena `agntia-juan-finanzas`, 10 relaciones peer sin autoridad, corpus editorial de 425 archivos, y un compilador *mínimo* que no verifica procedencia.

## 2. De 65 incidencias a 11 causas (punto 2)

El recuento anterior (65 → 7) se queda corto porque contaba solo lo que se había ejecutado. Con AGNTES, FRACTAL y PostgreSQL ejecutados, el mapa real es:

**99 incidencias aparentes → 11 causas raíz → 6 defectos reales de producto.**

| # | Causa raíz | Incidencias | Evidencia | Consumidor afectado | Patrimonio en riesgo | Corrección |
|---|---|---|---|---|---|---|
| K1 | Nunca se ejecutó la integración | 46 | ledger AGNTES 46 `NOT_RUN` | profesionales G01–G49 | ninguno: el código está escrito | ejecutar, no escribir |
| K2 | Fixtures desactualizados tras endurecer contratos | 21 | 15 err TS VIVA + 3 err TS AGNTES + G06.02 + G07 + trans02-PG | suites de certificación | ninguno: el contrato es el bueno | 12 líneas de fixture |
| K3 | Interpolación SQL mal formada (`$` ausente) | 1 | `db.ts:312`, `42P18` reproducido | scoping por tenant en VIVA | aislamiento multi-tenant | `$${n}` en `left(owner,length($${n}))` |
| K4 | Guarda `RECONCILIATION_CROSSWALK_SET` ausente | 4 | `viva-reconciliation.ts` | publicación del catálogo FRACTAL | garantía de denominador | una guarda + definir denominador |
| K5 | **Escape doble en literal JS** | 3 | G38: `/^(podcast|clip-\\\\d{2})\\\\.mp4$/` rechaza `podcast.mp4`; histórico `ESCAPE '\\'`; `db.ts` `$` | video render, scan por prefijo | aceptación de resultados legítimos | un `\` en el literal; tercera aparición del mismo patrón |
| K6 | Tipo duplicado entre módulos | 3 | TS2719 `runtime-binding.ts` en A, F y V | observer/runtime | evidencia por turno | un solo dueño del tipo |
| K7 | API de `Headers`/tipos de fetch desalineada | 3 | `otel.ts` (A,V), `lifecycle.ts` (F) | exportadores y observabilidad | telemetría | adaptar al tipo estándar |
| K8 | `Pick<Store, …>` recortado | 2 | `actions.ts:494` en A y V | acciones de servidor | ejecución de acciones | ampliar el Pick |
| K9 | Deriva de servicio en VIVA | 7 | `service.ts` 4, `pdp.ts` 2, `outcome.ts` 1 | kernel/PDP de VIVA | autoridad y decisiones | reconciliar con main |
| K10 | **Nombres de configuración divergentes** | 2 | código lee `JEV_OPENROUTER_API_KEY` y `OPEN_ROUTER_API_KEY`; Doppler tiene `JEV_API_KEY` y `OPENROUTER_API_KEY` | JEV y slow lane | capacidad pagada sin usar | alias explícito o renombrar en Doppler |
| K11 | Nadie monta lo construido | 2 | `jevEgressPolicies` nunca provisto; `installLongitudinal` sin 4.º argumento | JEV, memoria longitudinal | capacidad terminada e inalcanzable | 2 puntos de montaje |

**Los seis defectos reales**, ordenados por gravedad:

1. `db.ts:312` (K3) — P0, fallo cerrado pero silencioso: devuelve vacío en vez de fallar.
2. G38 / regex sobre-escapada (K5) — P1, el sistema rechaza resultados **correctos**.
3. Guarda C10 ausente (K4) — P1, el catálogo se puede publicar con denominador incorrecto.
4. `lifecycle.ts` tipo de headers (K7) — P2, impide compilar FRACTAL.
5. `runtime-binding.ts` tipo duplicado (K6) — P2, impide compilar las tres ramas.
6. Nombres JEV/slow (K10) — P1 operativo, no de código: dos capacidades pagadas sin conectar.

Nada de esto exige reescribir: **3 líneas de código de producto, 1 guarda, 12 líneas de fixture y 2 alias de configuración.**

## 3. Los cinco bloqueos de Cognition V2 frente a la infraestructura real (punto 3)

Vocabulario usado, sin excepciones: **credencial existente** (nombre en Doppler) → **configuración disponible** (nombre que *el código* lee, completo) → **conexión verificada** (sonda real, **no ejecutada aquí**) → **código montado** (call site que lo instancia) → **capacidad operativa** (evidencia de uso con coste/consentimiento reales).

Inventario revisado por **nombres**, nunca por valores: proyecto Doppler `agntiapro`, config `dev_campaign_transversal_leads_ia` (70 claves).

| Bloqueo declarado | Credencial | Configuración que lee el código | Montaje | Veredicto |
|---|---|---|---|---|
| **C05** `PARTIAL` — `agntiapro.cards 1.0.0` | JEV, Muse presentes | — | cards sin ruta de integración | **falta evidencia de integración/ablación/escala**, no credencial |
| **C08** `BLOCKED_EXTERNAL` — JEV | `JEV_API_KEY`, `OPENROUTER_API_KEY` | `JEV_OPENROUTER_API_KEY` (fallback `OPENROUTER_API_KEY`), `JEV_MODEL` | `openRouterJevFactory` solo si `options.jevEgressPolicies` existe; **ningún productor en el repo** | **credencial sí, nombre incompatible, montaje ausente** |
| **C13** `BLOCKED_EXTERNAL` — media/voz | `ANAM_API_KEY`, `ANAM_AVATAR_ID_2`, `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` | ninguna: **0 líneas de adaptador** en `apps/` y `packages/` | inexistente | **solo credencial**: no hay contrato, consumo ni código |
| **C14** `BLOCKED_CONFIGURATION` — PDP padre, broker, delegaciones | — | nombres no presentes en Doppler | `pdp.ts` existe (y no compila en VIVA: 2 errores) | **configuración ausente y código roto** |
| **C15** `PARTIAL` — RLS, costes/SLO, canario, retirada, GO | `DATABASE_URL` (Neon) | — | RLS montado | **la cláusula RLS ya está certificada** (§4); el resto sigue abierto |

Precisiones que cambian el veredicto de dos bloqueos:

- **C08 no es "falta el proveedor".** El proveedor está pagado y la credencial existe. Lo que falta es (a) que el nombre coincida, (b) un productor de `JevEgressPolicy` por tenant, y (c) evidencia de coste/DPA. Es configuración y gobernanza, no compra.
- **C13 no es "falta certificar Anam".** No hay código de Anam ni de ElevenLabs que certificar: solo aparecen en `scripts/lib/connections.ts` y en el gate. Primero hay que escribir el adaptador; hoy la credencial no tiene consumidor.
- **Slow lane / DeepSeek**: el código monta `configuredLaneProfile("slow")` en `engine/model.ts`, pero el contrato exige `OPEN_ROUTER_API_KEY` (con guion bajo, deliberado: "cuenta antigua separada") y Doppler solo tiene `OPENROUTER_API_KEY`. Con la configuración actual **la lane lenta nunca se activa**; el modelo por defecto (`deepseek/deepseek-v3.2`) está en código pero no en ejecución. Fast lane sí puede activarse con `MUSE_API_KEY`.
- **GPT Image**: no hay `OPENAI_API_KEY` en Doppler ni adaptador de imágenes en el repo. Capacidad inexistente de punta a punta.
- **WhatsApp**: credenciales completas (token, app id, app secret, business account, phone number id, verify token) y rutas montadas (`/api/whatsapp`); recepción operativa según el founder, con suites `trans03-meta-failures` verdes.
- **Google**: `GOOGLE_CLIENT_ID/SECRET`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_MAPS_API_KEY` presentes y montados en `google-auth.ts`/`oauth-login.ts`.
- **Neon/PostgreSQL**: `DATABASE_URL` y `SUPABASE_DATABASE_URL` presentes. **No se abrió ninguna conexión a Neon**: la certificación se hizo contra un PG 17 local.

**Ningún secreto ha sido impreso ni trasladado a este informe.** Solo se leyeron nombres de clave.

## 4. Certificación con PostgreSQL 17 desechable (punto 4)

Sin Docker en este entorno (sin `sudo`, `docker` ausente), se usó **PostgreSQL 17.12 real y efímero**: binarios portables, `initdb` propio en `/tmp/pg17data`, puerto 55432, bases `cogtest` y `apptest`, borrables al terminar. **Cero contacto con la base productiva y con Neon.**

| Requisito | Prueba | Resultado |
|---|---|---|
| Persistencia | `cognition-v2-postgres`, `backfill` | ✅ journal durable, backfill reanudable |
| **RLS con rol restringido** | `cognition-v2-rls` | ✅ rol `NOLOGIN NOSUPERUSER NOBYPASSRLS`: SELECT cross-tenant = 0 filas, DELETE = 0 filas, INSERT forjado rechazado con `row-level security` |
| RLS en módulos opcionales | `cognition-v2-rls-modules` | ✅ voice y cyber aislados por tenant |
| Concurrencia | `cognition-v2-workers`, `trans01-runtime-login-preflight`, `trans02-human-journal` | ✅ una sola proyección bajo fence; una admisión por run; cuota revertida con transacción fallida |
| Replay | `cognition-v2-delivery-recovery`, `kernel-receipts` | ✅ recuperación durable tras reinicio; receipt único |
| Idempotencia | `cognition-v2-kernel-receipts`, `jev-egress` | ✅ orden atómico de eventos, sin duplicados de receipt |

**Total: 34 pruebas PG-gated, 33 verdes, 1 roja** (`Postgres human journal: two connections admit one run…`, reproducida 2/2).

La roja **no es un defecto de producto**: el invariante que prueba se cumple (1 evento `turn.admitted`, 1 `RUN_FINISHED`, 1 llamada al proveedor). El journal de ese tenant contiene además `cognition.v2.prompt.rendered` — evidencia nueva, legítima, que el test no contemplaba. Es la **causa K2** otra vez: el fixture no creció con el producto.

**Conclusión:** B-PG-01 **se cierra**. G5 y G6 dejan de ser `NOT_RUN` y pasan a certificados sobre PG 17.12 desechable. Queda fuera, por falta de autorización, cualquier prueba contra Neon o producción.

## 5. `generic-finanzas`: preservado (punto 5)

Medido en los dos árboles: `clientes/agntia/personas/generic-finanzas/` **existe en AGNTES y en FRACTAL**, con su material editorial y de conocimiento. La afirmación «AGNTES lo retira» era imprecisa: AGNTES no borra el corpus, lo excluye de su catálogo fundacional. La identidad relacionada `agntia-juan-finanzas` está en **cuarentena**, no eliminada.

Regla que se propone fijar en el candidato: **preservación por defecto, activación por decisión.** Nada se borra; lo que no se activa queda `authority: none`, `activation: false`, exactamente como ya está modelado.

## 6. Reconciliación de los compiladores (punto 6)

Comparación por **blob**, no por relato:

| Rama | `compiler.ts` | `manifest.ts` | `fractal.ts` | `projections.ts` | `ui-projection.ts` |
|---|---|---|---|---|---|
| AGNTES | `ea7b395d` | `e7e35f4e` | `491b4482` | `b8b79bb8` | `0f261d05` |
| VIVA | `ea7b395d` | `e7e35f4e` | `491b4482` | `b8b79bb8` | `0f261d05` |
| FRACTAL | `49d8edd1` | `a69f68aa` | `ce12644c` | `68d72cdf` | `2fef95d0` |
| main | **no existe** | — | — | — | — |

**No hay tres compiladores: hay dos linajes.** AGNTES y VIVA comparten byte a byte los cinco archivos; FRACTAL tiene una variante anterior de los cinco.

Diferencias funcionales (FRACTAL ⊂ AGNTES∪VIVA):

| Garantía | FRACTAL | AGNTES/VIVA |
|---|---|---|
| Verificación de procedencia (`readSource`, blob SHA-1 pinneado) | ❌ | ✅ |
| Rechazo de `readSource` ausente | ❌ | ✅ `ACTOR_PROVENANCE_READER_REQUIRED` |
| Dedupe de alias normalizados (NFKC) | ❌ | ✅ `ACTOR_DUPLICATE_ALIAS` |
| Dedupe de assignments | ❌ | ✅ `ACTOR_DUPLICATE_ASSIGNMENT` |
| `professional`/`cognition`/`relationships` en el plan | ❌ | ✅ |
| Variante *candidate* (draft, nunca `import-plan`) | ❌ | ✅ `compileActorCandidate` |
| `checksPending` | 5 | 3 (+`identity-review` en candidate) |

Consumidores reales del compilador endurecido: `scripts/actors/compile.ts`, `scripts/provision-vertical-slice.ts`, `scripts/lib/viva-actor-publication.ts`, `packages/domain/src/actors/fractal.ts`, `tests/viva-actor-compiler.test.ts`, más `organization-instances.ts`/`actor-knowledge.ts` en servidor.

**Reconciliación propuesta — sin elegir "una implementación completa" por gusto, sino por garantías medidas:**

1. `packages/domain/src/actors/*` pasa a tener **un solo dueño**: el linaje endurecido (`ea7b395d`) + su `manifest.ts` (`e7e35f4e`).
2. El compilador de FRACTAL **se retira** (−47 líneas, −1 fuente de verdad); su corpus y sus drivers (`fractal.ts`, `projections.ts`, `ui-projection.ts`) se adoptan desde el linaje endurecido, que ya los consume.
3. El corpus FRACTAL **no se toca**: 25 identidades, 12 drafts compilables, 1 cuarentena. Evidencia: los 12 compilan en verde sobre el compilador endurecido, luego la migración no pierde función.
4. Se conserva la garantía que FRACTAL tenía y el endurecido no: **cuarentena explícita por ID nativo**. Ya está en `fractal.ts`, no en el compilador: por eso el compilador único no la pierde.

Riesgo real, no teórico: los digests emitidos con el compilador de FRACTAL **no** son válidos con el endurecido. Se resuelve con re-staging gobernado y reaprobación, nunca sobrescribiendo.

## 7. Capacidades latentes, más allá de la memoria longitudinal (punto 7)

Criterio: código **implementado y probado** sin montaje, sin productor, sin consumidor o sin propagación efectiva.

| # | Mecanismo | Implementado | Probado | Montado | Productor | Consumidor | Estado |
|---|---|---|---|---|---|---|---|
| L1 | Memoria longitudinal | ✅ | ✅ 13/13 | ❌ | ❌ | ❌ | `runtime.ts:46` sin 4.º argumento |
| L2 | JEV classifier + egress durable | ✅ | ✅ | ❌ | ❌ | ❌ | factory existe; `jevEgressPolicies` nunca se provee |
| L3 | Slow lane (DeepSeek) | ✅ | ✅ unit | ⚠️ | ❌ | ⚠️ | `configuredLaneProfile("slow")` montado; clave que lee **no existe** |
| L4 | Catálogo FRACTAL | ✅ | ✅ 12 drafts | ❌ | ❌ | ❌ | `authority: none`, sin publicación posible (K4) |
| L5 | Profesionales AGNTES G01–G49 | ✅ | ⚠️ 25/28 | ❌ | ❌ | ❌ | 46 subunidades sin ejecutar |
| L6 | `provision-vertical-slice` / `verify:slice` | ✅ | ✅ | ⚠️ | ✅ | ⚠️ | fuera del gate; nunca ejercitado en CI |
| L7 | Evidencia `prompt.rendered` | ✅ | ✅ | ✅ | ✅ | ❌ | se produce y se persiste; nadie la consume |
| L8 | `audit:idempotency` | ✅ | ✅ | ✅ | — | — | 231 claves duplicadas, advisory |

Patrón común: **el sistema produce evidencia que nadie lee y capacidades que nadie enciende.** L7 es el caso puro: se escribe en el journal y su propio test no la esperaba.

## 8. Patchsets revisados (punto 8)

Los diez patchsets de C07 se reordenan y amplían a **doce** con la evidencia nueva. Tabla resumen; preimagen, prueba y rollback completos en `reports/C07-REV2.md`.

| PS | Qué consolidan | Origen | Prioridad | ¿Cambia producto? |
|---|---|---|---|---|
| PS-01 | SQL tenant con `$` correcto | K3 | P0 | 1 línea |
| PS-02 | Guarda `RECONCILIATION_CROSSWALK_SET` + denominador | K4 | P1 | 1 guarda |
| PS-03/04/05 | Fixtures al contrato vigente (VIVA) | K2 | P2 | test-only |
| PS-06 | Montar memoria longitudinal (un productor, un consumidor) | L1/K11 | P1 | 1 línea + bootstrap |
| PS-07 | Compilador único (dueño endurecido) | §6 | P1 | retira 1 archivo |
| PS-08 | Integrar `main` en candidato | operativo | P0 | rebase gobernado |
| PS-09 | CapabilityRunner: guardas de suma | S04–S06 | P1 | NEED_EVIDENCE |
| PS-10 | SOPExecutor: conjunción verificada | S06 | P1 | posible NO_OP |
| **PS-11** | **Regex de video sin doble escape** | **K5** | **P1** | **1 carácter** |
| **PS-12** | **Tipos únicos y headers estándar** (`runtime-binding`, `otel`, `lifecycle`) | **K6/K7** | **P2** | **3 tipos** |
| **PS-13** | **Alias de configuración JEV/slow + montaje de JEV** | **K10/K11** | **P1** | **config + 1 call site** |

La arquitectura única que resulta no es "main + parches": es **main como sustrato, el linaje endurecido como compilador, el corpus FRACTAL como contenido, AGNTES como profesionales, VIVA como autoridad/evidencia y TRANS/Cognition como núcleo gobernado.** Cada pieza aporta lo que las demás no tienen; ninguna se descarta.

## 9. FRACTAL: identidades, personas, archivos, corpus, proyecciones (punto 9)

La cifra «245 personas» no se reproduce. Medición exacta en `34b7db38`:

| Concepto | Qué es | Valor medido |
|---|---|---|
| **Identidad** | fila de reconciliación con `identityId` estable | **25** (12 `candidate`, 6 `historical-candidate`, 5 `existing-draft`, 1 `continuity-candidate`, 1 `conflicted`) |
| **Persona** | familia profesional del corpus (`personas/<familia>`) | **24** familias de primer nivel |
| **Archivos** | todo lo que hay bajo `clientes/agntia/` | **425** (390 `.md`, 32 `.json`, 3 otros) |
| **Corpus** | material editorial y de conocimiento bajo `personas/` | **422 archivos** en **243 directorios**; 24 raíces |
| **Identidad en cuarentena** | conflicto no resuelto | **1** (`agntia-juan-finanzas`) |
| **Referencias no resueltas** | punteros sin destino | **5** |
| **Nodos de organización** | propuesta editorial | **25** (24 `proposed` + 1 `quarantined-conflict`) |
| **Relaciones peer** | vínculos descriptivos | **10** |
| **Drafts compilables** | manifiestos que pasan el compilador | **12** |
| **Proyecciones** | vistas derivadas (spec por `kind`) | **21 vistas / 7 kinds**, `ui-projection` puro |
| **Personas registradas** | instaladas y activas | **0** — `authority: none`, `installable: false` |
| **SOP** | candidatos / residuales | 36 / 96 (declarado en `docs/actors/capabilities`, no re-medido aquí); 40 `id` en `sops.ts` |
| **Capacidades** | declaraciones / IDs únicos | 217 / 216 (declarado en C04) |

Regla de lectura: **24 familias no son 24 personas activas, y 25 identidades no son 245 personas.** Son tres capas distintas —contenido, identidad y organización— y solo 12 están listas para compilar. Nada de esto autoriza a activar nada.

## 10. Estado del paquete y autorización

**Qué está listo:** base (`main 8257d669`), compilador único identificado por blob, corpus preservado, PG desechable certificado, mapa causal completo, 12 patchsets con preimagen y rollback.

**Qué falta para C08:** autorización expresa. Sigue **sin concederse**.

**Qué se solicita, exactamente:**

1. Autorizar la ronda II **solo sobre candidato separado** (`convergence/rondaII`), nunca en `main` ni en ramas fuente.
2. Orden propuesto: PS-08 → PS-11/12 (compilar) → PS-01/02 (defectos) → PS-03/04/05 (fixtures) → PS-06 (memoria) → PS-13 (config) → PS-07 (compilador).
3. Decisión D1: owner único del compilador = linaje endurecido, con corpus FRACTAL (§6). **Recomendado.**
4. Decisión D2: `generic-finanzas` se **preserva**; su activación es decisión aparte (§5). **Recomendado.**
5. Decisión D3: ¿PG 17 desechable en cada ronda de certificación (ya resuelto localmente) y autorización —o no— para probar contra una rama Neon aislada?

**No se solicita** deploy, merge a `main`, borrado de ramas, proveedores reales, datos reales, ni nada de CODE. CODE y sus repositorios hijos siguen `READ_ONLY`.
