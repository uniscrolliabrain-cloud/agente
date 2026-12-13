# Registro de fallos, bugs y desviaciones

> B = bug confirmado · B? = bug probable (falta test) · A = desviación de la
> arquitectura (Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica;
> empresa → SOPs → capacidades) · D = deuda. Estado: abierto salvo que se diga.

| ID | Nivel | Bloque | Resumen |
| --- | --- | --- | --- |
| A-01-01 | A | 01 | Dos sistemas cognitivos (V1 `kernel/` + chat V1, y Cognition V2) |
| B-01-02 | B? | 01 | Objetivos: el orquestador ejecuta sin `roleId` y el runner lo rechaza siempre |
| A-01-03 | A | 01 | Orquestador LLM (planifica y ejecuta) en paralelo a Slow y a los SOPs |
| A-01-04 | A | 01 | Circuito de aprobación solo para efectos de Google |
| B-01-05 | B | 01 | Texto mal codificado en títulos de acciones (visible al usuario) |
| A-01-06 | A | 01 | Tareas genéricas = LLM con herramientas dentro del runtime |
| A-01-07 | A | 01 | SOP de investigación de leads cableado en el worker |
| D-01-08 | D | 01 | `service.ts` clase dios (3.329 líneas) |
| D-01-09 | D | 01 | Funciones de asistente personal (ideas Gmail, CSV gastos, monitores web) |
| D-01-10 | D | 01 | Código muerto en el núcleo (6 ficheros) |
| D-01-11 | D | 01 | Dos motores de permisos para agentes |
| B-02-01 | B | 02 | Modo gobernado: SOPs con `llm_generate`, `prepare_email`, etc. se rechazan; en legacy corren sin claim ni recibo |
| A-02-02 | A | 02 | Pasos de SOP = lista cerrada de 17 herramientas, no capacidades del registro |
| B-02-03 | B | 02 | `BuildApplier` aplica builds no aprobados (`ready_for_review`) y sin validar |
| D-02-04 | D | 02 | Declaraciones de capacidades y vistas escritas que nadie lee |
| A-02-05 | A | 02 | Instalación desde repos hijos solo diseñada (reconciliador sin uso) |
| B?-02-06 | B? | 02 | `business-schemas` leído por owner y por tenant según el sitio |
| A-02-07 | A | 02 | Reacciones pueden crear tareas LLM y objetivos del orquestador |
| A-02-08 | A | 02 | Capacidades de negocio (leads, finanzas) dentro del motor |
| D-02-09 | D | 02 | 9 ficheros muertos en capacidades y eventos |
| D-02-10 | D | 02 | Sin API/UI para reglas evento → SOP |
| A-02-11 | A | 02 | El ejecutor de SOPs escribe en el kernel V1 |
| A-03-00 | A | 03 | Slow no se ejecuta en producción: nadie encola observaciones |
| A-03-01 | A | 03 | Slow solo produce cards; sin propuesta operativa |
| A-03-02 | A | 03 | Resultados del runtime no se convierten en memoria |
| A-03-03 | A | 03 | Conocimiento V2 solo privado por actor; no hay conocimiento de empresa |
| A-03-04 | A | 03 | Chat normal de las tres empresas en V1 (solo profesionales gobernados en V2) |
| D-03-05 | D | 03 | JEV implementado, no montado |
| D-03-06 | D | 03 | Memoria longitudinal apagada |
| D-03-07 | D | 03 | 9 ficheros muertos en cognición |
| A-03-08 | A | 03 | Contexto y memorias V1 paralelos a V2 |
| A-04-01 | A | 04 | Voz V2 (conversación con la cognición) implementada y sin montar |
| D-04-02 | D | 04 | Observer apagado en producción |
| D-04-03 | D | 04 | 204 variables de entorno; estado real oculto en secretos |
| B-04-04 | B | 04 | README de stubs falso: `/api/billing/*` usa el stub de Stripe y responde 503 |
| D-04-05 | D | 04 | `app.ts` con lógica de rutas dentro (1.607 líneas) |
| D-04-06 | D | 04 | 9 ficheros muertos en plataforma y agentes |
| A-04-07 | A | 04 | Chat V1 (ver qué se pierde en bloque 04 §5) |
| A-05-01 | A | 05 | No hay modelo de procesos de la empresa; vocabulario disperso en 6–7 esquemas |
| D-05-02 | D | 05 | `OntologyBundle` es solo una lista de nombres |
| D-05-03 | D | 05 | Estado de workspaces contradictorio (MANIFEST vs contract) |
| A-05-04 | A | 05 | 34 workspaces inertes: almacén interno, sin proveedor real, sin comandos ejecutables |
| B-05-05 | B | 05 | README de stubs falso (Stripe y WhatsApp-stub sí se usan) |
| D-05-06 | D | 05 | 10 ficheros sin uso en paquetes |
| D-05-07 | D | 05 | Partes `PENDING(2027-03-31)` declaradas sin implementar |
| D-05-08 | D | 05 | Catálogo de pantallas (1.533 l) dentro del dominio |
| D-06-01 | D | 06 | 24 ficheros web sin uso + 31 carpetas de workspace vacías |
| D-06-02 | D | 06 | Tres versiones del centro de mando |
| A-06-03 | A | 06 | Ningún espacio escribe por un circuito gobernado (salvo WhatsApp y chat) |
| D-06-04 | D | 06 | `POST /api/rag/reingest/:id` registrado dos veces |
| A-06-05 | A | 06 | Equipo sin conectar |
| D-06-06 | D | 06 | Conocimiento y Observabilidad en piloto (dependen de V2 completo) |
| A-08-01 | A | 08 | Compilación de empresas = scripts manuales; sin compilador en el producto |
| D-08-02 | D | 08 | Tres formatos de definición de empresa en `clientes/` |
| A-08-03 | A | 08 | Identidad de la empresa guardada como memorias V1 |
| A-08-04 | A | 08 | 8 skills de negocio en Python sin camino de ejecución en producción |
| D-08-05 | D | 08 | `clientes/` desplegado en volumen, puede divergir del repo |
| B-00-01 | B | conexión | `/api/threads` guarda por usuario, no por empresa: el historial de chat sale en todas las empresas del usuario (las notificaciones sí van por empresa) |
