# 05. Normas de diseño: qué no se toca sin permiso

Las aprobó el responsable el 27 de diciembre de 2026, después de que un arreglo del juego le cambiara los botones sin preguntar.

## La norma

1. **Lo que ya gusta no se rediseña.** Un arreglo cambia lo que falla y nada más.
2. **Sin un «sí» del responsable no se cambia:** el sitio, la forma, el color, el icono o el nombre de un botón; lo que hace al tocarlo; el orden de una pantalla; el logo.
3. **Una función nueva usa piezas que ya existen.** Si no cabe, se enseña una captura de antes y otra de después, y se espera el «sí».
4. **Todo cambio que se vea lleva captura de antes y de después** en el PR, con el móvil de pie y tumbado.
5. Si algo se cambió sin permiso, se vuelve atrás primero y se habla después.

## Las piezas de la marca

| Pieza | Cómo es | Para qué |
|---|---|---|
| Botón blanco cuadrado (`ws-tool`, `MorphingToolButton`) | 52 px, esquinas de 16 px, icono ciruela y rayitas debajo si cambia | Herramientas. Tocar usa; mantener o deslizar cambia |
| Botón blanco redondo (`ws-tool` en una esquina) | 48 px | Acciones sueltas |
| Botón de acciones (`piel-v1/Acciones`) | Redondo blanco de 60 px (50 tumbado) que flota abajo a la derecha, con puntos debajo | Crear, editar, borrar y enviar. Uno por pantalla; sustituye al «+» de la cabecera. [Captura](referencias/35-boton-de-acciones.jpg) |
| Ventana de enviar (`piel-v1/Enviar`) | Hoja con tres pestañas: agentes, redes y mediateca | Todo lo que se comparte. Nunca manda ni publica sola |
| Botón morado (`gm-violet`) | Degradado `#8d4fe6` → `#5b25b5`, icono blanco | Abrir o cerrar el menú. Uno por pantalla |
| Botón dorado (`ws-pad-main`, jugar) | Degradado oro, icono oscuro | La acción principal. Uno por pantalla |
| Píldora oscura (`ws-exit`) | Ciruela con transparencia, texto blanco | Cambiar de modo |
| Redondo oscuro (`ws-pads`) | 54 px; en rojo si está grabando | Hablar y escribir |
| Hoja clara (`gm-panel`, `gm-charla`) | Fondo `--cv3-card`, esquinas de 28 o 30 px | Todo panel. Nada de barras oscuras |
| Cortina (`Cortinas`, solo en el juego) | Cristal curvo con filo violeta y oro; los botones de 46 px siguen la curva; píldora con el porcentaje | Las aplicaciones del juego, a los lados del mundo. Va en una capa por encima del mundo, que no encoge. Se queda donde se suelta: nunca se cierra ni se ajusta sola. El juego tiene su propio modo claro y oscuro, en `live/cortinas.css` |
| Emblema (`BrandMark`) | El dibujo de AgntiaPro | Al entrar y en el ordenador. En el móvil ya no va abajo: lo quitó el responsable el 31 de diciembre de 2026 |
| Botones del pulgar (`components/Pulgar`, `lib/pulgar`) | Cinco redondos blancos de 52 px con sombra, pegados a la barra de chat | [Primera vuelta](referencias/39-todo-al-alcance-del-pulgar.jpg) y [segunda](referencias/40-gestos-menu-y-bloques.jpg). Lo de cada día, sin nada arriba. Tocar abre. Deslizar: derecha, el siguiente; izquierda, dice qué es, y sin soltar lo explica; arriba, importante; abajo, lo quita, con «Deshacer». Dedo quieto: la lista de todo lo que guarda, también lo quitado |
| Pestaña (`Pulgar`, borde curvo) | Borde redondeado encima de la barra de chat | Subir y bajar la pantalla con el chat detrás. Siempre lleva su X. Aunque lo tape todo, baja deslizando desde el borde, o desde cualquier sitio si la pantalla está arriba del todo |
| Menú de abajo (`MenuAbajo`, `menu-filas`) | Hoja al 60 % con el chat encima; cada fila, título a la izquierda y explicación muy corta a la derecha | Ir a cualquier sitio desde el móvil mientras se chatea. Una fila a la derecha abre lo de dentro; a la izquierda, se va al final. Un sitio nuevo de la app se añade en `menu-filas.ts` |
| Icono con volumen (`cce-volumen`, `relieve-v1.css`) | Redondo blanco de 38 a 42 px que flota | [Antes y después](referencias/41-volumen-y-bloques-que-pasan.jpg). Abrir, desplegar, ver o pasar un bloque. Nunca una flecha suelta ni la palabra «Ver» |
| Cualquier bloque (`lib/otro`) | La tarjeta sigue al dedo y sale otra en su sitio | En el móvil, toda tarjeta se aparta a los lados: derecha, otro; izquierda, me importa menos. Se reconoce por su forma, sin apuntarla en ningún sitio. Solo cambia el orden en pantalla. No vale en conversaciones, en el juego ni donde ya se desliza a los lados. **Donde se elige algo (modelos, filtros, opciones), en Ajustes y en el gasto, el toque elige y nada se aparta**: se reconoce por su papel (`role`, `aria-pressed`, casillas), así que una lista nueva para elegir tiene que llevarlo. Antes y después: `referencias/44-elegir-modelo.jpg` |
| Agntia Code (`code-relieve.css`) | El mismo blanco con volumen; lo elegido, en tinta | Código, Estudio y vídeo. El terminal y el de El Mundo siguen a oscuras |
| Franja de abajo del móvil (`theme_color`, `installation-web.ts`) | Morado `#752cbf` | Los botones de Android, en la app instalada. Al responsable le gusta así. Arriba, en cambio, claro y sin nada (`theme-color` de `index.html`) |
| Bloques (`bloques-v1`: `Mazo`, `Cortina`) | Montón de tarjetas como notificaciones; al tocar, cortina al 60 % | Avisos y novedades que se pasan uno a uno en el móvil. Derecha, el siguiente; izquierda, el siguiente y este importa menos. No es para listas que se consultan, como Drive o Clientes |
| Tarjeta del chat (`agenda-v1/ChatCard`) | Blanca con relieve, esquinas de 24 px; las filas de dentro, en gris muy claro y planas | [Antes, después y a oscuras](referencias/43-tarjetas-del-chat.jpg). Todo lo que un agente enseña en la conversación. Nunca un bloque gris |
| Recibo (`product/composition/Recibos`) | La misma tarjeta: icono morado en redondo, qué se hizo, un punto con el estado y un lápiz para ajustar | [Captura](referencias/42-recibo-en-el-chat.jpg). Lo que un agente ha hecho, debajo de su respuesta. Se mira, no se aprueba |
| Blanco con relieve (`design-system/relieve-v1.css`) | Botones y bloques blancos que flotan; el morado, solo en iconos y detalles | Toda la app menos el juego y Agntia Code |

Los colores y las letras están en [01-SISTEMA](01-SISTEMA.md) y mandan sobre cualquier otro.

## Siempre hay salida

- Toda ventana tiene a la vista un botón «Cerrar», «Volver» o «Cancelar» con ese nombre, y sigue a la vista al bajar.
- El «Atrás» del móvil (`lib/atras.ts`) pulsa ese botón. Una ventana nueva no tiene que hacer nada más.
- No se pregunta «¿Salir sin guardar?» si no se ha escrito nada.

## El juego

Referencias: [la primera versión](referencias/33-juego-primera-version.png), que es la buena, y [la misma en el gran mundo](referencias/34-juego-en-el-gran-mundo.png).

- **Construir:** herramientas blancas a la izquierda, jugar y cámara a la derecha, piezas abajo y el botón morado para el panel.
- **Jugar:** arriba a la izquierda «Construir» y las herramientas; arriba a la derecha el menú morado; abajo a la izquierda la palanca; abajo a la derecha hablar, escribir y la mano dorada.
- **Se abre tumbado.** Si el móvil no deja, sigue de pie.
- **Escribir** abre la charla por la izquierda. **Esconder los botones** deja el mundo limpio; el mismo botón los devuelve.
