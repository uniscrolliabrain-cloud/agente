# Campaña completa: que la empresa se entienda desde dentro

Base leída: `main` en `990fcbc66`. Diseño, no autorización para programar. Implementan GPT y GitHub; Freebuf solo prueba y certifica.
Las cifras de los sprints salen de una lectura automática de las 70 composiciones D01–D10 (rama `campaign/task-planner-20261222`, `56ccf75a4`): son aproximadas.

---

# Parte 1 · La idea

## Lo que dicen tus 560 sprints

| Medida | Resultado | Qué significa |
|---|---|---|
| Terminan guardando un resultado | 557 de 560 | La **entrega** es la bisagra de toda la empresa |
| Formas de resultado con nombre propio | 473 | Una pantalla por forma sería absurdo |
| Nombran a otro profesional como destinatario, contando a LAIA | 544 de 560 | Casi nada se queda en quien lo hace |
| Formas que otro profesional lee después | 267 | El valor está en el paso de mano en mano |
| Pasan por lectura, cálculo, redacción y guardado | 94 % o más en cada paso | El esqueleto es común; cambia el contenido |

Hoy esa bisagra es débil. Una entrega guardada no dice qué profesional la hizo ni qué versión es, y repetir el trabajo sobrescribe la anterior. Al terminar la tarea se anota en el grafo de empresa, pero sin garantía: si falla, nadie se entera, y una segunda versión no se anota.

**Por eso no propongo empezar por las pantallas ni por un cliente. Propongo cerrar un ciclo que sirve para todo.**

```text
 1 HECHO          algo cambia en la empresa y queda anotado
 2 LECTURA        cada profesional lo entiende desde su oficio
 3 ATENCIÓN       se decide qué merece verse ahora
 4 REPRESENTACIÓN se enseña con la pieza adecuada
 5 INTERVENCIÓN   la persona o el agente propone, decide, hace
 6 APRENDIZAJE    lo que funcionó pasa a ser conocimiento
        └───────────► produce hechos nuevos ───────────┘
```

## Lo estable y lo dinámico

| Capa | Qué contiene | Cada cuánto cambia | Dónde vive |
|---|---|---|---|
| Quiénes somos | Mi Empresa: 64 aspectos, 192 respuestas, Núcleo, Logos, Ethos, Pathos | Rara vez, con versión | Cuaderno de empresa |
| Hacia dónde vamos | Objetivos, estrategia, 112 jornadas, 784 sprints | Por días o semanas | Historias, agenda, objetivos |
| Qué está pasando | Tareas, entregas, decisiones, recibos | Cada momento | Tareas, entregas, eventos |
| Qué hemos aprendido | Memoria, procedimientos | Cuando algo se confirma | Memoria y procedimientos |
| Cómo se ve | Pantallas y piezas | El armazón es estable; el contenido, no | Interfaz |

Regla: **una historia o un sprint nunca se muestra como algo ocurrido.** Es intención. Solo un hecho anotado dice que ocurrió.

## Un hecho, ocho lecturas

Es la prueba general de la campaña. Pedro termina la revisión de una demo:

| Quién | Qué se pregunta | De dónde sale la respuesta |
|---|---|---|
| Pedro | ¿Está bien probada? ¿Qué mejoro? | Pruebas y desconocidos de la entrega |
| Marcos | ¿Puedo enseñarla y a quién? | Estado de la entrega y oportunidad enlazada |
| Ana | ¿Me sirve para campaña? | Entrega, derechos de uso y marca |
| Carla | ¿Puedo contarla en redes? | Lo mismo, más el permiso para publicar |
| Antonio | ¿Qué ha costado? ¿Compensa? | Esfuerzo anotado; si falta, dice «sin medir» |
| Juan | ¿Qué se puede repetir? | Procedimiento usado y documentos afectados |
| LAIA | ¿Quién esperaba esto? ¿Qué se desbloquea? | Dependencias y agenda |
| Dirección | ¿Qué valor tiene y qué debo decidir? | Objetivo enlazado y decisiones pendientes |

El hecho se guarda **una vez**. Las ocho lecturas se calculan al mirar, no se copian. Abrir una pantalla no gasta inteligencia artificial; solo se usa si alguien pide una explicación o si el pensamiento lento encuentra algo que merece proponerse.

## El Presenter no es una pieza nueva

