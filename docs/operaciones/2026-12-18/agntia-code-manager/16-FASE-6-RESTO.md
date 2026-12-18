# Fase 6. Todo lo demás, hecho desde Code

**Qué consigues:** Se retoma lo aparcado usando el propio sistema. Cada bloque será una campaña del manager.

**Puerta de salida:** Cada pieza se usa de verdad antes de empezar la siguiente.

## F6-01 · Cerrar repositorios y ramas (PR 158)

- **Quién:** agente
- **Turno:** 18
- **Depende de:** F5-05
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CanonicalCodeChat.tsx`
  - `tests/code-checkout-identity.test.ts` (en PR 158)
  - `tests/code-github-inventory.test.ts` (en PR 158)
- **Pasos:**
  1. Resolver el único archivo en conflicto.
  2. Pasar dos pruebas de `vitest`, que no está instalado, a `node:test`.
- **Prueba:** CI en verde.
- **Hecho cuando:** Se eligen repo y rama de una lista al crear campaña.

## F6-02 · Modelos, gasto y permisos

- **Quién:** agente
- **Turno:** 19
- **Depende de:** F6-01
- **Archivos:**
  - `apps/server/src/engine/code-thread-models.ts` (nuevo)
  - `apps/server/src/engine/code-usage-ledger.ts` (nuevo)
- **Pasos:**
  1. Recuperar de `campaign/code-implementation` y adaptar a lo actual.
  2. Conectar la pantalla de `ux-first/agntia-code`.
- **Prueba:** Cambio de modelo por agente y coste real.
- **Hecho cuando:** Cada agente puede usar un modelo distinto.

## F6-03 · Consola instantánea

- **Quién:** agente
- **Turno:** 14
- **Depende de:** F2-12
- **Archivos:**
  - `apps/server/src/engine/code-terminal-routes.ts` (nuevo)
  - `apps/web/src/workspaces/code-v1/components/CodeConsole.tsx` (nuevo)
- **Pasos:**
  1. El puente de Computer ya sabe abrir una consola; falta un acceso gobernado.
  2. Solo propietario, con registro de apertura y cierre. No recuperar `/api/code/*`.
- **Prueba:** Abrir, escribir, parar y cerrar.
- **Hecho cuando:** Opcional: solo si F2-10 se queda corto.
- **Ojo:** Aquí sí se usa tu máquina de Fly.

## F6-04 · Editor y archivos

- **Quién:** agente
- **Turno:** 19
- **Depende de:** F6-01
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CodeEditorStudio.tsx` (nuevo)
  - `apps/server/src/engine/execution/code-github-files.ts` (nuevo)
- **Pasos:**
  1. Leer el árbol y los archivos por GitHub.
  2. Guardar como commit en una rama, con el comprobador de F1-02.
- **Prueba:** Abrir, editar, guardar y conflicto.
- **Hecho cuando:** Nunca escribe en `main`.

## F6-05 · Revisión de cambios

- **Quién:** agente
- **Turno:** 20
- **Depende de:** F6-04
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CodeReviewStudio.tsx` (nuevo)
- **Pasos:**
  1. Ver diferencias por ficha y pedir correcciones al agente desde una línea.
- **Prueba:** Archivo nuevo, borrado y muy grande.
- **Hecho cuando:** La corrección llega como encargo a su chat.

## F6-06 · Alta de otros repositorios

- **Quién:** agente
- **Turno:** 20
- **Depende de:** F6-02
- **Archivos:**
  - `apps/server/src/engine/execution/code-onboarding.ts` (nuevo)
- **Pasos:**
  1. Decidir qué sirve del alta de `campaign/code-implementation` ahora que no se clona en tu servidor.
  2. Descubrir, autorizar y probar un segundo repo.
- **Prueba:** Un repo tuyo distinto de `agente`.
- **Hecho cuando:** Varios repos sin mezclar permisos.

## F6-07 · Ordenar las ramas

- **Quién:** agente
- **Turno:** 19
- **Depende de:** F4-12
- **Archivos:**
  - `docs/operaciones/2026-12-18/agntia-code-manager/RAMAS.md` (nuevo)
- **Pasos:**
  1. Lista de ramas de Code: ya en `main`, recuperada o pendiente.
  2. Cerrar los PR 141 y 147 cuando lo suyo esté recuperado.
- **Prueba:** Cada rama tiene destino.
- **Hecho cuando:** No se borra ninguna sin tu sí.
