# Gate 6 — Puente de memorias

Campaña: cerrar el circuito entero. Simulado, nada construido. 2026-12-28.
Regla: el repo no pierde nada, solo gana. Terminar y recablear; intervención grande = diagnóstico para auditoría cruzada.
Depende de Gates 2, 3 y 5: identidad, atribución y efecto probado alimentan la memoria.

## Nota de registro (Alfonso, 2026-12-28)

Agntia Code es diferente y es normal: lleva un serverless de Codex y en CLI puede poner Claude CLI o Codex CLI. Gonzo también es diferente y es normal: es el juego, y el juego es otra cosa. Ni Code ni el juego se fuerzan al molde de la empresa; el puente de memorias respeta registros separados y solo cruza lo que Alfonso declare cruzable.

## Arquitectura esencial (README + manual, leídos 2026-12-28)

Slow propone → Kernel valida y autoriza → Runtime ejecuta → Fast comunica. Los LLM agénticos de Fast son personalidades: solo tienen tool calling cuando hablan con Alfonso, y el runtime los despierta cuando tienen que hacer algún paso. Recuerdan como si lo hubieran hecho todo ellos, pero en realidad lo hace el runtime con pasos de Slow. Por tanto el puente de memorias no es "agentes que se cuentan cosas": es el runtime escribiendo la experiencia en la memoria de cada personalidad, para que al despertar recuerde su vida. La personalidad no ejecuta; hereda el recuerdo del trabajo que el runtime hizo en su nombre, con causa y efecto probado (Gates 3 y 5). Manual: `docs/manual/01-VISION`, `03-ARQUITECTURA`, `07-KERNEL`, `08-RUNTIME`, `09-COGNICION`.

## Diagnóstico

- Tres memorias sin puente: `MemoryService`, Cognition V2 `FiveMemories` (working/semantic/episodic/procedural/autobiographical, bien tipada, evidencia mismo tenant, visibilidad privada por actor, revocación en cascada) y `professional-memories`. Más Elia como cuarta en su registro.
- `remember_fact` promete "Lo recordarán todos los agentes" (`recall-tools.ts:62`) y escribe en V2, que los otros caminos no leen. La promesa es el último metro sin conectar.
- El diario de empresa nunca llega al chat; qué recuerda un actor depende del camino por el que entró, no de lo que pasó.
- Recall degrada: RAG caído `.catch(() => [])`, ahora con `lowConfidence` y explicación en el contrato, no necesariamente mostrada al modelo.
- Experiencia entre actores: solo Laia recibe resúmenes; Juan no recupera lo que hizo Laia días después (escenario B parcial: estado actual sí, histórico no).
- Embeddings: documentos con significado vectorial (`gemini-embedding-001`, 768d, híbrido 0,7 coseno + 0,3 BM25); experiencia de agentes sin embeddings en el núcleo. La memoria profesional no se busca por significado.

## Qué termina y qué recablea

Termina: el camino hecho → recordado → recuperado por otro actor.
Recablea: las tres memorias existentes se leen entre sí a través de un puente; ninguna se borra ni se fusiona a la fuerza.
Diagnóstico para auditoría cruzada: unificar almacenes físicamente. No hace falta para cerrar el circuito y es intervención grande; queda diagnosticado, no decidido.

## Contrato

1. **Una verdad, tres vistas.** Cada memoria sigue siendo dueña de su registro; el puente publica y lee hechos con causa (Gate 3) y efecto (Gate 5): quién, qué, cuándo, probado o no.
2. **`remember_fact` cumple.** Lo que promete la tool es lo que pasa: escribe una vez, lo leen todos los actores con visibilidad declarada. Si la visibilidad es privada, la tool lo dice, no promete transversal.
3. **Diario de empresa al chat.** El dossier de cada actor incluye hechos recientes de otros actores relevantes a su área, con autor y fecha. Juan recupera lo de Laia sin que Laia se lo cuente.
4. **Histórico recuperable.** Escenario B entero: estado actual e histórico con antes/después (Gate 3), no solo foto de hoy.
5. **Recall honesto hasta el modelo.** La explicación de baja confianza llega al prompt: el actor sabe que recuerda mal y lo dice, no improvisa.
6. **Significado para la experiencia.** Embeddings sobre memoria profesional con el motor existente; fallo de embeddings degrada a palabras declarándolo, no en silencio.
7. **Registros separados.** Code, Gonzo/juego y Elia mantienen su memoria en su registro; el puente cruza solo hechos declarados cruzables por Alfonso.

## Patchset simulado

- Puente de lectura/escritura entre las tres memorias con causa y visibilidad; sin tocar sus almacenes.
- `recall-tools.ts`: promesa y escritura alineadas; visibilidad explícita en la tool.
- Dossier: hechos de otros actores por área con autor/fecha/efecto.
- Recall: explicación propagada al prompt; embeddings sobre memoria profesional reutilizando `engine/embeddings.ts`.
- Olvido por persona (hoy, `cd2f021`/`9122ac1`) se extiende al puente: olvidar borra en las tres vistas y deja marca en el puente.

## Puertas que pueden fallar

- Test escenario B: Juan actualiza una ficha; días después Laia, sin hablar con Juan, recupera qué cambió, quién y desde qué valor.
- Test: `remember_fact` en un actor, recall en otro con visibilidad compartida; con visibilidad privada, el otro no lo ve y la tool no lo prometió.
- Test: RAG caído → el actor responde declarando baja confianza, no inventa.
- Test: olvidar a una persona elimina sus hechos de las tres vistas y del puente.

## Riesgos si se hace mal

- Puente que copia todo a todo: memoria contaminada y privacidad rota. Cruza hechos con visibilidad, no almacenes enteros.
- Resúmenes sin autor: el dossier debe citar quién y cuándo o se convierte en rumor con autoridad.

## Criterio de cierre del gate

Lo hecho por un actor lo recupera otro con autor, fecha y prueba; la promesa de la tool es verdad; el olvido olvida en todas partes; Code y juego en su registro.

Siguiente: Gate 7, bus durable entero.
