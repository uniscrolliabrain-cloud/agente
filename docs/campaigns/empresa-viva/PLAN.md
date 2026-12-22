# Empresa viva — que el sistema cumpla lo que promete el manual

Base: `8c46316b1` (main, 22 de diciembre de 2026). Estado: **diseño pendiente de aprobación**. Contraste por lectura de código; las afirmaciones sobre el comportamiento en ejecución se demuestran en la fase 0. No modifica el manual ni autoriza cambios productivos.

## Qué se promete

La unidad de valor es el recorrido completo: *comprender una necesidad, recuperar conocimiento pertinente, realizar trabajo autorizado y conservar un resultado con procedencia* ([Visión](../../manual/01-VISION.md)). Las pantallas son perspectivas de una misma realidad ([Producto](../../manual/02-PRODUCTO.md)) y un cambio debe poder seguirse desde quien lo produce hasta quien lo consume ([Arquitectura](../../manual/03-ARQUITECTURA.md)).

## Diagnóstico: las piezas existen, los empalmes no

| # | Fractura | Evidencia | Promesa incumplida |
|---|---|---|---|
| F1 | **Los hechos no circulan.** Crear un proyecto, guardar una oportunidad, planificar en agenda, editar Mi Empresa o subir un fichero no emite ningún acontecimiento. El store tampoco lo hace por su cuenta. | `projects-routes.ts`, `engine/leads.ts`, `agenda-routes.ts`, `company-routes.ts`, `files.ts`: ninguna llamada a `emit`. `lead.created` y `document.uploaded` están declarados en `events/types.ts` | Arquitectura: resultados → acontecimientos → conocimiento |
| F2 | **El trabajo vive en cuatro islas.** Encargo, tarea, agenda y proyecto no comparten identidad. Un encargo terminado vuelve como mensaje, no como resultado del proyecto. | Encargos en tabla propia (`transversal/errands`); `agenda-routes.ts` no conoce `taskId`; el vínculo proyecto–resultado es manual (`link-artifact`). `createTask` ya admite `state.projectId` | Visión: continuidad; Empresa: resultados trazables |
| F3 | **Las mini apps están vacías.** Los 34 módulos leen almacenes propios (`ws-…`) que solo llenarían sus comandos, y ningún comando puede ejecutarse. | `governed-command-map.ts` vacío; en `app.ts`, `WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING`; ningún otro escritor de `ws-…` | Producto: superficies que muestran estados reales |
| F4 | **La representación servida no llega a la pantalla.** El servidor sabe elegir una vista con permisos y recibo; la web nunca lo pide. | `POST /api/cognition-v2/representation/select` sin consumidor en `apps/web` | Producto: representación servida |
| F5 | **Dos fuentes para lo mismo.** Los procedimientos consultan `business-records` o una base externa; Cartera enseña `leads` y `projects`. | `engine/business.ts`; `engine/leads.ts` | Visión: contexto común sin duplicar |
| F6 | **Procedimientos a medias.** 7 de los 12 de AgntiaPro no tienen responsable y conviven dos vías de ejecución. | `clientes/agntia/sops.ts`; SOPExecutor y OperationExecutor (MT06, D072) | Runtime y Empresa |

F1 es la raíz: sin hechos, Slow no relaciona, la memoria no aprende, el observatorio no ve y los compañeros no se enteran.

## Reglas de la campaña

1. **Vertical, no por pantallas.** Cada fase cierra un tramo desde el dato hasta la persona. Nada de botones que parchean la falta de circuito.
2. **Recuperar antes de construir.** Sin almacén, bus, cola, grafo ni clasificador nuevos. Cada cambio nombra la pieza existente que usa.
3. **Una intención se interpreta una vez, en el servidor.**
4. **El agente lleva lo mínimo** y consulta el resto. Se mide el tamaño del contexto antes y después.
5. **Cinco niveles y se dicen tal cual:** diseñado, implementado, conectado, probado, operativo. Solo el teléfono da el último.
6. **A `main` llega una fase entera,** con sus pruebas, comprobada en claro, oscuro y móvil. Un tramo a medias se queda en la rama.
7. **Fuera de alcance:** Agntia Code, Estudio, Formación, envíos por WhatsApp, búsquedas de pago, retirada de multiempresa y borrado de ramas.

## El recorrido de prueba

Un solo hilo atraviesa todas las fases y es la prueba de aceptación:

> Dirección crea el proyecto «Reservas» y guarda una oportunidad. LAIA encarga a Marcos preparar el contacto. El encargo aparece en su agenda, en Tareas y en el proyecto. Marcos entrega un borrador con sus fuentes. Dirección lo corrige y lo aprueba. Pedro, sin que nadie se lo cuente, sabe que ese proyecto ha avanzado. Al día siguiente Marcos parte de la versión corregida.

## Fases

### 0 · La vara de medir
- **Hacer:** escribir el recorrido como una prueba automática que marque en qué paso se corta. Tabla de las superficies con su nivel real. Revisar el trabajo del 22 de diciembre y el borrador pendiente.
- **Se acepta cuando:** la prueba falla exactamente en F1, F2 y F4, y por el motivo descrito. Si no, se corrige el diagnóstico antes de seguir.
- **No toca** código de producto.

