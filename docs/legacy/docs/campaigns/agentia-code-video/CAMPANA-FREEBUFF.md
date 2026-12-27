# Campaña para FreeBuff: editor de vídeo en directo

Instrucción temporal, de principio a fin y **sin paradas entre pasos**. Desarrolla el [encargo](ENCARGO.md), que explica el porqué y el diseño. Si se contradicen, manda este documento.

Base leída: `agente` en `33bf31375` y `agntia-video` en `37d740e` (2026-12-25). Los nombres nuevos son propuestas: si el código ya tiene algo equivalente, úsalo.

## 0. Cómo trabajar

**Resultado final.** El fundador dice por el chat «quita los silencios y ponle subtítulos» y ve, en el móvil, cómo se corta cada trozo y aparece cada subtítulo. Después toca **Aplicar** o **Deshacer**.

**Repositorios y ramas**

| Repositorio | Sale de | Rama | PR final hacia |
|---|---|---|---|
| `agntia-video` (motor, Python y FFmpeg) | `main` | `feat/edicion-en-directo` | `main`, sin fusionar |
| `agente` (puente y panel) | `antesala` | `feat/video-en-directo` | `antesala`, sin fusionar |

**Bucle de cada paso**

1. Vuelve a leer el paso en este documento y los archivos que toca. No trabajes de memoria.
2. Escribe primero la prueba que demuestra el resultado.
3. Haz el cambio mínimo que la cumple. Sin sistemas paralelos ni código de relleno.
4. Pasa las pruebas del paso y las de la zona tocada. Corrige hasta que pasen.
5. Commit pequeño en español y push a la rama.
6. Añade una entrada a `docs/campaigns/agentia-code-video/SEGUIMIENTO.md`: paso, commits, qué funciona, pruebas PASS/FAIL/NOT_RUN y dudas.
7. **Empieza el siguiente paso sin preguntar.**

**Si algo se complica**
- Duda de diseño: elige lo más sencillo que cumpla el paso, apúntalo y sigue.
- Paso bloqueado tras tres enfoques distintos: deja el código sano, apunta la causa y sigue con el siguiente que no dependa de él. Vuelve al final.
- Se corta la sesión: lee `SEGUIMIENTO.md` y `git log`, y continúa en el primer paso sin terminar.

**Nunca, aunque parezca necesario**
- Fusionar PR, subir a `main`, `antesala` o `produccion`, desplegar o entrar en el servidor.
- Tocar claves, variables reales o datos reales; borrar ramas; forzar un push.
- Saltarse, borrar o debilitar una prueba para que pase.
- Subir fotos o vídeos del fundador. **Los dos repositorios son públicos.** Usa vídeos sintéticos de FFmpeg.
- Escribir que algo funciona sin haberlo ejecutado.

Si un paso necesita algo de esta lista, déjalo preparado, apúntalo en «Pendiente del fundador» y continúa.

`FreeBuff/HANDOFF-RECONCILIADO-VID-C01-C18.md` de `agntia-video` es otra campaña: sus paradas y aprobaciones no se aplican aquí.

## 1. Mapa del código

**Motor:** `agntia/models.py` (montaje), `storage.py` (guardado e historial), `jobs.py` (cola de **un** solo trabajo), `media.py` (FFmpeg), `audio.py` (voz, silencios, beats), `providers.py` (Gemini y DeepSeek), `app.py` (API), `typescript/` (cliente y tipos), `tests/test_live.py` (el mejor ejemplo para pruebas nuevas).

**Puente:** `apps/server/src/code/video-control.ts` (herramientas del agente), `bridge.ts` (rutas), `apps/server/src/app.ts` (proxy con lista cerrada y `isFounder`).

**Panel:** en `apps/web/src/workspaces/code-v1/`: `components/VideoPanel.tsx`, `hooks/useCodeVideo.ts`, `adapters/CodeVideo.ts`, `styles/code-video.css`; el contenedor es `CodeChatShell.tsx`.

**Tiempos.** Es la causa más probable de errores:
- *Tiempo de archivo*: segundo dentro del vídeo original.
- *Tiempo de montaje*: segundo dentro del resultado.
- Se convierten solo con las funciones del paso 2. Prohibido repetir la suma a mano.

---

## BLOQUE A. Base sólida

