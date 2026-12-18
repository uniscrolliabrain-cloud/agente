# CIERRE-10 — Diez minicampañas para dejar AgntiaPro usable (v2)

Objetivo: que el founder empiece a usar AgntiaPro a diario. No buscamos la perfección: buscamos que cada frente quede **cerrado y en main**. Agntia Code queda fuera. No se borra ninguna rama.

## Quién hace cada una
| N.º | Minicampaña | Agente | Riesgo |
|---|---|---|---|
| 01 | Aterrizar PR161 | Freebuff | Bajo |
| 02 | Empleados en main | Freebuff | Bajo (1 conflicto conocido) |
| 03 | Alta de Ana y Carla en producción | Founder | Operación real |
| 04 | Contexto del chat | Codex | Alto |
| 05 | Documentos | Codex | Alto (permisos) |
| 06 | Planificación y Estudio | Freebuff | Medio |
| 07 | Comunicaciones y SOPs | Freebuff | Medio |
| 08 | Chat editable | Codex | Alto (runtime y useChat) |
| 09 | Lenguaje | Freebuff | Bajo |
| 10 | Certificación | Freebuff y founder | Bajo |

Si Freebuff falla dos veces en la misma minicampaña, pasa a Codex. Si Codex se queda sin crédito, pasa a Claude.

## Reglas fijas (copiar tal cual en cada sesión)
1. Ejecuta **solo** la minicampaña indicada. No leas otras campañas ni audites el repo.
2. Empieza siempre así:
   ```bash
   git fetch origin
   git checkout -b cierre/NN-nombre origin/main
   pnpm install --frozen-lockfile
   ```
3. **Nunca copies un archivo entero de una rama vieja** si ese archivo ya existe en main: borrarías trabajo nuevo. Usa `git merge origin/<rama-origen>`. `git restore --source` solo vale para archivos que no existen en main.
4. **Regla de conflictos:** conserva las dos partes.
   - Imports: la unión de ambos.
   - Listas de dependencias de `useCallback`/`useMemo`: la unión, sin duplicados.
   - Si las dos versiones cambian la misma línea con lógica distinta: deja la de main y añade la novedad a su lado. Si no sabes cómo, **para** y escríbelo en el recibo.
5. Antes del PR, en este orden, anotando el código de salida:
   ```bash
   pnpm typecheck
   pnpm test
   git diff --check
   ```
   Si algo falla y el fallo está en un archivo que has tocado, arréglalo. Si no, para y escríbelo. Nunca desactives ni borres una prueba.
6. Sube la rama con `git push -u origin cierre/NN-nombre` y abre un PR contra main. **No hagas merge ni deploy.**
7. Escribe `docs/cierre/NN-RECIBO.md` (máximo 30 líneas): SHA, archivos, comandos con su código de salida, PASS/FAIL/NOT_RUN y lo que falta. Si te quedas sin crédito, haz commit de lo que tengas más el recibo con lo pendiente.

---

## 01 — Aterrizar la convergencia UX (PR161) · Freebuff
```bash
git fetch origin
git checkout -b cierre/01-pr161 origin/ux/convergence-mt58
git merge origin/main          # comprobado: sin conflictos
pnpm install --frozen-lockfile
git mv problema_gpt docs/ux-audit/handoff-final/F01-PROBLEMA-GPT.md
pnpm typecheck && pnpm test
```
- No intentes arreglar `tests/transversal/ag02/intent.test.ts` ni "Workers Builds". Anótalos en el recibo como pendientes conocidos: con `--test-force-exit` el recuento de tests varía, sin él da 88/88; Workers Builds ya fallaba antes.
- Sube la rama y abre el PR, o actualiza el PR161 si tienes permiso.

**Hecho cuando:** typecheck y tests en verde y PR listo. El founder fusiona.

## 02 — Empleados digitales en main · Freebuff
Requisito: la 01 ya está fusionada.
```bash
git fetch origin
git checkout -b cierre/02-empleados origin/main
git merge origin/agentes/cierre-final
```
- Conflicto conocido en `apps/web/src/hooks/useChat.ts`, en la lista de dependencias del `useCallback` de `send`. Solución exacta: une las dos listas. Debe contener `interlocutor.current`, `interlocutor.revision` y `navigationContext`, sin duplicados.
- Comprobación de los siete empleados, sin red ni producción:
  ```bash
  pnpm typecheck && pnpm test
  PMV_DATA_DIR=$(mktemp -d) pnpm pmv:agentes probar
  ```
  Esperado: "Todas las comprobaciones pasan". Hay 49 OK, entre ellos la secuencia LAIA → Marcos → Antonio → LAIA.

**Hecho cuando:** todo verde y PR abierto. El PR162 se cierra como sustituido.

## 03 — Alta de Ana y Carla en producción · Founder
Sin código. Necesita la `DATABASE_URL` de producción (Supabase; el API y el worker de Fly usan la misma).
1. Consulta de solo lectura: deben salir cinco identidades activas y no deben aparecer Ana ni Carla.
2. `pnpm pmv:agentes publicar --empresa=agntia --tenant agntia --email "<emails owners>" --solo ana-publicista,carla --confirmo`
3. Repetir la consulta: siete activas con recibo. Las legacy no se tocan.

