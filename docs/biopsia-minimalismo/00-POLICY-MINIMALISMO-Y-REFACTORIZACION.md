# POLICY — Minimalismo computacional y refactorización progresiva
Fecha: 19 diciembre 2026. Directriz de ingeniería transversal solicitada por el fundador. Aplicable a nuevas campañas y al saneamiento del código existente. Este documento no autoriza por sí solo cambios de código ni despliegues.

## 1. Propósito
Máxima capacidad funcional con mínima actividad computacional necesaria. Una funcionalidad que pasa sus tests pero multiplica consultas, consume recursos estando inactiva o degrada a otros tenants tiene un defecto de ingeniería. Tratar latencia, consumo, redundancia, acoplamiento, carga prematura y escalabilidad como bugs. No confundir minimalismo con pocas líneas de código: importa el trabajo efectivo durante la ejecución. Los sistemas profesionales también tienen regresiones; la diferencia es detectarlas, medirlas y controlarlas sistemáticamente.

## 2. Cinco dimensiones
- Computacional: ejecutar solo operaciones necesarias, acotadas y proporcionales a la petición.
- Persistencia: recuperar y escribir solo datos pertinentes; evitar escaneos, duplicación y reescrituras masivas.
- Temporal: activar servicios, consultas y procesos cuando se necesitan; evitar trabajo permanente sin consumidor.
- Arquitectónica: eliminar capas redundantes, dependencias y duplicidades; reutilizar contratos e infraestructura cuando sean adecuados.
- Cognitiva: no invocar un LLM, RAG, harness o circuito cognitivo cuando basta código convencional o una llamada directa.

## 3. Ciclo obligatorio de desarrollo
1. Diseñar la funcionalidad: contrato, alcance, consumidores, camino crítico, dependencias y comportamiento inactivo.
2. **Definir su presupuesto computacional antes de implementar:** consultas y filas, bytes, CPU, memoria, I/O, llamadas externas/LLM, tokens, concurrencia, tiempos y coste. Establecer límites y condiciones de carga verificables; no inventar cifras universales.
3. Reutilizar infraestructura existente: comprobar código vivo, contratos y coste real; no reutilizar por obligación un circuito inadecuado ni duplicar uno sano.
4. Implementar la solución mínima, con límites explícitos y aislamiento.
5. Verificar funcionamiento y seguridad: pruebas funcionales, autorización, revocación, multitenancy, idempotencia, auditoría, consistencia y recuperación según contrato.
6. **Verificar coste y escalabilidad:** comparar baseline y candidato con datos equivalentes, medir caminos frío/caliente, activo/inactivo y concurrencia; detectar regresiones antes de fusionar.
7. Integrar únicamente con evidencia suficiente, revisión y plan de reversión. Una excepción requiere justificación, propietario y fecha de revisión; no ocultar pruebas pendientes.

## 4. Invariantes computacionales
| Operación | Condición de diseño |
|---|---|
| Arranque general | No inicializar módulos opcionales ni ejecutar migraciones pesadas o censos en el camino crítico sin necesidad demostrada. Separar readiness de liveness. |
| Módulo inactivo | Cero trabajo específico evitable: sin polling, inferencias ni precarga innecesaria. Declarar excepciones de continuidad de trabajos autorizados. |
| Abrir chat | Recuperar solo el hilo autorizado, con historial paginado cuando proceda; revisiones y detalles bajo demanda sin perder la última versión visible. |
| Enviar mensaje simple | No activar herramientas, harness o inferencias adicionales innecesarias. |
| Cambiar conversación | No cancelar trabajos independientes por desmontar una vista. |
| Consultar tenant | No recorrer registros de tenants ajenos; coste ligado al conjunto relevante, con capacidad suficiente. |
| Consultar campaña | Selección por tenant/campaña y paginación con cobertura explícita; evitar join cartesiano en memoria. |
| Consultar tarea | No reconstruir censos o informes completos para devolver un estado. |
| Generar informe | Reutilizar cálculos válidos por tenant, periodo y versión; idempotencia antes del trabajo caro. |
| Persistir mensajes | Preferir append idempotente y lecturas acotadas a reescrituras completas. |

## 5. Patrones de ingeniería
### Carga bajo demanda
Separar shell, autenticación mínima y módulos opcionales. Lazy imports, inicialización diferida segura, conexiones compartidas cuando corresponda. No diferir controles de acceso imprescindibles. Evitar timers globales por cada pestaña y peticiones al montar superficies invisibles.
### Consultas y persistencia
Usar filtros selectivos e índices adecuados al tenant y entidad, joins o consultas batched, paginación estable, proyecciones pequeñas. Examinar EXPLAIN y filas reales cuando sea posible. No resolver N+1 lanzando miles de consultas en paralelo. Evitar límites silenciosos que produzcan resultados incompletos.
### Calcular una vez
Contadores incrementales, proyecciones versionadas, invalidación por cambios, eventos y notificaciones frente a polling indiscriminado. Cachés con clave tenant/ámbito/versión y reglas de consistencia. No sustituir revocación por TTL ni sacrificar integridad para ganar velocidad.
### Aislamiento y escalabilidad
Presupuestos y concurrencia por ámbito, backpressure, colas acotadas, cancelación y timeouts. Separar cargas pesadas del camino interactivo cuando la medición lo justifique. Escalado horizontal sin trabajo global multiplicado por cada instancia. Una empresa pequeña no debe pagar el coste lógico de recorrer miles de empresas ajenas; la contención física se mide aparte.
### Cognición y seguridad
Conservar Kernel, Runtime, SOPs, Fast/Slow, memoria y RAG donde correspondan. Optimizar su implementación, no suprimir garantías. Agrupar verificaciones, reutilizar hechos con versiones y fencing, conservar autorización y revocación efectiva. Evitar añadir circuitos cognitivos a operaciones simples.

