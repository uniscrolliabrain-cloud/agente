# A12 · Compilador de empresa en el producto

> Capa del plano: 1 · Depende de: A11 · Rama: `plano/a12-compilador-empresa` · Informe: `docs/plano/informes/A12.md`

## Encaje en el plano

- Fase 1 · oleada 5 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C9 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A11, B03.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Compilar la definición de empresa en un plan revisable que, aprobado, publica SOPs, reacciones, roles, permisos, esquema y bundle, sustituyendo los scripts manuales.

## Qué leer en el código (existe, no lo reescribas)

- `scripts/bootstrap-agency.ts,` scripts/lib/agency-bootstrap.ts, scripts/lib/viva-domain-plan.ts, viva-domain-publication.ts
- `apps/server/src/engine/build-applier.ts` (bug B-02-03)
- `apps/server/src/engine/capabilities/domain-publication.ts`

## Patchsets (uno por commit, test rojo → verde)

- PS1: arreglar BuildApplier: exigir status approved + aprobación, validar payload con su esquema (test rojo primero).
- PS2: compilador: definición → plan (dry-run, digest) → aprobación → aplicación vía BuildApplier.
- PS3: ruta del fundador para ver el plan y aprobarlo.
- PS4: compilar agntia desde su definición y comparar con lo desplegado hoy.

## Aceptación

- Compilación reproducible de agntia con plan revisable.
- Suite verde.

## Prohibido en este aspecto

- Escribir en producción sin aprobación.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A12.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
