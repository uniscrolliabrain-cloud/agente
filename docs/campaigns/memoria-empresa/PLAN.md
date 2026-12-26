# Memoria de empresa: cerrar el ciclo

26 de diciembre de 2026. Código mirado en `antesala` `534bab77e`. Reúne dos revisiones: esta y la de Muse (`Muse-Atelier`, 26-12, hecha sobre `main` `6448c899d`). Entre las dos versiones no cambió nada en `engine/cognition`, `engine/agents` ni `kernel`, así que lo de Muse sobre la memoria se puede contrastar aquí. Es un plan: no autoriza a cambiar permisos, datos ni producción.

**Lo que pide el fundador:** que un agente, cuando se lo pida, comprenda todos los chats, el pasado, el presente, el futuro y la empresa entera.

## Conclusión

El diseño ya contiene casi todas las piezas. Falta que un recuerdo **madure**: hoy cada nota nace, se guarda y no vuelve a cambiar. Los agentes acumulan notas, pero no forman una comprensión.

El ciclo del MASTER es Observar → Normalizar → Relacionar → Atender → Interpretar → Presentar → Publicar → Inyectar → Caducar → Auditar. Está cortado en **Relacionar**, y por eso lo de después trabaja con notas sueltas.

## Qué pasa hoy con una frase

«El presupuesto de peluquerías es 1.480 €». Días después, en otro chat: «Al final lo dejamos en 1.650 €».

| Paso | Pieza | Qué hace |
|---|---|---|
| Observar | `human-turns.ts` | Guarda la frase con su recibo. Bien |
| Interpretar | `slow.ts`, `slow-observation.ts` | Slow escribe una tarjeta por turno. Ve hasta cuatro mensajes de **ese** chat y, como mucho, cinco títulos de notas que Fast ya tenía delante |
| Clasificar | `card-ontology.ts`, JEV | Pone familia y seis polos. JEV, solo si está activado para la empresa |
| Relacionar | `storage.ts` | Solo escribe `derived_from`. Nadie escribe `about`, `supports`, `contradicts` ni `supersedes` |
| Atender | `contextScorer` en `context.ts` | Cuenta palabras y suma relevancia, urgencia y novedad. No usa familia, polos, disputa ni vigencia |
| Inyectar | `professional-prompt.ts` | Fast recibe las dos cifras, sin saber cuál vale |

Ejecutado en el runtime real, con base vacía, datos inventados y modelo simulado:

- Fast recibió **1.480 y 1.650**, sin ninguna marca de cuál está vigente.
- Todos los objetos guardados tenían `revision: 1`. En el código, todos los productores de tarjetas y memorias escriben un 1 fijo.
- Slow no vio la primera tarjeta al escribir la segunda.
- La corrección no activó la habilidad `feedback`: `selectJournalSkill` busca «corrige» o «rectifica», y nadie habla así.

## La clave: el mecanismo ya funciona

Publiqué a mano la **versión 2** de la primera tarjeta. Sin tocar nada más, las tres copias de 1.480 desaparecieron del contexto y quedó solo 1.650. `resolve` sirve siempre la última versión, y lo derivado de una versión vieja deja de valer.

Falta quien publique esa versión 2. Las piezas para decidirlo también existen:

- `longitudinalDeltaSchema`: `add`, `refine`, `dispute`, `supersede`.
- `validateLongitudinalProposal`: comprueba pruebas y destino, y **protege lo que dijo la persona**. El modelo solo puede ponerlo en disputa, nunca pisarlo.
- `anchorAnnotationSchema`: decisión, intención, invariante, pregunta, corrección…

Hoy solo se llama a `candidateDeltaFromCard`, que siempre propone `add` y siempre con `anchors: []`.

## Los diez cortes

1. **Nadie relaciona.** Slow recibe algún título suelto, sin contenido ni identificador, y no puede señalar a cuál corrige.
2. **Nada madura.** No hay quien publique la versión 2 ni guarde anclas.
3. **El futuro está apagado.** La ontología tiene fecha límite, horizonte y vigencia, pero `provider.ts` ordena a Slow dejar vacíos `urgency`, `freshness` y `business_impact`, y `slow.ts` fija urgencia y contradicción a 0.
4. **Una frase ocupa tres sitios.** Con habilidad activa, la misma frase entró tres veces en Fast: tarjeta, copia semántica y «Propuesta longitudinal». Quitan hueco a otros recuerdos.
5. **Las decisiones no pasan a memoria semántica.** `receipt-memory.ts` admite observación, procedimiento, laguna e hipótesis. Decisión, riesgo y oportunidad se quedan en tarjeta suelta.
6. **Las tarjetas no cuelgan de la empresa.** El grafo de negocio tiene clientes y proyectos; la cognición V2 no lo lee ni escribe `about`. La ficha profesional sí trae la cartera.
7. **La memoria autobiográfica solo conoce tareas.** Resume pasos de una misma tarea, nunca conversaciones ni proyectos.

