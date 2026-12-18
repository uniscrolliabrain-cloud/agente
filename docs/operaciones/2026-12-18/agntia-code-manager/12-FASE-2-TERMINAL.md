# Fase 2. Terminal que funciona

**Qué consigues:** Escribes un encargo o un comando, ves qué pasa, lo paras y ves el resultado.

**Puerta de salida:** Desde el móvil, en Founder y en Maitreya: lanzar, ver avance, cancelar y abrir la rama.

## F2-01 · Quitar el bloqueo de producción

- **Quién:** agente
- **Turno:** 1
- **Depende de:** nada
- **Archivos:**
  - `apps/server/src/engine/sop-executor.ts`
  - `apps/server/src/engine/service.ts`
  - `tests/code-run/legacy-tenant.test.ts` (nuevo)
- **Pasos:**
  1. Hoy `code_run` falla con `CODE_RUN_GOVERNED_ONLY` si la empresa está en modo antiguo.
  2. Activar la ruta gobernada solo para procedimientos con `code_run`, en `sop-executor.ts` (línea 277) y en la admisión de `createTask`.
  3. Mantener completas las comprobaciones de rol, empresa, propietario y versión.
- **Prueba:** En modo antiguo: código pasa por la ruta gobernada y los demás procedimientos no cambian.
- **Hecho cuando:** Ningún camino ejecuta código sin permiso ni recibo.
- **Ojo:** Cambia una regla del runtime. Revisar con cuidado antes de fusionar.

## F2-02 · Crear el procedimiento de código

- **Quién:** agente
- **Turno:** 2
- **Depende de:** F2-01
- **Archivos:**
  - `clientes/agntia/sops.ts`
  - `clientes/maitreya/sops.ts`
  - `tests/code-run/client-sops.test.ts` (nuevo)
- **Pasos:**
  1. En el repo no hay ninguna empresa con un procedimiento que use `code_run`: por eso la pantalla no se puede habilitar solo con variables.
  2. Añadir `encargo-de-codigo`: paso `code_run` y paso `code_await`.
  3. Copiar la forma probada en `tests/code-run/harness.ts`.
- **Prueba:** El procedimiento valida en ambas empresas.
- **Hecho cuando:** Exactamente uno por empresa.

## F2-03 · Crear el rol «coder» e instalarlo

- **Quién:** agente
- **Turno:** 3
- **Depende de:** F2-02
- **Archivos:**
  - `scripts/provision-code-work.ts` (nuevo)
  - `tests/code-run/provision-code-work.test.ts` (nuevo)
- **Pasos:**
  1. Rol `coder` con ese único procedimiento y permiso de ejecutar.
  2. Añadir `code_run` y `code_await` a las capacidades de la empresa, conservando las que tenga.
  3. Modo de simulación por defecto; aplicar dos veces da el mismo resultado.
- **Prueba:** Simulación, aplicación y repetición.
- **Hecho cuando:** No borra ni modifica otros roles.

## F2-04 · Decir por qué está apagado

- **Quién:** agente
- **Turno:** 9
- **Depende de:** F1-10
- **Archivos:**
  - `apps/server/src/engine/code-readiness.ts` (nuevo)
  - `apps/server/src/engine/routes.ts`
  - `tests/code-run/readiness.test.ts` (nuevo)
- **Pasos:**
  1. Ruta `GET /api/agent/code-work/readiness`.
  2. Lista de comprobaciones: motor, token, procedimiento, rol, capacidades. Solo sí o no, sin valores.
- **Prueba:** Cada pieza ausente devuelve su motivo.
- **Hecho cuando:** Nunca muestra claves.

## F2-05 · Admitir motor, modelo y textos largos

- **Quién:** agente
- **Turno:** 2
- **Depende de:** F2-01
- **Archivos:**
  - `apps/server/src/engine/service.ts`
  - `apps/web/src/api/codeWork.ts`
  - `tests/code-run/delegate-options.test.ts` (nuevo)
- **Pasos:**
  1. Subir el límite de `delegateCodeWork` de 8.000 a 32.000 caracteres, igual que `code_run`.
  2. Aceptar `engine` y `model` de una lista permitida.
- **Prueba:** Límite exacto, modelo no permitido y valores por defecto.
- **Hecho cuando:** Los encargos actuales siguen igual.

## F2-06 · Cancelar de verdad

- **Quién:** agente
- **Turno:** 8
- **Depende de:** F2-05, F1-09
- **Archivos:**
  - `apps/server/src/engine/service.ts`
  - `tests/code-run/user-cancel.test.ts` (nuevo)