### Paso 1. Punto de partida
Clona, crea las ramas, instala y pasa las pruebas existentes de ambos repositorios. Anota qué falla antes de tocar nada. Monta un arranque local del recorrido completo: motor real, puente, web y `codex-fake-server.cjs` en lugar del modelo.
**Hecho:** se sube un vídeo sintético desde un navegador de 412 px y se ve en el panel.

### Paso 2. Un único cálculo del tiempo
En el motor, funciones puras: `segment_length(segment)`, `plan_length(plan)`, `to_output(plan, asset_id, segundo)` (puede devolver varios puntos, porque un trozo puede repetirse) y `to_source(plan, segundo)`. Sustituye las sumas repetidas de `models.py`, `media.py` y `audio.py`. Mismas funciones en TypeScript para el puente y el panel, probadas con **el mismo archivo JSON de casos**, copiado en ambos repositorios.
**Hecho:** los casos dan igual en los dos lenguajes, con cortes repetidos, desordenados y con voz de otro archivo.

### Paso 3. Dos colas
`jobs.py` ejecuta un trabajo a la vez: si las tareas de preparación entran ahí, retrasan la exportación. Añade una segunda cola para tareas de fondo (copias ligeras, ondas, miniaturas), con prioridad baja (`nice`) y `-threads 1`. Los trabajos pedidos por el fundador siguen en la primera. Sin duplicados: el mismo archivo no se prepara dos veces.
**Hecho:** una exportación empieza aunque haya tres copias pendientes.

### Paso 4. Borrar sin sustos
- `DELETE /api/projects/{id}`: borra el montaje entero. Rechaza si tiene un trabajo en marcha.
- Limpieza automática tras cada vista previa correcta: conserva la última vista previa y **todas** las exportaciones. Nunca toca originales.
- Panel: «Borrar vídeo» en el menú del montaje, con confirmación que diga el nombre. El agente **no** recibe herramienta para borrar.
**Hecho:** pruebas de que solo desaparece lo indicado y de que un identificador falso no sale de la carpeta.

### Paso 5. Descargas y subidas
- El panel nunca carga la exportación en el reproductor; se baja una vez, al pulsar Guardar.
- Recuerda la subida en curso (montaje, identificador, nombre, tamaño y fecha del archivo). Al volver a elegir el mismo archivo, continúa.
**Hecho:** el navegador hace una sola descarga del archivo final, y una subida cortada a la mitad sigue tras recargar la página.

### Paso 6. El agente no inventa cifras
Cada herramienta termina con una línea fija: duración anterior, duración nueva y número de cortes, tomada del motor después del cambio. Refuerza la instrucción: solo puede decir cifras de esa línea. Si pide 6 segundos y el vídeo dura 2, la herramienta lo dice.
**Hecho:** prueba con un vídeo de 2 segundos y la orden de dejarlo en 6.

---

## BLOQUE B. Verlo al instante

### Paso 7. Material ligero
Al registrar un archivo, y al abrir montajes antiguos que no lo tengan, prepara en la segunda cola:
- **Copia ligera** MP4 H.264/AAC: 480 px de lado menor, 25 fps constantes, fotograma clave cada 0,5 s, `+faststart`, girada como el original.
- **Onda**: 50 picos por segundo, de 0 a 255, en un archivo compacto.
- **Tira**: una imagen con fotogramas cada 1 s, de 160 px como máximo. En vídeos largos, separa más para no pasar de 300.

El proyecto indica el estado de cada pieza: `pendiente`, `lista` o `error`. Un fallo aquí no impide editar.
**Hecho:** la duración de la copia difiere menos de 40 ms del original, y vale para vídeo vertical con giro, sin sonido, solo sonido y con fps variable.

### Paso 8. Permiso para `<video>`
La etiqueta no puede enviar la cabecera de sesión.
- `POST /api/code/video/media-session`, con la sesión normal e `isFounder`, crea una cookie `HttpOnly; Secure; SameSite=Strict`, limitada a `/api/code/video/media/`, válida 15 minutos y renovada por el panel.
- Contenido firmado con una clave aleatoria creada al arrancar, sin variables nuevas: persona, empresa y caducidad.
- La ruta de medios solo acepta `GET`, solo copia ligera, onda y tira, con identificadores validados y `Range`. Vuelve a comprobar `isFounder`.
- Mira en qué orden se aplica la autenticación general de `/api/*`, para que esta ruta no quede ni bloqueada ni abierta de más.
- En local sin HTTPS, resuélvelo solo para `localhost`.
**Hecho:** pruebas sin cookie, caducada, alterada, de otra persona, de otra empresa y con ruta manipulada. Todas rechazadas.

