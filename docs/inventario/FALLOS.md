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
| A-03-00 | A | 03 | Slow no se ejecuta en producción: nadie encola observaciones (detalle en bloque 03) |
| B-00-01 | B | conexión | `/api/threads` guarda por usuario, no por empresa: el historial de chat sale en todas las empresas del usuario (las notificaciones sí van por empresa) |