Es el acuerdo entre cuatro cosas que en gran parte ya existen: qué ha cambiado, a quién le importa, qué va primero y con qué pieza se enseña. **La pantalla y el agente consumen la misma lectura.** Así el agente no «mira» la pantalla: sabe lo mismo que ella muestra.

---

# Parte 2 · Tus doce preguntas contra el código

**Hay** = funciona. **Suelto** = construido y sin conectar. **Falta** = no existe.

| # | Pregunta | Hay | Suelto | Falta |
|---|---|---|---|---|
| 1 | Tiempo | Agenda con repeticiones, día de historia, registros con caducidad | Lectura de eventos desde un punto (`sinceId`); señal de cambios en Hoy, solo sobre recuentos y tareas | Leer juntos ayer, hoy y próximas dos semanas |
| 2 | Cognición profesional | Expediente por profesional; `FOCUS` elige páginas de Mi Empresa | Lector de seis pantallas por actor, con 87 categorías y pocas fuentes conectadas | Que un mismo hecho se lea distinto según el oficio |
| 3 | Transversal | Encargos, traspasos y mensajes entre profesionales | Grafo de empresa: guarda, pero ninguna pantalla lo consulta | Descubrir lo de otro sin que te lo manden |
| 4 | Contexto de pantalla | — | Resuelto en `campaign/rescate/direccion-sistemica`; en `main` da error si se envía | Qué objeto hay seleccionado |
| 5 | Composición UX | Vistas servidas y piezas de producto | Vocabulario y ontología de representación: definidos y vacíos | La regla que elige pieza según el trabajo |
| 6 | Atención | «Próximo paso» en Hoy, solo con tareas | `GlobalAttentionWorkspace`, sin ninguna pantalla | Orden explicable para toda la empresa |
| 7 | Proactividad | El pensamiento lento observa conversaciones y encargos | `SlowObservationBridge.observe`, que nadie llama; envío de propuestas sin pantalla | Que un cambio de la empresa despierte una propuesta |
| 8 | Aprendizaje | Tareas acabadas se vuelven memoria | Borrador y publicación de patrones, sin ruta que los use | Camino completo de trabajo repetido a procedimiento |
| 9 | SOPs | Biblioteca de procedimientos y los doce nativos | Compilación de patrones | Saber cuál toca para este trabajo |
| 10 | Memoria | Cinco memorias, estados y vigencia | — | Mostrar histórico, vigente, previsto y aprendido; compartir lo que es de todos |
| 11 | Anticipación | — | Relaciones del grafo; vencimientos en las tarjetas | «Si esto se retrasa, se para aquello» |
| 12 | Dirección general | Hoy: recuentos, equipo y actividad de tareas | — | Qué cambió, qué se desvía y qué hay que decidir |

## Lo que explica casi todo lo demás

**Solo dejan rastro las tareas, las acciones y el grafo.** Cambiar un proyecto, una cita, un documento, un contacto o una página de Mi Empresa no emite ningún hecho. Por eso no hay «qué ha cambiado», ni atención, ni proactividad sobre la empresa: nadie se entera.

El remedio tampoco exige inventar. Ya existen `entity.created` y `entity.updated`, con tipo, versión y campos cambiados. Falta que quien guarda los use.

---

# Parte 3 · Las campañas

Son siete, transversales, más una base. Ninguna pertenece a un workspace. Cada ficha **conecta un productor con un consumidor**; no se admite una que deje algo guardado sin que nadie lo lea.

## Cuatro circuitos de prueba

Cada campaña se comprueba siempre con los mismos cuatro. Así no se diseña para un solo caso.

| Circuito | Recorrido |
|---|---|
| **Comercial** | Marcos detecta una necesidad → Pedro prueba una demo → Antonio pone coste → Marcos la presenta |
| **Interno, sin cliente** | Juan ordena un procedimiento → Antonio ve lo que cuesta → LAIA avisa a quien lo usa |
| **Contenido** | Pedro entrega algo publicable → Ana lo convierte en material → Carla lo adapta → Dirección aprueba |
| **Identidad** | Cambia una página de Mi Empresa → cada profesional sabe qué de su trabajo queda anticuado |

## Base · Terreno firme

