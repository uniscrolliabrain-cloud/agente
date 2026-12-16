# Metodología íntegra de activación empresarial y cognitiva

Fecha: 2026-12-16. Mandato del fundador: aprobado en conversación; campañas propuestas para inicio, no certificación de producción.

## 1. Cambio de etapa

Las futuras campañas desarrollan las empresas que funcionan sobre AgntiaPro utilizando AgntiaPro. No vuelven a construir AgntiaPro. El desarrollo de infraestructura pasa a ser una actividad correctiva derivada del dogfooding. Venture y la captación comercial de Marcos son el patrón: actividad empresarial real para activar y probar todo el circuito cognitivo, operativo y conversacional.

Una campaña por inteligencia departamental, con sus responsabilidades, cartera de proyectos y resultados concretos verificables por conversación. No campañas separadas para FAST, SLOW, RAG, Runtime o personalidad, ni doce ramas que dependan de coaceptación mutua. Los componentes existentes convergen en el dominio correspondiente.

Marcos es la inteligencia de Ventas cuando se manifiesta; LAIA es Manager. No hay un departamento detrás de un agente diferente, ni una capa computacional nueva. Pedro, Antonio, Juan, Ana y Carla corresponden a sus respectivos ámbitos. El nombre es la identidad con la que se expresa inteligentemente el conjunto de conocimiento, procedimientos, personalidad y realidad operativa. El agente es conceptual: el SOP invoca un modelo autorizado cuando corresponde y cada invocación materializa una instancia efímera con las instrucciones, tarjetas relacionadas y contexto pertinente. No existe una instancia cognitiva persistente ni un modelo dedicado al personaje. El Runtime conserva la continuidad operativa. Múltiples invocaciones concurrentes pueden materializar la misma identidad sin perder su alcance. Una única ventana de chat podría ofrecer las mismas capacidades autorizadas.

El catálogo de agentes base de dieciséis personajes es legacy, no existe como organización válida y no es fuente para estas campañas. No recuperar ni activar identidades genéricas por defecto, no generar campañas para ellas. Los documentos históricos no prevalecen frente al mandato del fundador.

## 2. Quince leyes obligatorias

1. **No código empresarial.** Toda nueva necesidad empresarial se resuelve primero por SOPs y composición declarativa. Prohibido escribir código para lógica de negocio.
2. **Reutilización.** Recuperar y utilizar primero el patrimonio existente, sin volver a diseñar contratos, modelos o motores.
3. **Infraestructura compartida.** No implementar mecanismos especiales por departamento ni ejecutores o rutas alternativas.
4. **Agente conceptual.** No crear procesos agénticos persistentes ni modelos individuales.
5. **Instancia efímera.** Cada invocación recibe las instrucciones y el contexto que necesita.
6. **Especialización.** Múltiples system prompts según actividad, cliente, proyecto, producto, canal y situación. No fine-tuning requerido.
7. **Tarjetas relacionadas.** El contenido cognitivo persistente, incluidas las memorias, se organiza en tarjetas RAG relacionadas mediante la ontología existente.
8. **Autoridad.** Ningún prompt, tarjeta, texto generado o nombre concede permisos. Kernel gobierna; aislamiento de tenant, dominio, proyecto y cliente, con acceso solo autorizado.
9. **Comunicación.** La actividad de cada departamento llega a su inteligencia y a LAIA cuando corresponda a su autoridad. Los demás no tienen acceso lateral por defecto.
10. **Evidencia.** No comunicar como ejecución lo que sea intención, hipótesis, propuesta, simulación o mera documentación.
11. **Dogfooding.** Probar usando proyectos reales, con autorizaciones para efectos externos.
12. **Reparación.** Código nuevo exclusivamente para subsanar deficiencias de infraestructura acreditadas; reproducir el fallo, aislarlo y justificar por qué no puede resolverse por configuración/SOP. La reparación debe ser transversal, nunca lógica particular de la campaña.
13. **Autonomía.** No paralizar el departamento por una dependencia ajena. Registrar el punto bloqueado y continuar lo demás. No sincronización ni coaceptación obligatoria por macroturno.
14. **Persistencia.** Persisten patrimonio, datos, configuraciones, relaciones, registros y resultados. No una mente individual.
15. **Instalación efectiva.** Un documento, un candidato o un commit editorial no equivale a una funcionalidad instalada, autorizada o ejecutada.

