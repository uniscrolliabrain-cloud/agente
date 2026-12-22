# Campaña completa: el recorrido de la empresa

Sustituye a la primera versión, que ponía la propuesta y el kernel casi al final y trataba a los empleados como agentes que trabajan. Las versiones previas quedan en el historial de Git.

Base leída: `main` en `990fcbc66`. Es diseño, no autorización para programar. Implementan GPT y GitHub; Freebuf solo prueba y certifica. AgntiaPro está en construcción: lo que falta es la siguiente parte de la obra, no un fallo.

---

# Parte 1 · El concepto

## La línea que manda

> **Slow propone → Kernel valida y autoriza → Runtime ejecuta → Fast comunica.** (README)

Todo lo demás —pantallas, empleados, sprints, memoria— se cuelga de ella.

## Qué es un empleado digital

Es un **rol**: la interfaz y el cuaderno interactivo de un departamento, con cara, voz e historia. Se habla con él en lenguaje natural.

| Capa | Qué hace | Qué no hace |
|---|---|---|
| **Personaje** | Conversa, tiene historia y tono | No tiene autoridad |
| **Departamento** | Lee en solo lectura, explica, redacta reportes; es el contexto desde el que nace una propuesta | No da de alta ni ejecuta nada |
| **Slow y JEV** | Slow propone con pruebas; JEV evalúa y clasifica | No deciden |
| **Kernel** | Comprueba identidad, reglas y versión; admite, deniega o pide revisión | No ejecuta |
| **Runtime y worker** | Ejecutan lo compilado, de forma determinista, y dejan recibo | No interpretan |
| **Empresa** | Datos, documentos, hechos y grafos que todos leen | — |

### Existen cuando se habla con ellos

> **Si alguien habla con el empleado, existe. Si no, es guion.**

| | En conversación | Sin conversación |
|---|---|---|
| **El empleado** | Contesta con su carácter, su historia y los datos reales | No existe: no piensa, no habla, no gasta |
| **Su historia** | La vive con quien le habla | Se sigue escribiendo fuera, con otro proceso y otro LLM, y se carga en la base |
| **Su sprint** | Cuenta cómo va y puede nacer una propuesta | El worker ejecuta lo compilado a su hora, si el kernel lo admite; no despierta a nadie |
| **Sus compañeros** | A petición, consulta a otro y trae la respuesta | No hablan entre ellos |

La vida del empleado sale de juntar dos cosas al abrir la conversación: **la historia**, que nunca deja de escribirse, y **los resultados reales** del worker. La historia da tono, deseo y continuidad. No es fuente de hechos: si no hay recibo, el empleado no dice que algo se hizo.

Escribir la historia es un proceso aparte. No comparte cola, presupuesto ni permisos con el worker, y su única entrada en la aplicación es la carga existente (`pnpm historias:cargar`).

## Un ejemplo entero

| Paso | Revisión de gastos |
|---|---|
| 1. Origen | Dirección habla con Antonio, **o** llega la hora de un sprint ya compilado |
| 2. Lectura | Se lee lo necesario: movimientos, límites, decisiones. Por horario, la hace el propio procedimiento |
| 3. Propuesta | «Lanzar la revisión de gastos». Desde la conversación: Slow, con motivo y pruebas, y JEV la evalúa. Por horario: regla fija, sin IA |
| 4. Kernel | Admite, deniega o pide revisión sobre el contenido exacto |
| 5. Ejecución | El worker hace los cálculos y guarda el resultado con su recibo |
| 6. Vuelta | El resultado queda como conocimiento; cuando se habla con Antonio, lo cuenta |

**La conversación y el sprint son dos entradas al mismo camino.** Ninguna se salta el kernel.

## Qué son los 784 sprints

No son solo historias. Son **el plano de lo que hará el worker**: qué leer, qué calcular, qué redactar, qué guardar y a quién le sirve. De las 70 composiciones D01–D10 (560 sprints; lectura automática, cifras aproximadas):

