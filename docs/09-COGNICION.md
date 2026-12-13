# Arquitectura cognitiva

La cognición organiza información, construye contexto y propone interpretaciones o acciones. No ejecuta efectos por autoridad propia.

| Mecanismo | Responsabilidad |
|---|---|
| Fast | Interacción y comunicación de conocimiento disponible |
| Slow | Inferencia deliberada, contextualización y propuestas |
| Atención | Selección de información pertinente y presupuesto |
| Memorias | Conservación y recuperación de experiencias y conocimiento |
| RAG | Recuperación de fuentes con procedencia y vigencia |
| Grafo | Relaciones y causalidad del conocimiento |
| Meta, aprendizaje y Observer | Evaluación, reflexión y observación funcional |
| JEV | Evaluación/clasificación semántica dentro de sus límites |

En `apps/server/src/engine/cognition/v2` existen módulos para estos ámbitos, incluyendo `runtime.ts`, `slow.ts`, `attention.ts`, `memory.ts`, `rag.ts`, `graph.ts`, `longitudinal/` y `professional-prompt.ts`. La composición y las políticas determinan qué está habilitado.

## Componentes y fronteras de implementación

El [runtime cognitivo V2](../apps/server/src/engine/cognition/v2/runtime.ts) compone un sumidero durable de eventos, proyecciones, servicio de contexto, ledger de entrega, inferencia Fast, cola Slow, memorias y atención. RAG preparado y memoria longitudinal tienen condiciones de montaje propias. No debe inferirse su activación universal de la mera presencia de una clase.

| Componente | Comportamiento del código |
|---|---|
| [SlowCognitionQueue](../apps/server/src/engine/cognition/v2/slow.ts) | Jobs durables; inferencia fuera de las transacciones de proyección; identidad y evidencia tipadas; comprobación del origen cuando se declara; propuestas operativas como borradores. |
| [GlobalAttentionWorkspace](../apps/server/src/engine/cognition/v2/attention.ts) | Selección sobre snapshot autorizado, referencias revisadas y presupuesto. Global significa competencia dentro del ámbito del actor autorizado, no entre tenants. |
| [FiveMemories](../apps/server/src/engine/cognition/v2/memory.ts) | Memorias sobre proyecciones versionadas y eventos; evidencia, revocación y conflicto de contenido comprobados. Los informes del runtime no equivalen a efectos externos verificados ni a SOPs ejecutables. |
| [PreparedRagContext](../apps/server/src/engine/cognition/v2/rag.ts) | Recuperación preparada fuera de Fast, referencias vinculadas a la versión de la fuente y comprobación de vigencia. |
| [CognitiveGraphQuery](../apps/server/src/engine/cognition/v2/graph.ts) | Proyección de lectura acotada; verifica procedencia de relaciones derivadas y ámbito de las referencias. No dispara operaciones empresariales. |
| [Selector longitudinal](../apps/server/src/engine/cognition/v2/longitudinal/selector.ts) | Catálogo de skills versionadas, señales, coste y condiciones de parada; selección bajo presupuesto. |

La evidencia cognitiva y su interpretación no son intercambiables: una puntuación de confianza no cambia por sí sola la categoría epistemológica. La selección de contexto, la elaboración de una hipótesis y la admisión de una operación son decisiones distintas. El catálogo de habilidades define contratos informativos; su presencia no demuestra eficacia cognitiva general ni ejecución autónoma.

## Conocimiento y aprendizaje

La información declarada por una persona, un modelo o un proveedor debe mantener su clase epistemológica y referencias. Una afirmación no se promueve a hecho comprobado sin evidencia suficiente. La recuperación debe respetar identidad, permisos, revocación y versión de las fuentes.

La evolución prevista contempla patrones cognitivos componibles y evaluables, ejemplos, contraejemplos y selección contextual. Las habilidades informativas no equivalen a algoritmos certificados ni a capacidades de efecto. Los futuros datasets de entrenamiento deberán distinguir datos autorizados, intervención humana, resultados sintéticos y operativos, con minimización y evaluación independiente.

Las propuestas Slow requieren admisión confiable del kernel. No debe inferirse ejecución a partir de una deliberación ni de una tarjeta.

## Organización del conocimiento

El contexto de una interacción no es una copia ilimitada de la memoria. Es una selección acotada de referencias, identidad, propósito y evidencia. El diseño separa información de trabajo, experiencias, conocimiento semántico y procedimientos reutilizables; su persistencia y recuperación deben respetar los contratos de cada memoria.

## Ingeniería cognitiva

Un patrón cognitivo describe una manera de organizar o transformar información. Puede combinar atención, abstracción, analogía, contraste, causalidad y otros operadores, bajo un presupuesto y condiciones de aplicación. Una topografía semántica representa relaciones, perspectivas y niveles de abstracción; un mismo objeto puede interpretarse mediante distintas estructuras conceptuales.

Como dirección de investigación, un patrón puede conservar definición, composición, ejemplos, contraejemplos, criterios de selección y resultados evaluados. Los patrones validados pueden reutilizarse como componentes de otros patrones. Esta composibilidad no implica que todos estén implementados ni que su eficacia esté demostrada. El fine-tuning futuro es una vía de interiorización de estrategias, no un sustituto de la autoridad ni de la arquitectura externa.

La evaluación debe comparar resultados con y sin patrones bajo condiciones equivalentes, medir generalización, coste y errores, y separar datos de entrenamiento de evaluación. No atribuir a la conciencia funcional experiencia subjetiva demostrada.

Véase [Visión](01-VISION.md), [Arquitectura](03-ARQUITECTURA.md) y [Operaciones](14-OPERACIONES.md).

## Aprendizaje compositivo

Aprender puede consistir en descubrir nuevas composiciones de primitivas existentes, no necesariamente en ampliar el conjunto fundamental de mecanismos. La metacognición explora perspectivas, niveles de abstracción y ecosistemas de conceptos relacionados; los patrones reutilizables representan transformaciones y condiciones de aplicación. El patrimonio de conocimiento debe persistir independientemente del modelo lingüístico elegido. Observer observa y JEV evalúa: ninguno concede autoridad. La evaluación de un patrón puede proponer su modificación o retirada sin alterar automáticamente el núcleo.
