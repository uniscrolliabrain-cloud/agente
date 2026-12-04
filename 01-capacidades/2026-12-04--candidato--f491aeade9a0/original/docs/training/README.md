# TRAINING — Aprendizaje empresarial continuo, identidad y memoria

**Mandato del fundador · 29/11/2026 · Fase posterior a AGNTES.**
Estado: preparación documental; no ejecución, instalación ni integración de Letta autorizada por este documento.

Base preparatoria: main `b83b8467fc212eaf34a657a653dc28a7bb8d0ed2`. AGNTES estaba en `b006e67cc18c9725a712f739524687dd07853482` al preparar esta rama. Antes de iniciar TRAINING, incorporar selectivamente la base integrada y verificada de AGNTES, VIVA, FRACTAL y Trans/Cognition que corresponda. No confundir esta rama preparatoria con una integración terminada.

## 1. Qué es TRAINING

Mientras el fundador utiliza AgntiaPro en sus propias empresas, va creando, corrigiendo y enriqueciendo información empresarial, entrenamiento profesional para humanos y agentes, y memorias que permiten al sistema mejorar mediante experiencia real. No es una campaña para construir otro núcleo ni terminar todas las empresas posibles.

**La realidad empresarial es abierta; las primitivas y mecanismos que la contienen son delimitados.** Una nueva situación debe poder representarse con las estructuras existentes, combinar patrones, consultar conocimiento, proponer procedimientos y observar resultados. Cuando falta una composición se propone una nueva; cuando falta una operación informática se desarrolla o reutiliza una capacidad. Solo una insuficiencia estructural demostrada justifica revisar primitivas o contratos canónicos.

108 workspaces y 16 repositorios hijos son manifestaciones iniciales, no límites del universo empresarial. Aprender significa principalmente reorganizar, especializar y combinar cajas de información y patrones, no añadir motores por cada profesión.

## 2. Invariantes

Slow propone; kernel valida y autoriza; runtime ejecuta; Fast comunica; Observer observa. JEV evalúa semánticamente, no autoriza. Los agentes son identidades y representaciones profesionales del sistema común, no ejecutores autónomos. Los humanos trabajan y deciden bajo autoridad real. Los hijos aportan operaciones de software; SOPs empresariales y composición pertenecen al padre. Ni biografía ni memoria ni un documento de formación conceden permisos. No se duplican grafo, bus, registro de personas, RAG, memorias ni runtime. Usar los contratos nativos y respetar aislamiento por tenant, procedencia, revisión, revocación y evidencia.

## 3. Cuatro líneas simultáneas durante el uso

| Línea | Contenido que se crea | Resultado esperado |
|---|---|---|
| Empresa | Ontologías, servicios, objetivos, clientes, procesos, excepciones, responsables, glosario, documentos y fuentes | Empresa compilada cada vez más rica, coherente y actualizada |
| Agentes | Canon, estilo, contexto profesional, ejemplos, contraejemplos, límites, conocimiento y relaciones | Representaciones persistentes coherentes, agnósticas de modelo |
| Humanos | Onboarding, competencias, manuales, ejercicios, rúbricas, formación en el puesto y feedback | Aprendizaje comprobable, asignaciones y revisión humana |
| Memorias y patrones | Experiencias, correcciones, evidencias, observaciones, propuestas, patrones procedimentales y cards | Recuperación contextual, consolidación y reutilización bajo gobierno |

No confundir entrenamiento con fine-tuning: inicialmente es curación de datos, prompts, RAG, ejemplos, memorias y patrones versionados. Fine-tuning de pesos es una investigación opcional posterior, con corpus autorizado, modelo y evaluación separados. No simular resultados de trabajo humano ni puntuaciones de competencia sin evidencia. El canon narrativo y los episodios ficticios de LAIA no constituyen hechos empresariales.

## 4. Circuito de aprendizaje durante dogfooding

1. El humano utiliza el producto y registra trabajo, correcciones, documentos o decisiones en el contexto de su empresa.
2. Los mecanismos existentes capturan fuentes, eventos relevantes, resultados y receipts; no hace falta convertir toda lectura en evento.
3. Observer/Cognition detectan oportunidades: datos ausentes, contradicciones, procedimientos repetidos, excepciones, conocimiento obsoleto, dificultades de usuarios.
4. Slow propone una card, revisión de conocimiento, cambio de patrón, ejemplo formativo o nuevo procedimiento declarativo, con evidencia, versión, ámbito y estado epistémico.
5. El sistema valida esquema, procedencia, autorización, coherencia, referencias y permisos; solicita revisión humana cuando corresponda.
6. Se publica una revisión aprobada usando los mecanismos nativos; se preserva historial y se actualizan índices/contexto. El contenido candidato nunca se convierte automáticamente en capacidad ejecutable.
7. Se evalúa la utilidad en situaciones nuevas y se corrige, revoca o mantiene según evidencia.

