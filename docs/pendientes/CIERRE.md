# Plan de cierre del repositorio

26 de diciembre de 2026. Recoge lo que quiere el fundador. Aquí está el porqué. Para ver lo que ya llegó a cada rama, qué queda por comprobar y cómo probarlo desde el móvil, consulta el [handoff](campana/HANDOFF.md). El encargo, con lo que se hace y en qué orden, es la [campaña de cierre](campana/README.md); si algo no coincide, manda la campaña.

> **Cambio del 28 de diciembre de 2026.** El fundador ha decidido terminar el repositorio, no congelarlo: ver [Terminar todo](TERMINAR.md). Este plan queda como historia; lo que dice sobre guardar antes de sacar sigue valiendo.

## Qué quiere

1. Cerrar el repositorio y congelarlo donde está. Ningún frente nuevo.
2. Terminar solo lo que está casi acabado y ya se había hablado.
3. Sacar del código lo que no se va a hacer ahora y guardarlo bien, incluso fuera del repositorio.
4. Sacar los sprints de 15 días. No se borran: se guardan.
5. Quitar las llamadas de los agentes que sobren.
6. Quitar lo repetido y dejarlo más minimalista.
7. Cerrar todas las ramas.

**Se guarda para seguir en el futuro, seguro:** los grafos, el bus y lo que se ha estado probando alrededor, y la [plataforma](PLATAFORMA.md). **No se toca:** Agntia Code, ni la voz, el teléfono y el vídeo, que siguen como están.

## Pasos

El orden importa: primero se guarda, después se saca y al final se borran ramas.

### 1. Documentación

Hecha en el PR #243: lo antiguo a `legacy/`, enlaces corregidos y un solo sitio para lo pendiente.

### 2. Guardar antes de sacar

- [ ] Hacer una copia de la base de datos y comprobar que se recupera. Hoy hay un fallo conocido: [tema 1 del mapa](../mapa/MAPA.md#1-copias-de-seguridad-que-se-puedan-recuperar).
- [ ] Etiquetar el commit de `main` anterior a la limpieza, para volver a él entero.
- [ ] Guardar en un repositorio privado los planes de los sprints y sus informes, que viven en la base de datos.

### 3. Sprints de 15 días

No están en un solo sitio. Hay que sacarlos de todos a la vez y con sus pruebas:

| Dónde | Qué |
|---|---|
| Servidor | `apps/server/src/engine/agents/personas/`: `sprint-runtime`, `sprint-model`, `sprint-schedule`, `sprint-report`, `sprint-sop`, `sprint-proposals` y `professional-sprints` |
| Lo usan | `service.ts`, `sop-executor.ts`, `conversation.ts`, `professional-memories.ts`, `professional-brief.ts`, `professional-routes.ts`, `agenda-routes.ts`, `capabilities/bootstrap.ts`, `views/waiting-cards.ts` |
| App | `SprintProposals.tsx`, `api/sprint-proposals.ts`, y su uso en `SidebarChat.tsx`, `ChatPanelUX.tsx` y la agenda |
| Órdenes | `sprints:cargar`, `sprints:mover`, `sprints:hacer` y `grafo:cargar` |
| Datos | Planes, informes y recuerdos en la base de datos; los planes de origen, en la rama `campaign/agntia-convergencia-operativa` |
| Documentos | [Campaña](../legacy/docs/campaigns/informes-sprints/CAMPANA.md) y [catálogo de tareas](../legacy/docs/campaigns/task-planner-20261222/README.md) |

Las historias, las fichas y los recuerdos de los profesionales no son sprints: se quedan. Antes de sacar `professional-memories` y `professional-brief`, separar qué parte es de cada cosa.

**Decidido por el fundador (26-12-2026):** el plan de 15 días sale y se guarda. El mecanismo que lo ejecuta queda apuntado para más adelante; ahora no se usa ni se sigue construyendo.

**Por qué:** los sprints pedían trabajar sin nada con lo que hacerlo. No había datos, ni clientes, ni siquiera contactos, así que intentarlo no tenía sentido y salían muy raros.

**Para retomarlo, primero tiene que haber** datos reales de la empresa: contactos, clientes o encargos. Los sprints se escriben a partir de ellos, no al revés, y si a uno le falta su dato, no se hace.

### 4. Lo que no se va a hacer ahora

Está escrito en [Piezas sueltas](PIEZAS-SUELTAS.md) y en el [mapa de capacidades](MAPA-CAPACIDADES.md). De cada pieza se decide una cosa: se queda, o se guarda fuera con su prueba y una línea que diga cómo volver a ponerla. Algunas están protegidas por `tests/arquitectura/reglas.test.ts`, por una decisión anterior: lo dormido se enciende, no se borra. Para sacarlas hay que cambiar esa regla a propósito.

### 5. Llamadas de los agentes

Un modelo se llama desde el chat, el planificador y su corrector, los pasos de las recetas, el verificador, Slow, el correo y los sprints. Falta medir cuántas veces se llama cada uno en un día normal. Con esa cuenta se decide cuáles sobran.

### 6. Repetidos

648 archivos son copias exactas de otro (unos 14 MB). Casi todos son documentos antiguos y copias de pantallas en `apps/ui-lab`, que ocupa 90 MB y es lo que más pesa. La aplicación no necesita quitarlos para funcionar.

### 7. Ramas

[Ramas](RAMAS.md) dice cuáles se pueden borrar ya y cuáles hay que guardar antes.

### 8. Congelar

- [ ] `antesala` a `main`, y comprobar la publicación.
- [ ] Etiqueta con la versión congelada.
- [ ] Bloquear `main` y `antesala`: solo entran arreglos.
- [ ] Parar las automatizaciones de GitHub que ya no trabajan; están en [Piezas sueltas](PIEZAS-SUELTAS.md#automatizaciones-de-github-que-ya-no-trabajan).

## Hecho cuando

Quedan solo las ramas en uso, `main` y `antesala` son iguales, las pruebas pasan, lo guardado se puede abrir desde un índice y una copia de la base de datos se ha recuperado de verdad.
