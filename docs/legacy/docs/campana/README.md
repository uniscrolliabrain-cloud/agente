# Handoff · Campaña del circuito operativo (Gates 2–8)

Fecha: 29-12-2026.
Rama: `freebuff/c7d90ef77e6d769267260382` (subida al remoto).
Commit inicial de la campaña: `569627dc5`.
Base: `main` `88526b202` (sin cambios en `origin/main` al preparar este handoff).
Informe técnico: [CIRCUITO-OPERATIVO.md](CIRCUITO-OPERATIVO.md).

No se tocó `Muse` ni `main` remoto. No hubo deploy, migración de producción, carga de datos
en producción ni rotación de secretos.

## Qué se ha hecho

La campaña de `docs/campana` de `Muse` se revisó y se descartó como rama de ejecución:
parte de `478150363` (atrasada) y no toca código. Se ejecutó la campaña corregida sobre `main`,
sin duplicar bus, memoria, proyectores ni runtime.

| Gate | Cambio | Archivos principales |
| --- | --- | --- |
| 2 Identidad | Empresa obligatoria del contexto; sin resolver el owner como empresa | `kernel/graph/views.ts`, `media-routes.ts`, `engine/routes.ts`, `engine/events/bus.ts` |
| 3 Atribución | Propuesta con causa tipada (conversación/hilo/run/evento); decisión guarda causa y aprobador; zona local centralizada | `packages/domain/src/operation-proposal.ts`, `authority/slow-proposals.ts`, `authority/gate.ts`, `app.ts`, `modelos-chat.ts`, `mail/service.ts`, `gift.ts`, `elia.ts` |
| 4 SOP de Slow | Catálogo Slow con capacidades y procedimientos v2 separados; la puerta resuelve SOP con versión, nombre y digest; cargador de procedimientos v2 | `authority/adapters.ts`, `authority/gate.ts`, `cognition/v2/slow.ts`, `cognition/v2/provider.ts`, `cognition/v2/response-edit-admission.ts`, `app.ts`, `scripts/cargar-procedimientos.ts` |
| 5 Recibos | Recibo de aceptación propio (`acceptanceReceiptId`) separado de la decisión; recibo de efecto tipado con `confirmed`/`failed`/`unknown`/`not_applicable`; solo confirma con evidencia positiva | `authority/gate.ts`, `authority/operations.ts`, `packages/domain/src/effect-receipt.ts` |
| 6 Memoria | Memoria `private` por defecto, sin fusionar almacenes; revocación del origen verificada | Sin cambios de política; pruebas |
| 7 Bus | Sin segundo bus ni segundo proyector; replay paginado por cursor verificado | Sin cambios; pruebas |
| 8 Integración | Pruebas adversariales de fronteras y pruebas focales de los gates | `tests/circuito-gates.test.ts` |

El script `scripts/cargar-procedimientos.ts` hace plan por defecto, escribe solo con `--confirmo`,
no sustituye versiones antiguas por una menor y valida que las capacidades estén en el bundle.
Las recetas v1 cargadas con `scripts/cargar-recetas.ts` siguen siendo SOP humanos; Slow no las propone.

## Evidencia ejecutada (29-12-2026)

- `npx --yes pnpm@11.19.0 typecheck` → **PASS** (incluye worker).
- Bloque focal: `tests/circuito-gates.test.ts`, `tests/kernel/slow.test.ts`, `tests/kernel/gate.test.ts`,
  `tests/mediateca.test.ts`, `tests/kernel/circuit.test.ts`, `tests/cognition-v2-durability.test.ts`,
  `tests/juntos.test.ts`, `tests/trans01-effect-receipt.test.ts`, `tests/actions.test.ts`
  → **63 PASS, 0 FAIL**. `tests/circuito-gates.test.ts` tiene 12 pruebas.
- Postgres local desechable (binarios embebidos, PostgreSQL 19, puerto 55432):
  - `tests/cognition-v2-rls.test.ts`, `tests/cognition-v2-rls-modules.test.ts`, `tests/transversal/rls.test.ts`
    → **4 PASS, 0 FAIL**.
  - `tests/cognition-v2-postgres.test.ts`, `tests/viva-c10-positive-slice.test.ts`, `tests/core-02/records-rls.test.ts`
    → **16 PASS, 0 FAIL**.

Los binarios embebidos de Postgres se usaron solo en `/tmp`, fuera del repositorio. Las pruebas de
Postgres se ejecutaron con `COGNITION_TEST_POSTGRES_URL` y `B01_RLS_FIXTURE_URL` apuntando a ese
Postgres local. Una prueba sintética no demuestra un proveedor real ni certifica producción.