| Medida | Resultado | Consecuencia |
|---|---|---|
| Pasan por lectura, cálculo, redacción y guardado | 94 % o más en cada paso | Un mismo esqueleto compilable |
| Terminan guardando un resultado | 557 | La entrega es la bisagra |
| Formas de resultado con nombre propio | 473 | Un visor común, no 473 pantallas |
| Nombran a otro departamento como destinatario, contando a LAIA | 544 | El mismo resultado se lee desde varios oficios |

La historia (personaje y deseo) y la composición (pasos) son cosas distintas. La historia nunca se muestra como trabajo hecho: solo un recibo dice que algo ocurrió.

## Un hecho, ocho lecturas

Un resultado se guarda una vez y cada departamento lo lee desde su oficio. Demo revisada:

| Departamento | Pregunta |
|---|---|
| Pedro | ¿Está probada? ¿Qué falta? |
| Marcos | ¿Se puede enseñar y a quién? |
| Ana | ¿Sirve para campaña? |
| Carla | ¿Se puede contar en redes? |
| Antonio | ¿Qué ha costado? Si no consta: «sin medir» |
| Juan | ¿Qué se puede repetir? |
| LAIA | ¿Qué se desbloquea? |
| Dirección | ¿Qué valor tiene y qué hay que decidir? |

Las lecturas las calcula el código al mirar. Abrir una pantalla no gasta IA.

**El Presenter** es esto: el acuerdo entre qué cambió, a quién le importa, qué va primero y con qué pieza se enseña. No es un motor nuevo. La pantalla y la conversación reciben la misma lectura.

---

# Parte 2 · Lo que ya está puesto y lo que toca unir

| Tramo | Ya construido | Por unir o hacer |
|---|---|---|
| Origen: conversación | Chat por rol; Slow observa los turnos | — |
| Origen: sprint | Agenda, día de historia, composiciones D01–D10. El contrato admite un proponente de sistema por horario, solo con regla explícita | No he visto quién crea hoy esa propuesta |
| Lectura | Expediente por profesional, documentos, memoria, grafo de empresa y grafo cognitivo | Proyectos, agenda, documentos y Mi Empresa cambian sin dejar hecho |
| Propuesta | `operation-proposal.ts`: motivo, pruebas, clave única, rol y `authority: "none"`. Slow la genera; existe la ruta de envío | Pantalla que la muestre; configurar qué rol la lleva |
| JEV | Clasificador construido, con salida de datos controlada | Conectarlo; hoy actúan reglas simples |
| Kernel | `AuthorityGate`, reglas, revisión y recibos | Ver el contenido exacto para aprobar: la web hoy solo rechaza |
| Ejecución | Worker, SOP, procedimientos v2, runner de capacidades | Convertir composiciones en procedimientos publicados |
| Vuelta | Fast, memoria de tareas acabadas, visor de documentos | Entrega con versión; visor común; lecturas por oficio |

**Consecuencia clave.** Una propuesta solo puede apuntar a un procedimiento publicado o a una capacidad instalada. Si la revisión de gastos no está compilada, no hay nada que lanzar. Hay por tanto dos propuestas distintas:

- **Lanzar** un procedimiento que ya existe.
- **Crear** uno nuevo: nace como borrador compilado y Dirección decide si se publica.

## Las doce preguntas

| Pregunta | Respuesta en el recorrido | Fichas |
|---|---|---|
| Inteligencia temporal | Desde ayer, hoy y próximos 14 días; previsto y ocurrido se ven distintos | L1, L6, D2 |
| Cognición profesional | Mismo hecho, pregunta de cada oficio | L2 |
| Inteligencia transversal | Todos leen los mismos hechos y el grafo; nadie tiene que avisar | H1–H3, L2, R2 |
| Contexto de interfaz | La conversación sabe pantalla, objeto y versión | C1, C2 |
| Composición UX | Reglas de código eligen la pieza | C3, R4 |
| Atención | Orden explicable: espera, vence, contradice, es nuevo | L3 |
| Proactividad | Conversación u horario → propuesta al kernel | P1–P4 |
| Aprendizaje | Resultado repetido → borrador de procedimiento | M3 |
| SOPs | Cuál toca, qué hará y qué dejó | E2, E4 |
| Memoria | Histórico, vigente, previsto y aprendido | M1, M2 |
| Anticipación | Dependencias conocidas; lo estimado, como hipótesis | D3 |
| Dirección general | Qué cambió, qué se desvía y qué decidir | D1 |

