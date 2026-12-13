# A09 · Skills de la VM como capacidades

> Capa del plano: 2 · Depende de: A08 · Rama: `plano/a09-skills-vm` · Informe: `docs/plano/informes/A09.md`

## Encaje en el plano

- Fase 1 · oleada 4 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C7, C8 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: capability-runner.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A08.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que las 8 skills Python de la VM (factura, facturación, propuesta, auditoría web, alta de cliente, borradores GMB/redes/WhatsApp) sean capacidades del registro ejecutadas en sandbox con recibo.

## Qué leer en el código (existe, no lo reescribas)

- `apps/computer/workspace-template/skills/*`
- `apps/server/src/computer.ts` (ComputerService)
- `apps/server/src/engine/execution/tool-executors.ts` (computer_command)
- `fly.toml` (COMPUTER_ENABLED=false)

## Patchsets (uno por commit, test rojo → verde)

- PS1: contrato de cada skill (entradas, salidas, efectos, riesgo).
- PS2: adaptador gobernado VM → runner (claim + recibo).
- PS3: tests con la VM simulada en el borde.

## Aceptación

- Las 8 skills listadas como capacidades con tests.
- Ningún cambio en Fly.

## Prohibido en este aspecto

- Encender COMPUTER_ENABLED en producción (decisión del founder).
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A09.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
