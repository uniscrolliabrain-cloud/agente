# Fase 5. Unir el trabajo sin caos

**Qué consigues:** Las ramas de los agentes acaban en una sola, probada, y tú das el sí final.

**Puerta de salida:** Una campaña llega a `main` con un único PR en verde.

## F5-01 · Orden de unión

- **Quién:** agente
- **Turno:** 4
- **Depende de:** F4-01
- **Archivos:**
  - `apps/server/src/engine/code-campaign-merge-plan.ts` (nuevo)
  - `tests/code-campaign-merge-plan.test.ts` (nuevo)
- **Pasos:**
  1. Ordenar por dependencias y solo con fichas terminadas y probadas.
- **Prueba:** Dependencias, ficha fallida y ramas vacías.
- **Hecho cuando:** El orden se ve antes de unir.

## F5-02 · Unir las ramas

- **Quién:** agente
- **Turno:** 5
- **Depende de:** F1-04, F5-01
- **Archivos:**
  - `.github/workflows/code-converge.yml` (nuevo)
  - `scripts/code-agent/converge.mjs` (nuevo)
  - `tests/code-agent-converge.test.ts` (nuevo)
- **Pasos:**
  1. Unir una a una en `campaign/<nombre>/integracion`.
  2. Si hay choque, parar en esa rama y conservar las anteriores.
- **Prueba:** Tres ramas limpias y una con choque.
- **Hecho cuando:** Nunca descarta trabajo en silencio.

## F5-03 · Los choques son fichas

- **Quién:** agente
- **Turno:** 15
- **Depende de:** F4-04, F5-02
- **Archivos:**
  - `apps/server/src/engine/code-campaign-conflict.ts` (nuevo)
  - `tests/code-campaign-conflict.test.ts` (nuevo)
- **Pasos:**
  1. Crear una ficha de choque con las dos versiones y el objetivo de cada una.
  2. Pasarla a un solo agente tras tu visto bueno.
- **Prueba:** Choque simple y choque repetido.
- **Hecho cuando:** Ves qué dos agentes chocaron.

## F5-04 · Un solo PR

- **Quién:** agente
- **Turno:** 6
- **Depende de:** F5-02
- **Archivos:**
  - `apps/server/src/engine/code-campaign-pr.ts` (nuevo)
  - `tests/code-campaign-pr.test.ts` (nuevo)
- **Pasos:**
  1. Abrir el PR con fichas, pruebas y pendientes.
  2. Lanzar `ci.yml` a mano: las subidas hechas con el permiso interno de Actions no lo disparan solas.
- **Prueba:** PR nuevo y PR ya abierto.
- **Hecho cuando:** Un PR por campaña, no doce.

## F5-05 · Botón de fusionar

- **Quién:** agente
- **Turno:** 17
- **Depende de:** F5-04, F4-09
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CampaignDelivery.tsx` (nuevo)
  - `apps/server/src/engine/code-campaign-control.ts`
- **Pasos:**
  1. Mostrar CI, archivos y pendientes.
  2. Fusionar solo con CI verde y tu confirmación.
- **Prueba:** CI rojo, pendiente y verde.
- **Hecho cuando:** Ningún agente puede fusionar.