---

# Parte 3 · La obra, paso a paso

Cada paso deja algo que se puede usar y sostiene al siguiente. Cada ficha une un productor con un consumidor.

## Paso 0 · Terreno

| Ficha | Resultado | Apoyo |
|---|---|---|
| **T1** | Prueba que recorre el camino entero y dice qué tramo falta | A01 de Codex, ampliada |
| **T2** | Inventario de código útil fuera de `main`, comparado por contenido | `campaign/rescate/direccion-sistemica`, `campaign/rescate/core12`, restos de TRANSVERSAL-V3 |
| **T3** | Arreglos del chat probados en el teléfono | `claude/arreglos-chat` |

## Paso 1 · La información de la empresa

| Ficha | Resultado | Apoyo |
|---|---|---|
| **H1** | La entrega guarda versión, proyecto, quién la hizo de verdad y desde qué rol | `artifact()` en `engine/service.ts` |
| **H2** | Proyectos y agenda dejan hecho al cambiar | `projects-routes.ts`, `agenda-routes.ts`, `entity.updated` |
| **H3** | Mi Empresa y documentos dejan hecho: referencia y versión, sin el texto | `company-routes.ts`, `/api/files` |
| **H4** | Una tarea sabe a qué proyecto pertenece | `createTaskSchema` |

*Quién lo hizo* puede ser Dirección, un procedimiento o la IA a petición. *Desde qué rol* es el departamento. Se guardan aparte, para que «lo hizo Dirección, como Marcos» sea verdad en los datos.

## Paso 2 · El cuaderno de cada departamento

| Ficha | Resultado | Apoyo |
|---|---|---|
| **L1** | Situación: qué cambió, desde cuándo, qué fuente no se pudo leer | `bus.list` |
| **L2** | Tabla tipo de hecho × oficio → pregunta y datos. La revisa Dirección | `FOCUS` en `company-brief.ts` |
| **L3** | Orden explicable | Reglas; después `GlobalAttentionWorkspace` |
| **L4** | Hoy y cada departamento enseñan su lectura | `CommandCenterSpatial.tsx`, `TeamToday` |
| **L5** | Al abrir la conversación, el empleado recibe su historia del día y la misma lectura de hechos, separadas y con tamaño máximo | `KnowledgePreparation` |
| **L6** | Tres tiempos, con el sprint de la hora a la vista | Agenda, historias, composiciones |
| **C1** | El rol sabe en qué pantalla se está | Rescatar `turn-ports.ts`, después de T3 |
| **C2** | Sabe qué objeto está abierto; el servidor comprueba el permiso | `navigationContext` |
| **C3** | Vocabulario de piezas: qué enseña y qué pregunta responde cada una | `semantic-lexicon.ts`, `representation-ontology.ts` |
| **R1** | Visor común de resultados: texto, tabla, comparación, estados, lista, cifra y decisión | `product/documents`, `product/metrics`, `product/decisions` |
| **R2** | Expediente: todo lo aportado a un asunto | `LivePortfolio.tsx` |
| **R3** | Trabajo por proyecto, departamento y fecha | `product/work` |
| **R4** | Regla de elección: pieza propia → visor común → vista servida → texto | C3, `ServedView` |

Las herramientas de los roles en conversación son de **solo lectura**. LAIA usa hoy el chat completo, con herramientas; igualarla a los demás cambia su comportamiento y lo decide Dirección.

