# Handoff de Patrimonio

30 de diciembre de 2026 · rama `claude/beautiful-albattani-79ytw6`, creada desde `main` en `3d4909c22`; `origin/main` unido en `76fbada0a` (`795aa358d`). Cómo funciona: [Patrimonio](../manual/PATRIMONIO.md).

## Estado de la entrega

- **Typecheck:** PASS (`corepack pnpm typecheck`).
- **Pruebas nuevas y arreglos:** commits `0e96f9ee5`, `67c0b9fb3`, `b02775173` y `e12973f54`.
- **Suite entera (última ejecución):** 3194 pruebas, 3140 PASS, 4 FAIL, 45 omitidas y 5 TODO. Los 4 fallos son de entorno en `tests/espacio.test.ts` (ver «Fallos y límites»). Los fallos de código de la primera pasada (SOP, `professional.json` de laia y marcos, libro) se corrigieron en los commits indicados arriba y se comprobaron uno a uno.
- **Demo a 360 px:** las siete partes de Sala revisadas, sin desbordamiento horizontal (`innerWidth=360`, `scrollWidth=360`). «Rechazar» y «Versiones guardadas» revisados y capturados a 360 px.
- **25 puntos con PostgreSQL local real:** ejecutados por HTTP real contra PostgreSQL 16.2 local; solo el modelo fue un doble simulado en 3, 18 y 24. Resultado honesto: 18 PASS, 7 NOT_RUN y 0 FAIL. Damask: NOT_RUN.
- **Sin claves ni servicios reales:** Neo4j, Damask, Gemini/lectura, embeddings, JEV y modelo LLM no estaban configurados. Una prueba con doble simulado no demuestra el servicio real. Por eso 3, 9, 13, 18, 20, 24, 25 y Damask van NOT_RUN.

## Los 25 puntos

`P` es `apps/server/src/patrimonio`; `D`, `packages/domain/src/patrimonio`; `W`, `apps/web/src/workspaces/patrimonio-v1`.

