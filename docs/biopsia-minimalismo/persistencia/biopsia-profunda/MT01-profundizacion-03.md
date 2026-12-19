# MT01 — Profundización 03
Base: c783baed391d7df8bb1568dbeaee0a914629a8f6. Solo diagnóstico estático. Rutas relativas a apps/server/src salvo indicación.

| ID | Prioridad | Evidencia | Diagnóstico |
|---|---|---|---|
| DB-049 | P0 | fly.toml:29,48; fly.worker.toml:19,24; Dockerfile CMD; index.ts:62-65 | API sin role explícito usa all y task worker habilitado; worker dedicado también habilitado. Posible ejecución redundante según overrides reales. |
| DB-050 | P0 | fly.toml:35,48; app.ts:139-201 | Cuatro persona tenants configurados y worker cognitivo embebido activado. Si MULTI_TENANT_SHARED=true los persona tenants se desactivan. No afirmar estado efectivo de Fly. |
| DB-051 | P0 | index.ts:157-179,265-268; actions-deferred.ts:112-158 | Cada segundo consulta hasta 1000 acciones completas y filtra vencimiento/estado en JS; callback devuelve deferred_dispatch_unwired. Puede dejar pendientes antiguos fuera del límite; intervalo sin guard de concurrencia propio. |
| DB-052 | P0 | engine/cognition/v2/storage.ts:105-132; app.ts:194-203; engine/events/sinks/store.ts:43-60 | CONFIRMADA doble escritura de evento completo para tenants habilitados, en records/system-events y cognition_v2_events; doble contador y locks de secuencia por tenant. Compatibilidad intencionada, no eliminar sin migración certificada. Actualiza DB-010. |
| DB-053 | P1 | engine/metrics/collector.ts:17-52; engine/service.ts:2485-2490 | Cada métrica UUID y fila; cada registro de uso emite dos métricas adicionales. summary trae 10000 filas y falla si alcanza tope. Retención global no acreditada. |
| DB-054 | P1 | engine/feedback/scoring.ts:19-35; engine/cognition/v2/context.ts:332,416 | Cada cálculo de multiplicadores lee hasta 5000 feedback completos del tenant, filtra actor y agrega en JS; truncamiento puede sesgar pesos. |
| DB-055 | P0 | engine/cognition/v2/storage.ts:161-210 | Adquisición de lease hace INSERT y UPDATE; release otro UPDATE; batch incluso ocioso abre transacción, lee cursor, watermark y evento anterior completo para verificar digest. Amplifica coste de 500ms. |
| DB-056 | P1 | engine/cognition/v2/storage.ts:185-250 | Una transacción por evento por consumidor; vuelve a recuperar evento anterior completo y crea recibo inbox por evento procesado aun si handler no genera proyección. Verificar número de consumidores y política de compactación. |
| DB-057 | P1 | engine/cognition/v2/delivery-recovery.ts:15-46 | Loop recovery adquiere lease, lee cursor y consulta actores vencidos; actualiza cursor incluso vacío y libera lease. Coste idle comprobado en código. |
| DB-058 | P1 | engine/cognition/v2/human-turns.ts:62-83; longitudinal/memory.ts:145-192; storage.ts:129-131 | Texto humano guardado en dos diarios y segmentado/copied a tabla longitudinal cuando módulo habilitado. Segmentos pueden compartir contenido con fuente, validar proporción física. |
| DB-059 | P1 | engine/cognition/v2/prompts.ts:175-201,226-239; context.ts:394-396 | Prompt envelope persiste texto y mensajes completos además de snapshot renderizado; contenido conversacional/contextual repetido entre turnos. Distinguir evidencia obligatoria de copia materializable; medir bytes. |
| DB-060 | P1 | engine/cognition/v2/human-turns.ts:86-151 | recentCompleted trae eventos y llama resolve, luego readCompletedResponse que llama resolve antes y después; múltiples consultas y autorizaciones por par histórico, N+1 multiplicativo. |
| DB-061 | P1 | engine/cognition/v2/attention.ts:56-79 | Atención crea snapshot nuevo, resuelve referencias de nuevo y relee snapshot antes de persistir vista; otra copia de metadatos y trabajo de verificación. |
| DB-062 | P1 | notifications-stream.ts:89-129; engine/notifications-stream.ts:38-64 | Dos implementaciones de SSE que son polling de Postgres cada 3s; versión principal recorre páginas de 200 y reinicia al agotar, reautoriza antes y después. Confirmar rutas montadas y coexistencia con hook HTTP. |
| DB-063 | P1 | auth.ts:41-79; app.ts:844,885-887 | Ruta opaca lee sesión, usuario y potencialmente sesión otra vez para tenant. Multiplica consultas por polling; verificar rama JWT vs opaca y conservar revocación. |
| DB-064 | P1 | auth.ts:28-51 | Sesión genera fila con TTL siete días; expiración rechaza lectura pero no borra fila en esta ruta. Buscar GC central antes de concluir ausencia. |
| DB-065 | P2 | backup.ts:118-135; fly*.toml | Backup local excluye explícitamente Postgres remoto; descarta hipótesis de que este backup sea exportación periódica de Supabase. Mensaje de recuperación todavía menciona Neon, obsoleto según fundador. |
| DB-066 | P1 | kernel/graph/store-store.ts:124-125,168-169,200-215,363-365 | Pensamiento, índice por turno y actualización del objeto turno generan varias escrituras; list sobrelee hasta 5x para excluir índices históricos. Medir tamaños y necesidad de proyecciones. |
| DB-067 | P1 | engine/business.ts:100,184 | Fallback de datos de negocio recupera colección completa con límite implícito; verificar rutas reales y cobertura. |
| DB-068 | P1 | engine/cognition/v2/runtime.ts:501-506 | Consulta de tipos para refs devuelve todas las revisiones de IDs seleccionados y filtra revisión exacta en JS. El coste crece con revisiones aunque refs acotadas. |

## Resultado acumulado
68 hallazgos candidatos numerados, no 68 defectos independientes certificados. DB-052 confirma DB-010 y DB-051 profundiza DB-044. No se ha medido producción; el deployment declarado no prueba variables efectivas, máquinas ni versión desplegada. No se ha modificado código, Fly ni Supabase. El MT01 permanece abierto.
