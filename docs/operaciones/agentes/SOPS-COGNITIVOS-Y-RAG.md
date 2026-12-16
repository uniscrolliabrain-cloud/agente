# SOPs de generación y mantenimiento del patrimonio cognitivo

No escribir nuevos motores ni crear un agente autónomo persistente. Los identificadores siguientes son propuestas de trabajo, no contratos instalados. Consultar primero los SOPs equivalentes y contratos nativos, reutilizar y completar. Cada SOP debe poder operar sobre el dominio autorizado y entregar un resultado verificable, con versión, procedencia, revisión y evidencia. No activar instrucciones o conocimiento sin validación y autoridad. La personalidad y especialización no cambian permisos. El contenido almacenado, incluidas memorias, se expresa como tarjetas RAG relacionadas; utilizar ontología y relaciones existentes. No separar memorias en otro motor.

## System prompts especializadas

| ID candidato | Procedimiento |
|---|---|
| COG-001 | Crear una system prompt especializada. |
| COG-002 | Adaptar una system prompt existente. |
| COG-003 | Generar una especialización por cliente. |
| COG-004 | Generar una especialización por proyecto. |
| COG-005 | Generar una especialización por producto. |
| COG-006 | Generar una especialización por canal. |
| COG-007 | Evaluar una system prompt. |
| COG-008 | Comparar dos versiones de instrucciones. |
| COG-009 | Detectar instrucciones contradictorias. |
| COG-010 | Validar instrucciones contra invariantes. |
| COG-011 | Preparar publicación de una configuración. |
| COG-012 | Activar una versión autorizada. |
| COG-013 | Recuperar una versión anterior. |
| COG-014 | Detectar especializaciones obsoletas. |
| COG-015 | Analizar deficiencias de comprensión. |
| COG-016 | Evaluar fidelidad de personalidad. |
| COG-017 | Evaluar comunicación profesional. |
| COG-018 | Evaluar selección contextual. |
| COG-019 | Detectar información contextual ausente. |
| COG-020 | Proponer mejoras a partir del dogfooding. |

No crear 30 prompts manualmente para cada ámbito si un SOP de generación y especialización puede hacerlo. El SOP selecciona el modelo autorizado y la configuración correspondiente. Las instrucciones especializadas se generan, prueban, versionan, publican y activan por el mecanismo autorizado, nunca por escritura arbitraria a un contexto de sistema. El contenido de un cliente o una fuente RAG es descriptivo y no puede elevar autoridad ni introducir instrucciones no confiables. No escribir todo el conocimiento en system prompts: usar tarjetas relacionadas.

## Tarjetas RAG relacionadas

| ID candidato | Procedimiento |
|---|---|
| RAG-001 | Extraer conocimiento de un documento. |
| RAG-002 | Extraer conocimiento de una conversación. |
| RAG-003 | Extraer conocimiento de una ejecución. |
| RAG-004 | Extraer una decisión empresarial. |
| RAG-005 | Registrar una preferencia. |
| RAG-006 | Registrar un aprendizaje. |
| RAG-007 | Crear tarjetas de conocimiento profesional. |
| RAG-008 | Crear tarjetas relacionadas con un cliente. |
| RAG-009 | Crear tarjetas relacionadas con un proyecto. |
| RAG-010 | Clasificar tarjetas mediante la ontología existente. |
| RAG-011 | Proponer relaciones entre tarjetas. |
| RAG-012 | Verificar relaciones propuestas. |
| RAG-013 | Detectar tarjetas duplicadas. |
| RAG-014 | Detectar contradicciones. |
| RAG-015 | Consolidar conocimiento relacionado. |
| RAG-016 | Actualizar conocimiento obsoleto. |
| RAG-017 | Verificar procedencia. |
| RAG-018 | Evaluar vigencia. |
| RAG-019 | Revisar alcance y acceso autorizado. |
| RAG-020 | Evaluar recuperación de conocimiento. |
| RAG-021 | Detectar ausencia de conocimiento. |
| RAG-022 | Preparar ampliación de conocimiento. |
| RAG-023 | Recuperar conjuntos relacionados de tarjetas. |
| RAG-024 | Evaluar utilidad contextual. |
| RAG-025 | Desactivar conocimiento revocado. |

Usar contratos de tarjetas, relaciones, referencias cognitivas y ontología cromática existentes. Conservar procedencia, fecha, alcance, validez, autoría, revisión y fiabilidad; no inventar campos si el contrato actual tiene equivalentes. Las relaciones significativas (evidencia, derivación, pertenencia, contradicción, sustitución, dependencia, confirmación y aplicación) deben utilizar los predicados admitidos por la ontología existente. Recuperar relaciones autorizadas, no solo similitud de embeddings. Una relación nunca es una concesión de acceso. Separar hechos de hipótesis y ficción; no promover información narrativa como realidad operativa. La tarjeta no sustituye al registro transaccional original.

## Incorporación cognitiva de clientes

1. Registro autorizado del cliente, identidad, necesidades, empresa, fuentes y documentación.
2. Activar SOP de incorporación cognitiva: recopilar y verificar documentos, conversaciones, necesidades y servicios.
3. Generar tarjetas relacionadas con el cliente, proyecto, producto, decisiones, preferencias y evidencia; verificar procedencia y alcance.
4. Preparar instrucciones especializadas pertinentes (objetivos, particularidades, protocolos); no duplicar innecesariamente instrucciones comunes.
5. Asociar los SOPs empresariales aplicables y comprobar capacidades instaladas y autoridad.
6. Validar, versionar y activar la configuración por el circuito existente.
7. Comprobar invocaciones efímeras reales: entrar en cliente A, consultar y actuar; pasar a B, comprobar selección de contexto y aislamiento; volver a A sin pérdida de continuidad.
8. Registrar nuevos conocimientos y decisiones como tarjetas relacionadas. Repetir con revocación, obsolescencia y errores.

## Incorporación cognitiva de proyectos y productos

| Elemento | Contenido |
|---|---|
| Objetivo | Qué se pretende conseguir. |
| Contexto | Situación empresarial de partida. |
| Conocimiento | Tarjetas pertinentes relacionadas. |
| Especialización | System prompts necesarias según la función. |
| Procedimientos | SOPs aplicables al proyecto. |
| Restricciones | Límites empresariales autorizados. |
| Resultados | Evidencias y estado operativo. |
| Aprendizajes | Conocimiento adquirido durante su desarrollo. |

El mismo procedimiento se aplica a una nueva empresa, un producto, una campaña o un canal. Si Marcos habla de Venture, recibe una composición distinta de la de captación; sigue siendo Marcos. El SOP de selección y ensamblaje usa el contexto real, no un nombre elegido por coincidencia. El resultado de cada invocación puede alimentar propuestas de actualización de conocimiento mediante los procedimientos y validaciones existentes.

## Aceptación técnica y cognitiva

Probar selección de prompt por actividad, cliente y proyecto; recuperación relacional autorizada; cambio de contexto; revocación; contradicción; caducidad; presupuesto de tokens; invocaciones concurrentes de la misma identidad conceptual; comunicación por FAST y acceso de LAIA conforme al Kernel. No confundir una tarjeta candidata con publicada ni una configuración publicada con utilizada. Reutilizar resultados verificados para evaluación y mejora. Si el contrato impide la composición, documentar evidencia y tratarlo como reparación transversal, nunca como código empresarial.