| # | Punto | Dónde | Qué comprobar | Estado | Lo visto |
|---|---|---|---|---|---|
| 1 | Neo entra por cualquier cosa | `P/red.ts`, `W/Sala.tsx` (Explorar) | Abrir un archivo, una idea y un chat, y saltar entre ellos | PASS | Explorar archivo, idea y chat y saltar entre ellos por HTTP real con PostgreSQL. |
| 2 | Vistas sincronizadas | `D/vistas.ts`, op `vista` | Lo mismo sale en carpetas, temas y tiempo, con la misma dirección | PASS | Carpetas, temas, clases y tiempo devolvieron las mismas direcciones. |
| 3 | Conversaciones a patrimonio | `P/conocimiento.ts`, op `sacar_conocimiento` | La cita abre el mensaje exacto. Una frase inventada no se guarda | NOT_RUN | Con doble simulado: 1 propuesta con cita real y 1 frase inventada descartada. Falta modelo real (`KNOWLEDGE_RECORDING_LLM_*`). |
| 4 | Uniones con prueba | `D/relaciones.ts`, `P/nucleo.ts` | Motivo, autor, confianza, estado y versión | PASS | Unión con motivo, autor, confianza, estado y versión; cita falsa rechazada con 422. |
| 5 | Neo descubre | `P/repasos.ts`, op `descubrir` | Avisa de repetidos, viejos y huecos sin escribir nada | PASS | `descubrir` dio 3 hallazgos y no cambió las piezas (2 → 5 → 5). |
| 6 | Conocimiento con historia | ops `historia`, `sabiamos` | Cambiar una decisión y mirar un día anterior | PASS | Historia con 2 revisiones; `sabiamos` antes = «Primera versión» y ahora = «Segunda versión». |
| 7 | Capa Git | `P/ramas.ts`, `D/historia.ts` | Rama, cambio, propuesta, choque, unión y vuelta atrás | PASS | Borrador, rama, propuesta, aprobación concurrente (200/409), choque entre ramas y resolución, fusión y vuelta atrás. |
| 8 | Mapas | `D/mapa.ts`, `W/SalaMapa.tsx` | Mover, unir, guardar, reabrir y dos personas a la vez (409) | PASS | `mapa_hacer`, mover, guardar, 409 con versión vieja, sacar y traer. |
| 9 | Multimedia | `P/evidencia.ts`, op `escuchar` | Con clave de lectura: minuto y página | NOT_RUN | Sin clave de lectura (`KNOWLEDGE_RECORDING_LLM_*`) ni audio real. No se ejecutó. |
| 10 | Abrir el punto exacto | op `evidencia`, `W/sala-piezas.tsx` | Cambiar el original y ver el aviso | PASS | La cita abre el punto exacto (vigente) y avisa (`vigente=false`) tras cambiar el documento. |
| 11 | Ámbitos | `P/nucleo.ts` (`mira`) | Otro usuario no ve ni el nombre de lo personal, tampoco por citas | PASS | `tests/patrimonio-sala.test.ts`: lo personal no lo ve ni quien dirige, departamento solo sus personas, otra empresa 404; reejecutado en la suite. |
| 12 | Leer carpetas enteras | `P/ingesta.ts` | Reiniciar a mitad y seguir. No repite archivos | PASS | Lote con 2 archivos: `para_revisar`, 2 hechos, 2 fichas, 0 fallos; seguir no repite (fichas 2, propuestas 0). |
| 13 | Buscar por significado | `P/busca.ts` | Con y sin clave de significado | NOT_RUN | Sin clave: buscar por palabras dio 3 resultados y preguntar 1 fuente. Falta semántica con `EMBEDDINGS_LLM_API_KEY`. |
| 14 | Vocabulario | op `vocabulario` | Dos definiciones de una palabra chocan | PASS | `vocabulario` detectó dos definiciones de «Presupuesto». |
| 15 | Mesa de trabajo | `P/expedientes.ts`, op `mesa` | Archivos, chats, decisiones, huecos y pruebas juntos | PASS | Mesa con archivos (1), chats (1), uniones (4) y huecos (1). |
| 16 | Expedientes | op `expediente` | Las siete formas de ordenar | PASS | Siete formas: dossier 3, carpetas 1, temas 2, personas 1, empresas 1, tiempo 1, ideas 1. |
| 17 | Un archivo en muchos sitios | op `colocar` | En dos mesas, sin copia en Drive | PASS | El chat estuvo en dos mesas con la misma dirección. |
| 18 | Un sistema entero hablando | `P/equipo.ts`, op `encargar` | Pedirlo en el chat y verlo en Equipo | NOT_RUN | Con doble de modelo: encargo listo, versión lista y propuesta abierta. Faltan chat real con LLM real. |
| 19 | Foto de todo | op `foto` | No cambia al cambiar un documento | PASS | Foto con nombre; cambiar el documento después no cambió la foto (misma huella y texto antiguo). |
| 20 | SOP que recorren un proyecto | `clientes/agntia/sops/patrimonio.ts` | `repasar-proyecto` hace los nueve repasos | NOT_RUN | Las 10 recetas de Patrimonio corren enteras en `tests/capacidades/sops-catalogo.test.ts` con modelo simulado. No se inspeccionaron los nueve repasos ni el modelo real. |
| 21 | Ramas de documentos en paralelo | `P/ramas.ts`, `P/tandas.ts` | Dos agentes a la vez en ramas distintas | PASS | Dos ramas a la vez sin pisarse; tanda de 2 agentes (laia/marcos) con 2 versiones listas en ramas distintas y montaje → propuesta. |
| 22 | JEV con doce criterios | `P/juez.ts`, `D/tipos.ts` | Sin clave: «Sin nota», nunca cero | PASS | Sin clave de JEV: total `null`, 12 criterios `null` y aviso; nunca cero. JEV real no probado (`JEV_API_KEY`, `JEV_TENANTS`). |
| 23 | Permisos finos | `apps/server/src/espacio/permisos.ts` | Caducidad, retirada a mitad y `publicar` en no | PASS | `tests/permisos-archivos.test.ts`: caducidad, retirada a mitad y `publicar=no`; reejecutado en la suite. |
| 24 | Trabajo en equipo | `P/equipo.ts`, forma `equipo` | Investiga, escribe, revisa y junta | NOT_RUN | Con doble de modelo: investiga, planea, escribe, revisa, junta y termina lista con propuesta. Faltan modelo y JEV reales. |
| 25 | Una frase lo lanza todo | `W/SalaEquipo.tsx` | Confirma el gasto, salen tres mejores y se elige una | NOT_RUN | El encargo tuvo 1 versión y `mejores=[]`; sin JEV no hay nota ni «tres mejores» que elegir (elegir exige propuesta y persona). Faltan JEV y LLM reales. |
| + | Damask en Drive | `apps/web/src/workspaces/drive-v1/Versiones.tsx` | Encender, cambiar el archivo y volver a una versión | NOT_RUN | Sin `DAMASK_URL` ni variables de Damask. La demo sí enseñó «Versiones guardadas» y el aviso de que no hay versiones guardadas. |

