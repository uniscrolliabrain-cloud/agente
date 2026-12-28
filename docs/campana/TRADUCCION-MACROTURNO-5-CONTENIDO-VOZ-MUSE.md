# Traducción — Macroturno 5: contenido y voz (simulación Muse)

2026-12-28. Solo lectura, contrato simulado, nada construido.

## Audit

Contenido: 104 SOPs con 107 instrucciones en español (papel, criterios, FALTA_DATO), personas/RAG en español, memoria en la lengua en que se vivió. Conversación: prompt ya ordena responder en la lengua de quien escribe. Voz: `calls.ts:267` fija `language_code "es"`; TTS/STT sin selección por lengua localizada en esta zona.

## Diagnóstico

El contenido **no se cataloga**: catalogar 104 SOPs por 50 lenguas es el error caro. Las instrucciones internas quedan en español, que el modelo entiende, y la salida se genera en la lengua del usuario con una línea de contrato en cada instrucción: "responde en la lengua de la conversación/destinatario". Lo que sí necesita versión por lengua es lo que el usuario lee como producto fijo: nombres y descripciones de SOPs en el catálogo visible, descripciones de agentes, textos de la tienda de capacidades. Eso es interfaz, vuelve al catálogo del Macroturno 2 con namespace `catalogo.*`.

Memoria: no se traduce al guardar; se recuerda en la lengua vivida y se recupera igual. Embeddings Gemini son multilingües: buscar en griego puede encontrar documento en español, ventaja ya presente sin trabajo.

Voz es capacidad aparte: STT/TTS por lengua, voces por agente y lengua, latencia y coste por proveedor. No bloquea el texto; entra después con su propia simulación.

## Contrato simulado

- Instrucción interna en español + línea de lengua de salida en cada SOP/persona.
- Catálogo visible (nombres/descripciones) por claves `catalogo.*`.
- Memoria sin traducir; recuperación multilingüe por embeddings.
- Voz: `language_code` desde locale de la conversación, nunca fijo; puerta que falla si una llamada sale con lengua distinta a la de la conversación sin decisión registrada.

**Gate 5:** informe en chat. Sin "sigue" no hay Macroturno 6.