Si un patrón no existe, reutilizar primitivas para proponerlo; si existe uno similar, refinamiento o variante en vez de duplicado. Separar patrones privados del tenant de los reutilizables entre empresas: compartir solo material expresamente autorizado, minimizado y sin secretos ni datos personales de clientes.

## 5. Identidad persistente y las cinco memorias

Reutilizar FRACTAL, PersonaRegistry, AgentSkin y Cognition V2. Separar arquetipo, identidad editorial, instancia empresarial, asignación, contexto y representación. Preservar alias, revisiones y relaciones. La identidad puede permanecer estable aunque cambie el modelo de inferencia; la consistencia de comportamiento debe medirse y no se garantiza por persistir un prompt.

| Memoria nativa | En TRAINING |
|---|---|
| Episódica | Acontecimientos con fecha, fuente, participantes y evidencia |
| Semántica | Conocimiento empresarial/profesional, conceptos y referencias |
| Procedimental | Patrones, SOPs, excepciones y prácticas evaluadas; sin permisos implícitos |
| Autobiográfica | Continuidad narrativa y profesional de la representación, con ficción separada |
| De trabajo | Contexto efímero y selección de información pertinente |

Canon de identidad aprobado: lectura controlada, modificaciones explícitas y versionadas. Memoria narrativa: ficción claramente marcada. Memoria empresarial: datos autorizados del tenant. Experiencia real: resultados verificables. No almacenar conversaciones privadas ni datos reales de empresa en Git; el historial Git es adecuado para artefactos editoriales y fixtures no sensibles, pero la memoria privada debe usar persistencia autorizada y mecanismos de borrado/retención.

## 6. Letta: referencias y aspectos que merece explorar

Letta es una referencia de ingeniería, no una dependencia decidida. Su documentación vigente describe agentes con estado persistente, bloques de memoria, memoria de archivos respaldada por Git (MemFS), aprendizaje mediante dreaming y herramientas de gestión de contexto. El README del repositorio original dirige al código actual en letta-code. Ambos repositorios publican licencia Apache-2.0; revisar el LICENSE, NOTICE y licencias de cada dependencia y archivo antes de reutilizar. No se ha clonado, auditado exhaustivamente ni ejecutado código de Letta en esta preparación.

| Patrón de Letta | Por qué estudiarlo | Traducción a AgntiaPro |
|---|---|---|
| Memory blocks | Contexto de identidad persistente y acotado | Proyecciones de persona y cards sobre contexto autorizado |
| Bloques read-only y compartidos | Separar información protegida de contenido editable | Canon protegido; compartir por tenant/permiso, nunca por nombre de actor |
| MemFS y Git | Revisiones, diff, historia, rollback de contenido | Versionado de artefactos editoriales y patrones; memoria real en stores existentes |
| Recall e historial | Continuidad de conversación y experiencia | Journal y memoria episódica nativos, con acceso autorizado |
| Compaction | Reducir presión de contexto sin perder continuidad | Atención y snapshots/deltas; conservar referencias a fuentes y medir pérdida |
| Dreaming / consolidación | Revisar experiencias fuera del turno interactivo | Observer y Slow proponen revisiones validadas; sin otro motor cognitivo |
| Skills aprendidas | Convertir aprendizajes repetibles en artefactos persistentes | Cards/patrones procedimentales y SOP Factory; publicación explícita, no auto-grants |
| Estado portátil | Separar identidad y contexto del entorno de ejecución | Prueba de continuidad entre proveedores LLM y sesiones con los mismos contratos |

Fuentes primarias consultadas:
- https://github.com/letta-ai/letta — repositorio original y transición de código.
- https://github.com/letta-ai/letta-code — harness actual, memoria, aprendizaje y licencia.
- https://docs.letta.com/configuration/memory — MemFS y dreaming.
- https://docs.letta.com/v1-sdk/memory/memory-blocks — bloques, read-only y edición.
- https://docs.letta.com/v1-sdk/concepts/stateful-agents — agente con estado.
- https://docs.letta.com/configuration/skills — skills persistentes.
- https://docs.letta.com/self-hosting — modos locales, App Server y límites de confianza.
- https://docs.letta.com/self-hosting/app-server/protocol-lifecycle — operaciones de estado/compactación.
- https://github.com/letta-ai/letta-code/blob/main/src/skills/builtin/managing-shared-memory/SKILL.md — mecanismo documentado de memoria compartida.
- https://github.com/letta-ai/letta-code/blob/main/src/agent/prompts/letta_root_memfs.md — referencia de comportamiento del harness; un prompt no demuestra garantías de seguridad.

No asumir que una función de Letta Cloud tiene implementación local equivalente. El hecho de que Letta permita editar memoria mediante herramientas no significa que deba permitirse en nuestro Fast ni que exista garantía de consistencia semántica, aislamiento o seguridad equivalente a la requerida por AgntiaPro.