## Paso 3 · Compilar el trabajo

| Ficha | Resultado | Apoyo |
|---|---|---|
| **E1** | Una composición de sprint se convierte en procedimiento compilado, con entradas y salidas comprobadas | Composiciones D01–D10, `pattern-compiler.ts` |
| **E2** | Camino completo: borrador → revisión → publicado, y catálogo por departamento | `pattern-drafts.ts`, `pattern-publication.ts`, `ProcedureLibrary.tsx` |
| **E3** | Repos hijos como pasos: presupuesto, marca, web, clientes; uno cada vez, según lo pidan los sprints | Registro de capacidades |
| **E4** | El cuaderno enseña cada proceso: qué hará, por dónde va y qué dejó | Recibos, R1 |

La IA solo entra en los pasos de redactar o interpretar, con salida tipada. Leer, calcular, comprobar y guardar es código.

## Paso 4 · Proponer y decidir

| Ficha | Resultado | Apoyo |
|---|---|---|
| **P1** | De la conversación sale una propuesta visible: qué, por qué, con qué pruebas y qué pasa si no | Slow, `slow-proposals.ts` |
| **P2** | A la hora del sprint se propone al kernel el procedimiento publicado, una sola vez y sin despertar al empleado | Agenda, proponente de sistema por horario |
| **P3** | JEV evalúa antes del kernel; si no puede, se abstiene y consta | `jev-classifier.ts` |
| **P4** | La propuesta llega al kernel con el rol configurado | `/slow/:id/submit`, `COGNITION_V2_SLOW_EXECUTORS` |
| **P5** | Se aprueba viendo el contenido exacto; si cambia, caduca | `operations.ts`, `/api/operations` |
| **P6** | Recorrido visible: leído → propuesto → decidido → ejecutado → contado | CognitionTimeline, `journey` |
| **P7** | «Pregúntaselo a Marcos»: consulta a otro departamento y vuelta con la respuesta | `transversal/errands` |
| **P8** | Tope de gasto diario para toda la IA de la aplicación; al llegar, se avisa y lo determinista sigue | Hoy hay un tope por hora para la observación de conversaciones (`SLOW_CALLS_PER_HOUR`), no uno diario común |

P2 no usa IA para decidir: propone el horario, con regla explícita del kernel. Si un procedimiento aprobado incluye un paso de redactar, ese paso cuenta en P8. Un sprint sin procedimiento publicado se queda como plan y así se muestra.

P7 conserva lo que ya hace el código: el encargo nace de algo que pide una persona, es un solo trabajo y no abre otros encargos.

## Paso 5 · Memoria y aprendizaje

| Ficha | Resultado | Apoyo |
|---|---|---|
| **M1** | Histórico, vigente, previsto y aprendido se distinguen igual en pantalla y conversación | Estados y vigencia de los registros |
| **M2** | Lo confirmado para la empresa lo leen todos los departamentos; lo privado, no | Visibilidad `private` y `tenant` |
| **M3** | Trabajo repetido → propuesta de procedimiento → decisión de Dirección | `reportedPattern`, E2 |
| **M4** | «Me sirvió / no me sirvió» mejora lo que se enseña | `FeedbackScoring`, `/feedback` |

## Paso 6 · Dirección

| Ficha | Resultado | Apoyo |
|---|---|---|
| **D1** | La empresa en un minuto: qué cambió, qué se desvía, qué decidir | L1–L6 |
| **D2** | Sprint previsto frente a recibo real; sin recibo, «sin constancia» | Composiciones, entregas |
| **D3** | Qué espera a qué, y qué se para si algo se retrasa | Relaciones del grafo |
| **D4** | Al cambiar Mi Empresa, qué ofertas y contenidos hay que revisar | H3 |
| **D5** | Bitácora de LAIA: la calcula el código con los hechos; LAIA la cuenta cuando se habla con ella | L1, planificador existente |

