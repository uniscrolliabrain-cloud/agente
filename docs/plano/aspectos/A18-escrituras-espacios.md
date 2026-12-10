# A18 · Escrituras de los espacios por el circuito

> Capa del plano: 5 · Depende de: A05 · Rama: `plano/a18-escrituras-espacios` · Informe: `docs/plano/informes/A18.md`

## Encaje en el plano

- Fase 1 · oleada 6 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C4, C5, C6 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: connected-spaces.ts, qa-canonical-web.mjs — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: B07.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Crear tarea, proyecto, subir documento, etc., desde los espacios, pasando por propuesta → autoridad → runtime.

## Qué leer en el código (existe, no lo reescribas)

- `apps/web/src/workspaces/tasks-automations-v1,` cartera-v1, documents-explorer
- `apps/server/src/projects-routes.ts,` engine/routes.ts (POST /tasks), files
- `apps/web/src/lib/connected-spaces.ts`

## Patchsets (uno por commit, test rojo → verde)

- PS1: por espacio, el botón crea una propuesta (A05) en vez de escribir directo.
- PS2: test servidor dos empresas + QA canónica actualizada.

## Aceptación

- Cada escritura de espacio deja recibo y respeta aprobación.
- QA canónica verde.

## Prohibido en este aspecto

- Escribir en BD desde una ruta sin pasar por la puerta.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A18.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