| Ficha | Resultado | Apoyo | Se acepta cuando |
|---|---|---|---|
| **T1** | Prueba que retrata cómo se comportan hoy los cuatro circuitos | A01 de Codex, ampliada | Falla exactamente donde falta algo, y dice qué |
| **T2** | Inventario de código útil que no está en `main` | `campaign/rescate/direccion-sistemica` (177 commits), `campaign/rescate/core12` y restos de TRANSVERSAL-V3 | Cada diferencia queda como «ya está», «rescatar» o «descartar», con prueba. No se fusiona ninguna rama entera |
| **T3** | Arreglos del chat en la base común | `claude/arreglos-chat` | Probados en el teléfono y aprobados por ti |

## 1 · Hechos — que todo cambio deje rastro

| Ficha | Resultado | Apoyo | Ojo con |
|---|---|---|---|
| **H1** | La entrega lleva profesional, versión, proyecto y desconocidos; una nueva versión no borra la anterior | `artifact()` en `engine/service.ts` | Contrato compartido: necesita tu visto bueno. Sustituye B03 |
| **H2** | Proyectos y agenda dejan hecho | `projects-routes.ts`, `agenda-routes.ts`, `entity.updated` | Guardar el dato y el hecho juntos, en la misma operación |
| **H3** | Mi Empresa y documentos dejan hecho | `company-routes.ts`, `/api/files` | El hecho lleva referencia y versión, nunca el texto |
| **H4** | Una tarea sabe a qué proyecto pertenece | `createTaskSchema`, tablero de tareas | Hoy el dato no se guarda. Corrige A01 y A04 |
| **H5** | Un encargo entre profesionales puede crear una tarea real | Encargos transversales | Hoy vuelve como mensaje. Corrige B02 |

*Contactos y WhatsApp siguen el mismo patrón, después y en solo lectura.*

## 2 · Lectura y atención — qué significa para mí y qué va primero

| Ficha | Resultado | Apoyo | Ojo con |
|---|---|---|---|
| **L1** | Función única «situación»: qué cambió, para quién, desde cuándo | `bus.list`, expediente profesional | Se calcula al leer. Sin tabla nueva y sin modelo |
| **L2** | Tabla de intereses: tipo de hecho × oficio → pregunta y datos | Ampliar `FOCUS` | Es una tabla revisable por ti, no una instrucción a un modelo |
| **L3** | Orden explicable: alguien espera, vence hoy, contradice, es nuevo | Reglas; después `GlobalAttentionWorkspace` | Cada elemento dice por qué está primero |
| **L4** | Hoy enseña la situación, por persona o para toda la empresa | `CommandCenterSpatial.tsx`, `TeamToday` | Primer consumidor visible |
| **L5** | El agente recibe la misma situación | `KnowledgePreparation` | Límite fijo de tamaño: lo más importante y un enlace al resto |
| **L6** | Tres tiempos: desde ayer, hoy, próximos 14 días | Agenda, rutinas, historias, vencimientos | Lo previsto se ve distinto de lo ocurrido |

## 3 · Contexto — que el agente entienda la pantalla

| Ficha | Resultado | Apoyo | Ojo con |
|---|---|---|---|
| **C1** | El chat sabe en qué pantalla estás | Rescatar `turn-ports.ts` y sus pruebas | Se porta a mano sobre el chat actual, después de T3 |
| **C2** | Sabe qué objeto tienes abierto y su versión | `navigationContext` | El servidor vuelve a comprobar el permiso; la pantalla no concede nada |
| **C3** | Vocabulario de piezas: qué enseña cada una, qué preguntas responde y qué permite | `semantic-lexicon.ts`, `representation-ontology.ts` | Lo consumen C1 y R4. Prueba: cada entrada apunta a una pieza real |

## 4 · Representación — la pieza adecuada

| Ficha | Resultado | Apoyo | Ojo con |
|---|---|---|---|
| **R1** | Un visor de resultados para las 473 formas: tronco común y pocas maneras de enseñar (texto, tabla, comparación, estados, lista, cifra, decisión) | `product/documents`, `product/metrics`, `product/decisions` | Si no reconoce la forma, enseña sus campos en lenguaje claro |
| **R2** | Expediente: todo lo que cada uno aportó a un asunto | `LivePortfolio.tsx`, `GET /api/projects/:id` | Une A02 y A03: tocan el mismo archivo; primero A03 |
| **R3** | Tareas y calendario por proyecto, persona y fecha | `product/work` | Después de H4 |
| **R4** | Regla de elección: pieza propia → visor común → vista servida → texto | C3, `ServedView` | Decide el código. El modelo puede sugerir, no elegir a ciegas |
| **R5** | Completar las 17 unidades de las 198 capacidades | Matriz del dossier | Montar solo si un circuito la pide |

