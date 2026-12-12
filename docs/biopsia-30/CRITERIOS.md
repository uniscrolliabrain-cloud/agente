# Matriz obligatoria: veinte criterios en cada una de las treinta biopsias

No delegar jardinería a un agente separado. Cada MT aplica B01–B20 a su dominio completo. Un criterio no aplicable exige explicación concreta; un criterio no evaluado se marca NO_EVALUADO con motivo y alcance. No rellenar por cumplir.

| ID | Dimensión | Exigencia |
|---|---|---|
| B01 | Existencia | Encontrar implementación efectiva; distinguir declaración, contrato, fixture, mock, documento y código ejecutable. |
| B02 | Completitud | Descomponer obligaciones del mecanismo en casos y verificar cuáles están presentes, incompletos o ausentes. |
| B03 | Anatomía | Inventario de rutas, símbolos, modelos, stores, APIs, registries, workers, flags y tests con referencias exactas. |
| B04 | Fisiología | Reconstruir flujo real de ejecución, estados, entradas, salidas, errores y efectos, no el flujo ideal. |
| B05 | Cableado | Seguir composición productiva, llamadas, consumidores, registros dinámicos, eventos y dependencias de ida/vuelta. |
| B06 | Patología | Encontrar bugs reproducibles, condiciones límite, fallos lógicos, carreras, errores de estados y resultados falsos. |
| B07 | Código muerto | Buscar todas las vías de consumo: imports, exports, dynamic imports, registry, rutas, config, scripts, eventos, reflexión y tests. Ausencia de import no prueba muerte. |
| B08 | Legacy | Distinguir legacy activo necesario, activo redundante, fallback, inactivo y desconocido; aportar sustituto y paridad antes de retirar. |
| B09 | Redundancia | Comparar implementaciones, stores, autoridades, adaptadores, schemas y rutas; distinguir duplicación perjudicial de separación deliberada. |
| B10 | Léxico | Detectar sinónimos, polisemia, colisiones, nombres históricos, IDs ambiguos y conceptos duplicados; proponer vocabulario canónico sin renombrar. |
| B11 | Semántica y contratos | Verificar shapes, tipos, versiones, invariantes, unidades, valores nulos, error/outcome y compatibilidad entre productores/consumidores. |
| B12 | Seguridad y aislamiento | Examinar tenant, owner, actor, rol, PDP, confianza, revocación, datos sensibles, permisos, egress y fail-closed. |
| B13 | Durabilidad y concurrencia | Analizar transacciones, CAS, locks, idempotencia, replay, cancelación, recuperación, fencing, leases y estados inciertos cuando aplique. |
| B14 | Eficiencia | Identificar complejidad algorítmica, IO, fan-out, N+1, cachés, presupuestos, latencia y recursos; separar medición de hipótesis. |
| B15 | Simplificación | Proponer reducción segura de complejidad, capas, duplicación y refactoring con precondiciones y riesgos; no modificar código. |
| B16 | Pruebas | Localizar pruebas reales, cobertura de casos, mocks, fixtures, TODO, skips, falsos positivos; ejecutar focales solo si disponible y seguro. |
| B17 | Observabilidad | Rastrear eventos, trazas, logs, métricas, IDs causales, diagnósticos y puntos ciegos; indicar dónde y cómo medir. |
| B18 | Dependencias | Analizar upstream/downstream, transversales, impacto de retirada, compatibilidad, flags y contratos compartidos. |
| B19 | Fidelidad al diseño | Contrastar con diseño original vigente, decisiones founder y arquitectura canónica; distinguir diseño histórico sustituido de obligación actual. |
| B20 | Residuales | Distinguir construcción faltante, corrección, cableado, configuración, migración, certificación y jardinería; especificar actuación, prioridad, dependencias y aceptación. |

## Estados independientes
**Existencia:** AUSENTE, PARCIAL, IMPLEMENTADO, DESCONOCIDO. **Cableado:** PRODUCTIVO_EN_CODIGO, DESCONEXION_CONFIRMADA, SOLO_FIXTURE, CONSUMIDOR_NO_LOCALIZADO, DESCONOCIDO. Productivo en código no significa desplegado. **Evidencia:** ESTATICA_VERIFICADA, PRUEBA_EJECUTADA_PASS, PRUEBA_EJECUTADA_FAIL, PRUEBA_EXISTENTE_NO_EJECUTADA, HIPOTESIS, NO_EVALUADO. **Legado:** NO_LEGACY, LEGACY_ACTIVO_NECESARIO, LEGACY_ACTIVO_REDUNDANTE, FALLBACK, INACTIVO_PROBADO, CANDIDATO_MUERTO, DESCONOCIDO. **Acción:** CONSTRUIR, CORREGIR, CONECTAR, CONFIGURAR, MIGRAR, REFACTORIZAR, RETIRAR_CANDIDATO, CERTIFICAR, CONSERVAR, DECISION_FOUNDER.

No tratar una prueba pendiente como una funcionalidad ausente. No afirmar código muerto sin búsqueda de consumidores indirectos. No retirar legacy activo necesario hasta sustitución y paridad. No sumar criterios para fabricar porcentajes de completitud; solo métricas con denominador y método explícitos.

## Gravedad
P0: bloqueo real de core, fuga de autoridad/datos o riesgo de corrupción/efecto duplicado. P1: carencia operativa importante o defecto reproducible. P2: deuda con impacto demostrado. P3: limpieza o mejora de baja urgencia. Separar prioridad del founder de gravedad técnica. Cada hallazgo incluye impacto, probabilidad/evidencia, precondiciones y aceptación.
