# A16 · Agenda y horario de los empleados digitales

> Capa del plano: 5 · Depende de: A07, A11 · Rama: `plano/a16-agenda-empleados` · Informe: `docs/plano/informes/A16.md`

## Encaje en el plano

- Fase 1 · oleada 6 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C7, C9 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: sop-executor.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A11, B05.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Cada empleado digital con horario y agenda diaria de lo que le toca, derivada de SOPs con disparador y de la definición de empresa.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/sop-triggers.ts` (cron)
- `apps/server/src/engine/agents/personas/*`
- `clientes/<empresa>/team.json` (persona → SOPs)
- `apps/web/src/components/CommandCenterEditorialView.tsx`

## Patchsets (uno por commit, test rojo → verde)

- PS1: modelo de horario/agenda en la definición (A11) o en personas.
- PS2: lectura 'agenda de hoy' por empleado (ruta con tdb, PDP, test dos empresas).
- PS3: mostrarla en Centro de mando / Equipo.

## Aceptación

- Agenda diaria visible por empleado, real.
- Suite verde.

## Prohibido en este aspecto

- Datos inventados en sesión real.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A16.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