- **Pasos:**
  1. Hoy «cancelar» cambia la tarea, pero no para la ejecución: solo se para al vencer el plazo.
  2. Al cancelar una tarea de código, llamar a `codeBridge.cancel`.
  3. Si no se confirma, mostrar «cancelación pendiente».
- **Prueba:** Cancelar en cola, en marcha, terminada y sin conexión.
- **Hecho cuando:** No queda ningún agente trabajando sin que lo sepas.

## F2-07 · Guardar salida y enlaces

- **Quién:** agente
- **Turno:** 7
- **Depende de:** F1-08
- **Archivos:**
  - `apps/server/src/engine/cognition/v2/code-work.ts`
  - `tests/code-run/output-links.test.ts` (nuevo)
- **Pasos:**
  1. Añadir a cada trabajo: rama, commit, ejecución, pruebas y últimas líneas del registro.
  2. Limpiar claves y limitar a 200 líneas.
  3. Quitar el límite de 8 trabajos y 24 horas en la vista de historial, con paginación.
- **Prueba:** Salida larga, salida con clave falsa y página siguiente.
- **Hecho cuando:** Fast sigue recibiendo solo el resumen corto.

## F2-08 · Pantalla: estado y motivo

- **Quién:** agente
- **Turno:** 10
- **Depende de:** F2-04, F2-05
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CanonicalCodeExecution.tsx`
  - `apps/web/src/product/code/work.ts`
  - `apps/web/tests/product-code-work.test.ts`
- **Pasos:**
  1. Cambiar «No hay delegación habilitada» por el motivo exacto y qué falta.
  2. Selector de motor y modelo.
- **Prueba:** Un caso por motivo.
- **Hecho cuando:** Entiendes qué falta sin mirar el código.

## F2-09 · Pantalla: controles y salida

- **Quién:** agente
- **Turno:** 11
- **Depende de:** F2-06, F2-07, F2-08
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CanonicalCodeExecution.tsx`
  - `apps/web/src/api/codeWork.ts`
- **Pasos:**
  1. Botones Parar y Repetir.
  2. Salida en vivo cada 5 segundos, resultado de pruebas y enlaces a la rama y la ejecución.
- **Prueba:** Prueba de navegador a 360 px y en escritorio.
- **Hecho cuando:** Se maneja con una mano en el móvil.

## F2-10 · Modo comando

- **Quién:** agente
- **Turno:** 12
- **Depende de:** F1-06, F2-09
- **Archivos:**
  - `.github/workflows/code-command.yml` (nuevo)
  - `packages/domain/src/code-command.ts` (nuevo)
  - `apps/server/src/engine/execution/code-command.ts` (nuevo)
  - `apps/web/src/workspaces/code-v1/components/CodeCommandLine.tsx` (nuevo)
  - `tests/code-run/command.test.ts` (nuevo)
- **Pasos:**
  1. Línea de comandos sobre una rama: escribes, se ejecuta en una máquina temporal y ves la salida.
  2. Sin claves y con `contents: read`: no puede publicar cambios.
  3. Registrar el comando como capacidad nueva, con permiso y recibo.
- **Prueba:** Comando correcto, con error, demasiado largo y cancelado.
- **Hecho cuando:** Historial con hora, rama y código de salida.
- **Ojo:** Cada comando tarda lo que tarde GitHub en arrancar. Para consola instantánea está F6-03.

## F2-11 · Encender el terminal

- **Quién:** founder + Claude
- **Turno:** 12
- **Depende de:** F0-06, F1-12, F2-03, F2-09
- **Archivos:**
  - ninguno (acción manual)
- **Pasos:**
  1. Doppler `prd`: `CODE_RUN_ENABLED=1`, `CODE_RUN_BACKEND=github`, `CODE_GITHUB_REPOSITORY` y `CODE_WORK_DEFAULT_CHECKOUT=agente`.
  2. Lanzar «Deploy».
  3. Ejecutar `provision-code-work.ts` en simulación, revisar y aplicar.
- **Prueba:** La ruta de F2-04 sale toda en verde.
- **Hecho cuando:** Las dos empresas habilitadas.

## F2-12 · Prueba real del terminal

- **Quién:** founder
- **Turno:** 13
- **Depende de:** F2-11
- **Archivos:**
  - `docs/operaciones/2026-12-18/agntia-code-manager/PRUEBA-REAL.md`
- **Pasos:**
  1. En Founder: encargo correcto, encargo que falla y encargo cancelado.
  2. En Maitreya: un encargo; comprobar que no ve los de Founder.
- **Prueba:** Cuatro identificadores de tarea reales.
- **Hecho cuando:** Terminal terminado. A partir de aquí, el resto se hace desde Code.
