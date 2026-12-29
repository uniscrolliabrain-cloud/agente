# Gate 12 — Operación, coste y escala: endurecimiento condicionado

Campaña: cerrar el circuito, extensión posterior. Simulación documental en `Muse`; nada construido.
No es prerrequisito automático para el circuito interno. Se activa por decisión de producto/capacidad.

## Diagnóstico que debe revalidarse

La auditoría señaló contadores de coste fragmentados, reserva concurrente insuficiente, voz/cara/STT fuera de presupuesto, despliegues sin drenaje, backups y alarmas, workers con lotes grandes y señales de incertidumbre que no llegan a UI. Son hipótesis de auditoría que Freebuf debe revalidar contra el commit que ejecute; no copiar como hechos sin inspección.

## Dependencias que corrigen el orden

- Base durable del Gate 7 antes de receipts y memorias (Gates 5 y 6).
- Receipt de efecto del Gate 5 antes de aprendizaje/proyección que afirme resultados.
- La política de aprobación por riesgo, si se propone, solo después de disponer de evidencia de efecto y recuperación (Gates 5 y 7). No relajar ahora la aprobación humana de propuestas Slow.
- Identidad/locale debe estar separado de idioma de navegador; la traducción no cambia permisos ni tenant.

## Contrato de endurecimiento

1. **Coste:** reserva atómica previa a llamadas concurrentes; límites por actor/empresa según el modelo operativo real; contabilizar LLM, voz, imagen, vídeo, STT/TTS, embeddings y proveedores. Si el contador falla, no permitir gasto sin límite. No sumar dos contadores incompatibles sin reconciliar su semántica.
2. **Despliegue:** health checks profundos, drenaje, workers reanudables, rollback de aplicación y compatibilidad de esquema. No desplegar migraciones irreversibles en el mismo paso que el binario.
3. **Backup:** copia externa cifrada, política de claves separada, hashes y restauración ensayada; alerta fuera del servidor. Nunca considerar un backup en el mismo disco como recuperación.
4. **Workers:** backpressure, límites por lote, fairness cuando existan varios tenants, cron con zona horaria explícita y registro de atrasos. No introducir complejidad multi-tenant si el despliegue actual es de un solo tenant.
5. **Incertidumbre:** superficies visibles para unknown, baja confianza, dead-letter y tareas vencidas; cada una con owner y siguiente acción.
6. **Observabilidad:** correlación de entrada a efecto, métricas de lag, coste, retries, claims y receipts; alertas accionables.
7. **Aprobación por riesgo:** solo como propuesta separada, con matriz de riesgo por operación, reversibilidad, impacto externo, exposición de datos, cuantía y autoridad. Lectura/borrador no se convierten automáticamente en autoaprobados. Dinero, envío externo, borrado y acciones irreversibles mantienen aprobación humana salvo autorización expresa.

## Puertas de aceptación

- Carga concurrente contra presupuesto: no se supera el límite por carrera.
- Despliegue durante ejecución: drenaje o reanudación sin pérdida/duplicado.
- Restaurar backup en entorno limpio y verificar receipts, proyecciones y cursores.
- Matar worker/servidor: alerta externa y recuperación observable.
- Unknown y dead-letter visibles con responsable.
- Si se activa política de riesgo, pruebas adversariales por cada clase y rollback inmediato.

## Alcance empresarial

El despliegue y el modelo de tenant deben reflejar la decisión real de Alfonso. La campaña no presupone abrir una plataforma multiempresa ni activar billing/ventas. El soporte multi-tenant, reparto justo y aislamiento entre clientes solo se implementa cuando exista una decisión explícita de producto y un caso operativo verificable.

**Cierre:** operación robusta demostrada para el alcance activado, sin introducir una plataforma más compleja que la necesidad real.
