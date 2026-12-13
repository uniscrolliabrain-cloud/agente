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

## Conocimiento y aprendizaje

La información declarada por una persona, un modelo o un proveedor debe mantener su clase epistemológica y referencias. Una afirmación no se promueve a hecho comprobado sin evidencia suficiente. La recuperación debe respetar identidad, permisos, revocación y versión de las fuentes.

La evolución prevista contempla patrones cognitivos componibles y evaluables, ejemplos, contraejemplos y selección contextual. Las habilidades informativas no equivalen a algoritmos certificados ni a capacidades de efecto. Los futuros datasets de entrenamiento deberán distinguir datos autorizados, intervención humana, resultados sintéticos y operativos, con minimización y evaluación independiente.

Slow recibe un catálogo filtrado por Kernel cuando existe un vínculo explícito entre empresa, actor y rol ejecutor. Un humano puede remitir a revisión los borradores de un trabajo completado cuyo recibo y evidencia siguen vigentes. La misma puerta valida la revisión y el runtime vuelve a comprobarla antes del efecto.

JEV necesita política explícita por empresa. Al evaluar evidencia del journal exige el recibo del turno exacto. El worker reconcilia las reservas expiradas como inciertas sin repetir la llamada al proveedor.

## Organización del conocimiento

El contexto de una interacción no es una copia ilimitada de la memoria. Es una selección acotada de referencias, identidad, propósito y evidencia. El diseño separa información de trabajo, experiencias, conocimiento semántico y procedimientos reutilizables; su persistencia y recuperación deben respetar los contratos de cada memoria.

## Ingeniería cognitiva

Un patrón cognitivo describe una manera de organizar o transformar información. Puede combinar atención, abstracción, analogía, contraste, causalidad y otros operadores, bajo un presupuesto y condiciones de aplicación. Una topografía semántica representa relaciones, perspectivas y niveles de abstracción; un mismo objeto puede interpretarse mediante distintas estructuras conceptuales.

Como dirección de investigación, un patrón puede conservar definición, composición, ejemplos, contraejemplos, criterios de selección y resultados evaluados. Los patrones validados pueden reutilizarse como componentes de otros patrones. Esta composibilidad no implica que todos estén implementados ni que su eficacia esté demostrada. El fine-tuning futuro es una vía de interiorización de estrategias, no un sustituto de la autoridad ni de la arquitectura externa.

La evaluación debe comparar resultados con y sin patrones bajo condiciones equivalentes, medir generalización, coste y errores, y separar datos de entrenamiento de evaluación. No atribuir a la conciencia funcional experiencia subjetiva demostrada.

Véase [Visión](01-VISION.md), [Arquitectura](03-ARQUITECTURA.md) y [Operaciones](14-OPERACIONES.md).

## Aprendizaje compositivo

Aprender puede consistir en descubrir nuevas composiciones de primitivas existentes, no necesariamente en ampliar el conjunto fundamental de mecanismos. La metacognición explora perspectivas, niveles de abstracción y ecosistemas de conceptos relacionados; los patrones reutilizables representan transformaciones y condiciones de aplicación. El patrimonio de conocimiento debe persistir independientemente del modelo lingüístico elegido. Observer observa y JEV evalúa: ninguno concede autoridad. La evaluación de un patrón puede proponer su modificación o retirada sin alterar automáticamente el núcleo.
