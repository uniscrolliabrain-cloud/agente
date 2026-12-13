# 06 — Indicadores, matemática y capacidad predictiva

El valor de ORACLE no depende de usar un LLM para todo. Un LLM puede descubrir y proponer patrones; un algoritmo determinista puede calcularlos de manera barata, reproducible y verificable. Distinguir extracción semántica, cómputo, inferencia, decisión y acción.

## Contrato conceptual de indicador
indicatorId, revision, label, definition, unit, numerator, denominator, population, geography, sector, timeWindow, event/observation time, currency/baseYear, normalization, source revisions, method revision, missingness, coverage, sample band, uncertainty, quality, purpose, scope, license, refresh policy. Cada valor contiene digest y referencias autorizadas. Diferenciar cantidad, tasa, stock, flujo, índice, valor nominal/real y porcentaje. Un KPI es una métrica ligada a objetivo, no cualquier cifra.

Familias: tiempo de ciclo, coste por resultado, conversión y retención, calidad y retrabajo, latencia, tasa de excepción, cobertura de automatización, utilización de recursos, márgenes y capacidad; indicadores externos de demanda, empleo, inflación, energía y tecnología. Nunca inferir productividad o valor de una persona a partir de una métrica parcial. Los indicadores internos permanecen privados salvo gate de transferencia; métricas de cohortes respetan supresión y composición de divulgaciones.

## Métodos y evidencias
- Descriptivos: conteos autorizados, cuantiles, tasas y tendencias con denominador; no usar media como única medida.
- Comparativos: cohortes comparables, ajuste por sector/tamaño/estacionalidad; no sumar divisas ni periodos incompatibles.
- Diagnósticos: contribuciones, cuellos de botella, análisis de excepciones; correlación no implica causalidad.
- Predictivos: baselines simples antes de modelos complejos, backtests temporales, validación out-of-sample, incertidumbre calibrada, deriva y coste.
- Generativos y combinatorios: componer capacidades y patrones, estimar restricciones y simular hipótesis; no confundir simulación con resultado.
- Optimización: objetivo y restricciones definidos, función de coste y alternativa humana. Separar calidad, beneficio, riesgo y privacidad; no maximizar un KPI en perjuicio de otros.

## Nacimiento de un algoritmo
Caso privado autorizado → patrón generalizado → hipótesis computable → contrato → función o máquina de estados → fixtures sintéticos y contraejemplos → benchmark → revisión → propuesta a catálogo → habilitación explícita del runtime. Versionar dependencia, configuración, input, output, coste, seed si aplica y evidencia. Conservar baseline previa. Un algoritmo descubierto no es automáticamente correcto, ejecutable ni disponible comercialmente.

Ejemplo: priorización de solicitudes de presupuesto mediante urgencia declarada, antigüedad y capacidad disponible. Comparar regla FIFO con heurística; medir tiempos y excepciones en datos sintéticos, luego evaluación privada autorizada. Publicar método genérico si pasa el gate; nunca el historial ni identificadores. Casos inciertos se escalan al humano.

## Forecast y escenarios
Separar descripción, proyección condicional y predicción probabilística. Indicar horizonte, supuestos, rango y fecha de corte. No prometer exactitud ni recomendar inversiones, contrataciones o decisiones sensibles sin contexto y control humano. Prohibir look-ahead bias al usar series revisadas. Medir mejora frente a baseline, coste por análisis, falsos positivos y utilidad; fijar umbrales con datos y revisión, no cifras inventadas. La predicción prepara conocimiento; no concede permiso para actuar.