### Paso 9. Reproductor instantáneo
Componente nuevo que recibe el montaje y reproduce sin generar vídeo:
- Un reloj único en tiempo de montaje. El cabezal, la barra y los subtítulos leen de él.
- Dos `<video>` alternos: el oculto ya está colocado en el corte siguiente. Un `<audio>` aparte si la voz viene de otro archivo.
- Usa `requestVideoFrameCallback` si existe y `requestAnimationFrame` si no.
- Al cambiar el montaje, mantiene la posición y sigue.
- Si la copia ligera aún no está, muestra la miniatura y «Preparando».
- Respeta vertical u horizontal, y encaje o recorte.
- La limpieza de voz y la mezcla de música no se oyen aquí: aviso discreto. **Ver** sigue generando la vista fiel.
**Hecho:** 20 cortes seguidos sin pantalla negra ni desfase acumulado; el fotograma en cada corte coincide con el exportado, con uno de margen.

### Paso 10. Línea de tiempo
Diseño de la sección 2 del encargo: regla, cabezal y pistas de Vídeo, Audio y Subtítulos, con Música solo si hay.
- Etiquetas fijas a la izquierda y contenido desplazable. En menos de 400 px, solo icono.
- Fotogramas repetidos con su proporción, tomados de la tira. Nunca uno estirado.
- Onda en `canvas`, dibujando solo lo visible.
- Pellizco para ampliar, de «todo el vídeo» a 100 px por segundo. Arrastrar mueve el tiempo; el cabezal queda en el centro al reproducir.
- Con 500 cortes y 3.000 subtítulos debe ir fluida: pinta solo lo visible.
**Hecho:** capturas a 360 y 412 px, vertical y horizontal, con uno y con 200 cortes.

### Paso 11. Editar con el dedo
Tocar selecciona; los bordes recortan; botones Partir y Borrar en el cabezal; mantener pulsado y arrastrar reordena. El cambio se ve al instante y se confirma con `revision`. Si el motor lo rechaza, vuelve a lo real y avisa. Mientras el agente edita, tus gestos esperan o le quitan el turno con **Parar**; nunca se pisan.
**Hecho:** pruebas de conflicto entre persona y agente en ambos órdenes.

### Paso 12. Aspecto
Lleva el panel y el chat al diseño: burbujas con logotipo y hora, cabecera con duración en pastilla, degradado violeta a dorado en la barra de progreso y en Exportar, y barra del agente. Usa los colores que ya existan en la app. Los archivos pasan al menú de Subir. Textos de 11 px o más, zonas táctiles de 44 px, contraste AA y `prefers-reduced-motion`.

El cambio de burbujas afecta solo a Agentia Code. No inventes la hora de los mensajes antiguos: si no se conoce, no se muestra.
**Hecho:** nada tapado con el teclado abierto, ni con el panel al mínimo o al máximo.

---

## BLOQUE C. Ver los pasos

### Paso 13. Registro de cambios
Cada edición guardada crea un registro:

```json
{"id": "…", "group": "id de la ejecución", "actor": "agent | person",
 "tool": "remove_silences", "at": "…", "before_revision": 4, "after_revision": 5,
 "before": {"plan": {}, "settings": {}}, "after": {"plan": {}, "settings": {}},
 "steps": []}
```

- El puente envía grupo y autor en cabeceras. Solo se aceptan con la clave del motor y formato validado; sin ellas, el autor es `person` y el grupo es nuevo.
- El registro y el montaje se guardan bajo el mismo bloqueo. Si el proceso muere en medio, al arrancar no puede quedar un registro que no coincida con el montaje.
- Conserva los 50 últimos. Pasa a ser la única fuente de deshacer; los `history.json` antiguos se siguen leyendo.
**Hecho:** pruebas de reinicio, límite y montaje antiguo.

### Paso 14. Calcular los pasos
Función pura en el motor: `steps(antes, después)`. Tipos: `remove`, `trim`, `split`, `insert`, `move`, `caption_add`, `caption_edit`, `caption_remove`, `setting`. Cada uno lleva tiempos y un texto corto en español.