## Qué falta

1. **Pull request y fusión a `main`**: la rama está subida; no se abrió PR ni se fusionó. Sigue el
   flujo de [Contribuir](../../../../CONTRIBUTING.md) y el estado de la antesala
   (`node scripts/antesala/interruptor.mjs`).
2. **Carga real de procedimientos v2 en producción**: no ejecutada. Requiere `DATABASE_URL` de
   producción y el sí del responsable. Primero plan; después `--confirmo`.
3. **RLS en producción**: las pruebas pasaron en local (PostgreSQL 19), pero el arranque con
   `MULTI_TENANT_SHARED=true` sigue bloqueado en `app.ts` y `runtime.ts`. Antes de activarlo hay que
   repetir `installCognitionRls`/`assertCognitionRls` en la base de producción (PostgreSQL 17) con el
   rol restringido real y tener autorización explícita del responsable. No se activó.
4. **Evidencia positiva de proveedores externos**: el recibo de efecto queda `unknown` cuando un
   efecto externo no trae prueba de vuelta (ID de proveedor, lectura posterior, recibo firmado). Falta
   conectar esa evidencia al circuito de operaciones. No se promete “exactly once”.
5. **Gates 9–12**: no tienen alcance aprobado. No se iniciaron ni activaron.
6. **Pruebas completas**: no se ejecutó la suite completa, ni E2E, ni navegador, ni proveedores
   externos reales.
7. **Bus**: los suscriptores genéricos en vivo no tienen ACK durable; la durabilidad sigue en
   `DurableEventSink` y los proyectores. No se presenta como entrega garantizada.
8. **Campaña de traducción/i18n**: es un encargo separado; no se inició.

## Cómo cargar un procedimiento v2 (cuando el responsable lo autorice)

Formato del archivo (uno o una lista de hasta 100):

```json
{
  "schemaVersion": 2,
  "id": "cierre-mensual",
  "version": 1,
  "name": "Cierre mensual",
  "steps": [
    { "id": "guardar", "capabilityId": "save_artifact", "input": { "title": "Cierre {{input.mes}}" }, "required": true }
  ]
}
```

```bash
# Solo enseña el plan: no cambia nada.
DATABASE_URL=… npx tsx scripts/cargar-procedimientos.ts --tenant <empresa> --file procedimiento.json

# Escribe (solo con autorización).
DATABASE_URL=… npx tsx scripts/cargar-procedimientos.ts --tenant <empresa> --file procedimiento.json --confirmo
```

Todas las capacidades del procedimiento deben estar en el bundle activo de la empresa. El script
falla si falta una capacidad o si se intenta bajar la versión.

## Qué quiero hacer cuando esta parte esté certificada y convertida en `main`

1. **Verificación posterior a la fusión**: confirmar el commit en `main`, ejecutar `typecheck` y las
   pruebas focales y de Postgres/RLS sobre ese commit exacto.
2. **Piloto de procedimientos v2**: cargar un procedimiento real en una empresa piloto con el
   responsable, en plan y con `--confirmo`, y comprobar que Slow lo ve en su catálogo, que una
   propuesta pasa por revisión humana y que quedan recibo de aceptación y recibo de efecto.
3. **Certificación RLS de producción**: ejecutar la migración/verificación con el rol restringido en
   la base de producción y llevar la evidencia al expediente. Solo entonces proponer un cambio
   pequeño y separado para retirar el bloqueo de `MULTI_TENANT_SHARED` si el responsable lo autoriza.
4. **Evidencia de proveedores externos**: conectar la prueba de vuelta de los proveedores (ID,
   lectura posterior o recibo firmado) al `effectReceipt` de operaciones, sin marcar `confirmed` sin
   prueba.
5. **Retirar fallbacks legacy**: primero demostrar que son inalcanzables; después borrarlos con una
   prueba que lo garantice.
6. **Abrir nuevos alcances con el responsable**: gates 9–12 y la campaña de traducción/i18n solo si
   hay encargo escrito y alcance aprobado.

## Cómo revisar esta rama

- Cambios totales frente a `main`: 21 archivos, +742 / −47.
- Archivos nuevos: `packages/domain/src/effect-receipt.ts`, `scripts/cargar-procedimientos.ts`,
  `tests/circuito-gates.test.ts`, `docs/legacy/docs/campana/CIRCUITO-OPERATIVO.md` y este README.
- Para revertir la rama no se necesita migración: los cambios de datos solo ocurren si se ejecuta el
  cargador con `--confirmo` en una base concreta.