### 1 · Los hechos circulan (F1)
- **Hacer:** que cada escritura de proyectos, oportunidades, agenda, Mi Empresa y ficheros deje su acontecimiento, unido a la escritura, con identidad y sin repetidos. Consumidores: proyección cognitiva, avisos y observatorio, los que ya existen.
- **Reutiliza:** bus, sumidero durable, `lead.created`, `document.uploaded`, `entity.*`.
- **Se acepta cuando:** un cambio llega a la ficha de los profesionales por acontecimiento; repetirlo no duplica; si falla la escritura no hay hecho; otra empresa no lo ve; Mi Empresa sigue siendo solo de propietarios.
- **Necesita aprobación:** contrato de acontecimientos y escritura conjunta.

### 2 · Un solo trabajo (F2)
- **Hacer:** una identidad común de principio a fin: encargo → agenda → resultado → proyecto. El resultado se guarda como resultado, con autor, fuentes y versión; el mensaje solo avisa. Una corrección crea otra versión.
- **Reutiliza:** `createTask` con `projectId`, `agent-artifacts`, encargos y Slow, edición de respuestas.
- **Se acepta cuando:** el mismo trabajo se ve igual en chat, agenda, Tareas, proyecto y ficha; reiniciar a mitad continúa; propuesto, hecho e incierto nunca se confunden.
- **Necesita aprobación:** contrato de agenda y de resultado.

### 3 · Mini apps con vida (F3 y F5)
- **Hacer:** que los módulos lean los datos comunes, no copias: primero proyectos, oportunidades, tareas, documentos y resultados. Una sola fuente también para los procedimientos. Después, las primeras acciones autorizadas del mapa, una a una.
- **Reutiliza:** lectura compartida con permisos, motor de vistas, puerta de autoridad, runtime.
- **Se acepta cuando:** cada mini app habilitada muestra datos reales o dice qué le falta; ninguna acción se salta la autoridad; la acción pasa por el runtime y deja recibo.
- **Necesita aprobación:** cada acción nueva del mapa.

### 4 · La vista llega sola (F4)
- **Hacer:** pedir algo en el chat, en Apps o en una ficha pasa por la misma selección del servidor y sirve la misma vista. El agente sabe qué tienes delante y sigue desde ahí. Las pantallas fijas se sustituyen solo cuando la vista las iguala.
- **Reutiliza:** clasificador transversal, ontología de representación, `representation/select`, `ServedView`.
- **Se acepta cuando:** «enséñame las de La Laguna» y luego «¿cuál tiene web?» funciona sin repetir; una petición dudosa pregunta; lo no permitido no se insinúa.

### 5 · Procedimientos que trabajan (F6)
- **Hacer:** responsable para cada procedimiento, puesta en marcha desde la vista o el chat, resultado de vuelta al hilo. Elegir una vía de ejecución y probar equivalencia antes de retirar nada.
- **Se acepta cuando:** Marcos ejecuta «primer contacto» de principio a fin; el correo queda preparado y no sale sin aprobación; un fallo a mitad se puede retomar.
- **Necesita aprobación:** responsables y vía única.

### 6 · Inteligencia de equipo
- **Hacer:** con hechos y resultados circulando, Slow relaciona líneas y propone; lo aprendido vuelve citado; las historias por jornadas se contrastan con lo ocurrido; el observatorio sigue un hilo entero.
- **Se acepta cuando:** aparece un cruce útil que nadie pidió, con sus fuentes; una corrección cambia el trabajo del día siguiente; el contexto por mensaje no crece.

### 7 · Un día de verdad
- **Hacer:** el recorrido completo en el teléfono, con el modelo real y PostgreSQL. Medir tiempos, coste y fallos. Lo aprendido corrige las recetas de los días siguientes.
- **Se acepta cuando:** el recorrido termina sin ayuda técnica y se repite sin duplicados.

## Dependencias

`0 → 1 → 2 → {3, 4} → 5 → 6 → 7`. Las fases 3 y 4 comparten el motor de vistas: primero la fuente, después la selección.

## Trabajo concurrente

| Rama | Relación |
|---|---|
| `campaign/agntia-convergencia-operativa` | Aporta los 784 sprints y las lecturas por profesional. Su MT09 programa sobre las fases 2 y 5; acordar el contrato de resultado antes |
| `campaign/task-planner-20261222` | Sus composiciones son recetas de la fase 5 |
| `campaign/observabilidad-v2` | Consume los hechos de la fase 1 |
| `feature/captura-conocimiento` | Produce documentos: debe emitir como los demás |
| `audit/chat-issues-2026-12-22` | El borrador que cambia de conversación se comprueba en la fase 0 |
| `campaign/mesas-y-expediente` | Las mesas se construyen sobre las fases 3 y 4 |

## Qué pasa con lo hecho el 22 de diciembre

- **Se conserva:** Mi Empresa, cartera e historias en la ficha; contexto justo; reconocimiento de la sesión personal.
- **Se sustituye:** la detección de cambios por comparación (fase 1); los botones que solo escriben un mensaje (fases 2 y 5); los estantes fijos (fase 3).
- **Borrador sin integrar:** el módulo Cartera sirve de punto de partida de la fase 3. Su `viewAsk`, que interpreta la petición en el navegador, incumple la regla 3 y se rehace en la fase 4.

## Cierre de cada fase

Qué cambia y para quién, contratos afectados, pruebas con PASS, FAIL, SKIP o NOT_RUN, nivel alcanzado, lo que falta y cómo volver atrás.
