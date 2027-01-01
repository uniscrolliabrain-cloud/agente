# 01 — Modelo arquitectónico de AgntiaPro para auditoría

## 1. Propósito

Este documento fija el marco que debe utilizar cualquier auditoría de coherencia entre interfaz, cognición, agentes, capacidades y ejecución. No pretende sustituir los contratos ni la documentación técnica del repositorio. Es una guía para interpretarlos sin imponer una arquitectura convencional que no corresponde al producto.

## 2. AgntiaPro como inteligencia distribuida

AgntiaPro no es un chatbot con herramientas añadidas. Es un entorno operativo en el que colaboran humanos, LAIA, agentes, departamentos, aplicaciones, capacidades, procesos y servicios externos. La inteligencia emerge de la coordinación de componentes especializados que comparten contexto, conocimiento y reglas de autoridad.

La unidad de análisis no es siempre el mensaje ni el componente. Según la pregunta, puede ser:
- una interacción o turno conversacional;
- una intención u operación;
- una tarea/SOP o pipeline;
- una capacidad invocada;
- una entidad y sus relaciones;
- un evento cognitivo;
- un efecto externo y su evidencia;
- un proceso de aprendizaje o actualización de memoria.

No forzar todos estos objetos a convertirse en una única entidad o ledger.

## 3. LAIA, agentes y departamentos

LAIA es la identidad conversacional y coordinadora visible del sistema; no tiene por qué ejecutar personalmente todas las capacidades.

Los agentes pueden ser efímeros: se componen bajo demanda con instrucciones, contexto, tarjetas RAG, capacidades, permisos y objetivos. La ausencia de una instancia persistente no es un defecto si la identidad, el contexto de la tarea, las autorizaciones y los resultados quedan representados donde corresponde.

Los departamentos se modelan como composiciones de SOPs, pipelines, capacidades, conocimiento, contexto y agentes. No asumir que cada departamento debe poseer una aplicación, base de datos, catálogo de capacidades o runtime separado.

La persona presentada en la UI, el humano autenticado, el principal que autoriza y el ejecutor técnico son conceptos relacionados pero no intercambiables. Una persona seleccionada no se convierte automáticamente en principal de Kernel: se requiere el mecanismo de delegación/representación que defina el sistema.

## 4. Cognición distribuida

La arquitectura cognitiva contempla percepción, atención, selección de contexto, memoria, RAG, representación, razonamiento, verificación y comunicación. Slow puede proponer; el Kernel valida autoridad; Runtime ejecuta operaciones admitidas; Fast comunica. Esta fórmula describe responsabilidades, no obliga a que toda actividad cognitiva sea una operación de efecto ni a que cada evento cognitivo pase por Kernel.

Global Workspace, timelines, grafos de pensamiento, memoria y feeds pueden tener alcances distintos. Un feed de análisis recientes no es necesariamente una cronología del hilo activo. Un panel que se refresca al cambiar de hilo no demuestra por sí solo que sus datos pertenezcan a ese hilo.

No inferir chain-of-thought ni exigir que se exponga. La auditoría debe limitarse a eventos, referencias, decisiones y evidencias autorizadas.

## 5. Kernel y Runtime

**Kernel:** autoridad y aplicación de invariantes: identidad, tenant, políticas, permisos, delegación, idempotencia y decisiones gobernadas.

**Runtime:** ejecución de capacidades, SOPs, pipelines y tareas; coordinación de workers, colas, claims, reintentos, timeouts, DLQ, efectos y resultados.

No son dos implementaciones de la misma cosa. Tampoco se debe asumir que cada lectura, evento cognitivo o actualización de UI es un efecto que necesita el mismo recorrido de autorización que una operación externa. Primero clasificar la acción y localizar el contrato aplicable.

El principio Slow → Kernel → Runtime → Fast no debe convertirse en una secuencia rígida para todo el tráfico. Por ejemplo, la cognición puede realizar lecturas, recuperar memoria o actualizar vistas sin que cada paso equivalga a una ejecución de efecto. La frontera de autoridad se aplica donde corresponde según la clase de operación.

## 6. Capacidades y superficies

Un registro compartido de capacidades puede ser consumido por distintas superficies: chat, miniapps, departamentos, agentes, API o integraciones. Que una capacidad aparezca en varios lugares no implica duplicación. La pregunta correcta es si todos consumen contratos compatibles y si la autorización efectiva se mantiene.

Distinguir:
- capacidad implementada;
- capacidad registrada;
- capacidad publicada/instalada;
- capacidad habilitada para un tenant;
- capacidad visible en una superficie;
- capacidad autorizada para un actor/contexto;
- capacidad realmente ejecutada.

No usar estos estados como sinónimos.

## 7. Tenant y ontología

La arquitectura contempla aislamiento multitenant; la decisión operativa registrada para AgntiaPro fue utilizar Agntia como tenant único propio y retirar tenants demo/antiguos. Esto no elimina la necesidad de entender los contratos multitenant ni permite asumir que cada ruta con la palabra `default` es un defecto.

Distinguir tenant de producto, proyecto, workspace, persona, departamento y entorno. Determinar quién resuelve el tenant y qué recurso/artefacto está versionado para ese scope.

Una ontología puede ser dominio, vocabulario, validación o artefacto de configuración. Antes de declarar que una ruta fija rompe el tenant, localizar el propietario real de la ontología, su ciclo de publicación y los consumidores efectivos. Un chequeo parcial no debe describirse como validación integral; pero tampoco se debe atribuirle autoridad que el código no le da.

## 8. Eventos, recibos, memoria y proyecciones

Puede haber varios ledgers y registros especializados: conversación, operaciones, cognición, tareas, efectos, auditoría y memoria. No fusionarlos por estética. Deben conservar propiedad semántica y enlazarse mediante IDs, referencias, correlación o contratos explícitos cuando una relación causal sea necesaria.

Una proyección de UI puede combinar datos de varias fuentes sin convertirse en fuente de verdad. Una memoria puede conservar conocimiento derivado de experiencias sin ser autoridad para ejecutar. Un recibo de chat y un recibo de efecto no son equivalentes, aunque puedan estar relacionados.

## 9. Interfaz agéntica

La UI es una superficie de percepción, intención, coordinación y explicación. Puede tener varias vistas: conversación, actividad cognitiva, trabajo, herramientas, resultados, memoria, paneles de departamento y configuración.

No imponer una única pantalla ni un único timeline global. La coherencia se mide por semántica explícita, alcance visible, procedencia, frescura y consistencia de los contratos consumidos; no por la cantidad de paneles.

## 10. Criterio central

La pregunta de auditoría es: **¿los componentes cooperan respetando sus responsabilidades y contratos, sin perder identidad, alcance, autoridad, causalidad o evidencia?**

No es: “¿puedo reducir todo a una única tubería, una tabla o una vista?”.
