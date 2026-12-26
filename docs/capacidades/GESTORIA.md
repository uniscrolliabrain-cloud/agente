# Capacidades de gestoría (paquete C8 `agntia-gestoria`)

El repositorio hijo `agntia-gestoria` (rama local `feat/gestoria-verifactu-sops`)
expone **167 capacidades** de lectura y cálculo para autónomos y pymes: 90 propias
(VeriFactu, fiscal, facturación y cobros, contabilidad, laboral, legal, empresa) y
77 de Odoo Community 19 (63 requieren conexión Odoo validada y fallan cerradas con
HTTP 424 si el adaptador no puede leer el modelo).

## Piezas en este repositorio

| Pieza | Ruta |
|---|---|
| Paquete nativo C8 (manifiesto + 167 ejecutores) | `apps/server/src/engine/capabilities/gestoria-package.ts` |
| Catálogo generado desde gestoría | `apps/server/src/engine/capabilities/gestoria-catalog.generated.ts` |
| Instalador nativo registrado | `apps/server/src/capability-installations.ts` (`agntia-gestoria`) |
| 22 recetas deterministas (capacidad + guardar) | `clientes/agntia/sops/gestoria.ts` |
| Pin del paquete | `scripts/pin-gestoria.ts` |
| Pruebas unitarias y de circuito gobernado | `tests/capacidades/gestoria-package.test.ts`, `tests/capacidades/gestoria-vertical.test.ts` |

Las recetas no usan modelo: ejecutan una capacidad y guardan la propuesta. No emiten
facturas, no firman, no presentan modelos, no cobran, no escriben en Odoo ni en la
base. Cada respuesta de gestoría lleva `flags` a `false` y el paquete rechaza
cualquier respuesta con un efecto activado.

## Activación (configuración confiable del host)

1. Imprime el pin:

   ```sh
   pnpm exec tsx scripts/pin-gestoria.ts
   ```

2. Añádelo a `CAPABILITY_PACKAGE_PINS` (paquete `agntia-gestoria` 1.0.0, sin
   `artifactDigest` porque el instalador es nativo).
3. Define `GESTORIA_URL` y `GESTORIA_CAPABILITY_BINDINGS_JSON`:

   ```json
   {"<tenantId>":{"companyId":"<32 hex>","serviceActorId":"<viewer>","token":"<token viewer>"}}
   ```

   El token debe ser de una credencial `viewer` con **una sola empresa**, igual a
   `companyId`. El paquete comprueba `/api/status` antes de cada ejecución. Ni el
   tenant ni la empresa salen de la entrada del modelo. Si falta el vínculo del
   tenant, la ejecución falla con `GESTORIA_COMPANY_BINDING_REQUIRED` sin hacer red.
4. En modo gobernado (`TENANT_CAPABILITY_BUNDLES=required`,
   `CAPABILITY_RUNNER_PROFILE=governed_v2`), añade los ids de capacidad al bundle de
   la empresa y a `allowedTools` del rol ejecutor.

## Ámbitos

- `gestoria.*`: cálculo y lectura local de gestoría; `GET /api/status` + `POST /api/companies/{cid}/capabilities/{id}/run`.
- `odoo.*`: módulos locales de Odoo 19 (catálogo de 674 módulos) o lecturas con el
  adaptador Odoo; las no soportadas devuelven 424 `capability_unavailable`.
- VeriFactu: huella y QR conforme a la AEAT; las tres huellas oficiales se
  comprueban en gestoría y en la prueba real de extremo a extremo. Nada se envía a
  la AEAT.

## Estado

Trabajo local sin commit ni fusión. La rama `agente` es `feat/gestoria-sops` sobre
`origin/antesala` (`73eb648c6`). La rama de gestoría es `feat/gestoria-verifactu-sops`
sobre `origin/campaign/gestoria-capability-convergence` (`afde74c`).