### Registrar, cambiar, mover y mandar a la papelera por las tres entradas

Comprobado con HTTP real contra PostgreSQL local:

- **Pantalla — PASS.** Idea: crear, cambiar, colocar en mesa, papelera, recuperar y borrar. Archivo: crear, cambiar, mover a carpeta y mandar a papelera.
- **Chat — PASS.** Con las herramientas reales que recibe el chat (`patrimonio_hacer`, `archivos_ordenar`), sin UI ni LLM real: crear, cambiar, colocar y papelera; `borrar` no existe en la herramienta. Archivo: mover y papelera.
- **SOP — PASS.** Con las capacidades registradas (`patrimonio.crear`, `patrimonio.cambiar`, `patrimonio.colocar`, `patrimonio.papelera` y `archivos.archivos_ordenar`): crear, cambiar, colocar, papelera, mover y papelera de archivo. `patrimonio.borrar` no está registrado. El agente no puede borrar para siempre; `tests/patrimonio-sala.test.ts` también cubre la papelera y el límite del agente.

## Demo y capturas

Capturas en `docs/pendientes/`:

- Entrada y Sala a 360 px: `capturas-patrimonio-01-entrada-360.png`, `capturas-patrimonio-01b-sala-360.png`, `capturas-patrimonio-02-sala-explorar-360.png`, `capturas-patrimonio-03-sala-conocimiento-360.png`, `capturas-patrimonio-04-sala-mesas-y-mapas-360.png`, `capturas-patrimonio-05-sala-equipo-360.png`, `capturas-patrimonio-06-sala-leer-carpetas-360.png`, `capturas-patrimonio-07-sala-repasos-360.png`, `capturas-patrimonio-08-sala-versiones-360.png`.
- «Rechazar» en una propuesta: `capturas-patrimonio-09-propuesta-rechazar-360.png` (antes) y `capturas-patrimonio-09b-tras-rechazar-360.png` (después: «No hay nada esperando tu sí.»).
- Drive › menú del archivo y «Versiones guardadas»: `capturas-patrimonio-10-drive-menu-archivo-360.png` y `capturas-patrimonio-11-drive-versiones-guardadas-360.png` (aviso de que aún no se guardan versiones y botón para encenderlas).

En la demo, «Versiones de Factura marzo.pdf» dice «Todavía no se guardan sus versiones… Guardar sus versiones».

## Pruebas automáticas ejecutadas

- `corepack pnpm typecheck`: PASS.
- `tests/patrimonio-sala.test.ts`: 5 PASS (visibilidad, ramas y corte a mitad, topes de gasto, reanudar tras reinicio y límites del agente).
- `tests/libro.test.ts`: 7/7 PASS tras añadir `patrimonio_ver` y `patrimonio_hacer` a `DE_ORDENES`.
- `tests/capacidades/sops-ejecucion.ts`: el limitador se reinicia por receta (109 recetas superaban el tope de 100 tareas/hora). El tope del producto no cambió.
- `clientes/agntia/personas/laia/actor/professional.json` y `.../marcos/actor/professional.json`: `sopRefs` enlazados con los SOP nuevos para que `company-folders` pase.
- Verificación local de los 25 puntos y de las tres entradas: PostgreSQL 16.2 real local (instalado con `pgserver` en `/tmp`, fuera del repo), `127.0.0.1:55432`, base `patrimonio_test`. Los scripts temporales de prueba se borraron y no se suben.

## Fallos y límites

