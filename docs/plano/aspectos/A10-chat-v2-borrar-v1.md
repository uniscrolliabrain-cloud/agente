# A10 · Todo el chat por V2 y borrado de V1

> Capa del plano: 3-5 · Depende de: A01, A04, A05 · Rama: `plano/a10-chat-v2-borrar-v1` · Informe: `docs/plano/informes/A10.md`

## Encaje en el plano

- Fase 1 · oleada 6 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C4, C5, C11 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: runtime.ts (chat), app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A22, J03.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que el chat normal de las tres empresas vaya por Cognition V2 y retirar el chat V1 sin perder capacidades.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/agent.ts` (enrutado V1/V2)
- `apps/server/src/engine/conversation.ts` (V1, ~20 herramientas)
- `fly.toml` (COGNITION_V2_PERSONA_TENANTS)
- `docs/inventario/04` §5 (destino de cada herramienta)
- `docs/plano/CAPACIDADES.md` (A01)

## Patchsets (uno por commit, test rojo → verde)

- PS1: para cada herramienta V1, su sustituto: lecturas → contexto preparado / capacidad de lectura; escrituras → propuesta de Slow (A04/A05).
- PS2: tests de A01 pasando por V2.
- PS3: enrutado: todo chat por V2 (config); V1 solo detrás de un flag de emergencia.
- PS4: tras confirmación del founder, borrar engine/conversation.ts y el flag.

## Aceptación

- Tests de capacidades verdes por V2.
- Founder confirma el borrado.

## Prohibido en este aspecto

- Borrar V1 antes de que A01 pase por V2.
- Borrar kernel/* (lo usan model.ts, service.ts, sop-executor.ts y **Agntia Code**: `code/cognition/*`).
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A10.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
