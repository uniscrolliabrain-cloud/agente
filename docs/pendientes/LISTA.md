# Lista de lo pendiente

> El repositorio se está cerrando: manda el [plan de cierre](CIERRE.md). Lo de aquí que no esté en él espera.

Lista viva: se tacha al terminar y se añade lo que salga. No es un encargo ni autoriza por sí sola a desplegar, activar empresas o cambiar secretos. Lo comprobado se miró en el código de `7a43c80ca`; lo demás viene de las auditorías y hay que confirmarlo al empezar cada punto.

Lo construido que hoy no se usa, y por qué, está en el [mapa de capacidades](MAPA-CAPACIDADES.md).

## 1. En marcha

- [ ] ~~Sprints del runtime: encender un profesional y leer sus informes.~~ Aparcado: no había datos, clientes ni contactos con los que hacerlos. Ver [plan de cierre](CIERRE.md#3-sprints-de-15-días).
- [ ] Probar en la app: formato de las respuestas, tarjetas en el chat, hora correcta y lo que tarda en contestar en llamada.
- [ ] Conectar Google y GitHub; comprobar el saldo de OpenRouter.

- [x] Agenda propia del fundador: tablero con estas ideas y descripción en las tareas y los sprints.
- [ ] **De empresa simulada a empresa real (la semana que viene).** El fundador borra lo inventado; no se conserva. Cuando lo pida: enseñarle primero la lista de lo que se va y lo que se queda, y borrar también lo que salió de ahí (memorias, resúmenes, informes, índice de búsqueda y copias en Calendar). Comprobar que nada sale hacia fuera sin su aprobación y que las aprobaciones enseñan el mensaje tal cual, no código.

- [ ] *(Aparcado con los sprints.)* **Los sprints son un borrador.** El fundador los recorre uno a uno y los convierte en trabajo propio. Guardar la versión de la IA y la suya: la diferencia es lo que se aprende.
- [ ] **Contactos que ya hay (contados el 24 de diciembre).** Catálogo por sectores: 1.085 fichas, unas 590 con correo o teléfono directo; las oportunidades son hipótesis por tipo de negocio, sin comprobar. Observatorio: personas y eventos tecnológicos de la isla, con unas pocas empresas ya estudiadas. Empresas de transformación digital: 84 nombres sin contacto; las 11.000 son el objetivo, falta conseguir la lista. Siguiente: elegir un sector, comprobar 20 fichas y llamar. Ningún dato de contacto se copia a este repositorio.

## 2. Que los agentes sepan y recuerden mejor

Objetivo: Slow y el worker dejan el contexto preparado; Fast lee y habla. En este orden, de uno en uno y cada cual con su prueba.

1. [ ] **Medir primero.** De 20 a 30 preguntas reales con la respuesta que debería salir y de dónde. Se pasan antes y después de cada cambio: respuesta correcta, fuente correcta, tiempo y coste. Incluir algo antiguo tras cambiar de tema, una corrección que sustituye a una decisión y algo que no se sabe.
2. [ ] **Búsqueda por significado.** Sin `EMBEDDINGS_LLM_API_KEY` se busca solo por palabras y nadie se entera. Poner la clave y avisar en la app cuando falte. Probar `pgvector` contra un Postgres real y reindexar al cambiar de modelo. *Hecho cuando* se sabe en cinco segundos si se busca por palabras y por qué. (069, A122, A142–A148)
3. [ ] **Elegir mejor lo que entra.** `contextScorer` (`cognition/v2/context.ts`) cuenta trozos de palabra; pasar a palabras completas y tener en cuenta `confidence` y las contradicciones, con peso pequeño. (034, 036, A071–A075, A246)
4. [ ] **Tamaño del contexto.** Se cuenta en bytes. Es un límite prudente, no un error, pero deja fuera contexto que cabría. Ajustarlo al modelo y dejar ver cuándo se ha recortado. (039, 040, A077, A084)
5. [ ] **Enseñar de dónde sale.** El recibo de fuentes ya se guarda; falta mostrarlo en el chat, plegado. *Hecho cuando* una respuesta basada en un documento enseña cuál, y si no hay fuente no se da por verificada. (005, A041, A107, A114, A181, A185)
6. [ ] **Un solo camino.** Hoy conviven dos: el chat clásico (`conversation.ts`) y `cognition/v2`, que ya atiende a los profesionales. Destino propuesto: V2. Primero hacer el mapa de una pregunta en cada uno y pasar lo que solo tenga el clásico; después retirarlo.
7. [ ] **Documentos propios de cada profesional.** Las piezas existen sin conectar: `knowledgeRefs` vacíos, `readProfessionalRagBindings` sin asignar en `app.ts`, `ingestReviewedProfessionalDocument` sin orden de consola y `revokeSuperseded` sin cubrir `professional_scope`. Hacerlo cuando haya documentos que meter: lo que cada uno hace en sus sprints ya le llega por su ficha. *Hecho cuando* se mete un documento revisado, sale en una búsqueda, su profesional responde con él y otro sin acceso no lo inventa. (061, 068, 070, 071, A113, A250–A261, E018–E029)
8. [ ] **Correcciones que se quedan.** Que una corrección en el chat sustituya a lo anterior y no vuelva a salir lo viejo; tampoco un documento sustituido o retirado, aunque se retire a mitad de una respuesta. (038, 073, A086–A090, A260)

Corrección a la auditoría: `KnowledgePreparation.tick` sí tiene ejecutor (`cognition/v2/workers.ts`). Falta una prueba del ciclo completo.

## 3. Más adelante

- [ ] **Una plataforma, dos tipos de instalación.** Compartida y autónoma con el mismo código, marca por empresa, aplicación de móvil y simulador. Está en [PLATAFORMA](PLATAFORMA.md), con los pasos y lo que falta por decidir.
- [ ] Respuestas en bloques dentro del chat, con un constructor que sigue la conversación.
- [ ] **Chat maestro.** Un chat desde el que se manejan los demás: abrir uno, escribirle, traer su respuesta, saltar a leerla entera y repetir un mensaje N veces esperando cada respuesta, con parada si falla o si pregunta algo. Lo que dice otro chat es información, nunca una orden. Por partes: (a) los chats propios de la app; (b) Claude Code y Codex por terminal, llevados por Pedro con Agente Code; Freebuff por campañas largas que lanza el fundador a mano, que deja en su rama un informe por paso y el maestro los lee y avisa; (c) webs de otros, con el navegador en directo.
- [ ] **Doble del fundador.** Mucho más adelante, cuando los procesos estén muy repetidos: una IA que coordina a los demás a su manera. Se aprende de sus decisiones reales, así que conviene guardar desde ya qué decidió y por qué. Empieza proponiendo; decide sola solo en lo que ya acierta siempre.
- [ ] **Primero a mano, luego fijo.** Tareas programadas de Claude o Codex, una o dos al día, leen los informes de los sprints y actualizan Trello, Notion y la agenda. Cada decisión queda apuntada (qué vio, qué decidió, por qué y si el fundador la corrigió). Lo que se decide siempre igual pasa a ser un SOP del runtime y sale de la tarea programada.
- [ ] **Conocimiento de la empresa desde los documentos que ya hay.** Inventario, separar lo vigente de lo histórico, el fundador aprueba y solo entonces se da de alta, con su dueño y su fecha. Lo privado, en la base de la empresa, nunca en el repositorio.
- [ ] **Catálogo hablado.** El fundador lo cuenta en el chat; queda ordenado en el repositorio privado de la empresa (productos, precios, proveedores, folletos) con su historial; Claude o Codex lo pasan a donde haga falta. La app guarda su copia y agentes y pantallas leen de ella, sin gastar peticiones de fuera. Se edita en un solo sitio. Por decidir: si Airtable aporta algo cuando nadie entra en ella.
- [ ] **Las apps como formulario de los agentes.** Se eligen por lo que ya traen hecho. Cuando un agente rellena una tarjeta con listas, fechas y etiquetas cerradas, la información llega ya clasificada y tipada: el runtime la lee sin modelo. Pocos campos, valores cerrados y los mismos nombres que en la app; lo que no encaje va a una nota, no a un campo inventado.
- [ ] **Odoo Community como trastienda.** El conector ya está escrito en `agntia-gestoria`, con pruebas propias pero sin haberse probado contra un Odoo real. Primer paso: levantarlo en el servidor con datos inventados. Candidato a llevar clientes, ofertas, catálogo, proyectos y borradores de factura, y a evitar Airtable, un CRM aparte y Holded. Sin confirmar: Veri*Factu en la versión gratuita. No emitir facturas reales hasta aclararlo.
- [ ] **Veri*Factu e IRPF propios, si hace falta.** Primero mirar si el módulo público de Odoo sirve. Si no, hacerlo: cálculo por código y nunca por un modelo, probado contra el entorno de pruebas de la AEAT y con ejemplos resueltos, y revisado por un asesor antes del primer uso real.
- [ ] **Carpeta para el gestor.** El sistema prepara el trimestre (facturas, gastos con su justificante, cálculos y dudas señaladas) y un gestor lo revisa y lo presenta. Sus correcciones se guardan como casos de prueba.
- [ ] **Mediateca en dos sitios.** La de la app y Canva, conectadas por API o MCP: lo que se crea en una aparece en la otra. El original se guarda en la app; Canva es donde se diseña y una segunda copia.
- [ ] **Taxonomías prestadas.** No inventar ninguna: usar los campos, estados y nombres que ya traen los programas elegidos (Odoo para clientes, ofertas y facturas; Trello o Proyectos para tareas; Canva para diseños; Buffer para publicaciones). Solo es propio lo que ellos no tienen: agentes, sprints, memorias y aprobaciones.
- [ ] **Formación con marca propia.** No se enseña, por ahora, a llevar una empresa con agentes ni a vender servicios hechos con software: eso es la ventaja propia, y lo que se vende es el servicio. La casa de los cursos es la nuestra; Udemy es copia, escaparate y otra vía de ingresos. Cursos de pago y cursos gratis que llevan a los servicios. Partir de lo que ya haya en `agntia-formacion` (sin revisar). En Udemy: el uso de IA se declara y no aceptan cursos hechos enteros con ella.
- [ ] Navegador en directo como un bloque más: recorrido grabado una vez y guardado como SOP; la IA que mira solo entra cuando un paso falla.
- [ ] Las 62 SOP, las ocho conexiones de [CONEXIONES-PARTE3](../legacy/docs/campaigns/sops-empresa/CONEXIONES-PARTE3.md), Trello, Notion, WhatsApp y Stripe.
- [ ] Modelos locales (Ollama).

## 4. Limpieza, cuando lo anterior funcione

- [ ] Unir `engine/rag.ts` y `cognition/v2/rag.ts`; una sola forma de contar y de puntuar.
- [ ] Documentar `COGNITION_V2_LONGITUDINAL_ENABLED` en `.env.example`, apagado.
- [ ] Prueba de `presentCognitiveJourney`, o retirarlo si nadie lo usa.

> El 28-12-2026 el fundador decidió terminar todo, también el grafo: [orden y estado](TERMINAR.md).

## 5. Aparcado: no conectar hasta que la medición lo pida

`GlobalAttentionWorkspace` como director, grafo de varias capas y saltos, atención cromática y periférica, consolidación entre memorias y metacognición como bucle. Se conservan: que hoy no se usen no significa que no sirvan.

## Cómo se cierra cada punto

1. Comprobar en el código de ese día quién lo produce y quién lo usa.
2. Escribir la prueba de «hecho» y verla fallar.
3. El cambio más pequeño que la haga pasar; si cambia cómo se comporta la app, con interruptor.
4. Pruebas del punto y tipos; apuntar el resultado tal cual.
5. Tacharlo aquí con su SHA. El léxico de `campaign/maduracion-25` no se edita.

Los códigos entre paréntesis son entradas de ese léxico: mecanismos que en su mayoría ya existen y a los que les falta quien los use o una prueba.

## De dónde sale

- `campaign/task-planner-20261222`: 896 fichas de trabajo y las piezas para componerlas.
- `campaign/maduracion-25`: 1.417 entradas de vocabulario en 25 categorías y `11-ESTRATEGIA-Y-COGNICION-LONGITUDINAL.md`, con la prioridad: profesionales y uso real, después estabilizar, después recuperar cognición.
- Auditoría de RAG, atención, grafos, memorias y presenter sobre `abc91a3c4`. Sus pruebas las ejecutó otro agente; aquí no se han repetido.