Total: **41 fichas**. Es un mapa: solo se detalla la ronda siguiente.

---

# Parte 4 · Orden

| Ronda | Fichas | Al terminar |
|---|---|---|
| **1. Leer** | T1, T2, H1, H2, L1, L2, L4, L5 | Un cambio real llega a Hoy y a la conversación, con lectura por departamento |
| **2. Una vuelta entera** | P8, R1, E1, E2, P4, P5, P1, P6 | Un solo procedimiento interno y sin efectos externos recorre la línea del README de punta a punta |
| **3. Los sprints** | L6, P2, E4, H4, R2, R3, P7 | Lo compilado corre a su hora y el empleado lo cuenta cuando se le habla |
| **4. Contexto y criterio** | T3, C1–C3, R4, L3, P3 | El rol entiende la pantalla y JEV evalúa |
| **5. Crecer** | H3, E3, M1–M4, D1–D5 | Más procesos, aprendizaje y Dirección |

T3 puede adelantarse en cuanto Dirección lo pruebe en el teléfono; no depende de nadie.

La ronda 2 es la que demuestra el concepto. Candidato: revisión de gastos. Si no hay movimientos cargados, el resultado correcto es «sin datos para revisar»; no se inventan cifras.

**Cuatro circuitos de prueba:** comercial (Marcos, Pedro, Antonio); interno sin cliente (Juan, Antonio); contenido (Pedro, Ana, Carla); identidad (cambia Mi Empresa). Así no se diseña para un solo caso.

## Ramas

- `campaign/convergencia-ux-inteligencia-20261222`: documentos.
- `campaign/recorrido-empresa`: código común, nace de `main`.
- `recorrido/T1`, `recorrido/H1`…: una por ficha; vuelven a la común.
- A `main` se llega al cerrar una ronda, con Dirección delante. No se borra ninguna rama.

Como mucho dos fichas a la vez y sin archivos comunes. Solo una toca en cada momento `engine/service.ts`, `cognition/v2/runtime.ts`, `App.tsx` o `LivePortfolio.tsx`.

## Recibo de cada ficha

1. SHA de partida y llegada.
2. Antes y después, en una frase sin tecnicismos.
3. Qué tramo de la línea mejora, quién produce y quién consume.
4. Qué pasa si falla o falta información.
5. Pruebas PASS, FAIL, SKIP, TODO o NOT_RUN, sin maquillar; dos empresas si lee o guarda datos.
6. Consultas, tamaño y gasto de IA.

Si lo que supone la ficha no es cierto, se detiene y lo dice.

## Freebuf

Certifica sobre un SHA fijo al cerrar cada ronda: tipos, `pnpm audit:coherence`, pruebas de lo tocado, `pnpm test:capacidades`, `pnpm test:arquitectura` y recorrido en el teléfono. En la ronda 2 comprueba además: denegar, pedir revisión, aprobar, caducar, repetir sin duplicar y fallo a mitad de ejecución.

---

# Parte 5 · Tu patrimonio en el recorrido

| Patrimonio | Tramo |
|---|---|
| Mi Empresa, 64 aspectos | Lectura: qué somos. L2, H3, D4 |
| 112 jornadas | Historia del personaje, escrita fuera y siempre en marcha. L5, L6 |
| 784 sprints | Plano de los procedimientos y origen por horario. E1, P2, D2 |
| 198 capacidades UX, 17 unidades | Cómo se ve cada tramo. Lectura: P02–P04, P06–P12. Decisión: P05. Procedimientos: P14. Composición: P01, P17 |
| 58 macroturnos | Evidencia de lo construido; se consulta, no se repite |
| Campañas de Codex | A01→T1; A02 y A03→R2; A04→H4 y R3; A05→C1; A06→H3; B01→P1; B03 y B04→H1; B06→P5. B02→P7. El resto se decide al cerrar la ronda 1 |
| CORE12 y TRANSVERSAL-V3 | Son la columna. Se usan; no se rehacen |
| SOPs, patrones y repos hijos | Lo que el kernel puede admitir. E1–E3 |
| Estudio y Formación | En pausa, se conservan |
| Agntia Code | Fuera: no se toca |