## 6. Refactorización del código existente
No reconstruir AgntiaPro desde cero ni añadir una capa de minimalismo encima de diseños deficientes. Sustituir progresivamente implementaciones costosas conservando contratos, datos y capacidades.
| Nivel | Intervención | Ejemplo |
|---|---|---|
| 1 | Optimización puntual | Índice, eliminar consulta redundante. |
| 2 | Refactorización local | Sustituir filtrado global por consulta selectiva. |
| 3 | Rediseño de circuito | Desacoplar ejecución del chat y visualización. |
| 4 | Sustitución arquitectónica | Proyección incremental en lugar de recálculo completo. |

Por hallazgo: identificar circuito y consumidores; congelar SHA y baseline; medir coste; diseñar alternativa; implementar en rama aislada; verificar contratos y seguridad; comparar coste antes/después; migrar consumidores y datos de forma reversible; retirar implementación sustituida cuando no tenga consumidores. No mantener dos sistemas indefinidamente. No borrar legacy sin comprobar referencias, datos y rollback. Preferir cambios pequeños y verificables, agrupados por circuito, no por cantidad arbitraria de archivos.

Prioridad propuesta: P0 arranque/disponibilidad, aislamiento multitenant, latencia conversacional; P1 persistencia/consultas, polling/procesos permanentes, observabilidad; P2 dependencias, duplicidades y legacy. Ajustar según evidencia, impacto y riesgo de migración.

## 7. Gates y medición
- Baseline reproducible: SHA, configuración no secreta, dataset, entorno, carga, versión de dependencias y método.
- Medir p50/p95/p99 cuando haya muestra suficiente, tiempo hasta primer token, total, CPU/memoria, SQL/store calls, filas, bytes, llamadas externas, tokens y coste según circuito.
- Probar datos ajenos crecientes (10/100/1000/10000) manteniendo constante el tenant objetivo; comprobar que no crece el trabajo lógico por datos ajenos. Probar también crecimiento de datos propios y concurrencia real.
- Pruebas de inactividad, arranque frío/caliente, fallos, reintentos, cancelación, revocación durante ejecución y aislamiento A/B/A.
- Añadir tests de conteo de operaciones y límites a CI; benchmarks representativos separados cuando sean costosos. No confundir test funcional con certificación de rendimiento.
- Bloquear regresiones fuera del presupuesto acordado. Si falta telemetría o entorno, declarar NO MEDIDO; no afirmar segundos, costes ni producción a partir de análisis estático.
- Registrar resultados antes/después, cobertura, riesgos residuales y decisión de integración. Mantener gates ligeros: la propia observabilidad no debe multiplicar trabajo.

## 8. Ejemplos concretos de la biopsia
- Campañas PR156 (UX-006): hasta 1000 macroturnos y 1000 tareas recuperados y relacionados en memoria, hasta 1 millón de evaluaciones teóricas; seleccionar por campaña, indexar y paginar. No equivale a un millón de consultas SQL.
- Directorio empresarial: evitar N+1 sobre usuarios globales; proyección selectiva de miembros autorizados.
- Chat/editor: diferir historia editorial y evitar lecturas repetidas, preservando versiones y CAS.
- Fast/RAG: reducir revalidaciones redundantes y fan-out con versiones y batching sin perder revocación.
- Observabilidad: reutilizar censo por periodo/versión, comprobar idempotencia antes de calcular y evitar censos completos para alertas pequeñas.
- Arranque: separar disponibilidad de instalación y mantenimiento; medir antes de atribuir latencia.
Evidencias y matices en [hallazgos](01-HALLAZGOS.md), [invariantes](03-INVARIANTES.md), [persistencia](persistencia/README.md) y [circuitos y costes](regresiones-ux-backend/02-CIRCUITOS-Y-COSTES.md). No sumar ejemplos al contador maestro ni atribuir todos a commits recientes.

## 9. Aplicación inmediata a Agntia Code Lite
Canal exclusivo de Code, aislado de conversaciones empresariales: mensaje → API directa OpenRouter/DeepSeek → respuesta → persistencia. Composio GitHub solo cuando se solicita una herramienta, con lectura de fuentes autorizadas, escritura únicamente en sandbox y sin acceso a agente. Chats independientes, Pedro V1 con delegación puntual bajo dirección humana; sin harness ni Cognition obligatorios. Sin inicializaciones de Code en arranque general ni polling inactivo. Limitar llamadas, tokens y pasos; preservar continuidad de trabajos activos. No duplicar infraestructura sana ni alterar contratos generales. La campaña funcional y su validación siguen separadas de esta policy.

## 10. Ficha mínima para cada cambio
- Funcionalidad, circuito, SHA base y archivos afectados.
- Presupuesto computacional y condiciones de prueba.
- Infraestructura reutilizada y alternativas descartadas.
- Evidencia funcional, seguridad y rendimiento antes/después.
- Riesgos, mediciones pendientes, rollback y retirada de código sustituido.
- Decisión: PASS / FAIL / NO MEDIDO, con justificación.

Principio final: no añadir minimalismo al software como otra capa. Hacer que el software existente y futuro realice menos trabajo innecesario, sin perder sus capacidades ni garantías.