**Qué se sirve y qué no.** Lo que usas a diario —Hoy, expediente, tareas, agenda, documentos, chat— es React propio. Las vistas servidas quedan para combinaciones poco frecuentes. No todo se convierte en vista servida.

## 5 · Intervención — pasar de ver a hacer

| Ficha | Resultado | Apoyo | Ojo con |
|---|---|---|---|
| **I1** | Apruebas viendo el contenido exacto que se va a ejecutar | `operations.ts`, `/api/operations` | Hoy la web solo puede rechazar. Si el contenido cambia, la aprobación caduca |
| **I2** | Propuestas del pensamiento lento visibles: qué, por qué y qué pasa si no | Propuestas de Slow y su ruta de envío | Requiere que autorices quién ejecuta |
| **I3** | Un cambio importante despierta una observación | `SlowObservationBridge.observe` | Solo con hecho comprobado, agrupado y con tope diario |
| **I4** | «Para este trabajo tienes este procedimiento» | Doce SOPs, `ProcedureLibrary` | Agente y persona ven el mismo catálogo |
| **I5** | Repos hijos como pasos utilizables: presupuesto, marca, web, clientes | Registro de capacidades | Uno cada vez, según lo pidan los sprints |

## 6 · Memoria y aprendizaje

| Ficha | Resultado | Apoyo | Ojo con |
|---|---|---|---|
| **M1** | Se distingue histórico, vigente, previsto y aprendido | Estados y vigencia de los registros | Mismo significado en pantalla y en agente |
| **M2** | Lo confirmado para la empresa lo encuentran todos; lo privado no | Visibilidad `private` y `tenant` | Compartir es una decisión, no el valor por defecto |
| **M3** | Trabajo repetido → propuesta de Juan → tu decisión → procedimiento | `reportedPattern`, `pattern-drafts.ts`, `pattern-publication.ts` | Falta la ruta que lo une. Nada se activa solo |
| **M4** | «Me sirvió / no me sirvió» mejora lo que se enseña | `FeedbackScoring` | Existe la ruta que lo guarda, pero no he visto ninguna pantalla que la use |

## 7 · Dirección y anticipación

| Ficha | Resultado | Apoyo | Ojo con |
|---|---|---|---|
| **D1** | La empresa en un minuto: qué cambió, qué se desvía, qué decides | L1–L6 | No es otro panel: es la lectura de Dirección |
| **D2** | Intención frente a hecho: sprint previsto y entrega real | Historias, agenda, entregas | Sin entrega se dice «sin constancia», no «no hecho» |
| **D3** | Consecuencias: «si se retrasa, esperan estos» | Relaciones entre tareas, entregas y grafo | Primero dependencias seguras; las estimaciones, marcadas como hipótesis |
| **D4** | Cambio de identidad: qué contenido u ofertas quedan por revisar | Hechos de H3 y referencias | Cierra el circuito de identidad |
| **D5** | Bitácora de LAIA cada diez minutos | Planificador existente, L1 | Si no hay novedades, no avisa ni gasta |

Total: **36 fichas**. Es un mapa, no un encargo cerrado: solo se detalla la ronda siguiente, y se corrige con lo aprendido en la anterior.

---

# Parte 4 · Orden

```text
T1 T2 ─► H1 H2 ─► L1 L2 ─► L4 L5      ◄ primer ciclo completo
            │         └─► L3 L6 ─► D1 D2
            ├─► H3 ─────► D4
            └─► H4 H5 ──► R3
T3 ─► C1 ─► C2 ─► C3 ─► R4
      H1 ─► R1 ─► R2 ─► I1 ─► I2 ─► I3
                        I4 ─► I5       M1 M2 ─► M3 M4       D3 D5
```

**Primera ronda, en este orden:** T1, T2, H1, H2, L1, L2, L4, L5. Al terminar, un cambio de la empresa se anota, ocho perfiles lo leen distinto, Hoy lo enseña y el agente lo sabe. Es pequeño, pero ya es general: lo siguiente añade tipos de hecho y piezas, no otra arquitectura.

**En paralelo, como mucho dos:** una de servidor y otra de web, sin archivos comunes. Estos cuatro solo los toca una ficha a la vez: `engine/service.ts`, `cognition/v2/runtime.ts`, `App.tsx`, `LivePortfolio.tsx`.

