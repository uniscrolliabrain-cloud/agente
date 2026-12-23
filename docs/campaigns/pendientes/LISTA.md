# Lista de lo pendiente

Lista viva: se tacha al terminar y se añade lo que salga. No es un encargo ni autoriza por sí sola a desplegar, activar empresas o cambiar secretos. Lo comprobado se miró en el código de `7a43c80ca`; lo demás viene de las auditorías y hay que confirmarlo al empezar cada punto.

## 1. En marcha

- [ ] Sprints del runtime: encender solo un profesional, leer sus informes unos días y decidir si se encienden los demás.
- [ ] Probar en la app: formato de las respuestas, tarjetas en el chat, hora correcta y lo que tarda en contestar en llamada.
- [ ] Conectar Google y GitHub; comprobar el saldo de OpenRouter.

## 2. Que los agentes sepan y recuerden mejor

Objetivo: Slow y el worker dejan el contexto preparado; Fast lee y habla. En este orden, de uno en uno y cada cual con su prueba.

1. [ ] **Medir primero.** De 20 a 30 preguntas reales con la respuesta que debería salir y de dónde. Se pasan antes y después de cada cambio: respuesta correcta, fuente correcta, tiempo y coste. Incluir algo antiguo tras cambiar de tema, una corrección que sustituye a una decisión y algo que no se sabe.
2. [ ] **Búsqueda por significado.** Sin `EMBEDDINGS_LLM_API_KEY` se busca solo por palabras y nadie se entera. Poner la clave y avisar en la app cuando falte. Probar `pgvector` contra un Postgres real.
3. [ ] **Elegir mejor lo que entra.** `contextScorer` (`cognition/v2/context.ts`) cuenta trozos de palabra; pasar a palabras completas y tener en cuenta `confidence` y las contradicciones.
4. [ ] **Tamaño del contexto.** Se cuenta en bytes. Es un límite prudente, no un error, pero deja fuera contexto que cabría. Ajustarlo al modelo.
5. [ ] **Enseñar de dónde sale.** El recibo de fuentes ya se guarda; falta mostrarlo en el chat, plegado.
6. [ ] **Un solo camino.** Hoy conviven dos: el chat clásico (`conversation.ts`) y `cognition/v2`, que ya atiende a los profesionales. Destino propuesto: V2. Primero hacer el mapa de una pregunta en cada uno y pasar lo que solo tenga el clásico; después retirarlo.
7. [ ] **Documentos propios de cada profesional.** Las piezas existen sin conectar: `knowledgeRefs` vacíos, `readProfessionalRagBindings` sin asignar en `app.ts`, `ingestReviewedProfessionalDocument` sin orden de consola y `revokeSuperseded` sin cubrir `professional_scope`. Hacerlo cuando haya documentos que meter: lo que cada uno hace en sus sprints ya le llega por su ficha.
8. [ ] **Correcciones que se quedan.** Que una corrección en el chat sustituya a lo anterior y no vuelva a salir lo viejo.

Corrección a la auditoría: `KnowledgePreparation.tick` sí tiene ejecutor (`cognition/v2/workers.ts`). Falta una prueba del ciclo completo.

## 3. Más adelante

- [ ] Respuestas en bloques dentro del chat, con un constructor que sigue la conversación.
- [ ] Navegador en directo como un bloque más: recorrido grabado una vez y guardado como SOP; la IA que mira solo entra cuando un paso falla.
- [ ] Las 62 SOP, las ocho conexiones de `docs/campaigns/sops-empresa/CONEXIONES-PARTE3.md`, Trello, Notion, WhatsApp y Stripe.
- [ ] Modelos locales (Ollama).

## 4. Limpieza, cuando lo anterior funcione

- [ ] Unir `engine/rag.ts` y `cognition/v2/rag.ts`; una sola forma de contar y de puntuar.
- [ ] Documentar `COGNITION_V2_LONGITUDINAL_ENABLED` en `.env.example`, apagado.
- [ ] Prueba de `presentCognitiveJourney`, o retirarlo si nadie lo usa.

## 5. Aparcado: no conectar hasta que la medición lo pida

`GlobalAttentionWorkspace` como director, grafo de varias capas y saltos, atención cromática y periférica, consolidación entre memorias y metacognición como bucle. Se conservan: que hoy no se usen no significa que no sirvan.

## De dónde sale

- `campaign/task-planner-20261222`: 896 fichas de trabajo y las piezas para componerlas.
- `campaign/maduracion-25`: 1.417 entradas de vocabulario en 25 categorías y `11-ESTRATEGIA-Y-COGNICION-LONGITUDINAL.md`, con la prioridad: profesionales y uso real, después estabilizar, después recuperar cognición.
- Auditoría de RAG, atención, grafos, memorias y presenter sobre `abc91a3c4`. Sus pruebas las ejecutó otro agente; aquí no se han repetido.
