# Fase 1. Un agente que trabaja por GitHub

**Qué consigues:** Un encargo se ejecuta en una máquina temporal de GitHub, sin clonar nada en tu servidor, y deja una rama con el resultado.

**Puerta de salida:** Un encargo lanzado a mano cambia un archivo de prueba y aparece en una rama `code/...`, sin tocar `main`.

## F1-01 · Definir la ficha de trabajo

- **Quién:** agente
- **Turno:** 1
- **Depende de:** nada
- **Archivos:**
  - `packages/domain/src/code-ficha.ts` (nuevo)
  - `tests/code-ficha.test.ts` (nuevo)
- **Pasos:**
  1. Esquema Zod estricto: `id`, `titulo`, `agente` (A01 a A12), `turno`, `depende`, `archivos`, `noTocar`, `objetivo`, `pasos`, `prueba`, `hecho`, `version`.
  2. `archivos` acepta rutas y carpetas terminadas en `/**`; rechaza `..`, rutas absolutas y `.git`.
  3. Función `fichaPrompt(ficha)` que genera siempre el mismo texto, de 32.000 caracteres como máximo.
- **Prueba:** Ficha válida, ruta peligrosa rechazada y mismo texto en dos llamadas.
- **Hecho cuando:** Exportada desde el dominio sin dependencias nuevas.

## F1-02 · Comprobador de cambios

- **Quién:** agente
- **Turno:** 2
- **Depende de:** F1-01
- **Archivos:**
  - `scripts/code-agent/check-patch.mjs` (nuevo)
  - `tests/code-agent-patch.test.ts` (nuevo)
- **Pasos:**
  1. Recibe el parche y la lista de archivos permitidos.
  2. Rechaza archivos fuera de la lista, enlaces simbólicos, binarios, `.github/**`, `.env*` y parches de más de 2 MB.
  3. Rechaza texto con forma de clave conocida.
- **Prueba:** Un caso aceptado y uno rechazado por cada regla.
- **Hecho cuando:** Si rechaza, dice qué archivo y por qué.

## F1-03 · Workflow: parte del agente

- **Quién:** agente
- **Turno:** 2
- **Depende de:** F1-01
- **Archivos:**
  - `.github/workflows/code-agent.yml` (nuevo)
- **Pasos:**
  1. Se lanza con `workflow_dispatch`: `request_id`, `base_sha`, `work_branch`, `engine`, `model`, `prompt`, `allowed`.
  2. `run-name` contiene `request_id`.
  3. Trabajo `agent`: `permissions: contents: read`, instala solo OpenCode con versión fija, ejecuta y guarda el parche.
  4. Pasar los textos por variables de entorno, nunca dentro de un comando.
- **Prueba:** `actionlint` limpio y una ejecución manual con un cambio trivial.
- **Hecho cuando:** Guarda parche y registro sin claves.
- **Ojo:** El repo es público: el prompt y los registros también lo son. El trabajo del agente solo recibe la clave del modelo.

## F1-04 · Workflow: publicar la rama

- **Quién:** agente
- **Turno:** 3
- **Depende de:** F1-02, F1-03
- **Archivos:**
  - `.github/workflows/code-agent.yml`
- **Pasos:**
  1. Trabajo `publish`, separado, con `contents: write` y sin la clave del modelo.
  2. Ejecutar `check-patch.mjs` desde la versión de `main`, no desde la rama del agente.
  3. Aplicar sobre `base_sha` y subir solo a `code/<campaña>/<ficha>`. Nunca a `main`, nunca forzado.
- **Prueba:** Un parche prohibido no publica nada.
- **Hecho cuando:** La rama contiene un único commit con el id de la ficha.

## F1-05 · Workflow: probar el resultado

- **Quién:** agente
- **Turno:** 4
- **Depende de:** F1-04
- **Archivos:**
  - `.github/workflows/code-agent.yml`
- **Pasos:**
  1. Trabajo `test`, sin claves y con permiso de solo lectura.
  2. Instalar dependencias, `pnpm typecheck` y la prueba indicada en la ficha, elegida de una lista de comandos permitidos.
  3. Publicar primero y probar después: si la prueba falla, el trabajo no se pierde.
- **Prueba:** Una ficha que pasa y otra que falla quedan marcadas distinto.
- **Hecho cuando:** El resultado dice PASS, FAIL o NOT_RUN.

## F1-06 · Recibo final

- **Quién:** agente
- **Turno:** 5
- **Depende de:** F1-05
- **Archivos:**
  - `.github/workflows/code-agent.yml`
  - `scripts/code-agent/receipt.mjs` (nuevo)
