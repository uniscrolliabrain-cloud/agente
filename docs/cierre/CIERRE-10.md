# CIERRE-10 — Diez minicampañas para dejar AgntiaPro usable

Objetivo: que el founder empiece a usar AgntiaPro a diario y descubra los fallos reales. No buscamos la perfección: buscamos que cada frente quede **cerrado, en main y sin ramas sueltas**. Agntia Code queda fuera, lo lleva el founder.

## Reglas para el ejecutor (Codex)
- Una minicampaña cada vez, en este orden. No empezar la siguiente sin que el founder haya fusionado la anterior.
- Base: `origin/main` actual. Rama: `cierre/NN-nombre`. Un PR por minicampaña. Ni merge ni deploy: los hace el founder.
- Solo los archivos indicados. Si falta algo fuera de esa lista: **parar y escribirlo en el recibo**, no ampliar.
- Reutilizar el código de la rama de origen indicada (`git restore --source=<sha> -- <archivo>` o copia literal). Escribir código nuevo solo para que compile o para resolver un conflicto con main.
- Antes del PR: `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test` y las pruebas indicadas. Una prueba roja no se desactiva.
- **Ahorro de crédito:** no auditar el repo, no leer campañas antiguas y no reescribir lo que funciona. Si el crédito se acaba, haz commit de lo hecho y escribe `docs/cierre/NN-RECIBO.md` con lo que falta, sin dejar trabajo a medias.
- Recibo (máximo 30 líneas): SHA, archivos, comandos con su código de salida, PASS/FAIL/NOT_RUN y lo que falta.

## Minicampañas

### 01 — Aterrizar la convergencia UX (PR161)
Origen: `ux/convergence-mt58` (head `541a9a81` o posterior).
1. Mover `problema_gpt` a `docs/ux-audit/handoff-final/F01-PROBLEMA-GPT.md`.
2. F00-U02: en `tests/transversal/ag02/intent.test.ts`, conseguir que el recuento sea estable con `--test-force-exit`, o documentar la causa (sin `--test-force-exit` da 88/88).
3. Averiguar por qué falla "Workers Builds" (ya fallaba en `8010a549`). Si no es de este repo, documentarlo.
4. Actualizar la rama con main y dejar el PR161 verde.
Fin: PR161 listo para fusionar.

### 02 — Empleados digitales en main
Origen: `agentes/cierre-final` (PR162). Ya contiene la convergencia de las ocho ramas `agentes/2026-12-16/*` y la de `claude/trusting-cray-14grdf`.
1. Actualizarla con main y resolver conflictos sin perder cambios de ninguno de los dos lados.
2. `pnpm typecheck`, `pnpm test` y `PMV_DATA_DIR=$(mktemp -d) pnpm pmv:agentes probar` (con simulador debe dar 49 comprobaciones OK y 0 fallos).
3. Convertir el PR162 de "solo validación" en PR de integración.
Fin: los siete empleados (LAIA, Marcos, Pedro, Antonio, Juan, Ana y Carla) en main.

### 03 — Alta de Ana y Carla en producción (la ejecuta el founder)
Sin código. El ejecutor prepara el comando y el founder lo lanza con acceso a la base de datos de producción (Supabase, la misma `DATABASE_URL` en el API y en el worker de Fly):
`pnpm pmv:agentes publicar --empresa=agntia --tenant agntia --email "<owners>" --solo ana-publicista,carla --confirmo`
Antes, una consulta de solo lectura: siete identidades, sin duplicados, y conservar las legacy.
Fin: siete empleados activos con su recibo de activación.

### 04 — Contexto de navegación en el chat (cerrar F01)
Origen: PR144 `71424beb`. Archivos: `apps/server/src/engine/cognition/v2/turn-ports.ts` y sus dependencias directas (`longitudinal/method-store.ts`, `longitudinal/notebook-method-source.ts`, `longitudinal/notebook-method-key.ts`, `packages/domain/src/company-exercises.ts`), el bloque `createTurnPorts` de `apps/server/src/app.ts`, el paso de `navigationContext` desde `App.tsx` a `useChat`, y `tests/direccion-sistemica-recorrido.test.ts`.
Fin: un turno real lleva la pantalla abierta al prompt y queda registrada su evidencia. La prueba del recorrido completo pasa.