## 3. Patrimonio de partida y fuentes de código

Consultar `packages/domain/src/actors/founder-organization.ts`, `clientes/agntia/team.json`, las carpetas de personas específicas de Agntia, las decisiones del fundador, los repos hijos y las campañas históricas pertinentes. El organigrama de founder es una propuesta descriptiva de onboarding, no una operación de membership ni activación. La asignación de proyectos tampoco concede permisos.

En los dossiers específicos existen DOMAINS, ONTOLOGY, WORKSPACES, CAPABILITIES, RAG-PROFILE, UPDATE-POLICY, SOP-CANDIDATES, CONTEXT-ASSEMBLY y FRACTAL-COMMUNICATION, además de patrimonio editorial de identidad, cognición, narrativa y escenas. Muchos están marcados como candidatos no instalados. Recuperar y activar lo que sea pertinente, sin tratarlo como funcionamiento acreditado. Hay conflictos históricos de identidad (Marcos/Operaciones, Juan/Finanzas, Ana/Personas); no fusionar ni conceder autoridad por coincidencia nominal. Mandato vigente: Marcos Ventas; LAIA Manager; Pedro Tecnología; Antonio Finanzas; Juan Administración/Gestoría; Ana Publicidad; Carla Redes/Comunidad. No inventar identidades adicionales.

| Componente | Ruta existente |
|---|---|
| Definición organizativa | packages/domain/src/actors/founder-organization.ts |
| Asignación declarada de SOPs | clientes/agntia/team.json |
| Contrato de SOPs | packages/domain/src/sop.ts |
| Registro de personas por tenant | apps/server/src/engine/agents/personas/registry.ts |
| Contexto profesional autorizado | apps/server/src/engine/agents/personas/actor-knowledge.ts |
| Ontología cromática | apps/server/src/engine/cognition/chromatic/card-ontology.ts |
| Cognition V2 | apps/server/src/engine/cognition/v2/ |
| RAG | apps/server/src/engine/rag.ts |
| Catálogo de pantallas | packages/domain/src/actor-screen-catalog.ts |

PersonaRegistry es una caché, no un grant ni una instancia LLM persistente. El contexto profesional inspeccionado devuelve metadatos descriptivos sin autoridad; sus referencias no equivalen a contenido resuelto. Probar la recuperación efectiva. La ontología cromática aprobada ya contempla explorar/aplicar, generar/verificar, expandir/proteger. No inventar otra. El catálogo de pantallas Hoy, Perfil, Inteligencia, Programación, Evolución, Universo es un catálogo de auditoría descriptivo; Inteligencia contempla dominios, ontologías, taxonomías, competencias, capacidades, documentación, fuentes RAG, memorias, relaciones, grafo y contexto. No confundir la presencia del catálogo con instalación.

El contrato SOP de main observado tiene enum cerrado de herramientas, incluye llm_generate, recall_memory, read_workspace, transition_entity, etc., asignación, versión, disparadores y activación. Comprobar si la ejecución actual compone todas las capacidades instaladas. Si no, registrar fallo transversal; no crear un ejecutor por departamento. No se ha ejecutado una prueba que demuestre que esa limitación bloquea las rutas actuales.

## 4. Ocho resultados de cada campaña

1. Patrimonio recuperado: inventario y reutilización de SOPs, prompts, documentos y configuraciones realmente existentes, con fuente y estado.
2. Patrimonio procedimental: SOPs y composiciones ejecutables para necesidades reales.
3. Patrimonio de instrucciones: system prompts especializadas evaluadas, versionadas y seleccionables.
4. Patrimonio de conocimiento: tarjetas RAG relacionadas con procedencia, ámbito, vigencia y acceso.
5. Configuración contextual: información pertinente para cada invocación efímera; distinguir hechos, simulación y estado vivo.
6. Proyectos empresariales: actividad concreta que genera situaciones, resultados y aprendizaje.
7. Comunicación: comprensión, personalidad, seguimiento, instrucciones, resultados y bloqueos en el chat correspondiente y LAIA.
8. Defectos de infraestructura: fallos reproducibles y reparaciones transversales justificadas, sin código empresarial.

