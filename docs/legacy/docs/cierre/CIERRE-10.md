# CIERRE-10 — Cierre de producto mínimo usable (v3)

**Qué es:** dejar AgntiaPro usable a diario y en main para empezar el dogfooding. **Qué no es:** el cierre completo de la convergencia UX de MT62. Lo aplazado figura al final. Agntia Code queda fuera. No se borra ninguna rama.

v3 incorpora la auditoría de GPT del 18-dic: SHA fijos, conflictos sin improvisar, un 6.º argumento que estaba mal indicado, el editor recuperado por diferencias y no por merge, SOPs y comunicaciones pasadas a Codex, y criterios de aceptación reales.

## Quién hace cada una (estrictamente en orden; cada PR parte del main que dejó la anterior)
| N.º | Minicampaña | Agente |
|---|---|---|
| 01 | Aterrizar PR161 | Freebuff |
| 02 | Empleados en main | Freebuff (si hay un conflicto no previsto, Codex) |
| 03 | Ana y Carla en producción | Founder |
| 04 | Contexto del chat | Codex |
| 05 | Documentos | Codex |
| 06 | Planificación, Estudio y analítica | Freebuff |
| 07 | Comunicaciones y SOPs | Codex |
| 08 | Chat editable (solo las diferencias pendientes) | Codex |
| 09 | Lenguaje | Freebuff |
| 10 | Certificación | Freebuff y founder |

Las 02, 04 y 08 tocan el mismo circuito (`useChat.ts`, `runtime.ts`, `context.ts`). **Nunca en paralelo.**

## Reglas fijas (copiar tal cual en cada sesión)
1. Ejecuta **solo** la minicampaña indicada. No audites el repo ni leas otras campañas.
2. Empieza siempre así:
   ```bash
   git fetch origin
   git checkout -b cierre/NN-nombre origin/main
   pnpm install --frozen-lockfile
   ```
3. Usa **solo los SHA completos** que da cada minicampaña, nunca el nombre de una rama (las ramas pueden haber avanzado).
4. No copies un archivo entero de un SHA antiguo si ese archivo ya existe en main. Solo se copian archivos que no existen en main.
5. **Conflictos:** resuelve únicamente los que la minicampaña describe, y de la forma que describe. Cualquier otro: `git merge --abort`, para y entrega en el recibo la lista de archivos en conflicto y el diff. No combines dos lógicas distintas de autorización, runtime, eventos, RAG, persistencia o streaming.
6. Antes del PR, anotando el código de salida:
   ```bash
   pnpm typecheck
   pnpm test
   git diff --check
   ```
   Además, las pruebas propias que pida la minicampaña. Nunca desactives ni borres una prueba. Si una prueba falla en un archivo que no has tocado, para.
7. `git push -u origin cierre/NN-nombre`, y PR contra main. **No hagas merge ni deploy.**
8. Escribe `docs/cierre/NN-RECIBO.md` (máximo 30 líneas): SHA de partida y final, archivos, comandos con código de salida, PASS/FAIL/NOT_RUN y lo que falta. Si te quedas sin crédito: commit de lo hecho más el recibo.

Nota: `pnpm test` usa `--test-force-exit`, y el recuento total puede variar (está documentado en F00-U01). Un exit 0 vale si las pruebas de la minicampaña aparecen como `ok` en la salida.

---

## 01 — Aterrizar PR161 · Freebuff
El código de contexto que contiene ya fue auditado: `docs/ux-audit/handoff-final/F01-AUDITORIA-GPT.md` (G01–G09 se conservan, G10 corregido, 104/104 en Postgres). No lo reaudites.
```bash
git fetch origin
git checkout -b cierre/01-pr161 origin/ux/convergence-mt58
git merge origin/main
pnpm install --frozen-lockfile
git mv problema_gpt docs/ux-audit/handoff-final/F01-PROBLEMA-GPT.md
pnpm typecheck && pnpm test
```
- Si el merge con main da conflictos, para (regla 5).
- No intentes arreglar el recuento de `ag02/intent.test.ts` ni "Workers Builds": anótalos como pendientes.

**Hecho cuando:** todo en verde y PR listo.

## 02 — Empleados digitales en main · Freebuff
Origen: `agentes/cierre-final` en `abf6a75a3c5ca8c00c72836f9132c169a91e1985`. Toca el runtime, el contexto y el RAG profesional: no es de riesgo bajo.
```bash
git merge abf6a75a3c5ca8c00c72836f9132c169a91e1985
```
- **Único conflicto autorizado:** `apps/web/src/hooks/useChat.ts`, en la lista de dependencias del `useCallback` de `send`. Unir las dos listas, sin duplicados: debe contener `interlocutor.current`, `interlocutor.revision`, `workspaceReference` y `navigationContext`. Cualquier otro conflicto, sobre todo en `runtime.ts`, `context.ts` o en los archivos de RAG: para, y pasa a Codex.
- Pruebas obligatorias:
  ```bash
  pnpm typecheck && pnpm test
  node --import tsx --import ./tests/setup.ts --test tests/agntes-*.test.ts tests/kernel-persona-isolation.test.ts tests/persona-chat-web-hybrid.test.ts tests/transversal/*.test.ts
  PMV_DATA_DIR=$(mktemp -d) pnpm pmv:agentes probar
  ```
  `probar` debe terminar con "Todas las comprobaciones pasan". Entre ellas: los siete empleados responden con su tono y sus temas, la secuencia LAIA → Marcos → Antonio → LAIA no muestra patrimonio ajeno, y un empleado no activado queda rechazado.

