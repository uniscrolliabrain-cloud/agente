# Handoff de Patrimonio

30 de diciembre de 2026 · rama `claude/beautiful-albattani-79ytw6`, creada desde `main` en `3d4909c22`.

**Todo está escrito y cableado a ojo. No se ha ejecutado nada: typecheck, pruebas, build, pantalla, base de datos, modelos, Neo4j, Damask y JEV están NOT_RUN.** Así lo pidió el responsable, que hace las pruebas. Es de esperar que el primer typecheck saque errores. Cómo funciona: [Patrimonio](../manual/PATRIMONIO.md).

## Orden para probar

1. `pnpm typecheck` y corregir.
2. `tests/permisos-archivos.test.ts`, `tests/capacidades/sops-catalogo.test.ts`, `tests/capacidades/damask-package.test.ts`, `tests/capacidades/sop-*.test.ts` y las de `apps/web/tests` de patrimonio, taller y archivos. Después, la suite entera.
3. La demo, sin gastar: Patrimonio › Sala. Repasar las siete partes a 360 píxeles de ancho.
4. En local con PostgreSQL: los 25 puntos de abajo, uno a uno.
5. PR hacia `main` solo con el sí del responsable. Antes, `node scripts/antesala/interruptor.mjs`.

## Los 25 puntos

`P` es `apps/server/src/patrimonio`; `D`, `packages/domain/src/patrimonio`; `W`, `apps/web/src/workspaces/patrimonio-v1`. Estado de todos: escrito, NOT_RUN.

| # | Punto | Dónde | Qué comprobar |
|---|---|---|---|
| 1 | Neo entra por cualquier cosa | `P/red.ts`, `W/Sala.tsx` (Explorar) | Abrir un archivo, una idea y un chat, y saltar entre ellos |
| 2 | Vistas sincronizadas | `D/vistas.ts`, op `vista` | Lo mismo sale en carpetas, temas y tiempo, con la misma dirección |
| 3 | Conversaciones a patrimonio | `P/conocimiento.ts`, op `sacar_conocimiento` | La cita abre el mensaje exacto. Una frase inventada no se guarda |
| 4 | Uniones con prueba | `D/relaciones.ts`, `P/nucleo.ts` | Motivo, autor, confianza, estado y versión |
| 5 | Neo descubre | `P/repasos.ts`, op `descubrir` | Avisa de repetidos, viejos y huecos sin escribir nada |
| 6 | Conocimiento con historia | ops `historia`, `sabiamos` | Cambiar una decisión y mirar un día anterior |
| 7 | Capa Git | `P/ramas.ts`, `D/historia.ts` | Rama, cambio, propuesta, choque, unión y vuelta atrás |
| 8 | Mapas | `D/mapa.ts`, `W/SalaMapa.tsx` | Mover, unir, guardar, reabrir y dos personas a la vez (409) |
| 9 | Multimedia | `P/evidencia.ts`, op `escuchar` | Con clave de lectura: minuto y página |
| 10 | Abrir el punto exacto | op `evidencia`, `W/sala-piezas.tsx` | Cambiar el original y ver el aviso |
| 11 | Ámbitos | `P/nucleo.ts` (`mira`) | Otro usuario no ve ni el nombre de lo personal, tampoco por citas |
| 12 | Leer carpetas enteras | `P/ingesta.ts` | Reiniciar a mitad y seguir. No repite archivos |
| 13 | Buscar por significado | `P/busca.ts` | Con y sin clave de significado |
| 14 | Vocabulario | op `vocabulario` | Dos definiciones de una palabra chocan |
| 15 | Mesa de trabajo | `P/expedientes.ts`, op `mesa` | Archivos, chats, decisiones, huecos y pruebas juntos |
| 16 | Expedientes | op `expediente` | Las siete formas de ordenar |
| 17 | Un archivo en muchos sitios | op `colocar` | En dos mesas, sin copia en Drive |
| 18 | Un sistema entero hablando | `P/equipo.ts`, op `encargar` | Pedirlo en el chat y verlo en Equipo |
| 19 | Foto de todo | op `foto` | No cambia al cambiar un documento |
| 20 | SOP que recorren un proyecto | `clientes/agntia/sops/patrimonio.ts` | `repasar-proyecto` hace los nueve repasos |
| 21 | Ramas de documentos en paralelo | `P/ramas.ts`, `P/tandas.ts` | Dos agentes a la vez en ramas distintas |
| 22 | JEV con doce criterios | `P/juez.ts`, `D/tipos.ts` | Sin clave: «Sin nota», nunca cero |
| 23 | Permisos finos | `apps/server/src/espacio/permisos.ts` | Caducidad, retirada a mitad y `publicar` en no |
| 24 | Trabajo en equipo | `P/equipo.ts`, forma `equipo` | Investiga, escribe, revisa y junta |
| 25 | Una frase lo lanza todo | `W/SalaEquipo.tsx` | Confirma el gasto, salen tres mejores y se elige una |
| + | Damask en Drive | `apps/web/src/workspaces/drive-v1/Versiones.tsx` | Encender, cambiar el archivo y volver a una versión |

Registrar, cambiar, mover y borrar: hay que probar cada una por las tres entradas (pantalla, chat y SOP). El agente manda a la papelera; borrar para siempre le tiene que dar 403.

## Lo que falta en el servidor

- **Neo4j:** sus variables ya están en el entorno privado. Se cargan al reiniciar. Después, una vez, en Sala › Repasos, «Volver a hacer la copia».
- **Damask:** hay que añadir a la app las dos variables ya preparadas. Sin ellas, «Versiones guardadas» dice que no está conectado. El rechazo de la dirección interna está corregido en `damask-package.ts`.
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
- En la demo no se pueden rechazar propuestas ni resolver choques.
- El mapa del código no se ha regenerado.
