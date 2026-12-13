# A11 · Modelo de procesos de la empresa (definición)

> Capa del plano: 1 · Depende de: — · Rama: `plano/a11-modelo-procesos` · Informe: `docs/plano/informes/A11.md`

## Encaje en el plano

- Fase 1 · oleada 5 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C9 · que **consume**: C1 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: — — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A12, A14, A16, B04, J14.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Diseñar el artefacto 'definición de empresa' que reúne identidad, organización humana y digital, roles, permisos, ontología, taxonomías, relaciones, eventos y procesos (qué, quién, cuándo, disparador).

## Qué leer en el código (existe, no lo reescribas)

- `packages/domain/src/business-schema.ts,` ontology.ts, semantic-lexicon.ts, taxonomy.ts, actors/*, flow.ts, reaction.ts, sop.ts, policy.ts
- `clientes/agntia/agency.json,` team.json, sops.ts (formato actual)
- `clientes/_example` (otro formato)
- `docs/inventario/05-paquetes.md` §1, 08 §2

## Patchsets (uno por commit, test rojo → verde)

- PS1: documento de diseño docs/plano/DEFINICION-EMPRESA.md con el modelo y cómo referencia los esquemas existentes (no duplicarlos).
- PS2: esquema Zod companyDefinitionSchema en packages/domain que referencia los existentes.
- PS3: convertir clientes/agntia a ese formato y un test que lo valide.

## Aceptación

- Diseño aprobado por el founder antes de PS2.
- La definición de agntia valida.

## Prohibido en este aspecto

- Inventar vocabulario nuevo si ya existe un esquema que lo cubre.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A11.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