- **4 pruebas fallan por el disco del entorno:** `tests/espacio.test.ts` (subidas de Drive/PDF/IA) recibe 503 «El servidor se está quedando sin sitio» porque `KEEP_FREE = 10 GiB` en `apps/server/src/espacio/drive.ts` y este sandbox tiene unos 9,8 GiB en total (menos de 10 GiB libres). No es un fallo de Patrimonio; no se tocó el umbral.
- **Neo4j:** no probado sin `NEO4J_*`; sus variables ya están en el entorno privado.
- **Damask:** no probado sin `DAMASK_URL`; en la demo solo se vio el menú y el aviso.
- **Lectura, audio, vídeo y escaneos:** no probados sin `KNOWLEDGE_RECORDING_LLM_MODEL` y `KNOWLEDGE_RECORDING_LLM_API_KEY`.
- **Búsqueda por significado:** no probada sin `EMBEDDINGS_LLM_API_KEY`.
- **JEV y encargos con LLM:** no probados sin `JEV_API_KEY`, `JEV_TENANTS` ni modelo real. En 3, 18 y 24 solo hubo doble simulado.
- **SOP en la empresa:** no cargados (prohibido en este encargo). El plan queda en «Lo que falta en el servidor».
- **Subidas de archivos por HTTP:** fallaron en este sandbox por el mismo `KEEP_FREE` (no afecta a las pruebas de Patrimonio sin subida).

## Lo que falta en el servidor

- **Neo4j:** sus variables ya están en el entorno privado. Se cargan al reiniciar. Después, una vez, en Sala › Repasos, «Volver a hacer la copia».
- **Damask:** hay que añadir a la app las dos variables ya preparadas (`DAMASK_URL` y `DAMASK_CAPABILITY_BINDINGS_JSON`). Sin ellas, «Versiones guardadas» dice que no está conectado. El rechazo de la dirección interna está corregido en `damask-package.ts`.
- **`KNOWLEDGE_RECORDING_LLM_MODEL` y `KNOWLEDGE_RECORDING_LLM_API_KEY`:** sin ellas no hay audio, vídeo ni escaneos.
- **`EMBEDDINGS_LLM_API_KEY`:** sin ella se busca por palabras.
- **SOP nuevos en la empresa:** primero sin `--confirmo`, que solo enseña el plan. No está ejecutado.

```sh
pnpm exec tsx scripts/cargar-recetas.ts --tenant <empresa> --email <dueño> --ids repasar-proyecto,guardar-lo-hablado,guardar-idea,leer-carpeta-entera,expediente-de-cliente,guardar-version-patrimonio,descubrir-en-patrimonio,ordenar-archivos,cinco-enfoques,encargo-en-equipo
```

## Pruebas que pueden cambiar con razón

- El catálogo de SOP pasa de 99 a 109. Ya está cambiado en la prueba, con sus muestras.
- Los permisos pasan de 8 a 12 operaciones.
- `damask-package.test.ts` esperaba rechazar direcciones internas; ahora solo rechaza `http` en las públicas.
- Los recuentos de capacidades y herramientas suben.
- `tests/capacidades/sops-ejecucion.ts` reinicia el limitador de tareas por receta para probar las 109 recetas.

Si otra prueba falla, hay que mirar el código antes que la prueba.

## Dónde mirar con más cuidado

- `P/ramas.ts`: aplicar una propuesta, cortes a mitad y dos aprobaciones a la vez.
- `P/nucleo.ts`: el filtro de quién ve qué. Todo pasa por `mira`.
- `P/equipo.ts` y `P/ingesta.ts`: topes de gasto, reinicios y no trabajar dos veces.
- `app.ts`: hay unas 55 capacidades nuevas en el registro. En modo antiguo, el planificador recibe una lista más larga.
- Los pasos de los SOP nuevos son opcionales, como los de gestoría: la receta puede acabar aunque uno no se haga. El motivo sale en «no se pudo». Un resultado incierto sí para la receta.

## Límites conocidos

- Lo que ve toda la empresa se busca por significado solo para su dueño. Los demás lo encuentran por palabras.
- JEV y los repasos recortan los textos muy largos.
- Los archivos de más de 15 MB no se escuchan ni se leen como escaneo.
- Las siete versiones solo sirven para documentos escritos en Agntia.
- Un documento con fotos no se cambia desde una rama, para no perderlas.
- El mapa se maneja con el dedo o el ratón. No hay manera de mover piezas con el teclado.
- La pantalla no reparte los papeles del equipo a mano. El chat sí (`encargar` con `papeles`).
- El mapa del código no se ha regenerado.