## Ramas

- `campaign/convergencia-ux-inteligencia-20261222`: solo documentos.
- `campaign/realidad-empresarial`: código común; nace de `main`.
- `realidad/H1`, `realidad/L1`…: una por ficha; nacen de la común y vuelven a ella.
- A `main` se llega al cerrar una ronda, contigo delante. No se borra ninguna rama.

## Recibo de cada ficha

1. Punto de partida y de llegada (SHA).
2. Qué pasaba antes y qué pasa ahora, en una frase para ti.
3. Quién produce, quién consume y archivos tocados.
4. Qué ocurre si falla o falta información.
5. Pruebas: PASS, FAIL, SKIP, TODO o NOT_RUN, sin maquillar.
6. Prueba con dos empresas si guarda o lee datos.
7. Consultas, tamaño y gasto de IA. Abrir, filtrar y ordenar: cero IA.

Si una ficha descubre que lo que supone no es cierto, **se detiene y lo dice**. No improvisa otra arquitectura.

## Freebuf

No programa ni diseña. Certifica en cuatro cortes, sobre un SHA fijo:

| Corte | Cuándo | Qué comprueba |
|---|---|---|
| 1 | Tras L5 | Un cambio real llega a Hoy y al agente, con lecturas distintas |
| 2 | Tras C3 y R4 | El agente describe bien la pantalla abierta |
| 3 | Tras I2 | Aprobar, rechazar y caducar; nada se ejecuta dos veces |
| 4 | Tras D5 | Los cuatro circuitos enteros y Dirección |

En cada corte: tipos, `pnpm audit:coherence`, pruebas de lo tocado, `pnpm test:capacidades`, `pnpm test:arquitectura` y recorrido en el teléfono.

---

# Parte 5 · Dónde queda tu patrimonio

| Patrimonio | Papel en esta campaña |
|---|---|
| Mi Empresa, 64 aspectos | Fuente de identidad; L2 decide qué pesa en cada oficio; H3 y D4 siguen sus cambios |
| 112 jornadas y 784 sprints | Intención en L6 y D2, y banco de pruebas: de ellos salen las formas de R1 y los pasos de I5 |
| 198 capacidades en 17 unidades | R1–R5. P05 va con I1–I2, P08 con C1–C2, P09 con T3 y C1, P14 con I4, P02 con D1 |
| 58 macroturnos | Evidencia de lo ya construido. Se consultan; no se repiten |
| Campañas A, B y C de Codex | Primera validación. A01→T1, A02+A03→R2, A04→H4+R3, A05→C1, A06→H3 (casi hecha), B01+B06→I1, B02→H5, B03+B04→H1; las C se reparten entre D y M. Lo no nombrado se decide al cerrar la primera ronda, no se da por incluido |
| CORE12 y TRANSVERSAL-V3 | Kernel, runtime y encargos no se tocan. T2 dice qué falta por rescatar |
| SOPs, patrones y repos hijos | I4, I5 y M3 |
| Estudio y Formación | En pausa; sus piezas se conservan |
| Agntia Code | Fuera: no se toca |

Un detalle pendiente ya resuelto: la capacidad **CO07** (atención y supervisión) pertenece a P05, decisiones y recibos. Lo dice tu consolidación MT16; en P10 sobra.

## De un sprint a su pantalla

1. ¿Qué forma de resultado produce? → manera de enseñarlo (R1).
2. ¿Quién la espera? → en qué lectura aparece (L2).
3. ¿Alguien tiene que decidir? → tarjeta de decisión (I1).
4. ¿Se repite? → candidato a procedimiento (M3).

Si las cuatro respuestas ya tienen pieza, **no se programa nada**.

---

# Parte 6 · Alternativas

| Camino | A favor | En contra |
|---|---|---|
| Vertical de Codex y después generalizar | Lo primero que ves es completo | Centrado en un proyecto; los hechos y las lecturas habría que rehacerlos |
| Construir cada capa entera, una tras otra | Muy ordenado | Tardas mucho en ver algo y se acumula código sin usar |
| **Ciclo fino con cuatro circuitos (recomendado)** | General desde el principio y visible en la primera ronda | Las primeras pantallas cambian poco: lo que mejora es lo que saben |

## Lo que no se construye

- Un motor Presenter central, ni otra memoria, otro bus u otro grafo.
- Una pantalla por sprint o por forma de resultado.
- Pantallas con textos escritos a mano que aparentan estar vivas.
- Ocho copias del mismo hecho.
- Una llamada a la IA cada vez que abres una vista.