## 5. Macroturnos orientados a producir patrimonio

| MT | Trabajo |
|---|---|
| MT00 | Recuperar el patrimonio real existente. |
| MT01 | Seleccionar proyectos empresariales y necesidades concretas. |
| MT02 | Instalar o recuperar los primeros SOPs utilizables. |
| MT03 | Activar system prompts especializadas. |
| MT04 | Generar y relacionar tarjetas RAG. |
| MT05 | Ejecutar el primer circuito empresarial completo. |
| MT06 | Probar conversación y conocimiento contextual. |
| MT07 | Incorporar clientes, proyectos o nuevas situaciones. |
| MT08 | Evaluar comprensión, personalidad y comunicación. |
| MT09 | Corregir deficiencias mediante configuración y SOPs. |
| MT10 | Registrar o reparar defectos reales de infraestructura. |
| MT11 | Repetir dogfooding y ampliar procedimientos. |
| MT12 | Consolidar patrimonio efectivamente operativo. |

Secuencia flexible, no barrera entre agentes ni obligación administrativa adicional. Si en MT03 puede activarse un SOP previsto para MT08, hacerlo. Si una integración falla, seguir con los demás procedimientos. Cada macroturno debe producir patrimonio utilizable y evidencias; no repetir auditorías ni informes de bloqueo. No reiniciar Venture. Los proyectos, procedimientos y cantidades candidatas no son cuotas de producción.

## 6. Tratamiento de problemas

| Problema | Resolución |
|---|---|
| No existe SOP comercial | Crear SOP declarativo. |
| No existe especialización | Crear system prompt. |
| Falta conocimiento | Generar tarjetas RAG relacionadas. |
| No llega contexto adecuado | Revisar configuración y recuperación. |
| Falta capacidad técnica imprescindible | Registrar carencia transversal. |
| Ejecutor no admite capacidad disponible | Reparar infraestructura. |
| Resultados no llegan al chat | Reparar comunicación. |
| Aislamiento no funciona | Reparar Kernel o resolución contextual. |
| Personalidad no se mantiene | Revisar composición de instrucciones. |
| Estado comunicado incorrecto | Revisar proyección y comunicación fundamentada. |

No usar código embebido o scripts de negocio como vía de escape. Los pasos de ejecución de código que existan son capacidades gobernadas para trabajos técnicos legítimos, no mecanismo para saltarse la ley.

## 7. Veinte escenarios comunes de aceptación

1. Preguntar qué ocurre en el departamento.
2. Consultar un proyecto concreto.
3. Consultar un cliente concreto.
4. Cambiar de cliente durante la conversación.
5. Cambiar de proyecto durante la conversación.
6. Preguntar por una decisión anterior.
7. Dar una instrucción operativa.
8. Modificar una prioridad.
9. Consultar una ejecución activa.
10. Consultar un resultado terminado.
11. Investigar un error.
12. Recuperar una operación detenida.
13. Presentar una solicitud de aprobación.
14. Rechazar una propuesta.
15. Introducir una nueva preferencia.
16. Incorporar conocimiento nuevo.
17. Comprobar recuperación de tarjetas relacionadas.
18. Intentar acceso a información no autorizada, con datos sintéticos.
19. Consultar el mismo resultado mediante LAIA dentro de su autoridad.
20. Continuar desde una nueva sesión.

Usar circuitos reales, datos de prueba o proyectos autorizados. No confundir diálogos simulados con aceptación. Guardar evidencia correlacionada de SOP, autorización, ejecución, resultado y comunicación; probar errores y denegaciones. No publicar, enviar, gastar o cambiar sistemas externos sin autoridad aplicable.

## 8. Evaluación de la inteligencia conversacional

| Dimensión | Qué evaluar |
|---|---|
| Identidad | Mantiene especialización y ámbito. |
| Naturalidad | Conversación profesional. |
| Comprensión | Interpreta correctamente instrucciones. |
| Concisión | No abruma con información innecesaria. |
| Profundidad | Amplía cuando se le pide. |
| Continuidad | Recupera decisiones y contexto pertinente. |
| Adaptación | Ajusta comunicación a la situación. |
| Rigor | No inventa estados, datos ni resultados. |
| Proactividad | Presenta lo importante cuando corresponde. |
| Autoridad | Respeta operaciones permitidas. |

