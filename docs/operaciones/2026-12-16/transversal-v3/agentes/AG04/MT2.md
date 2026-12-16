# AG04 — MT2
- Implementación: 030fb470. Store.transaction, bloqueo de fila, CAS, recibos append-only por API, scope tenant/actor/thread, afterCommit y RLS para Postgres compartido.
- Tests: 9a249be7. Casos principales sin TODO; rollback, lectura tras reconstrucción del servicio, latencia y concurrencia Postgres condicionada.
- Todos los controles ejecutables: NOT_RUN por limitación del entorno y autorización expresa del fundador. No hay latencia medida ni PASS certificado.
- MT3: revisar colisiones de idempotencia, stale sin materializar fila, revalidación de autoridad, esquema RLS bajo rol restringido, pérdida de evento postcommit y recuperación tras reinicio real. El hook existente registra fallos de emisión pero no garantiza entrega durable. No afirmar lo contrario.
- No se ha cableado el módulo ni modificado main o contratos congelados.
