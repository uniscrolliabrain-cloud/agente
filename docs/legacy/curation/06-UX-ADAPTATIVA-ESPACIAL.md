# MT10 — UX adaptativa, espacial y conversacional

Siete originales leídos íntegramente. Todos son brainstorming histórico, no prueba de implementación ni autorización de ejecución. Fecha individual no verificada. Familia 01 visión e investigación; subfamilia UX disruptiva. Los originales permanecen en sus rutas. Las secciones de arquitectura comparten plantilla; no contar repetición como innovación.

| Original | Blob | Concepto | Evaluación propuesta |
|---|---|---|---|
| [13-ui-contrafactual](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/13-ui-contrafactual.md) | `7e0f7f9afb94086fe364ac10ea42d76eec0e7f28` | P091 | Preview aislado sin efectos y comparación con baseline |
| [14-compilador-de-habitos-en-sops](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/14-compilador-de-habitos-en-sops.md) | `069b5e047e2f94ed3818b54374fa7dbd3c70be63` | P092 | Medir precisión de detección y aceptación humana |
| [15-precarga-predictiva-sin-bloqueo](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/15-precarga-predictiva-sin-bloqueo.md) | `bbbb0ae191eb4fb54106bd31b1df9285a8e6a11e` | P093 | Comparar p95, desperdicio de cache y aislamiento |
| [17-ux-autoevaluada-y-reversible](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/17-ux-autoevaluada-y-reversible.md) | `65c37d93cc0001ea1a99080b513b74916410e3dc` | P094 | Ensayo controlado con rollback ante degradación |
| [19-interfaz-espacial-2d-y-zoom-semantico](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/19-interfaz-espacial-2d-y-zoom-semantico.md) | `7462284cd6ef206667e59e1d57e853f796f545ca` | P095 | Comparar navegación jerárquica y espacial en una tarea |
| [23-manipulacion-directa-con-conversacion-simultanea](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/23-manipulacion-directa-con-conversacion-simultanea.md) | `2def17a598c0d8208629a54efafca0eca77f00e0` | P096 | Simular edición concurrente y rechazo de referencias obsoletas |
| [24-interfaces-fluidas-con-motion-semantico](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/24-interfaces-fluidas-con-motion-semantico.md) | `9852394b4ec17fedd9cec1fbe11f42c364dc1ae2` | P097 | Comparar errores de orientación con y sin transición, incluida accesibilidad |

## Combinaciones candidatas
- Interfaz que ensaya, mide y revierte: P091+P094; separar preview de aplicación y efecto empresarial.
- Empresa cinematográfica navegable: P095+P096+P097; conservar identidad entre zoom, gesto y conversación, con alternativa sin motion.
- Automatización desde hábitos con anticipación de lectura: P092+P093; precargar no equivale a ejecutar; revisar SOP antes de activación.

## Relaciones y límites
P092 se relaciona con P018 (aprendizaje procedimental) y P050 (abstracción); P093 con P006 (contexto preparado); P096 y P097 con P068–P069 (autoridad determinista y ACK). No declarar equivalencia ni novedad sin contraste. Antecedentes citados en originales: experimentación A/B, automatización de flujos, prefetch, zoom semántico, diseño de movimiento y manipulación directa. No verificados externamente. Todos los productos requieren revisión de licencia, seguridad y pruebas.

## Papers candidatos
| ID | Concepto | Diferencial candidato |
|---|---|---|
| P091 | Experimentación contrafactual de interfaces | Comparar variantes sin cambiar estado activo; medir tarea y accesibilidad |
| P092 | Compilación de hábitos humanos a SOPs | Secuencias recurrentes se convierten en propuestas tipadas, no permisos |
| P093 | Precarga especulativa gobernada | Presupuesto, cancelación y revisión de autorización antes de consumo |
| P094 | Adaptación UX con evaluación y reversión | Guardrails y atribución de cambios de experiencia |
| P095 | Zoom semántico empresarial | Cambiar granularidad conservando identidad, foco y permisos |
| P096 | Manipulación directa y conversación con selección compartida | Gestos y lenguaje sobre una revisión de entidad común |
| P097 | Motion semántico como continuidad de entidad | Transiciones visuales conservan foco e identidad sin autoridad operativa |

## Marketplace candidato
| ID | Formato | Producto | Paper |
|---|---|---|---|
| M213 | Template | Matriz de variantes y baseline | P091 |
| M214 | Boilerplate | Sandbox de preview sin efectos | P091 |
| M215 | Suite de pruebas | Aislamiento y revisión de preview | P091 |
| M216 | Mini-ebook | De hábitos a procedimientos gobernados | P092 |
| M217 | Pipeline | Minería de secuencias a propuesta SOP | P092 |
| M218 | SOP | Revisión humana de automatizaciones sugeridas | P092 |
| M219 | Boilerplate | Prefetch cancelable por revisión | P093 |
| M220 | Template | Presupuesto y utilidad de precarga | P093 |
| M221 | Suite de pruebas | Revocación y separación de caché | P093 |
| M222 | Campaña | Experimento UX reversible | P094 |
| M223 | Template | Guardrails y criterios de parada | P094 |
| M224 | SOP | Rollback de disposición | P094 |
| M225 | Mini-ebook | Cartografía espacial de empresa | P095 |
| M226 | Template | Niveles semánticos y navegación accesible | P095 |
| M227 | Boilerplate | Navegación por identidad y nivel | P095 |
| M228 | Campaña | Chat y manipulación simultánea | P096 |
| M229 | Boilerplate | Selección semántica versionada | P096 |
| M230 | Suite de pruebas | Carreras entre gestos y comandos | P096 |
| M231 | Mini-ebook | Motion que explica el estado | P097 |
| M232 | Template | Storyboard de continuidad y reduced motion | P097 |
| M233 | Suite de pruebas | Foco y semántica sin animación | P097 |
