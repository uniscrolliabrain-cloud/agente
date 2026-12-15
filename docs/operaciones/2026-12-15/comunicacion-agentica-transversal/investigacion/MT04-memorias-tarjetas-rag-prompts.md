# MT04 — Memorias, tarjetas, RAG y prompts

**Base inspeccionada:** `main`, commit [0ce7b12e](https://github.com/uniscrolliabrain-cloud/agente/commit/0ce7b12e993649201ec151008286ae35d038cafd).

## 1. Las cinco memorias tienen productores reales

He profundizado en `FiveMemories`, `ReceiptMemoryProjector` y `CognitiveProjector`.

No son únicamente clasificaciones conceptuales. Existen mecanismos que producen memorias a partir de eventos, recibos, tarjetas cognitivas y operaciones anteriores.

El [`ReceiptMemoryProjector`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/cognition/v2/receipt-memory.ts) ya realiza automáticamente varias operaciones:

| Operación existente | Resultado |
|---|---|
| Procesar recibos de tareas | Memorias de ejecución |
| Procesar pasos de SOP | Memorias de procedimientos |
| Consolidar episodios de una misma operación | Retrospectiva |
| Procesar tarjetas seleccionadas de Slow | Conocimiento semántico |
| `failureLesson()` | Aprendizaje derivado de fallos |
| `reportedPattern()` | Identificación de patrones operativos |

Además, espera a que la proyección cognitiva original esté confirmada antes de producir memorias derivadas.

La infraestructura evita que una afirmación del modelo se convierta automáticamente en un hecho empresarial verificado.

## 2. Ya existe un empaquetador de contexto con cuotas

He encontrado [`packLongitudinalContext()`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/cognition/v2/longitudinal/pack.ts).

Admite cuatro grupos de información:

| Grupo existente | Identificador |
|---|---|
| Anclajes | `anchor` |
| Briefing | `brief` |
| Narrativa | `narrative` |
| Información general | `general` |

También permite marcar elementos como obligatorios, asignar cuotas y prioridades, eliminar duplicados, detectar referencias contradictorias y señalar cuándo queda fuera información obligatoria.

Esto es especialmente aprovechable para preparar el contexto de cualquier conversación.

Sin embargo, la recuperación longitudinal que hemos inspeccionado actualmente alimenta este empaquetador con elementos del grupo `narrative`, todos con prioridad 50 y ninguno obligatorio.

**Hay más capacidad disponible en el empaquetador que la que actualmente aprovecha ese productor.**

Antes de crear otro mecanismo de composición de contexto, debemos localizar todos los consumidores de este contrato.

## 3. Las cinco memorias: implementación exacta

Todas reutilizan el mismo almacén de proyecciones versionadas y el bus de eventos existente.

| Memoria | Productor existente | Contenido |
|---|---|---|
| Episódica | `fromEvent()` | Eventos y resultados de operaciones |
| Procedimental | `fromEvent()` | Pasos realizados en SOPs |
| Semántica | `semanticFromCard()` | Conocimiento derivado de tarjetas |
| Autobiográfica | `autobiographical()` | Consolidación de episodios relacionados |
| De trabajo | `working()` | Información temporal con caducidad |

La memoria de trabajo admite una duración de entre un segundo y una hora.

He comprobado también que las memorias conservan su procedencia y estado epistémico. Una hipótesis sigue siendo una hipótesis; un resultado comunicado no equivale automáticamente a un efecto externo confirmado.

Fuente: [`memory.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/cognition/v2/memory.ts).

## 4. El algoritmo real de selección de contexto

`contextScorer()` calcula actualmente la puntuación de cada registro así:

$$
S=(0.5R+0.3U+0.2N+C)\times F
$$

Donde:

- R: relevancia declarada.
- U: urgencia.
- N: novedad.
- C: número de palabras de la consulta presentes en el contenido.
- F: multiplicador de feedback, entre 0,5 y 1,5.

El feedback está conectado a memorias episódicas y procedimentales que contienen referencias explícitas a tareas o SOPs.

Hay, además, otro algoritmo existente en el recorrido anterior, dentro de `context/budget.ts`, que utiliza similitud semántica, recencia, autoridad y correspondencia con el rol.

No voy a elegir uno arbitrariamente. Hay que investigar cómo se desarrollaron ambos recorridos y cuáles de sus mecanismos siguen siendo aprovechables.

## 5. Presupuesto efectivo de contexto de Fast

He comprobado los límites que aplica actualmente Cognition V2.

| Elemento | Límite actual |
|---|---:|
| Snapshot contextual predeterminado | 4.000 bytes |
| Referencias por snapshot | 10 |
| Candidatos recuperados inicialmente | Hasta 81 con configuración predeterminada |
| Presupuesto longitudinal | 1.000 bytes del snapshot |
| Referencias longitudinales | Hasta 2 |
| Conocimiento profesional | Hasta 8.000 bytes |
| Historial reconstruido | 9 turnos previos |
| Entrada global de Fast | 32.000 bytes |
| Vigencia del snapshot | 60 segundos |

El código utiliza bytes UTF-8 como estimación conservadora de tokens. No son equivalentes a tokens reales del proveedor.

### Distribución actual del snapshot predeterminado

| Porcentaje | Contenido |
|---|---|
| 75% | Registros cognitivos: espacio restante |
| 25% | Memoria longitudinal: hasta 1.000 bytes |

El espacio longitudinal no utilizado puede aprovecharse para otros registros.

En el recorrido anterior también existen presupuestos independientes para roles, entidades, memorias, eventos y documentos.

Por tanto, ya contamos con mecanismos de distribución contextual por categorías. Debemos estudiar su reutilización antes de crear otros.

## 6. RAG profesional: construido, pero su alimentación automática no está acreditada

En [`rag.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/cognition/v2/rag.ts) existe `PreparedRagContext`.

Su implementación permite:

- Recuperar documentos autorizados.
- Restringir la búsqueda a fuentes profesionales concretas.
- Fijar versiones de documentos.
- Excluir referencias obsoletas.
- Verificar la generación del índice.
- Transformar resultados documentales en memorias semánticas.
- Publicarlos mediante el bus cognitivo existente.

Sin embargo, buscando `preparedRag.prepare()` he localizado como consumidor directo la ruta HTTP de Cognition V2.

No he localizado todavía un disparador automático que prepare el conocimiento documental necesario antes de cada conversación.

Esto es relevante para Ana: tener sus documentos indexados no garantiza que Fast reciba sus fragmentos relevantes cuando los necesita.

## 7. Existe otro ensamblador contextual que debemos recuperar

En el recorrido anterior tenemos:

| Archivo | Responsabilidad |
|---|---|
| `context/engine.ts` | Construcción del paquete contextual |
| `context/assembly.ts` | Ensamblado y renderizado |
| `context/budget.ts` | Distribución del presupuesto |
| `feedback/scoring.ts` | Ajustes derivados del feedback |
| `conversation.ts` | Consumo conversacional |
| `model.ts` | Consumo desde el runtime |

He confirmado que `renderContext()` tiene consumidores reales en `conversation.ts` y `model.ts`.

En consecuencia, tenemos que reconciliar el patrimonio contextual de ambos recorridos, no descartarlo por ser anterior.

## 8. Referencias cruzadas recuperadas

| Función | Consumidores localizados |
|---|---|
| `packLongitudinalContext()` | Memoria longitudinal y pruebas |
| `memories.working()` | API cognitiva, script PMV y pruebas |
| `semanticFromCard()` | Proyector de memorias y pruebas |
| `preparedRag.prepare()` | API cognitiva |
| `renderContext()` | Conversación y modelo del runtime |
| `professionalContextQuery()` | Runtime V2 y pruebas |
| `contextScorer()` | Context Serving y Global Attention |
| `FeedbackScoring` | Ensambladores V1 y V2 |

Dos conclusiones respaldadas por estas búsquedas:

- La memoria de trabajo existe, pero no he localizado su alimentación automática desde la navegación habitual del usuario.
- El feedback ya conecta parcialmente ambas generaciones del sistema contextual mediante una implementación compartida.

## 9. Pruebas existentes recuperadas

| Suite | Cobertura examinable |
|---|---|
| `core-09/five-memory.test.ts` | Cinco memorias |
| `core-09/receipt-memory.test.ts` | Memorias de recibos |
| `core-09/failure-lesson.test.ts` | Aprendizaje de fallos |
| `core-09/reported-pattern.test.ts` | Patrones operativos |
| `core-09/feedback-attention.test.ts` | Relevancia y feedback |
| `core-09/attention-longitudinal.test.ts` | Recuperación longitudinal |
| `trans05-pure-longitudinal.test.ts` | Empaquetado contextual |
| `trans05-longitudinal-mounted.test.ts` | Montaje de memoria longitudinal |
| `trans05-longitudinal-retention.test.ts` | Retención |
| `cognition-v2-rag.test.ts` | RAG preparado |
| `context-engine.test.ts` | Ensamblador contextual anterior |
| `context-secret-exposure.test.ts` | Protección de información sensible |

## 10. Balance del macroturno

| Componente | Evidencia actual |
|---|---|
| Cinco memorias | Implementadas |
| Productores automáticos de memorias | Implementados |
| Aprendizaje por experiencia | Implementado parcialmente |
| Memoria longitudinal | Implementada |
| Empaquetado contextual por cuotas | Implementado |
| RAG profesional versionado | Implementado |
| Ranking contextual | Implementado |
| Feedback aplicado al contexto | Implementado |
| Registro del prompt efectivo | Implementado |
| Preparación documental automática | Consumidor no localizado |
| Alimentación situacional de memoria de trabajo | Consumidor no localizado |
| Reconciliación contextual V1/V2 | Pendiente de investigación final |

---

**4/9 — Investigación acumulada.**

**MT04 terminado.** Sin cambios de código ni nuevos diseños. Las pruebas están localizadas, no ejecutadas; la activación efectiva en producción sigue pendiente de verificar.

Siguiente: **MT05 — Identidades, roles, actores humanos, profesionales digitales, permisos, relaciones y transferencias.**
