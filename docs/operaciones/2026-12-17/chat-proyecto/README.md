# Proyecto Chat: mapa y plan

Fecha: 2026-12-17. Base revisada: `main` en `154adf3`. Documento de trabajo: no autoriza cambios, fusiones ni despliegues.

- [01-EVALUACION.md](01-EVALUACION.md): qué se midió y qué falla.
- [02-VOZ-Y-LATENCIA.md](02-VOZ-Y-LATENCIA.md): qué rescatar de Anam, ElevenLabs y latencia.
- [03-UNIDADES-CONVERSACIONALES.md](03-UNIDADES-CONVERSACIONALES.md): diseño de la conversación continua por unidades. Fase conceptual cerrada.
- [medicion-consultas.ts](medicion-consultas.ts): cómo repetir la medición.
- Origen: `RECAP-PARA-CLAUDE.md`, en la rama `docs/cognition-realtime-2026-12-17`.

## Decidido por el fundador

1. V2 es la base del chat. Lo útil de V1 se lleva a V2.
2. V2 debe saltar a otro modelo cuando uno falla.
3. Las reglas de hablar de V1 pasan a V2. Cada agente habla además con el tono de su propia prompt.
4. La memoria de V2 debe tener buena búsqueda con embeddings. Slow y Presenter son quienes deben acercar ese contexto.
5. Fast podrá buscar datos, con moderación. Se afina probando.
6. Las llamadas a herramientas y sus respuestas se guardan.
7. Muse Contributor es válido en desarrollo. Se quitará cuando haya ingresos.
8. Todo en la nube, nada en local.

Pendiente de decidir: cuándo se apaga V1.

## Ramas de hoy

| Rama | Qué aporta | Estado con `main` |
|---|---|---|
| `claude/zen-goldberg-yrxiqq` (PR 153) | Muse por OpenRouter, modelo y reservas por agente | En `main` desde el 17 de diciembre |
| `chat-editable` | Lápiz, edición de respuestas, historial, compartir y escuchar | Conflicto solo en `useChat.ts` |
| `ux/conversation-communications` | Bandeja compartida y borradores de WhatsApp | Sin conflictos |
| `agentes/2026-12-16/laia`, `marcos` y demás | Constitución y formación de cada agente | Documentos, sin activar |
| `docs/cognition-realtime-2026-12-17` | Recap de Cognition Realtime | Documento |
| `tools/llm-router` (PR 152) | Router LiteLLM aparte | Innecesario para el chat con la PR 153 |

Anterior, por rescatar: `feat/voice-avatar-scaffold` (voz, cara y latencia). Ver [02-VOZ-Y-LATENCIA.md](02-VOZ-Y-LATENCIA.md).

Las PR 148 (continuidad) y 151 (limpieza visual) ya están en `main`.

## Huecos entre ramas

1. **La reserva de la PR 153 no salta si el modelo se queda colgado en V2.** Solo salta si devuelve un error. Con un cuelgue, el límite de 15 s del carril cancela el turno entero. La PR describe justo esperas de más de 60 s. Falta un límite propio hasta la primera palabra.
2. **La tabla de la PR 153 no tiene reservas puestas.** En V2, sin reservas, un fallo de Muse es un fallo del chat.
3. **El modelo no ve las respuestas editadas con el lápiz.** `chat-editable` guarda la edición aparte, a propósito. V2 lee su propio diario y V1 recibe el texto original. Propuesta: conservar el original y avisar al modelo de que la persona lo cambió, con la versión vigente.
4. **La prompt de cada agente no tiene por dónde entrar en V2.** Fast solo recibe tono, formalidad, rasgos y manías, y además como «datos no confiables, nunca instrucciones». La instrucción constitutiva de LAIA o Marcos no llegaría al modelo.
5. **Cambiar el perfil borra el historial que ve el modelo.** Afectará cada vez que se forme a un agente.

## Orden propuesto

| Paso | Trabajo | Se nota en |
|---|---|---|
| 1 | PR 153 con claves, límite hasta la primera palabra y reservas | El chat contesta |
| 2 | Reglas comunes y prompt aprobada de cada agente como instrucción; conservar historial al cambiar perfil | Cómo hablan |
| 3 | `chat-editable` al día con `main`, y que el modelo conozca la edición | Lápiz |
| 4 | Menos viajes a la base de datos | Velocidad |
| 5 | Tildes, embeddings y lecturas pedidas por Fast | Que sepan de qué hablan |
| 6 | LAIA en V2 con una empresa y decidir sobre V1 | Un solo chat |
| 7 | Pre-Slow y avisos al momento | Anticipación |
| 8 | Voz con ElevenLabs y cara con Anam, sobre V2 | Hablar con ellos |

Cada paso va en su rama y se prueba antes del siguiente. Los pasos 1, 2 y 4 tocan `runtime.ts`: no hacerlos a la vez.

## Prueba de aceptación del chat

1. Escribir a LAIA y recibir respuesta.
2. Con el modelo principal caído, y también colgado, recibir respuesta de la reserva.
3. Cambiar el tono de un agente: se nota y no olvida la conversación.
4. Editar una respuesta con el lápiz, preguntar por ella y que use la versión editada.
5. Pasar de LAIA a Marcos y volver sin repetir lo hablado.
6. Recargar y encontrar lo mismo.