**Hecho cuando:** todo en verde. El PR162 se cierra como sustituido.

## 03 — Ana y Carla en producción · Founder
Requisitos: la 02 fusionada **y desplegada** (el código del roster con Ana y Carla tiene que estar en el servidor).

Base de datos verificada el 18-dic por los digests de los secretos de Fly: `agntiapro-api` y `agntiapro-worker` tienen el mismo `DATABASE_URL`, idéntico a `SUPABASE_DATABASE_URL`. `COGNITION_V2_PERSONA_TENANTS` ya incluye `agntia`.
1. Consulta de solo lectura: cinco identidades activas, sin Ana ni Carla.
2. `pnpm pmv:agentes publicar --empresa=agntia --tenant agntia --email "<emails owners>" --solo ana-publicista,carla --confirmo`
3. Repetir la consulta: siete activas con recibo. Las legacy no se tocan.
4. **Prueba real:** en la aplicación de producción, Ana y Carla aparecen en el selector y responden. Si no aparecen, reiniciar API y worker.

## 04 — Contexto de navegación en el chat · Codex
Origen: PR144 en `71424beb7b8c35be50fbefd2af9a0a9bb28e87c7`.
- **Archivos nuevos** (se copian; no existen en main):
  - `apps/server/src/engine/cognition/v2/turn-ports.ts`
  - `apps/server/src/engine/cognition/v2/longitudinal/method-store.ts`
  - `apps/server/src/engine/cognition/v2/longitudinal/notebook-method-source.ts`
  - `apps/server/src/engine/cognition/v2/longitudinal/notebook-method-key.ts`
  - `packages/domain/src/company-exercises.ts`
  - `tests/direccion-sistemica-recorrido.test.ts`

  Si importan algo que no existe en main y no es un archivo nuevo de ese mismo SHA: para.
- **Archivos existentes** (se edita solo el bloque):
  - `apps/server/src/app.ts`: el bloque `createTurnPorts` que asigna `cognitionV2.turnPromptPorts`, copiado del mismo SHA.
  - `App.tsx`: pasar el contexto de navegación como **6.º argumento** de `useChat`. La firma es `(enabled, threadId, onSaved, onUserIntent, workspaceReference, navigationContext)`. El productor de navegación se toma de PR144.
- El contexto de navegación **complementa** al profesional del empleado; no lo sustituye.

**Hecho cuando:** pasan `tests/direccion-sistemica-recorrido.test.ts`, `tests/contratos/transversal-prompt.test.ts`, `tests/contratos/chat-navigation-snapshot.test.ts`, la secuencia de `pmv:agentes probar`, `pnpm typecheck` y `pnpm test`.

## 05 — Documentos · Codex
Origen: `22c546a78f8ea5832666da877752041d37f3803e` (`git merge` de ese SHA).
- La lectura exige un digest SHA-256 válido. **No quites esa comprobación.**
- Los documentos antiguos sin `contentSha256` deben verse en la interfaz como "pendiente de migración" y no como un error genérico. Tres estados distintos: legible, pendiente de migración e integridad no confirmada.
- La migración de los antiguos queda fuera.
- Pruebas nuevas: lectura propia OK; lectura de otra empresa rechazada (403/404); documento sin digest con estado "pendiente de migración".

**Hecho cuando:** esas tres pruebas pasan y todo está en verde.

## 06 — Planificación, Estudio y analítica · Freebuff
Origen: `git merge 0959591fc2999f55c6f0994d313f9c91c537bb1a` y después `git merge e2dd3aeb6822166b1e38b1507d2d7d9b6d35852e`. Cualquier conflicto: para.
- El tablero de proyectos es **de lectura**: agrupa por estado y abre el detalle, no se arrastra. El Estudio también es de lectura. No construyas un Kanban nuevo.
- Prueba nueva en `projects-routes`: una actualización con `expectedUpdatedAt` obsoleto se rechaza. Si sin `expectedUpdatedAt` se acepta, no lo cambies: anótalo como pendiente.
- Analítica: si `apps/web/src/product/metrics/activity.ts` no tiene consumidor, muéstralo en la pantalla de analítica usando `MetricCards` y `fetchAnalyticsOverview`, que ya existen, sin tocar el servidor. Si eso exige cambiar la API: anótalo y no lo hagas.

**Hecho cuando:** pasan `apps/web/tests/product-project-board.test.ts`, `apps/web/tests/product-activity-metrics.test.ts` y la prueba nueva, y todo está en verde.