La capacidad **CO07** pertenece a la unidad P05, según la consolidación MT16.

## Lo que no se construye

- Empleados que piensen, hablen o gasten cuando nadie habla con ellos.
- Un generador de historias dentro de la aplicación: se escriben fuera.
- Herramientas de escritura para los roles.
- Otro motor, otra memoria, otro bus, otro grafo o un Presenter central.
- Una pantalla por sprint, ni pantallas con textos fijos que aparentan estar vivas.

## Decisiones de Dirección

| Decisión | Antes de |
|---|---|
| Entrega con versión, autor real y rol (contrato compartido) | H1 |
| Tabla de lecturas de los ocho departamentos | L4 |
| Primer procedimiento de la vuelta entera | E1 |
| Qué rol puede llevar propuestas al kernel | P4 |
| Aprobar viendo el contenido exacto (autoridad) | P5 |
| Tope de gasto diario | P8 |
| Qué sprints proponen por horario | P2 |
| Política de datos para JEV | P3 |

No hay fecha ni coste total: las dos primeras fichas miden lo que cuesta una de verdad.

---

# Parte 6 · Ronda 1, lista para GPT

**T1 · Retrato del recorrido.** Solo pruebas. Por circuito: crear el cambio por su ruta real y comprobar tramo a tramo si hay hecho, lectura, propuesta, decisión, ejecución y vuelta. Lo ausente queda como TODO con motivo; no se fuerza en verde.

**T2 · Inventario de rescate.** Solo documento. Cada diferencia: «ya está», «rescatar» o «descartar», con prueba. Prioridad: `turn-ports.ts`, `chat-navigation.ts` y sus pruebas. No se fusiona ninguna rama entera.

**H1 · Entrega con versión y autor.** Hoy `artifact()` calcula el identificador con tarea y clave y hace `db.put`: la segunda vez pisa la primera. Añadir como opcionales versión, proyecto, autor real y rol; conservar versiones anteriores; emitir `entity.created` o `entity.updated` de tipo `artifact` en la misma operación. Las antiguas se leen igual; reintentar sin cambios no crea versión. `finish()` ya crea en el grafo `artifact:<id>`, que emite su hecho, y se traga los errores: debe quedar un solo hecho por versión. Pruebas: primera, segunda e idéntica; fallo entre dato y hecho; dos empresas.

**H2 · Proyectos y agenda dejan hecho.** Emitir `entity.created` o `entity.updated` con tipo, versión y nombres de campos cambiados, sin textos y junto al guardado. Comprobar antes que el bus comparte transacción (`usesTransactionStore`) y qué hacen los avisos con esos eventos. Guardar sin cambios o con conflicto de versión no emite.

**L1 · Situación.** Entrada: identidad autorizada, departamento opcional, desde y hasta. Salida: hechos agrupados por objeto con referencia, versión, momento, autor y rol, y las fuentes que no se pudieron leer. Función pura, con límite, sin tabla nueva y sin modelo. Si falta una fuente se dice; no se devuelve «sin novedades».

**L2 · Lecturas por oficio.** Tabla tipo de hecho × ocho departamentos → pregunta y datos. Una lectura puede quedar vacía si a ese oficio no le importa. Prueba: la demo da lecturas distintas con una sola referencia; el cambio de Mi Empresa, también.

**L4 · Hoy y departamento.** Sustituir la actividad basada solo en tareas por la situación, conservando diseño y estados de carga y error. Cada línea abre su objeto. Lenguaje de calle.

**L5 · Conversación.** Añadir la misma lectura a `KnowledgePreparation`, con tamaño máximo. Prueba: la referencia que enseña Hoy es la que recibe el rol, y el rol no dispone de ninguna herramienta de escritura.
