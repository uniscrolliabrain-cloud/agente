# A20 · Bugs rápidos

> Capa del plano: — · Depende de: — · Rama: `plano/a20-bugs-rapidos` · Informe: `docs/plano/informes/A20.md`

## Encaje en el plano

- Fase 1 · oleada 1 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: actions.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: B01.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Arreglar fallos confirmados pequeños, un patchset cada uno.

## Qué leer en el código (existe, no lo reescribas)

- `docs/inventario/FALLOS.md`

## Patchsets (uno por commit, test rojo → verde)

- PS1 B-01-05: títulos mal codificados en actions.ts (usar scripts/fix-mojibake.mjs solo en literales de usuario).
- PS2 B-01-02: test que reproduzca createGoal sin roleId → GOVERNED_PRINCIPAL_REQUIRED; informe (no arreglar el orquestador: es legado, decide el founder).
- PS3 B?-02-06: business-schemas leído por owner y por tenant: test y unificar a empresa.
- PS4 D-06-04: ruta POST /api/rag/reingest/:id duplicada.
- PS5 B-04-04/B-05-05: corregir el README de packages/integrations/src/stubs.

## Aceptación

- Un commit por bug con test rojo→verde.
- Suite verde.

## Prohibido en este aspecto

- Arreglos que cambien arquitectura.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A20.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
