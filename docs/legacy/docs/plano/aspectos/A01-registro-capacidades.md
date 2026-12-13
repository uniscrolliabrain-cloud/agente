# A01 · Registro de capacidades con tests

> Capa del plano: todas · Depende de: — · Rama: `plano/a01-registro-capacidades` · Informe: `docs/plano/informes/A01.md`

## Encaje en el plano

- Fase 1 · oleada 1 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C1 · que **consume**: — ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: — — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: todos.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

**Ya existe**: arnés `tests/capacidades/harness.ts`, dos capacidades de ejemplo (`proyectos.test.ts`, `tareas.test.ts`), script `pnpm test:capacidades` y [CAPACIDADES.md](../CAPACIDADES.md) con la lista "Por cubrir". Sigue ese patrón; no crees otro arnés.

Antes de mover o borrar nada, demostrar con tests lo que el sistema sabe hacer hoy, para que ningún cambio posterior pierda capacidades.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/conversation.ts` (herramientas de V1, ~20)
- `apps/server/src/engine/capabilities/bootstrap.ts` (22 capacidades)
- `apps/server/src/engine/service.ts` (execute: kinds sop/document/monitor/finance)
- `apps/server/src/engine/sop-executor.ts` (runStep)
- `apps/server/src/whatsapp-routes.ts`
- `apps/server/src/voice-routes.ts`
- `docs/inventario/04-servidor-rutas-canales.md` §5 (tabla de herramientas V1)

## Patchsets (uno por commit, test rojo → verde)

- PS1: crear docs/plano/CAPACIDADES.md: tabla con cada capacidad que el sistema ofrece hoy (id, qué hace, dónde, superficie que la usa: chat V1, chat V2, SOP, espacio, canal).
- PS2: por cada capacidad sin test que la cubra de punta a punta, un test en tests/capacidades/<id>.test.ts con la app real (createApp + PGlite), sin proveedores externos (mock del proveedor en el borde).
- PS3: añadir la carpeta a la suite y un script `pnpm test:capacidades`.

## Aceptación

- Cada fila de CAPACIDADES.md enlaza a su test.
- `pnpm test:capacidades` verde.
- Ningún cambio de código de producción.

## Prohibido en este aspecto

- Cambiar código de producción en este aspecto.
- Tests que llamen a APIs externas reales.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A01.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
