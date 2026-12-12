# Plantilla obligatoria de biopsia (sustituir íntegramente)

## Metadatos
Agente, MT local, aspecto global, SHA código, rama trabajo, fecha, estado ENTREGADO_COMPLETO / ENTREGADO_PARCIAL, revisión del informe. No usar COMPLETO si hay cobertura material no evaluada.

## 1. Diagnóstico ejecutivo
Qué funciona por código, qué falta, qué falla, qué sobra. Máximo 250 palabras. Separar certeza e hipótesis. Señalar mínimo core si corresponde y P0/P1 primero.

## 2. Inventario y cobertura
Tabla ruta/símbolo, responsabilidad, evidencia fija con líneas, consumidor, estado. Indicar métodos de búsqueda, archivos inspeccionados, archivos detectados no leídos, motivos y límites. No inventar denominadores. Incluir composición y tests. Identificar fuentes normativas y discrepancias.

## 3. Anatomía y fisiología
Mapa real de flujo (texto/diagrama), entradas, salidas, autoridades, contratos, stores, workers, eventos, estados, transiciones y errores. Trazar al menos un recorrido de principio a fin si existe y contraprueba. Identificar corte exacto si se rompe.

## 4. Matriz B01–B20
Una fila por criterio: ID, estado, evidencia exacta, hallazgo(s), impacto, limitaciones. No aplicable con justificación; no evaluado con motivo. No dejar filas vacías.

## 5. Hallazgos detallados
ID BIO-NN-001 etc.; título; gravedad; tipo de acción; estado existencia/cableado/evidencia/legacy; obligación esperada y diseño fuente; comportamiento observado; código y líneas; consumidores directos/indirectos; escenario de reproducción o razonamiento verificable; impacto; hipótesis alternativas; solución propuesta sin patch; dependencias; criterio de aceptación; vínculo a otros aspectos. Agrupar hallazgos repetidos. Para bugs no reproducidos, marcar HIPOTESIS. Para código muerto candidato, documentar búsqueda negativa y riesgo de eliminación.

## 6. Jardinería quirúrgica del dominio
Tabla candidatos a conservar/refactorizar/retirar/renombrar: ruta/símbolo, consumidores, equivalente, motivo, efecto, precondiciones, pruebas de paridad. Incluir glosario concepto→nombres existentes→nombre propuesto y ambigüedades. No asumir legacy activo es removible.

## 7. Pruebas y observabilidad
Comandos realmente ejecutados, SHA, entorno, PASS/FAIL/SKIP/TODO/NOT_RUN, logs/enlaces y límites; pruebas existentes no ejecutadas; escenarios faltantes. Trazabilidad de una operación: IDs, logs, métricas, eventos, recibos y puntos ciegos. Proponer pruebas/sondas sin implementarlas.

## 8. Recap de lo_que_falta.md
Cruzar ítems pertinentes del inventario histórico: construido, parcial, ausente, desconectado, pendiente de configuración o certificación, desactualizado o no evaluado; evidencia. No copiar toda la lista ni usarla como única fuente.

## 9. Residuales priorizados y dependencias
Separar mínimo core, resto de implementación, cableado, configuración, migración, jardinería y certificación. Cada actuación con ID hallazgo, orden, alcance, dependencia, aceptación y riesgo. Decisiones founder solo cuando realmente necesarias. No convertir hipótesis en tareas obligatorias.

## 10. Cierre
Cobertura alcanzada, qué no se pudo inspeccionar, bloqueos y próximos pasos de campaña posterior. No declarar certificación global. Confirmar no cambios en código ni efectos reales.
