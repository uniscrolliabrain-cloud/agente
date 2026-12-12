# Plantilla de informe anatómico

Metadatos: agente, MT, aspecto global, fecha, rama de notas, refs/SHAs estudiados, estado ENTREGADO_COMPLETO o ENTREGADO_PARCIAL. No usar completo si hay cobertura material no evaluada.

## 1. Diagnóstico ejecutivo
Qué existe, qué falta, qué falla, qué sobra y qué patrimonio puede recuperarse. Separar certeza e hipótesis.
## 2. Cobertura de ramas e historia
Inventario de refs observadas, grupos de SHAs duplicados, ramas/commits consultados, rutas, renombres, eliminaciones y límites. Métodos de búsqueda; identificar brechas. No afirmar exhaustividad si API o permisos limitan cobertura.
## 3. Anatomía y fisiología
Tabla ruta/símbolo/responsabilidad/versión/consumidores y mapa de flujo real. Entradas, salidas, estados, contratos, errores, dependencias. Comparar variantes históricas con actuales.
## 4. Matriz B01–B20
Cada criterio: evidencia fija, hallazgos, impacto, límite o justificación de no aplicabilidad. No evaluar tests, scripts, workflows, configuración ni documentación.
## 5. Hallazgos
BIO-NN-001 etc.; título, gravedad, clasificación, conducta esperada/observada, rama, SHA, ruta, líneas, consumidores, contraejemplo lógico, certeza, impacto, propuesta y dependencias. No afirmar reproducción ejecutada: análisis estático.
## 6. Patrimonio recuperable
Tabla implementación/símbolo, rama y SHA fuente, ruta histórica, equivalente actual, utilidad concreta, diferencias, dependencias, riesgos y evidencia de pérdida/eliminación si existe. Separar candidato de recuperación de duplicación inútil.
## 7. Jardinería y léxico
Candidatos a conservar, consolidar, simplificar, retirar o renombrar; evidencia, consumidores, equivalencias y riesgos. Glosario de conceptos y nombres conflictivos. No aplicar cambios.
## 8. Observabilidad y verificabilidad del código
Instrumentación, puntos ciegos, invariantes, pre/postcondiciones y escenarios derivados del código para diseñar después pruebas y certificación. No inspeccionar ni ejecutar tests.
## 9. Residuales priorizados
Construcción, corrección, conexión, recuperación, consolidación y refactoring; separar certeza de hipótesis. Referencias cruzadas a otras biopsias. Sin rediseñar ni imponer prioridades al founder.
## 10. Cierre
Cobertura, limitaciones, patrimonio encontrado, archivos/refs pendientes de lectura y confirmación de cero cambios de código. Sin certificado global.