# A17 · Interfaces servidas por intención

> Capa del plano: 5 · Depende de: A04 · Rama: `plano/a17-vistas-por-intencion` · Informe: `docs/plano/informes/A17.md`

## Encaje en el plano

- Fase 1 · oleada 6 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C4, C10 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: cognition-v2.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A18.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que la vista que acompaña a la conversación la elija Slow por intención (hoy patrones de texto en el resolver), siempre sin conceder autoridad.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/views/resolver.ts,` workspace-adapter.ts, routes/views.ts
- `apps/web/src/hooks/useViewResolver.ts,` templates/*, workspaces/smart-ux

## Patchsets (uno por commit, test rojo → verde)

- PS1: Slow propone una vista (id de vista declarada) como parte de su salida; el resolver valida que existe y que el actor puede leer sus datos.
- PS2: tests de que una vista no autorizada no se sirve.

## Aceptación

- Vista sugerida por intención con autorización.
- Suite verde.

## Prohibido en este aspecto

- Que el modelo genere HTML o datos de la vista.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A17.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
