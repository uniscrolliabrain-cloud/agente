# B01 MT11 · CORE03 · R16: recuperación durable con scope físico

Fecha 2026-12-10. Base c9d748c9 (PR #61, R04 verde 48587118312).
Rama apilada para no reescribir actions.ts desde main ni perder el fence.
PR contra plano/b01-settlement-fence; no merge.

## Evidencia
TaskWorker.dueTasks/inRowTenant ya usa scanByStatusWithTenant, valida
tenant físico vs task.tenantId y restaura scope. ActionService.reconcileDispatchIntents
todavía usa scanByStatus (peel elimina prefijo). La lectura y CAS pueden
resolver owner a su empresa primaria. El fence de intento R04 evita varios
casos de pisado, pero no recupera correctamente el secundario.
AgentService.maintain repite el patrón en expiración de acciones,
publicación de estados, monitores, ideas y mantenimiento de memoria.
No se afirma que todas esas rutas fallen: requieren caracterización propia.

## Prueba candidata
tests/core-03/recovery-tenant-scope.test.ts con PGlite, TenantScopedStore,
ActionService y reconciliador real. Mismo actor/ID/hash en A y B,
lease activo A y vencido B; tercer intent con tenant declarado discordante.
La recuperación debe tocar solo B válida, dejar A y fila dudosa intactas,
ser idempotente y nunca llamar al proveedor. Se espera rojo por falta
de scope, aún no observado. Después, reutilizar scanByStatusWithTenant,
scope de fila comprobado y fence R04; no emitir principal de ejecución.
Distinguir recuperación local de efectos y autoridad para nuevos efectos.

## CORE02 P0 E: evidencia PG17 real
Workflow 48588843475, job 149302778825, SHA 6bd64174: 7 subcasos,
2 pass, 5 fail (más agrupador). Sin scope y ausencia de fuga pasan.
Backfill, lectura propia, escritura propia, wiring y ownership fallan.
CI general 48588842958: 1553 pass, 0 fail, 26 skip, 5 TODO.
No es un fallo de PGlite: PG17 restringido lo demuestra.
Mantener guard shared/V2, decisión de despliegue y migración pendiente.
No activar flag ni migrar datos. RLS de Cognition V2 no sustituye records.

## Matriz de CORE03 (asignaciones provisionales)
R03 no cooperativo: A07/B08/B09, deadline en adaptador, probar aislamiento.
R04 scheduler: B10, separar descubrimiento y ejecución sin nueva cola.
R09 cuotas: CORE02 T10/B10, reserva atómica y reparto justo.
R12 runMeta: investigar rollback/slot en worker; B01/B10.
R13/R14 retry_safe/claims: A05/A07/B08, no reenvío sin evidencia.
R16 mantenimiento: prueba específica de conciliación en esta rama;
resto de loops y SQL de arranque pendientes.
R17 evento SOP antes de checkpoint: A03/A07, outbox causal.
R19 cancelación en vuelo: A05/A07/A06, resultado incierto explícito.
R20 reset DLQ: A07/B10, vincular intento y tarea original.
R22 publicación task.created/run-event: A03/A05, no duplicar bus/outbox.
P1 F adaptadores gobernados: A07/A08/B08/B09.
PG concurrencia y crash real: B11/B10; laboratorio CORE02 reutilizable.
Asignación no es cierre. R05 fence de admisión por empresa sigue pendiente.
No merge/deploy. No changes production; test-first.
