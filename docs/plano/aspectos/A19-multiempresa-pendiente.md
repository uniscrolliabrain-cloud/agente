# A19 · Multiempresa pendiente

> Capa del plano: 7 · Depende de: — · Rama: `plano/a19-multiempresa-pendiente` · Informe: `docs/plano/informes/A19.md`

## Encaje en el plano

- Fase 1 · oleada 1 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A20, B01.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Cerrar los fallos de aislamiento restantes.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/threads-routes.ts` (store crudo: B-00-01)
- `apps/server/src/app.ts` (montaje de /api/threads)
- `PROJECTS_TENANT_STORE_V1` en app.ts (patrón)

## Patchsets (uno por commit, test rojo → verde)

- PS1: test rojo: un hilo creado en empresa A aparece en B.
- PS2: montar threadRoutes con tdb.
- PS3: informe sobre filas antiguas guardadas por usuario (hilos y proyectos) y propuesta de migración para el founder.

## Aceptación

- Hilos por empresa.
- Suite verde.

## Prohibido en este aspecto

- Migrar datos de producción sin el founder.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A19.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
