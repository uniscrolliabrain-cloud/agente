# AG1 · Cierre 1/3 — entrega parcial para convergencia
Base main d5cb375c. Se reúnen dos candidatos previamente certificados: B01 328bdf5e (CI 48771610757, PG RLS 48771610661) y A06 PS01 7ac48588 (CI success). Sus cambios no colisionan. Se conserva el ledger de Codex sin modificaciones. El SHA conjunto requiere CI propia.
## Entregado
- R12: liberar slot y lease propio si no se persiste runMeta antes de dispatch.
- S23: limpieza de referencias de aprobación/entrada en cancelación con efecto incierto.
- A06: digest de solicitud original y rechazo de replay incompatible, incluido conflicto concurrente.
- Matriz histórica de B01 y tests originales de ambos candidatos.
## Pendientes de convergencia (no certificados)
- B01: residual matrix no cerrada; verificar restauración de estados scheduled/waiting_approval y carreras de estado JSONB; regresión específica con DB real.
- C4: esquema existente; validación autorizada de referencias y target, registro durable y productor Slow (AG2).
- C5: AuthorityPort existente; implementar/montar fachada delegada, vinculación principal/contexto, admisión durable, revisión exacta y revocación. No afirmar que está operativa.
- C6/A06: revisión genérica, recibos canónicos y reconciliación; revisar compatibilidad de claves históricas sin requestDigest (409 fail closed, nunca crear un segundo efecto).
- C7/A07: adapters gobernados, outputs, checkpoint/receipt, disparadores F2. Dependencias AG3/AG4.
- A13: observer dedup y montaje de PatternDraftStore/publicación con dos aprobaciones.
- B05: objetivo/revisión/admisión, agenda, programación, proyecciones y evidencia.
- B11: convergencia global tras carriles y A22; ningún despliegue autorizado.
## Decisión de ejecución
Founder pide cerrar en tres macroturnos y dejar pendientes para después. Cierre 1 se entrega como candidato parcial, no como certificación de C4/C5. Cierre 2 puede trabajar en paralelo con contratos existentes sin saltar fences. Cierre 3 consolidará el handoff. No se modifican ramas ajenas ni se levanta protección.