## 04 — Contexto de navegación en el chat · Codex
Requisito: la 02 ya está fusionada.
- **Archivos nuevos**, se copian de PR144 `71424beb` (`git restore --source=71424beb -- <ruta>`):
  - `apps/server/src/engine/cognition/v2/turn-ports.ts`
  - `.../v2/longitudinal/method-store.ts`
  - `notebook-method-source.ts`
  - `notebook-method-key.ts`
  - `packages/domain/src/company-exercises.ts`
  - `tests/direccion-sistemica-recorrido.test.ts`
- **Archivos existentes**, se editan a mano copiando solo el bloque:
  - En `app.ts`, el bloque `createTurnPorts` que asigna `cognitionV2.turnPromptPorts`.
  - En `App.tsx`, pasar el contexto de navegación como 5.º argumento de `useChat`. El productor de navegación está en PR144.
- Si algún archivo nuevo importa algo que no existe en main: recupéralo solo si viene de PR144 y es un archivo nuevo. Si no es así, para.

**Hecho cuando:** pasan la prueba del recorrido, `tests/contratos/transversal-prompt.test.ts`, `pnpm typecheck` y `pnpm test`.

## 05 — Documentos · Codex
```bash
git merge origin/ux/closure-document-content   # head 22c546a7
```
Archivos esperados: `document-read-routes.ts`, `files.ts`, `app.ts` (montaje de rutas), `api/client.ts`, `product/documents/projection.ts`, `LiveDocumentsExplorer.tsx`, `live-document-model.ts`, `packages/domain/src/classification.ts` e `index.ts`.
- La migración del digest persistido queda fuera; anótala como pendiente.
- Añade una prueba negativa: un usuario de otra empresa recibe 403 o 404 al leer un documento.

**Hecho cuando:** se puede abrir y leer un documento desde la interfaz, la prueba negativa pasa y todo está en verde.

## 06 — Planificación y Estudio · Freebuff
```bash
git merge origin/ux/closure-planning    # 0959591f
git merge origin/ux/closure-study       # e2dd3aeb
```
Archivos esperados: `projects-routes.ts`, `ProjectBoard.tsx`, `project-board.ts`, `LivePortfolio.tsx`, `App.tsx` y `connected-spaces.ts`. Si el merge cambia otros archivos de código, para.

**Hecho cuando:** pasan `apps/web/tests/product-project-board.test.ts`, `pnpm typecheck` y `pnpm test`.

## 07 — Comunicaciones y SOPs · Freebuff
```bash
git merge origin/ux/closure-communications   # 0f04c72d
git merge origin/ux/closure-procedures       # e7e8455b
```
Archivos esperados: `whatsapp-outbound.ts`, `api/whatsapp.ts`, `inbox.ts` y `sop-routes.ts`.
- No envíes ningún mensaje real ni configures WhatsApp.

**Hecho cuando:** typecheck y tests en verde.

## 08 — Chat editable · Codex
Requisito: la 04 ya está fusionada.
```bash
git merge origin/chat-editable
```
Main ya tiene 20 de sus 31 archivos. Esperables conflictos en `useChat.ts`, `runtime.ts`, `threads-routes.ts` y `ChatPanel.tsx`: aplica la regla 4.
- El editor con IA debe quedar **sin montar**, como decidió su campaña (commit `acb66e6e`).

**Hecho cuando:** se puede editar un mensaje, guardar y recargar sin perder nada, y todo está en verde.

## 09 — Lenguaje · Freebuff
1. Busca la jerga en las pantallas de negocio:
   ```bash
   grep -rnE "\b(tenant|runtime|backend|commit|SHA|snapshot|payload|token)\b" apps/web/src --include=*.tsx
   ```
   Cambia solo el texto visible: tenant → empresa, runtime/backend → sistema, snapshot → copia… No toques nombres de variables, ni las pantallas de Code ni las de Observabilidad.
2. Si una prueba comprueba el texto antiguo, actualiza esa prueba (y solo esa).
3. En `apps/server/src/engine/cognition/v2/professional-prompt.ts`, añade al texto que ya se envía a cada empleado esta frase:
   "Habla como profesional de tu área, con el tono del founder. No menciones identificadores, recibos, digests ni piezas internas del sistema salvo que el founder pregunte por el sistema."
   Añade una prueba de que esa frase llega al prompt.

**Hecho cuando:** todo verde.

## 10 — Certificación · Freebuff y founder
Sobre main con todo fusionado:
```bash
pnpm typecheck && pnpm test
PMV_DATA_DIR=$(mktemp -d) pnpm pmv:agentes probar
```
Después, el founder: arrancar en local, iniciar sesión y probar:
- Chat con los siete, y la secuencia LAIA → Marcos → Antonio → LAIA.
- Abrir un documento.
- Mover una tarjeta del tablero.
- Mirar la bandeja.
- Todo lo anterior también en el móvil.

Apunta cada fallo en `docs/cierre/FALLOS-CONOCIDOS.md`. El deploy lo decide el founder.

---
Las ramas no se borran. Cuando todo esté en main, las ramas viejas quedan como histórico. Si estorban, más adelante se pueden ocultar sin borrarlas.
