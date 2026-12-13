# Kernel, identidad y gobierno

El kernel conserva las invariantes del sistema y separa una propuesta de una operación autorizada. La autoridad no se deduce de la intención expresada por un modelo ni del nombre de un rol.

## Contrato de admisión

La identidad autenticada, tenant, pertenencia y rol efectivo se verifican en el servidor. Una propuesta declara objetivo tipado, entrada, evidencia, justificación, clave de idempotencia y rol ejecutor. La política y el contrato determinan denegación, revisión o admisión. La decisión debe vincularse a la versión exacta del objetivo y a la revisión correspondiente.

Para operaciones con efectos, la ejecución vuelve a verificar autoridad y estado antes de despachar. Una autorización antigua no permite ignorar revocaciones. Una aprobación no demuestra que se haya ejecutado un efecto.

## Invariantes

- Aislamiento por tenant y ámbito físico de persistencia.
- Deny-by-default y fail-closed ante contexto ausente, contrato inválido o política no disponible.
- Idempotencia y causalidad; preservar evidencia y distinguir replay de nueva operación.
- Revisión explícita cuando lo exige la política o el contrato.
- Cancelación, reconciliación y auditoría sin falsificar estados terminales.

La implementación está repartida entre `apps/server/src/kernel`, `engine/authority`, `engine/authz`, `tenant-principal.ts` y `packages/domain/src/kernel-contracts.ts`. El montaje HTTP se realiza en `app.ts`. Los requisitos anteriores son invariantes de diseño; comprobar sus consumidores y pruebas exactas, incluidos casos adversos y dos tenants.