- **Pasos:**
  1. Archivo `code-receipt.json`: ficha, rama, commit, archivos cambiados, pruebas, duración y coste si el proveedor lo da.
  2. Coste desconocido se escribe como desconocido, no como cero.
- **Prueba:** El recibo se genera también cuando el agente falla.
- **Hecho cuando:** Validado con un esquema.

## F1-07 · Conector de GitHub: lanzar

- **Quién:** agente
- **Turno:** 3
- **Depende de:** F1-03
- **Archivos:**
  - `apps/server/src/engine/execution/code-github-bridge.ts` (nuevo)
  - `tests/code-run/github-bridge-start.test.ts` (nuevo)
- **Pasos:**
  1. Clase `GitHubActionsBridge` que implementa el `CodeBridgePort` actual de `code-run.ts`. Así se reutilizan admisión, permisos y recibos.
  2. Lanzar el workflow y guardar el `workflow_run_id` que devuelve GitHub junto al `requestId`.
  3. Antes de lanzar, mirar si ese `requestId` ya existe: no lanzar dos veces.
  4. Sin respuesta de GitHub: resultado desconocido, nunca «fallido» ni segundo lanzamiento.
- **Prueba:** Lanzamiento, repetición, respuesta perdida y permiso denegado.
- **Hecho cuando:** Ningún caso lanza dos ejecuciones.

## F1-08 · Conector de GitHub: seguimiento

- **Quién:** agente
- **Turno:** 6
- **Depende de:** F1-06, F1-07
- **Archivos:**
  - `apps/server/src/engine/execution/code-github-bridge.ts`
  - `tests/code-run/github-bridge-status.test.ts` (nuevo)
- **Pasos:**
  1. Traducir el estado de GitHub a `running`, `succeeded`, `failed` o `cancelled`.
  2. Cada paso terminado es un evento con identificador estable.
  3. Leer el recibo al terminar; sin recibo no hay éxito.
- **Prueba:** Un caso por estado y uno con recibo ausente.
- **Hecho cuando:** `code_await` funciona sin cambiarlo.

## F1-09 · Conector de GitHub: cancelar

- **Quién:** agente
- **Turno:** 7
- **Depende de:** F1-08
- **Archivos:**
  - `apps/server/src/engine/execution/code-github-bridge.ts`
  - `tests/code-run/github-bridge-cancel.test.ts` (nuevo)
- **Pasos:**
  1. Cancelar la ejecución guardada para ese `requestId`.
  2. Confirmar leyendo el estado después.
- **Prueba:** Cancelar una en marcha, una terminada y una desconocida.
- **Hecho cuando:** Nunca dice «cancelado» sin confirmarlo.

## F1-10 · Elegir motor: GitHub o Computer

- **Quién:** agente
- **Turno:** 8
- **Depende de:** F1-09
- **Archivos:**
  - `apps/server/src/app.ts`
  - `.env.example`
  - `tests/code-run/backend-select.test.ts` (nuevo)
- **Pasos:**
  1. Variable `CODE_RUN_BACKEND=github|computer`. Sin ella, el comportamiento actual.
  2. Con `github`, usar `CODE_GITHUB_TOKEN` y un solo repo autorizado en `CODE_GITHUB_REPOSITORY`.
  3. Computer sigue disponible.
- **Prueba:** Cada valor monta su conector; un valor inválido impide arrancar.
- **Hecho cuando:** Encender uno no rompe el otro.

## F1-11 · Crear el permiso de GitHub

- **Quién:** founder
- **Turno:** 1
- **Depende de:** nada
- **Archivos:**
  - ninguno (acción manual)
- **Pasos:**
  1. Crear un token limitado a `uniscrolliabrain-cloud/agente` con permisos Actions, Contents y Pull requests de lectura y escritura.
  2. Guardarlo en Doppler `prd` como `CODE_GITHUB_TOKEN`.
  3. Confirmar que el repo tiene la clave de OpenRouter entre los secretos de Actions, con límite de gasto.
- **Prueba:** F1-12 funciona.
- **Hecho cuando:** Token con caducidad anotada.
- **Ojo:** No lo pegues en ningún chat.

## F1-12 · Primera ejecución real

- **Quién:** agente + founder
- **Turno:** 9
- **Depende de:** F1-10, F1-11
- **Archivos:**
  - `docs/operaciones/2026-12-18/agntia-code-manager/PRUEBA-REAL.md` (nuevo)
- **Pasos:**
  1. Workflow ya en `main`: GitHub solo permite lanzarlo así.
  2. Pedir un cambio en un único documento de prueba.
- **Prueba:** Rama creada, prueba ejecutada y recibo leído.
- **Hecho cuando:** Se anotan tiempo total y coste.
