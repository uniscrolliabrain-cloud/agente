# A08 · Instalación de capacidades desde paquete (repos hijos)

> Capa del plano: 2 · Depende de: A07 · Rama: `plano/a08-instalacion-capacidades` · Informe: `docs/plano/informes/A08.md`

## Encaje en el plano

- Fase 1 · oleada 4 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C8 · que **consume**: C1, C7 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: capability-runner.ts, app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A09, B06, B08.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

**Ya existe el contrato de paquete**: `packages/domain/src/capability-package.ts` (`capabilityPackageManifestSchema`, `CapabilityExecutor`, `validateCapabilityPackage`) con tests. Tu trabajo es el cargador, el registro y la activación por empresa. Sustituye la mención a `CONTRATO-PAQUETE.md` del PS1 por este fichero.

Que una capacidad programada en un repo hijo llegue al padre como paquete versionado, se registre con su contrato y ejecutor, la empresa la active en su bundle y se ejecute gobernada.

## Qué leer en el código (existe, no lo reescribas)

- `package.json` (@agntia/ciberseguridad como vendor/*.tgz: patrón que ya funciona)
- `apps/server/src/engine/security-v2/*` (SDK adaptado, relé de eventos dormido)
- `packages/domain/src/child-inventory.ts,` child-selection.ts
- `apps/server/src/engine/capabilities/child-bindings.ts` (reconciliador, dormido)
- `apps/server/src/engine/capabilities/registry.ts`

## Patchsets (uno por commit, test rojo → verde)

- PS1: contrato de paquete de capacidades: export { capabilities: CapabilityContract[], executors: Record<id, (input, ctx) => Promise<result>> } (documentarlo en docs/plano/CONTRATO-PAQUETE.md).
- PS2: cargador que registra contratos y ejecutores de los paquetes declarados (lista cerrada en config), verificando versión y digest de contrato con child-bindings.
- PS3: activación por empresa en el bundle (publicación existente).
- PS4: migrar ciberseguridad al contrato como primer caso; encender su relé de eventos.
- PS5: un paquete de ejemplo mínimo con un test de punta a punta.

## Aceptación

- Una capacidad de paquete se ejecuta por el runner con recibo en una empresa que la activó y no en otra.
- Suite verde.

## Prohibido en este aspecto

- Cargar código no declarado o desde URL.
- Credenciales en el repo.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A08.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