- Caso frecuente: el resultado son trozos del original en el mismo orden (silencios, recortes). Los pasos son los huecos eliminados, de izquierda a derecha.
- Resto: empareja cortes iguales por orden y calcula inserciones, borrados y movimientos.
- **Comprobación obligatoria:** `apply(antes, pasos)` debe dar exactamente `después`. Si no, guarda un único paso `replace`. Así nunca se enseña algo falso.
**Hecho:** prueba con 1.000 montajes aleatorios, con semilla fija, que siempre cumplen la comprobación.

### Paso 15. Reproducir los pasos
El panel recibe los cambios por la consulta periódica que ya existe, con un cursor: solo lo nuevo.
- Por paso: el cabezal viaja, el trozo se ilumina, se corta, el hueco se cierra. Etiqueta junto al cabezal: «Quito un silencio de 0,8 s».
- 600 ms por paso y 12 s como máximo por grupo. Si hay más, los seis primeros enteros y el resto en ráfaga con contador.
- La imagen acompaña al punto editado, sin sonido durante la animación.
- Pausa, saltar al final y repetir. Con movimiento reducido, sin viajes: solo resaltado.
- Cola: los grupos se ven en orden. Al terminar, el panel muestra el montaje real del motor, no el calculado.
- Panel cerrado: al abrir, estado final y botón «Ver los pasos».
**Hecho:** prueba de navegador que graba «quitar silencios» y comprueba que el final animado es igual al guardado.

### Paso 16. Aplicar y Deshacer
Barra del agente con el resumen del grupo y el dato real, por ejemplo «He quitado 4 silencios · de 0:14 a 0:09».
- **Aplicar:** «me vale». Cierra la barra; se guarda como visto. Enviar otro mensaje hace lo mismo.
- **Deshacer:** `POST /changes/{grupo}/undo` con la revisión. Vuelve a antes del grupo entero, en una operación, y queda registrado. Si hay cambios posteriores, responde 409 y el panel pregunta antes de perderlos.
- Con la barra visible se oculta el Deshacer de abajo; sin ella, deshace el último cambio.
- Nombre: «Agentia Code», en una sola constante para poder cambiarlo.
**Hecho:** deshacer un encargo de tres herramientas deja el montaje idéntico al inicial.

---

## BLOQUE D. Subtítulos en directo

### Paso 17. Transcribir con tiempo por palabra
- Interfaz pequeña con una implementación local: `faster-whisper`, modelo `small`, `int8`, detección de voz activada y español por defecto. Dependencia opcional y versión fija; modelo incluido al construir la imagen, no descargado al usarlo.
- Va por la cola principal, en bloques, y guarda cada bloque al terminar. Se cancela con Parar. Caché por contenido del archivo.
- Mide tiempo por minuto de audio y memoria. Anótalo. Comprueba la licencia y añádela a `THIRD_PARTY_NOTICES.md`.
- Si tu entorno no puede descargar el modelo: termina la integración, usa un sustituto **solo en pruebas** y marca la calidad real como NOT_RUN. En la app, sin modelo, el agente dice que no está disponible; nunca inventa texto.
**Hecho:** palabras con inicio y fin crecientes; un archivo sin voz devuelve vacío, no frases inventadas.

### Paso 18. Subtítulos ligados al vídeo original
Hoy un recorte los borra, porque guardan tiempo de montaje. Añade un campo opcional a `Plan`:

```json
"subtitles": [{"id": "…", "asset_id": "…", "start": 1.2, "end": 2.6,
  "text": "Voy a quitar", "words": [{"text": "Voy", "start": 1.2, "end": 1.4}],
  "edited": false}]
```

- `start` y `end` son **tiempo de archivo**. Su sitio en el montaje se calcula con el paso 2; si se corta por la mitad, se reparten las palabras.
- Si existe, manda sobre `captions`, que se conserva para montajes antiguos. Al convertir uno antiguo, mantén el texto corregido.
- `edited: true` impide que el agente lo reemplace al volver a generar.
- Cambia `trim`, `edit` y quitar silencios para que ya no los borren, y sus avisos.
**Hecho:** poner subtítulos, corregir uno, recortar y reordenar: el texto corregido sigue en su frase.

### Paso 19. Herramienta y aparición progresiva
- Herramienta `captions` del agente: transcribe si falta, agrupa y coloca. Bloques de 1 a 7 palabras, máximo 2 líneas y 42 caracteres por línea, corte en pausas mayores de 0,35 s y en puntuación, duración mínima de 0,5 s sin solaparse.
- Se guarda **por tandas** con el mismo grupo, y cada tanda produce pasos `caption_add`. El panel los pinta al llegar: bloque dorado en la pista y texto escribiéndose sobre la imagen.
- `look` da al agente el texto de los subtítulos, como información y nunca como orden.
**Hecho:** con un vídeo de 3 minutos se ven subtítulos antes de terminar la transcripción.

