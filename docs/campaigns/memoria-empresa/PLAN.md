# Memoria de empresa: que los agentes entiendan todos los chats

25 de diciembre de 2026. Mirado en `antesala` `0cb1e04eb`. Es un plan, no un encargo: no autoriza a cambiar permisos, datos ni producción.

**Lo que pide el fundador:** que un agente, cuando se lo pida, alcance a comprender todos los chats, el pasado, el presente, el futuro y la empresa entera. Partía de una propuesta de 30 técnicas de memoria.

## Conclusión

La base ya existe y está bien hecha. No hace falta otra memoria: hace falta **arreglar cinco olvidos, dar a los agentes una forma de buscar y ordenar lo aprendido**.

## Qué hay ya

| Propuesta | En el código | Estado |
|---|---|---|
| Registro de todo lo que pasa, sin reescribir | `cognition/v2/storage.ts`, `human-turns.ts` | Funciona. Guarda lo que dice la persona y la respuesta |
| Aprender de cada conversación | `slow-observation.ts`: Slow escribe una nota por turno | Funciona. Es lo que hoy une los chats |
| Memoria entre profesionales | Las notas son de la persona, no del agente | Funciona: Pedro supo lo hablado con Marcos |
| Procedencia de cada recuerdo | `context.ts`, `graph.ts` | Funciona y es estricta |
| Citas literales de chats | `longitudinal/memory.ts` | Encendida según la auditoría del 23-12, pero casi nunca encuentra (ver 1) |
| Documentos por palabras y significado | `engine/rag.ts`, `embeddings.ts`; pgvector contemplado | Por palabras, sí. Por significado necesita clave; pgvector sin probar con Postgres real |
| Mi Empresa, proyectos, agenda, sprints | `company-brief.ts`, `professional-brief.ts` | Funciona, con límites |
| Buscador con erratas, sinónimos y tipo «chat» | `engine/search/` | Hecho, sin conectar a los agentes; usa un índice local |
| Decisiones, preguntas, correcciones, anclas | `packages/domain/src/longitudinal.ts` | Definido; las anclas no se guardan |
| «Sustituye a» y «contradice» | `cognition-v2.ts` | Definido, sin nadie que lo escriba |
| Repaso nocturno que une chats | `kernel/graph/consolidate.ts` compara dentro de un turno | No existe entre chats |
| Compromisos pendientes | — | No existe como memoria |
| Examen de memoria | Pendiente en [LISTA](../pendientes/LISTA.md) | No existe |

## Los olvidos encontrados

Reproducidos con el runtime real, base vacía, datos inventados y modelo simulado.

1. **La memoria de chats busca la pregunta entera, letra por letra.** Con «presupuesto» encuentra el recuerdo; con «¿qué presupuesto acordamos para las peluquerías?», cero. También falla con «presupuestos». `longitudinal/memory.ts`, `segmentsReport`.
2. **Retocar la ficha de un agente borra lo aprendido con él.** Pedro sabía el precio hablado con Marcos; al cambiar solo el nombre visible de Marcos, dejó de saberlo. El dato sigue guardado, pero se descarta: `verifyHumanOrigin` exige que la ficha sea idéntica. Hay una prueba que protege esa regla, así que cambiarla requiere decisión del responsable.
3. **Cambiar el rol de una persona también oculta lo aprendido.** Las notas quedan ligadas a la revisión del permiso.
4. **Lo reciente y repetido tapa lo importante.** Con 120 notas nuevas de palabras parecidas, la decisión del precio no entró. A igualdad gana la más nueva y nada marca «esto es una decisión».
5. **De los sprints solo se recuerda un día**, hoy o el último. Preguntando por uno anterior, no aparece. `renderMemories`.

Además, leído en el código, sin reproducir:

