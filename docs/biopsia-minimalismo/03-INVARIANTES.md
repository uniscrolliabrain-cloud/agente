# Minimalismo arquitectónico y eficiencia computacional

Máxima capacidad funcional con mínima actividad computacional necesaria. Slow propone, Kernel valida, Runtime ejecuta, Fast comunica. No optimizar a costa de autoridad ni crear segundo runtime.

## Taxonomía de bugs
Funcional, latencia, redundancia, escalabilidad, carga prematura, consumo, complejidad accidental, acoplamiento, ciclo de vida, regresión. Cada defecto: ID, circuito, SHA/líneas, condición de activación, evidencia, coste medido o desconocido, propuesta, invariante protegida, test y estado.

## Invariante multitenant (prioridad estratégica)
El trabajo de una solicitud normal debe depender de los datos autorizados del tenant y operación solicitada, no del número de usuarios/tenants ajenos. El coste de índices y contención compartida no es estrictamente constante: medir ambos por separado. Prohibir recorridos globales en rutas tenant normales salvo caso explícito justificado y acotado. H25: consultar membresías por tenant indexado y usuarios correspondientes mediante join/lote; paginar y proyectar campos; no ampliar visibilidad. Revalidación de autoridad intacta. Probar 1/10/100/1000 tenants sintéticos con carga constante del tenant objetivo y luego concurrencia creciente; comparar queries, filas leídas, p50/p95 y pool. No usar usuarios reales para carga. Test de aislamiento y revocación concurrente obligatorio.

## Presupuestos candidatos, no SLA certificados
Shell caliente neutro <=500 ms, recuperación sesión <=300 ms, primera interacción útil <=1 s, API fría con dependencias disponibles <=5 s. JS inicial gzip <=150 KB, CSS <=30 KB. Una petición en vuelo por recurso/sesión; cancelar al cambiar tenant, backoff con error, suspender sondeos innecesarios. Cargar capacidades no utilizadas bajo demanda; no mostrar datos privados antes de autoridad. Baseline reproducible, hardware/red/tenant/dataset documentados; p50/p95/p99 y errores. No aceptar mejora cosmética que oculte bloqueo real.

## Biopsia permanente
Auditar SQL N+1, bucles globales, llamadas redundantes, sondeos/workers, RAG/contextos, inferencias LLM evitables, imports/estilos/assets, arranque/migraciones, estructuras duplicadas, legacy muerto, concurrencia segura, costes por tenant. Construcción -> convergencia -> biopsia -> minimalización -> optimización -> certificación -> vigilancia. Integrar presupuesto de regresión en Observatorio y CI tras validar baseline. No inventar métricas.