## 07 — Comunicaciones y SOPs · Codex
Origen: `git merge 0f04c72deb09f403f506d9a9c9f81c6bd746a8c3` y `git merge e7e8455b38437497defcbb3e109340da08bf7ebb`.
- **WhatsApp:** en `inbox.ts`, `groupMessages` devuelve siempre `identity: "sender-provider-only"`. Debe devolver `"account-bound"` cuando la cuenta receptora es conocida. Pruebas:
  - Dos mensajes del mismo teléfono recibidos por cuentas distintas nunca se agrupan juntos.
  - Un borrador preparado para una conexión no se puede aprobar con otra.
  - No se envía nada real.
- **SOPs:** `assertNotPublished` y `compareAndSwapExact` son pasos separados, así que una publicación puede colarse entre los dos. Hay que hacer atómicas la edición y la publicación con el mecanismo transaccional o CAS que ya exista. Prueba de carrera: una edición y una publicación concurrentes nunca dejan una SOP publicada con contenido editado después. Si no se puede hacer atómico sin rediseñar: bloquear la edición de SOPs mientras haya una publicación en curso y documentarlo. Lo mismo para borrar con tareas activas.

**Hecho cuando:** pasan las tres pruebas nuevas de WhatsApp y la de SOPs, y todo está en verde.

## 08 — Chat editable (solo las diferencias) · Codex
**No hacer merge de la rama.** Va 411 commits por detrás de main. Main ya tiene `editResponse`, revisiones, bloqueo durante el streaming y persistencia con revisión esperada.
1. Comparar con `git diff origin/main 522eb0004bb5cc41b7faa240552658f199c989ab -- <archivo>` estos archivos: `apps/web/src/hooks/useChat.ts`, `apps/server/src/threads-routes.ts`, `apps/server/src/threads.ts`, `ChatPanel.tsx`, `MessageBubble.tsx`, `SidebarChat.tsx`, `ChatPanelUX.tsx`, `MessageBubbleUX.tsx` y `api.ts`.
2. Recuperar solo lo que falte de estas cuatro cosas:
   - Autoguardado sin reinicios del temporizador (`969270178`).
   - Conservar el texto no guardado si la escritura se bloquea un momento (`8b19b3877`).
   - Coordinación de la voz entre controles (`d74ed8dd9`).
   - Validación del estado habilitado en la escritura (`646d55eff`).
3. El editor con IA **no se monta** (decisión `acb66e6e`).

**Hecho cuando:** existe una prueba de editar → guardar → recargar → seguir conversando sin perder nada, y todo está en verde.

## 09 — Lenguaje · Freebuff
1. `grep -rnE "\b(tenant|runtime|backend|commit|SHA|snapshot|payload|token)\b" apps/web/src --include=*.tsx`. Cambia solo el texto visible de las pantallas de negocio (tenant → empresa, runtime/backend → sistema…). No toques variables, contratos, Code ni Observabilidad.
2. Si una prueba comprueba el texto antiguo, actualiza solo esa prueba.
3. En `professional-prompt.ts`, añade al texto común que reciben los empleados: "Habla como profesional de tu área, con el tono del founder. No menciones identificadores, recibos, digests ni piezas internas del sistema salvo que el founder pregunte por el sistema." Añade una prueba de que llega al prompt de los siete.

**Hecho cuando:** todo en verde.

## 10 — Certificación · Freebuff y founder
**Freebuff**, sobre main con todo fusionado:
```bash
pnpm typecheck && pnpm test
PMV_DATA_DIR=$(mktemp -d) pnpm pmv:agentes probar
# Postgres real (PostgreSQL 16 limpio):
COGNITION_TEST_POSTGRES_URL=postgres://... node --import tsx --import ./tests/setup.ts --test --test-concurrency=1 tests/cognition-v2-*.test.ts tests/transversal/conversacion-real-postgres.test.ts tests/transversal/rls.test.ts
```
**Founder**, en navegador de escritorio y móvil, con dos empresas:

| Circuito | Prueba |
|---|---|
| Empleados | Los siete responden. LAIA → Marcos → Antonio → LAIA sin contaminación |
| Empresas | Cambiar de empresa no deja ver nada de la otra |
| Contexto | Con un recurso abierto, el empleado lo tiene en cuenta |
| Documentos | Leer uno propio. Uno antiguo muestra "pendiente de migración" |
| Planificación | El tablero y la cartera muestran proyectos reales |
| Comunicaciones | La bandeja separa las cuentas. Nada se envía sin aprobar |
| SOPs | Editar y publicar uno |
| Editor | Editar, guardar, recargar y seguir |
| Producción | El SHA desplegado coincide con main e inicias sesión real |

Fallos a `docs/cierre/FALLOS-CONOCIDOS.md`. El deploy lo decide el founder.

---
## Aplazado a propósito (no forma parte de este cierre)
- Migración del digest de documentos antiguos.
- Kanban editable de proyectos.
- Edición en el Estudio.
- Agregados autorizados y reconciliación de fuentes en analítica.
- Envío real certificado de WhatsApp y evidencia externa de efectos.
- Formación con contenido publicado.
- Editor con IA.
- Revisión obligatoria (`expectedUpdatedAt`) en todas las escrituras.
- Recuento estable de la suite.
- Workers Builds.
- Agntia Code.