Una personalidad bien redactada puede funcionar mal si no recibe las tarjetas correctas. Evaluar la composición completa de cada invocación. FAST no se limita a reformular la salida textual: comunica con identidad, workspace, cliente, proyecto, conversación y operación pertinentes. Distinguir intención, propuesta, autorización, ejecución, resultado, error y evidencia. SLOW propone → Kernel valida → Runtime ejecuta → FAST comunica.

## 9. Evaluación RAG

No medir éxito por cantidad de tarjetas. Verificar: cliente correcto, decisiones relevantes, relaciones con proyecto, información vigente frente a obsoleta, ausencia de información de otros clientes, fuente, presupuesto contextual, combinación de conocimiento con estado operativo. Tarjetas relacionadas no sustituyen documentos originales, estados transaccionales ni registros del Runtime como fuentes de verdad. No crear memorias paralelas. El contexto vivo consulta el estado real; una tarjeta histórica no acredita el saldo o estado actual. No acceso lateral ni propagación de permisos mediante relaciones.

## 10. Dimensión orientativa y ejecución

| Campaña | Proyectos | SOPs candidatos (incluye reutilizados) | Prompts candidatas |
|---|---|---:|---:|
| Marcos | Venture y captación | 100–180 | 25–40 |
| Pedro | Producción e infraestructura | 100–180 | 25–40 |
| Antonio | Economía y rentabilidad | 60–100 | 15–25 |
| Juan | Administración y gestoría | 80–140 | 20–30 |
| Ana | Publicidad y creatividad | 80–140 | 20–35 |
| Carla | Redes y comunidad | 100–200 | 25–40 |
| LAIA | Dirección empresarial | 80–140 | 25–40 |

Total orientativo: 600–1.080 SOPs y 155–250 prompts; no cuotas ni inventario certificado. No duplicar si existen. Lanzar las seis campañas adicionales y mantener Marcos/Venture/captación. Cada una opera autónomamente. Carla puede preparar publicaciones mientras Finanzas está en desarrollo; Pedro puede probar audiovisual aunque Juan no haya activado expedientes; LAIA comunica resultados disponibles sin esperar a todas.

Venture reutilizará este patrimonio al compilar empresas. Crear una empresa nueva debe consistir principalmente en seleccionar y especializar SOPs, system prompts, tarjetas RAG, configuración y capacidades ya existentes, no programar otra aplicación. No incorporar un organigrama genérico como requisito.

## 11. Indicadores de madurez y cierre

Medir cobertura empresarial (necesidades resueltas mediante SOPs), autonomía procedimental (sin código empresarial), especialización cognitiva (calidad y selección de prompts), conocimiento relacionado (utilidad de recuperación), comunicación (dirección conversacional), fiabilidad (correspondencia con evidencia). Medir SOPs recuperados frente a creados, ejecuciones con recibo, casos de aceptación, recuperación correcta y defectos de infraestructura reproducibles. No asignar porcentajes sin evidencia.

Cierre: el fundador puede trabajar con la inteligencia del departamento, consultar procesos y clientes, cambiar prioridades, conocer bloqueos y resultados, retomar conversaciones y obtener información por LAIA con autoridad; los SOPs se ejecutan y las instancias reciben el contexto correcto. Las pruebas deben acreditar esa realidad. Código nuevo excepcional, exclusivamente infraestructura.

## 12. Límites de la inspección de partida

Inspección estática parcial de main (de079fd1f2195bfe990d30f04d0a1421c39088c6). No auditoría exhaustiva de todas las ramas, no ejecución de pruebas ni verificación de producción. No se recuperó íntegro el repo Venture en la consulta anterior; sí la cartera de Marcos en el padre. La documentación y las propuestas no acreditan permisos, instalación o resultados. En particular, Carla fue validada como ámbito por el fundador; verificar su identidad y patrimonio real antes de instalación, sin inventar un registro.