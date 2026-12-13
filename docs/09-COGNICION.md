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

Las propuestas Slow requieren admisión confiable del kernel. No debe inferirse ejecución a partir de una deliberación ni de una tarjeta.
