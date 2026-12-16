# Hoja de ruta del producto

Documento de dirección estratégica, no calendario de campaña ni informe de commits. El orden depende de evidencia, recursos y decisiones de producto; no expresa plazos comerciales comprometidos.

| Horizonte | Objetivo | Evidencia esperada |
|---|---|---|
| Fundamentos | Núcleo coherente y runtime gobernado | Contratos, pruebas adversas, persistencia y aislamiento |
| Capacidad operativa | Extensiones y procedimientos utilizables | Instalación reproducible y circuitos verificados |
| Empresa | Compilación de organizaciones y trabajo real | Publicación, roles, tareas y resultados trazables |
| Experiencia | Conversación y superficies coherentes | Flujos completos y accesibilidad/QA |
| Uso interno | Dogfooding y observación de valor | Trabajo real, intervenciones identificadas y aprendizaje |
| Evolución | Mejora cognitiva y simplificación | Evaluaciones comparables y regresiones |
| Escala | Operación empresarial repetible | Seguridad, costes, disponibilidad y soporte medidos |

## Criterios de progreso

Una funcionalidad pasa de diseñada a implementada, conectada, probada y operativa mediante evidencia independiente. El producto no requiere terminar toda investigación futura para resultar útil; sí necesita límites explícitos y circuitos comerciales fiables.

La investigación cognitiva, patrones reutilizables, observabilidad avanzada y entrenamiento especializado son líneas de evolución, no requisitos para declarar cada release. La jardinería de código debe preservar capacidades e invariantes hasta demostrar sustitución. La documentación se actualiza al cambiar contratos o producto, no al abrir una campaña.

Las prioridades operativas detalladas se gestionan fuera del manual canónico. Los informes antiguos se consultan en `docs/legacy/` y no se confunden con el backlog vigente.

## Condiciones para ampliar la delegación

Los horizontes son líneas de trabajo, no fases que deban concluir simultáneamente. Para un recorrido empresarial concreto, la delegación puede aumentar cuando exista una necesidad real, un contrato instalado y publicado, autoridad definida, resultados observables y un mecanismo de recuperación. Si falta alguna condición, el trabajo asistido o la intervención humana siguen siendo alternativas explícitas.

La evaluación de avance distingue cobertura funcional, calidad de resultados, seguridad y fiabilidad operativa. Una mejora estética, una extensión instalada o una prueba aislada pueden aportar valor sin acreditar un recorrido completo. Las decisiones de release deben identificar los recorridos realmente disponibles y sus limitaciones; no asignar porcentajes de madurez sin un criterio reproducible.

## Evolución permanente

Las extensiones del núcleo, el catálogo especializado y la experiencia de empresa pueden evolucionar a ritmos distintos mientras conservan contratos compatibles. Las mejoras deben responder a necesidades observadas, comparar alternativas y conservar evidencia de sus resultados.

El aprendizaje de patrones cognitivos y operativos puede desarrollarse como una línea experimental independiente de la disponibilidad comercial. Incorporar patrones al entrenamiento de modelos exige datasets autorizados, evaluación separada, criterios de calidad y control de regresiones. La observabilidad y la jardinería proporcionan mecanismos de evaluación y simplificación, no una garantía de mejora automática.

Véase [Visión](01-VISION.md), [Cognición](09-COGNICION.md) y [Operaciones](14-OPERACIONES.md).

## Transición mediante utilización real

La evolución puede comenzar con trabajo humano aumentado por IA y recorridos parciales de la plataforma, sin esperar una autonomía completa. Las necesidades empresariales revelan qué capacidades mejorar, qué procedimientos formalizar y qué conocimiento conservar. Una intervención humana debe quedar diferenciada de una ejecución autónoma. Delegar progresivamente exige capacidades verificadas y autoridad explícita; la experiencia acumulada puede convertirse en patrones y datos de evaluación autorizados. No confundir este método con una garantía de madurez comercial.

## Investigación de primitivas organizativas

La utilización de empresas diferentes ofrece un método para identificar regularidades y decidir cuáles merecen formalización. El objetivo es una gramática más pequeña y consistente, no ampliar automáticamente el kernel. Los operadores de polaridad contextual, las geometrías recursivas y las escalas propuestas históricamente son hipótesis: requieren comparación, evidencia y revisión antes de convertirse en contratos ejecutables.

Consultar [fundamentos históricos y límites](../legacy/curation/01-FUNDAMENTOS-Y-WHITEPAPERS.md). La investigación no condiciona por sí sola el despliegue de recorridos empresariales útiles.
