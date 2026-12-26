# AG10 Ventas — handoff de convergencia
Estado: implementación parcial, NO_GO para activación productiva.
Ramas: campaign/install-ag10-ventas en ambos repositorios.
Hijo: 8d75c4d65776b162df916e4875f2e9613c2dffc7 (SDK, CPQ, tests).
Padre: 94c79396518130223f036c67e5757b23facc07f1 (adaptador, tests).
## Contrato
sales.quote.calculate, @agntia-ventas/sales 0.1.0, CapabilityPackage V1.
El input aprobado contiene requestRef, revision, snapshotDigest. El host resuelve el snapshot autorizado por tenant/actor; el SDK exporta calculate(raw). No se permite envío, firma, cobro ni descuento global sin política fiscal explícita.
## Montaje pendiente (no activar hasta completar)
1. Checkout del SHA del hijo; pnpm install --frozen-lockfile; pnpm run check.
2. node integration/agente-module/pack-service.mjs <directorio nuevo>.
3. Verificar los tres tarballs, procedencia, hashes y consumidor aislado. Incorporar dependencias y lockfile del padre mediante su proceso de vendorización, no manualmente ni con referencias flotantes.
4. Composición estática: importar calculate del SDK compilado, crear createSalesCapabilityPackage(host,{calculate}), suministrar pin de manifiesto y verificación independiente del artefacto a installCapabilityPackages. El host debe resolver la revisión empresarial canónica y comprobar vigencia y autoridad; no utilizar el fixture como proveedor.
5. Activar contrato en bundle de tenant únicamente tras aprobación. Ejecutar mediante CapabilityRunner.runWithResult con expectedContractDigest y beforeDispatch que revalide la revisión. Proyectar exclusivamente el receipt confirmado a Fast.
6. pnpm exec tsx --test apps/server/src/engine/capabilities/sales-package.test.ts; pnpm typecheck. Añadir y ejecutar vertical real con store CAS, PDP, aprobación vinculada, repetición y revocación. Probar restauración sin activar proveedores.
## Evidencia y límites
Los commits son reales por API GitHub; los tests nuevos no fueron ejecutados. No se generaron tarballs, lockfile ni wiring de producción. No se verificó receipt durable de esta vertical. No se ha modificado main ni desplegado. La prueba de paquete usa SDK simulado y no acredita ejecución real. La operación requiere aprobación incluso siendo cálculo puro, para obtener claim y receipt del runner.