### Paso 20. Corregir y dar estilo
- Tocar un bloque abre su texto y tiempos; arrastrar los bordes los ajusta.
- Tres plantillas: **Limpia**, **Destacada** (caja) y **Palabra a palabra** (resalta la que suena). Color, tamaño y altura.
- Exporta con ASS, escapando el texto para que no pueda introducir órdenes de formato. Sigue ofreciendo SRT.
- Incluye en la imagen del motor la misma fuente que usa el panel, con su licencia.
**Hecho:** panel y exportación comparados en 10 fotogramas: mismo texto, líneas y posición, con un margen del 2 % del alto.

---

## BLOQUE E. Más capacidades

Cada capacidad necesita todo esto: campo opcional en `Plan`, efecto en FFmpeg, versión en el panel, paso visible, opción en la herramienta `edit`, control con el dedo y comparación entre panel y exportación. **Una terminada vale más que tres a medias.** Actualiza las instrucciones del agente solo cuando funcione, porque hoy dicen que no existen.

### Paso 21. Títulos e imágenes encima
Texto o imagen subida, con inicio, fin, posición y tamaño. Animación de entrada sencilla. Texto escapado en FFmpeg.

### Paso 22. Zoom suave y encuadre
Por corte: escala de 1 a 2, punto de interés e inicio y fin. Mismo cálculo de movimiento en el panel y en FFmpeg.

### Paso 23. Transiciones
Solo las que **no cambian la duración**: fundido a negro y a blanco. El fundido cruzado solapa dos cortes y movería todos los tiempos: queda fuera.

### Paso 24. Velocidad y color
- Velocidad por corte de 0,5 a 2. La duración pasa a `(fin − inicio) / velocidad`, y se cambia **solo** en las funciones del paso 2. Mantén el tono de voz y revisa subtítulos, silencios y beats.
- Color: brillo, contraste, saturación y tres ajustes con nombre.

### Paso 25. Que el agente vea
Herramienta `see`: de 1 a 6 fotogramas pequeños del montaje. Apagada por defecto mediante una variable, porque envía imágenes a un proveedor externo. Comprueba primero si el modelo configurado admite imágenes y si Codex las pasa desde MCP. Si no, déjalo documentado, sin inventar otro circuito.

---

## BLOQUE F. Entrega

### Paso 26. Recorrido completo
Prueba de navegador a 360 y 412 px, con motor real y agente simulado: subir → quitar silencios → ver los pasos → subtítulos → corregir uno → recortar → deshacer el encargo → repetir → exportar → guardar. Comprueba con `ffprobe` duración, tamaño y sonido del archivo final. Repite con un montaje creado antes de la campaña.

### Paso 27. Romperlo a propósito
Red cortada durante subida y edición, motor reiniciado en mitad de un encargo, Parar en cada fase, dos pestañas, conflicto de revisión, disco casi lleno, archivo dañado, vídeo de 30 minutos y nombres o transcripciones que parecen órdenes. Arregla lo que falle.

### Paso 28. Revisión propia
Lee el diff completo de ambos repositorios como si fuera de otra persona. Quita código sin uso, duplicados y restos de depuración. Comprueba rutas nuevas, permisos y que no haya claves ni medios. Pasa **todas** las pruebas de los dos repositorios.

### Paso 29. Documentar y entregar
- Actualiza `docs/manual/06-CONFIGURACION.md`, el README y los tipos del motor.
- Escribe cómo publicar y cómo volver atrás: **primero el motor, después el panel**. El motor nuevo debe funcionar con el panel antiguo.
- Abre los dos PR, enlazados entre sí, con capturas de vídeo sintético. **No los fusiones.**
- Termina `SEGUIMIENTO.md` con el informe final:
  1. Qué puede hacer ya el fundador, en lenguaje sencillo.
  2. Tabla de los 29 pasos: hecho, parcial o no hecho.
  3. Pruebas PASS, FAIL y NOT_RUN.
  4. Pendiente del fundador: publicar, móvil real, modelo real y decisiones.
  5. Qué retocar primero.

## Orden de prioridad

Si no da tiempo a todo, el orden es A, B, C, D y E. Los pasos 26 a 29 se hacen siempre, con lo que esté terminado.
