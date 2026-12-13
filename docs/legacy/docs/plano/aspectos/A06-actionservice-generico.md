# A06 · ActionService genérico (no solo Google)

> Capa del plano: 3 · Depende de: A05 · Rama: `plano/a06-actionservice-generico` · Informe: `docs/plano/informes/A06.md`

## Encaje en el plano

- Fase 1 · oleada 3 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C6 · que **consume**: C1, C5 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: actions.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A18, J09.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que la revisión humana con hash sirva para cualquier capacidad con requiresApproval, no solo email/calendario/Drive de Google.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/actions.ts` (provider 'google' fijo, exige conexión Google)
- `packages/domain/src/index.ts` (proposalSchema: solo email.send, calendar.*, drive.*)
- `apps/server/src/engine/whatsapp-outbound.ts` (circuito propio, referencia)

## Patchsets (uno por commit, test rojo → verde)

- PS1: tests que fijen el comportamiento actual de Google (no romperlo).
- PS2: propuesta = {capabilityId, input} con contrato del registro; Google pasa a ser capacidades send_email/create_calendar_event/etc.
- PS3: arreglar títulos mal codificados de actions.ts (B-01-05).

## Aceptación

- Google sigue funcionando igual; una capacidad no-Google con requiresApproval usa el mismo circuito.
- Suite verde.

## Prohibido en este aspecto

- Romper el binding de aprobación a contenido exacto.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A06.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