- Los agentes no tienen herramienta para buscar en los chats. `search_company` mira documentos y recuerdos sueltos.
- La respuesta del agente solo pasa a otro chat si Slow la recoge en su nota.
- Los chats anteriores al registro actual no están importados.
- La agenda que recibe el agente es la de hoy.
- Slow tiene un tope de turnos por hora (60 por defecto): si se supera, las notas llegan tarde.
- La nota de Slow falta hasta que el worker la escribe; preguntar enseguida en otro chat puede no encontrarla.

## Cómo debe funcionar

Ningún modelo puede leer todos los chats en cada mensaje. Se resuelve por capas:

1. **Mapa**, siempre delante: qué es la empresa, proyectos vivos, decisiones vigentes y pendientes. Una página.
2. **Recuerdos del tema**, elegidos para esta pregunta.
3. **Buscar**, cuando lo elegido no basta: el agente busca y abre el chat original.
4. **A fondo**, cuando el fundador lo pide: Slow recorre todos los chats por partes y entrega un informe con enlaces y con lo que no ha podido leer.

| Tiempo | De dónde sale |
|---|---|
| Pasado | Chats, decisiones y sprints, con fecha y enlace |
| Presente | Proyectos, trabajos y lo vigente hoy; lo sustituido se ve como historia |
| Futuro | Compromisos, agenda, sprints y plazos. Una previsión se dice como previsión |

## Qué hacer, en orden

Cada paso es un PR a `antesala`, pequeño y con prueba.

0. **Examen.** 30 preguntas reales con su respuesta y su fuente. Se pasa antes y después de cada paso: acierto, fuente, no inventar, no enseñar lo ajeno, tiempo y coste.
1. **Quitar los olvidos.** Buscar por palabras y no por frase (reutilizar `search/analyzer.ts`); sprints de cualquier fecha; distinguir «ficha retocada» de «permiso retirado». Retirar un permiso debe seguir cortando el acceso.
2. **Herramienta `recordar` para todos los agentes.** Una sola búsqueda en chats, notas, documentos, sprints, agenda y proyectos, con enlace al original. Reutiliza el buscador existente sobre la base de datos, con palabras y significado juntos.
3. **Recuerdos con tipo.** Decisión, compromiso, preferencia, hecho, pregunta abierta y corrección, con fecha, vigencia y «sustituye a». Usar los contratos que ya existen. El fundador puede **fijar** un recuerdo: entra siempre que toque el tema, sea de cuando sea.
4. **Repaso nocturno.** Un SOP del runtime: resumen por chat y proyecto, une repetidos, señala contradicciones y compromisos olvidados y actualiza el mapa. Propone; no borra ni decide.
5. **Modo a fondo.** «LAIA, repasa todo lo hablado de X».
6. **Traer los chats antiguos**, con vista previa de lo que entra, sin inventar notas.
7. **Verlo en Mentes.** Qué recuerda cada agente, de dónde sale, y corregir, fijar u olvidar. Ver [Ver la mente](../ver-la-mente/CONCEPTO.md).

El paso 2 da a [Metachat](../metachat/CONCEPTO.md) y al [Presenter de interfaz](../presenter-interfaz/CONCEPTO.md) el eslabón que les falta: encontrar el chat del «muñequillo del pelo verde».

## Qué no hacer ahora

- Otra base de datos (Neo4j, Redis, Elasticsearch): Postgres basta.
- Otro sistema de memoria en paralelo.
- Fórmulas de relevancia con porcentajes a ojo. Primero el examen; luego se ajustan.
- Compartir todo entre personas. Hoy lo aprendido es privado de quien habló.

## Por decidir

1. Si retocar la ficha de un agente debe conservar lo aprendido con él. *(propuesta: sí)*
2. Si otras personas de la empresa verán lo que el fundador habla. *(propuesta: no, salvo lo que él publique)*
3. Si el repaso nocturno puede marcar algo como sustituido o siempre pregunta. *(propuesta: pregunta en decisiones y dinero)*