## 7. Investigación de código Letta — ejecución futura

- Fijar SHA, fecha, licencia y árbol de letta y letta-code. Comparar la implementación histórica de MemGPT/Letta server con el harness actual; identificar qué es SDK, servicio remoto, storage local o librería independiente.
- Inventariar módulos concretos de bloques, store/FS, revisiones, scopes, compaction, dreaming, migraciones, borrado, índices, portabilidad y tests. Seguir callgraphs de escritura/lectura; localizar símbolos y rutas reales, no inventarlos.
- Clasificar cada módulo: reutilizable como código, patrón que se adapta, dependencia externa que se evalúa, incompatible o redundante. Verificar licencias, NOTICE, dependencias transitivas y seguridad antes de copiar.
- Comparar con contratos de Cognition V2 (cinco memorias, grafo, atención, cards, metacognición, journal, revocación, contexto Fast/Slow). Identificar gaps con evidencia y no construir otro RAG o memoria paralela.
- Prototipo aislado con LAIA, sin credenciales de producción ni datos reales. Comparar baseline nativa, patrón adaptado y, solo si aporta valor, componente de Letta. Usar fixture narrativa y empresarial claramente separadas.
- Conservar un dossier por hallazgo: upstream SHA/path/símbolo/licencia, comportamiento observado, tests, equivalente nativo, diferencia, propuesta mínima, impacto en autoridad/tenant, evaluación y rollback.

Criterios para incorporar: mejora reproducible, coste razonable, independencia del proveedor, aislamiento probado, revocación compatible, ausencia de segundo sistema de autoridad, mantenibilidad y aceptación del fundador. Si el patrón nativo cumple igual o mejor, no instalar Letta.

## 8. Evaluación y gates

| Caso | Aceptación propuesta |
|---|---|
| Continuidad de identidad | Recuperar canon y experiencias pertinentes tras reinicio y sesiones separadas; no inventar hechos |
| Cambio de LLM | Comparar al menos dos modelos con mismo perfil y evidencias; medir contradicciones y adherencia, no prometer identidad idéntica |
| Memoria de largo plazo | Corpus versionado con preguntas conocidas, fuentes y casos contradictorios; medir precisión, recall, citas y costo/latencia |
| Reorganización | Revisiones explicables y reversibles; no perder fuentes durante compactación |
| Privacidad | Cross-tenant negado, revocación y borrado efectivos, ningún secreto en Git ni exportaciones |
| Poisoning | Instrucciones incrustadas en recuerdos/documentos no modifican autoridad ni canon protegido |
| Aprendizaje de procesos | Una experiencia útil genera patrón candidato, validado y evaluado antes de publicación |
| Formación humana | Objetivo, ejemplo, ejercicio y revisión con criterios; resultados observables, sin inventar competencias |
| Empresa nueva | Compilar otra organización reutilizando primitivas y patrón; medir cambios de código estructural frente a datos/configuración |
| Recuperación | Reinicio, duplicados, concurrencia, rollback y trazabilidad con mecanismos existentes |

No fijar umbrales numéricos de calidad sin baseline. Registrar fallos y límites, no declarar PASS por documentación.

## 9. Organización de la campaña

TR00 — Reconciliar la base posterior a AGNTES, inventariar contratos y definir el primer tenant dogfooding.
TR01 — Capturar y estructurar conocimiento real de empresa; taxonomías, fuentes y revisión.
TR02 — Preparar entrenamiento profesional y humano: fichas, materiales, ejemplos, rúbricas.
TR03 — Activar continuidad de identidad y las cinco memorias mediante mecanismos nativos.
TR04 — Explorar código de Letta y evaluar los patrones que merezcan ser adaptados.
TR05 — Consolidación, detección de patrones nuevos y aprendizaje gobernado.
TR06 — Evaluaciones de generalización, costes, privacidad y continuidad; iteraciones durante el uso.

Estos frentes pueden avanzar en paralelo durante el uso del producto, una vez resueltas sus dependencias. No son siete nuevas infraestructuras ni un requisito de siete commits. Antes de comenzar cada tarea, leer README.md, readme_actual.md, agntes_readme.md, estado Cognition V2 y matriz de cierre técnico. La campaña no termina por volumen de datos: el núcleo queda delimitado y el contenido evoluciona continuamente.

Referencia interna: [Matriz de coherencia transversal y cierre técnico](https://chatgpt.com/space/page_4f4260b112808191bd3aeca79c521c20). Esta rama no autoriza merge, despliegue, instalación de Letta ni cambios funcionales. La elección de main como base preparatoria evita partir de una campaña paralela no consolidada; rebase/merge selectivo futuro tras AGNTES con aprobación y verificación.