8. **Hay dos memorias que no se leen.** Lo que LAIA apunta con `remember_fact` va a `memories`, sin rol. Cognición V2, donde hablan los profesionales, no lee esa colección. *(encontrado siguiendo a Muse)*
9. **Lo que pasa en la empresa no llega.** El contexto antiguo solo trae eventos si la petición nombra una entidad (`context/engine.ts`), y V2 no los trae. WhatsApp entrante crea bandeja y tarea, no recuerdo. *(Muse)*
10. **Las fichas nuevas no recuerdan.** Son la empresa real: 22 sitios con clientes, facturas, contratos y pedidos. Los agentes las consultan con `fichas_buscar`, pero ninguna entra en el grafo ni emite un evento. Ensayado: al pasar un cliente de 1.480 a 1.650, el historial dice «Cambió: Valor» y **el 1.480 desaparece**.

Aparte, el `Promoter` del kernel clasifica pensamientos hacia «memoria» y «grafo de negocio», pero sus cuatro llamadas en producción no le pasan ninguno de los dos: decide y no escribe. No conviene conectarlo a otra memoria paralela. El kernel gobierna y audita; la memoria vive en V2.

## Cómo se cierra, con las mismas piezas

**Al terminar un turno:**

1. **Atención** busca las tarjetas vigentes más cercanas, de cualquier chat de esa persona, y se las da a Slow como prueba. `resolveInferenceEvidence` ya admite tarjetas.
2. **Slow** escribe su nota y propone un delta: nuevo, precisa, discute o sustituye a tal tarjeta.
3. **JEV** contesta una pregunta cerrada por pareja: ¿lo mismo, lo precisa, lo contradice o no tiene que ver? Es su trabajo natural. Hoy solo pregunta familia y polos, así que hay que ampliar su contrato y su permiso de salida.
4. **El validador** comprueba. Si toca algo dicho por la persona, queda **en disputa** y el agente pregunta: «¿Ahora son 1.650?».
5. Con el sí, se publica la **versión 2**. Lo viejo queda como historia.

**De noche**, como SOP del runtime, la misma operación sobre lo que nunca coincidió en un turno: repetidos, contradicciones, plazos vencidos y preguntas sin contestar. Solo propone.

### Pasado, presente y futuro

No hace falta otro tipo de recuerdo. Son lecturas de las ocho familias:

| Tiempo | Qué se lee |
|---|---|
| Pasado | Versiones anteriores, resultados y capítulos por proyecto (autobiográfica) |
| Presente | Última versión activa de observaciones, decisiones y procedimientos |
| Futuro | Decisiones con fecha límite, riesgos y oportunidades con horizonte, lagunas abiertas, agenda y sprints |

Las fechas se rellenan solo si están en el texto. Una hipótesis se cuenta como hipótesis.

### La empresa al completo

Cada tarjeta se une con `about` a su cliente, proyecto, persona o proceso. **La raíz son las fichas**, que ya tienen identificador, versión y permisos; no se crea otra lista de clientes. La cifra vigente la da la ficha y la conversación explica el porqué. Si no coinciden, se pregunta. El worker prepara por cada uno una página viva: qué es, qué se decidió, qué falta, qué riesgo hay y qué viene. Con esas páginas prepara la de la empresa. Es el mismo patrón que `company-briefs`.

Las páginas respetan quién ve cada ficha: facturas, contratos y personal son solo de quien dirige, y los gastos, de quien los apuntó. Por eso no puede haber una única página de empresa para todos.

Así Fast sigue leyendo poco y ya preparado. Si el fundador pide «repásalo todo», Slow recorre las páginas y baja a las tarjetas y a los chats originales, por partes, diciendo lo que no pudo leer.

### Dónde entra CROMA

Los seis polos ya se guardan y viajan en el texto de la tarjeta, pero nadie decide con ellos: el selector recibe todos los polos a `null` y pesos vacíos. Usos concretos:

- **Elegir la habilidad de Slow** por la orientación de las tarjetas vecinas, no por palabras sueltas: mucho «verificar» y una disputa → `contradiction`; mucho «generar» → `perspectives`.
- **Elegir qué atender** según la pregunta: decidir un gasto pide «proteger» y «verificar»; buscar ideas, «explorar» y «generar».

Los pesos se ponen después del examen, no a ojo.

## Qué hay de lo de Muse

