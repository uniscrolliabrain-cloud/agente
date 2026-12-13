# Veinte criterios transversales

Aplicar todos en cada biopsia. Alcance exclusivo: snapshot main V2. Patrimonio recuperable significa código presente pero desconectado; arqueología excluida. Cada ausencia de evidencia o no aplicabilidad exige motivo. B16 conserva la dimensión de verificabilidad sin auditar tests, conforme a la exclusión expresa del founder.

| ID | Dimensión | Exigencia |
|---|---|---|
| B01 | Existencia | Localizar implementación de código real, distinguir declaraciones, stubs, mocks y mecanismos ejecutables. |
| B02 | Completitud | Determinar obligaciones implementadas, parciales, ausentes o recuperables. |
| B03 | Anatomía | Inventariar archivos fuente, símbolos, modelos, stores, APIs y relaciones. |
| B04 | Fisiología | Reconstruir comportamiento real, estados, entradas, salidas y errores leyendo código. |
| B05 | Cableado | Seguir composición en código, consumidores directos, dinámicos y eventos. |
| B06 | Patología | Detectar bugs, carreras, contradicciones, estados imposibles y errores lógicos por análisis del código; indicar certeza. |
| B07 | Código muerto | Buscar referencias directas e indirectas y variantes presentes en main; no confundir falta de uso con inutilidad. |
| B08 | Legacy | Distinguir legacy necesario, redundante, fallback, abandonado y recuperable; no retirar nada. |
| B09 | Redundancia | Comparar mecanismos, responsabilidades, stores, contratos y variantes en main. |
| B10 | Léxico | Detectar sinónimos, polisemia, colisiones y nomenclatura incoherente. |
| B11 | Semántica y contratos | Contrastar tipos, shapes, estados, unidades, versiones y expectativas entre consumidores. |
| B12 | Seguridad y aislamiento | Examinar autoridad, tenant, actor, permisos y fronteras de confianza en código. |
| B13 | Durabilidad y concurrencia | Analizar CAS, transacciones, locks, idempotencia, replay, cancelación y recuperación. |
| B14 | Eficiencia | Identificar complejidad, fan-out, IO, cachés y consumo potencial mediante análisis estático; no ejecutar benchmarks. |
| B15 | Simplificación | Proponer refactoring y reducción de complejidad con riesgos y dependencias, sin aplicar cambios. |
| B16 | Verificabilidad del código | Identificar invariantes, precondiciones, postcondiciones y rutas de error inferibles del código. No inspeccionar, escribir ni ejecutar tests; dejar criterios verificables para la fase posterior. |
| B17 | Observabilidad | Examinar instrumentación existente en código, IDs causales, logs, eventos y puntos ciegos. |
| B18 | Dependencias | Rastrear upstream/downstream e impacto de recuperar, consolidar o retirar variantes. |
| B19 | Fidelidad | Contrastar semántica e intención del diseño cuando se conozcan; documentación solo referencia puntual, nunca objeto de auditoría. |
| B20 | Residuales y patrimonio recuperable | Precisar qué falta, qué se puede recuperar, dónde está, cómo se relaciona con lo actual y qué riesgos existen; no implementar. |

## Clasificación independiente
Existencia: IMPLEMENTADO / PARCIAL / AUSENTE / DESCONOCIDO. Cableado: CONECTADO_EN_CODIGO / DESCONECTADO / CONSUMIDOR_NO_LOCALIZADO / DESCONOCIDO. Patrimonio: ACTUAL / LEGACY_ACTIVO / CANDIDATO_MUERTO / RECUPERABLE / VARIANTE / DESCONOCIDO. Evidencia: ESTATICA_VERIFICADA / HIPOTESIS / NO_EVALUADO. Acción propuesta: CONSERVAR / CONSTRUIR / CORREGIR / CONECTAR / RECUPERAR_CANDIDATO / CONSOLIDAR / REFACTORIZAR / RETIRAR_CANDIDATO. Ninguna clasificación implica certificación productiva.

Gravedad P0 bloqueo o riesgo grave, P1 defecto/carencia importante, P2 deuda demostrada, P3 mejora. Separar impacto de certeza. No declarar muerto un símbolo sin buscar llamadas dinámicas, registros, composición y consumidores en main. No fabricar porcentajes.