### 05 — Documentos
Origen: `ux/closure-document-content` (`22c546a7`). Faltan 9 archivos: `apps/server/src/app.ts` (solo el montaje de rutas), `document-read-routes.ts`, `files.ts`, `apps/web/src/api/client.ts`, `product/documents/projection.ts`, `LiveDocumentsExplorer.tsx`, `live-document-model.ts`, `packages/domain/src/classification.ts` e `index.ts`.
Fuera de alcance: la migración del digest persistido, que queda anotada como pendiente.
Fin: abrir y leer documentos desde la interfaz, con permisos y sin poder leer los de otra empresa.

### 06 — Planificación y Estudio
Origen: `ux/closure-planning` (`0959591f`), con `projects-routes.ts` y `ProjectBoard.tsx`, y `ux/closure-study` (`e2dd3aeb`), con `App.tsx` y `connected-spaces.ts`.
Fin: el tablero de proyectos mueve tarjetas sin pisar cambios ajenos (CAS) y el Estudio aparece conectado en la navegación.

### 07 — Comunicaciones y SOPs
Origen: `ux/closure-communications` (`0f04c72d`), con `whatsapp-outbound.ts`, `api/whatsapp.ts` y `product/communications/inbox.ts`, y `ux/closure-procedures` (`e7e8455b`), con `sop-routes.ts`.
Fin: la bandeja muestra la cuenta que recibe cada mensaje, todo envío pasa por aprobación (no se envía nada real en las pruebas) y editar o publicar un SOP no pisa cambios ajenos.

### 08 — Chat editable
Origen: `chat-editable`. Faltan 11 archivos (`runtime.ts`, `threads-routes.ts`, `threads.ts`, `bootstrap.ts`, `ChatPanel.tsx`, `MessageBubble.tsx`, `SidebarChat.tsx`, `ChatPanelUX.tsx`, `MessageBubbleUX.tsx`, `useChat.ts`, `api.ts`).
Integrar la edición manual, el autoguardado y la reproducción de voz. **El editor con IA queda montado pero apagado**, como decidió su propia campaña.
Fin: editar un mensaje, guardar y recargar sin perder nada.

### 09 — Lenguaje
1. Interfaz: sustituir la jerga interna visible para el usuario (tenant, runtime, backend, commit, SHA, snapshot…) por lenguaje de negocio, y añadir una prueba que la impida en `apps/web/src`. Las pantallas de Code y de Observabilidad técnica pueden conservar términos técnicos.
2. Empleados: en el prompt de Fast (`professional-prompt.ts`), una pauta común: hablar como profesional de su área con el tono del founder y no mencionar identificadores ni piezas internas, salvo que el founder pregunte por el sistema. Añadir una prueba de que la pauta llega al prompt de los siete.
Fin: conversaciones y pantallas sin jerga técnica fuera de contexto.

### 10 — Certificación y salida
1. Sobre main: `pnpm typecheck`, `pnpm test`, Postgres real (`COGNITION_TEST_POSTGRES_URL` con PostgreSQL 16 limpio) y comprobación en navegador de escritorio y móvil: login, chat con los siete, cambio LAIA→Marcos→Antonio→LAIA, documentos, tablero y bandeja.
2. Lista de fallos conocidos en `docs/cierre/FALLOS-CONOCIDOS.md`.
3. El founder decide el deploy.

## Limpieza de ramas (founder; después de la 02)
Hoy hay 477 ramas remotas, 74 de ellas ya fusionadas en main. Nada se pierde: antes de borrar, cada rama se guarda como etiqueta de archivo.
```bash
git fetch origin --prune
for b in $(git branch -r | grep -v HEAD | sed 's|origin/||'); do
  case "$b" in main|ux/convergence-mt58|agentes/cierre-final|cierre/*) continue;; esac
  # Code queda fuera: conservar sus ramas hasta que el founder decida
  case "$b" in *agntia-code*|ux-first/agntia-code|plan/agntia-code-manager|recovery/agntia-code-governed) continue;; esac
  git tag -f "archivo/$b" "origin/$b"
done
git push origin 'refs/tags/archivo/*'        # 1) guardar
git ls-remote --tags origin 'archivo/*' | wc -l    # 2) comprobar
# 3) solo entonces borrar (requiere decisión del founder):
# for b in ...; do git push origin --delete "$b"; done
```
Antes de borrar, cerrar los PR abiertos que queden sustituidos (60 abiertos hoy): #125–#136, #140, #144 (cuando la 04 esté fusionada), #146 y los de esta lista; los de Code (#141, #147, #152, #158, #160) los decide el founder una vez fusionados. Cualquier rama se recupera con `git push origin archivo/<rama>:refs/heads/<rama>`.
