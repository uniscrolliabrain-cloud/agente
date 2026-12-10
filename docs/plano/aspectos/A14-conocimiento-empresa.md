# A14 · Conocimiento de empresa compartido

> Capa del plano: 4 · Depende de: A02, A03 · Rama: `plano/a14-conocimiento-empresa` · Informe: `docs/plano/informes/A14.md`

## Encaje en el plano

- Fase 1 · oleada 5 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C10 · que **consume**: C1, C2, C3, C9 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: policies.ts, cognition-v2.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A15, A17.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que el conocimiento V2 pueda compartirse dentro de la empresa según rol, con política explícita (hoy es privado por actor).

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/cognition/v2/runtime.ts` (authorize: scope private)
- `packages/domain/src/cognition-v2.ts` (visibility)
- `apps/server/src/engine/authz/pdp.ts,` policies.ts

## Patchsets (uno por commit, test rojo → verde)

- PS1: diseño de visibilidad 'company' y 'role' en docs/plano/informes.
- PS2: política PDP específica (no allow general) y tests con dos actores y dos empresas.

## Aceptación

- Un actor ve el conocimiento compartido de su empresa y nunca el de otra.
- Suite verde.

## Prohibido en este aspecto

- Compartir por etiqueta de tenant sin PDP.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A14.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