| Lo que dice | Comprobado en `antesala` |
|---|---|
| El historial depende del hilo y de la versión del perfil; nueve pares y sin resumen | Cierto. `recentCompletedNow` filtra por `persona_digest` |
| Búsqueda literal, solo con el último mensaje | Cierto, y además no quita acentos |
| Solo una jornada de sprints; dossier solo si sobra sitio | Cierto |
| `remember_fact` se duplica y no lleva rol | Cierto. Más grave: V2 no lo lee (corte 8) |
| La voz no alimenta la memoria | A medias. Las llamadas de la app pasan por el chat y sí se recuerdan; las telefónicas no |
| Memoria longitudinal apagada | De fábrica, sí. En el servidor no se ve desde aquí |
| Historial de registros sin cablear | Cierto. `RECORD_HISTORY_ENABLED=true` **no hace nada**: nadie pasa el almacén a `withWrite` |
| Lecciones y patrones, escritos y no leídos | Cierto. Los hechos aprendidos (`learning-facts`) sí se leen, solo en V1 |
| Columna y HNSW de vectores sin uso | Cierto. Los vectores están en el JSON y la búsqueda no usa ese índice |
| `BINDINGS=[]`: 124 eventos nunca salen | Cierto. No conviene cablearlos uno a uno: gran parte de esos sitios ahora son fichas |
| Faltan pantallas de clientes, voz y vídeo | En parte superado por fichas, Espacio, voz propia y vídeo. La lista de pantallas hay que repasarla |

En dos cosas no se sigue su propuesta tal cual:

- **«Gana lo más reciente».** Una frase reciente puede ser una broma, una hipótesis o un error, y hoy el validador impide pisar lo que dijo la persona. Se marca en disputa y se pregunta.
- **Memoria común para todos.** Lo privado de una conversación no sube solo. Se comparte lo que está en una ficha visible para esa persona, o lo que ella decide compartir.

## Orden de trabajo

Encaja en [LISTA](../pendientes/LISTA.md) §2 y toca parte de §5, aparcada «hasta que la medición lo pida». Los ensayos de arriba son una primera medición; el fundador decide si bastan. Cada paso es un PR a `antesala`, con interruptor y prueba.

| # | Paso | Hecho cuando |
|---|---|---|
| 0 | **Examen** de 30 preguntas reales: pasado, presente, futuro, corrección y empresa | Hay una nota de partida |
| 1 | **Que la memoria no se pierda** (abajo), una frase en un sitio y `remember_fact` guardando en V2 | Los ensayos dan bien, y Marcos sabe lo que se le dijo a LAIA |
| 1b | **Las fichas recuerdan**: guardar valor anterior y nuevo, y emitir un evento por cambio | «¿Cuánto era antes?» se contesta |
| 2 | **Relacionar**: Slow recibe las vecinas y propone deltas con destino | La corrección apunta a la tarjeta de 1.480 |
| 3 | **Madurar**: disputa, pregunta y versión 2 | Fast dice 1.650 y sabe que antes era 1.480 |
| 4 | **Futuro**: fechas y vigencia | «¿Qué tengo comprometido?» sale bien |
| 5 | **Empresa**: `about` hacia las fichas, páginas por cliente y proyecto, y WhatsApp, teléfono y correo como eventos | «Cuéntame todo de X» cita sus fuentes, y quien no dirige no ve facturas |
| 6 | **Repaso nocturno y a fondo** | Encuentra una contradicción entre dos chats viejos |
| 7 | **CROMA decide**, con pesos medidos | Mejora la nota del examen; si no, no entra |
| 8 | **Verlo en Mentes**: versiones, disputas, fijar y olvidar | El fundador corrige un recuerdo desde la app |

### Paso 1: lo que hoy se pierde

Reproducido el 25 de diciembre, salvo lo indicado:

- La memoria literal de chats busca la pregunta entera. «presupuesto» encuentra; «¿qué presupuesto acordamos?» no. `segmentsReport`.
- Cambiar el nombre visible de un agente oculta lo aprendido con él. `verifyHumanOrigin` lo exige y una prueba lo protege.
- Cambiar el rol de una persona oculta sus notas.
- Con 120 notas nuevas parecidas, una decisión antigua no entra.
- De los sprints solo se recuerda una jornada: hoy o la última con informes. `renderMemories`.
- Los agentes no tienen herramienta para buscar en los chats *(leído, sin ensayo)*.
- Los chats anteriores al registro no están importados *(leído, sin ensayo)*.

## Qué no hacer

- Un `MemoryRecord` nuevo: `cognitiveRecordSchema` más la ontología ya lo cubren.
- Neo4j, Redis u otra memoria en paralelo.
- Que un modelo pise lo que dijo la persona.
- Borrar lo viejo: se versiona. Olvidar porque la persona lo pide es otra cosa y sí se cumple.

## Por decidir

1. Si se saca de §5 la consolidación. *(propuesta: sí, pasos 2 y 3)*
2. Si cambiar el nombre de un agente conserva lo aprendido. *(propuesta: sí; retirar un permiso sigue cortando)*
3. Si una corrección clara del propio fundador se aplica sin preguntar. *(propuesta: preguntar siempre en dinero y decisiones)*

4. Si WhatsApp, teléfono y correo pasan a la memoria, y quién los ve. *(propuesta: solo quien atiende a ese cliente y quien dirige)*

## Límites de esta revisión

Los ensayos usaron un modelo simulado: prueban el recorrido, no la calidad de Slow ni de JEV. No se ha comprobado qué está encendido en el servidor ni se han leído chats reales.