## Riesgos

- **Ruido.** Si todo deja hecho, todo parece importante. L3 va antes de los avisos y I3 lleva tope.
- **Contexto pesado.** L5 tiene un tamaño máximo comprobado por una prueba.
- **Hechos perdidos.** Si el dato se guarda y el hecho no, la empresa cuenta dos historias. H2 y H3 los guardan juntos.
- **Lecturas de adorno.** Si a un oficio no le importa un hecho, no aparece. Se admiten lecturas vacías.

## Decisiones tuyas

| Decisión | Antes de |
|---|---|
| Permitir que la entrega guarde autor y versiones (cambia un contrato compartido) | H1 |
| Probar y aceptar los arreglos del chat | T3 y C1 |
| Revisar la tabla de intereses de los ocho | L4 |
| Aprobar viendo el contenido exacto (toca autoridad) | I1 |
| Quién puede ejecutar propuestas del pensamiento lento | I2 |
| Tope diario de gasto en observaciones | I3 |

No doy fecha ni coste total. Las dos primeras fichas miden lo que cuesta una de verdad, y con eso se calcula el resto.

---

# Parte 7 · Primera ronda, lista para GPT

**T1 · Retrato del estado actual.** Solo pruebas, sin tocar producto. Por circuito: crear el cambio por la ruta real y comprobar si hay hecho, si lo ve otro profesional, si llega a Hoy y si llega al expediente del agente. Lo ausente se registra como TODO con su motivo; no se fuerza en verde.

**T2 · Inventario de rescate.** Solo documento. Comparar por contenido, no por número de commits. Prioridad: `turn-ports.ts`, `chat-navigation.ts`, las pruebas `transversal-prompt`, `chat-navigation-snapshot` y `direccion-sistemica-*`.

**H1 · Entrega con autor y versión.**
Hoy: `artifact()` calcula el identificador con tarea y clave, y hace `db.put`: la segunda vez pisa la primera.
Cambio: añadir profesional, número de versión y proyecto como campos opcionales; conservar las versiones anteriores; emitir `entity.created` o `entity.updated` con tipo `artifact` en la misma operación que guarda.
Mantener: las entregas antiguas se leen igual; reintentar una tarea sin cambios no crea versión nueva.
Cuidado: `finish()` ya crea en el grafo la entidad `artifact:<id>`, que emite su propio hecho, y se traga los errores. Debe quedar **un solo** hecho por versión, no dos.
Pruebas: primera, segunda e idéntica versión; fallo entre dato y hecho; dos empresas.

**H2 · Proyectos y agenda dejan hecho.**
Hoy: guardan y no avisan. Los proyectos usan `compareAndSwapExact`; la agenda ya tiene versión.
Cambio: emitir `entity.created` o `entity.updated` con tipo, versión y nombres de los campos cambiados. Sin textos.
Comprobar antes: que el bus comparte la transacción (`usesTransactionStore`) y qué hacen hoy los avisos con esos eventos, para no llenar la campana.
Pruebas: guardar sin cambios no emite; un conflicto de versión no emite; dos empresas.

**L1 · Situación.**
Entrada: identidad autorizada, profesional opcional, desde y hasta. Salida: hechos agrupados por objeto, con referencia, versión, momento y autor; y qué fuentes no se pudieron leer.
Reglas: función pura sobre lecturas ya autorizadas; varios cambios del mismo objeto son uno; con límite; si falta una fuente se dice, no se devuelve «sin novedades».
Consumidor en la misma ficha: ruta de lectura para L4.

**L2 · Intereses por oficio.**
Tabla tipo de hecho × ocho perfiles → pregunta y datos que la responden. Partir de `FOCUS`. Si falta un dato, la respuesta es «sin medir» o «sin constancia».
Prueba principal: el hecho de la demo da ocho lecturas distintas con una sola referencia; el cambio de Mi Empresa, también.

**L4 · Hoy.** Sustituir la actividad basada solo en tareas por la situación, conservando diseño, estados de carga y error. Al elegir un profesional se ve su lectura. Cada línea abre su objeto. Lenguaje de calle.

**L5 · El agente.** Incorporar la misma lectura a `KnowledgePreparation`, con tamaño máximo. Prueba: la referencia que enseña Hoy es la misma que recibe el agente.
