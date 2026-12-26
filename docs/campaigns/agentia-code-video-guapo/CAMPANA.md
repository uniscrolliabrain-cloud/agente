# Campana: que Agentia Code entregue vídeos guapos

Encargo del fundador, copiado a este repositorio. Si se corta la sesión, lee este archivo, `SEGUIMIENTO.md` y `git log`.

## Resultado

El fundador sube un vídeo hablando a cámara desde su móvil Android, toca **Déjalo guapo**, elige un estilo y recibe un vídeo montado que publicaría tal cual: sin pausas ni titubeos, bien encuadrado, con buena luz y sonido, subtítulos con vida, zooms con sentido, música y su marca. Ve cómo se hace paso a paso y puede aceptar, retocar o deshacer.

También puede pedirlo hablando: «déjamelo guapo, estilo dinámico», «quita cuando me equivoco», «sácame tres cortos de este vídeo». Textos en español, cortos y sin jerga. Manda la calidad del vídeo final, no el número de botones.

## Las 13 mejoras

| N.º | Mejora | Fase |
|---|---|---|
| 1 | Botón «Déjalo guapo» con estilos | D |
| 2 | Ver las imágenes y revisar su propio trabajo | B, D |
| 3 | Quitar «eh», repeticiones y tomas falladas | B |
| 4 | Editar tocando el texto | B |
| 5 | Subtítulos con más vida | C |
| 6 | Zooms automáticos siguiendo la cara | C |
| 7 | Sonido profesional | C |
| 8 | Color y luz automáticos | C |
| 9 | Tomas de apoyo | C |
| 10 | Transiciones | C |
| 11 | Marca guardada | D |
| 12 | De un vídeo largo, varios cortos | E |
| 13 | Portada, título y descripción | E |

## Cómo trabajar

| Repositorio | Sale de | Rama | PR final, sin fusionar |
|---|---|---|---|
| `agntia-video` | `main` actualizada | `feat/video-guapo` | hacia `main` |
| `agente` | `antesala` actualizada | `feat/video-guapo` | hacia `antesala` |

Antes de empezar: leer `AGENTS.md` de los dos, `docs/EDITOR-EN-DIRECTO.md` del motor y `docs/campaigns/agentia-code-video/SEGUIMIENTO.md` del agente. Mirar el PR #6 del motor (`fix/subtitulos-requests`) e incorporar sus commits si no están en `main`.

En cada paso: escribir la prueba, hacer el cambio mínimo, pasar las pruebas de la zona, mirar el resultado (fotogramas o medidas de sonido), commit en español, push a la rama y línea en `SEGUIMIENTO.md` con PASS, FAIL o NOT_RUN.

Nunca: fusionar, forzar push, subir a `main`, `antesala` o producción, desplegar, entrar al servidor, tocar claves, variables o datos reales, quitar o debilitar pruebas, subir vídeos, fotos o voz de personas reales, incluir material sin licencia comprobada, o escribir que algo funciona sin haberlo ejecutado.

## Lo que ya existe

- Motor: `models.py` (Segment, Overlay, Subtitle, Clip, Settings), `media.py` (`look`, `compose`), `timing.py`, `changes.py` y `storage.py` (pasos, aceptar, deshacer por encargo), `audio.py` (silencios, voz limpia, música que baja al hablar), `captions.py` (transcripción local y ASS), `providers.py` (`analyze` con Gemini), `jobs.py` (dos colas con cancelación).
- Agente: `apps/server/src/code/video-control.ts`, `apps/web/src/workspaces/code-v1/` (`VideoPanel.tsx`, `VideoPlayer.tsx`, `video-edit.ts`, `useVideoReplay.ts`, `useCodeVideo.ts`).

Reglas que no se rompen: lo que se ve en el panel es lo que se exporta; todo cambio pasa por el registro de pasos y se deshace entero; `timing-cases.json` es idéntico en ambos repositorios; los montajes antiguos abren y exportan igual; lo corregido a mano (`edited`) nunca lo pisa un automatismo; el motor nuevo anuncia `live_editor: 3` y con motores 1 o 2 se ofrece solo lo que saben hacer.

## Fases

- **A. Material de prueba.** Generador bajo demanda sin personas reales: hablando a cámara vertical de 60 a 90 s (pausas, «eh», frase repetida, luz floja, volumen irregular), entrevista horizontal de 5 min o más (dos voces, varios temas) y producto (tomas cortas sin voz y dos fotos). Voz con síntesis local de licencia apta; caras sintéticas con licencia apta y movimiento. Exportar cada uno con el editor actual como «antes».
- **B. Entender el vídeo.** Ficha local guardada por huella (cambios de plano, zonas movidas u oscuras, tono y brillo, caras locales sin identificar, volumen y voz). Visión opt-in con frase clara «Para verlo, envío algunas imágenes a Google», apagada por defecto, reversible, con límite de fotogramas, caché, uso visible y texto del vídeo tratado como dato. Herramienta `see`. Herramienta `clean_speech` (niveles suave, normal, fuerte; cortes en silencio o punto bajo con margen; ante la duda no quita). Pestaña Texto para ir a una palabra, quitar un trozo, recuperar, quitar todas las muletillas y corregir sin cortar.
- **C. Acabado.** Subtítulos con palabra viva, rebote y palabra clave, marca, dos líneas, márgenes verticales y sin tapar la cara (con emoji opcional si hay fuente con licencia y se dibuja en color). `auto_zoom` con caras y descansos. Sonido a -14 LUFS y -1 dBTP en proyectos nuevos (legacy conserva -16), música que sube en huecos y termina bien, efectos suaves y microfundidos. Color automático y aspecto por estilo, con Antes/Después. Tomas de apoyo `kind: "video"`. Transiciones (mezcla, deslizar, zoom y fundido) pasando por `timing.py`, casos compartidos, subtítulos, títulos y música.
- **D. El botón.** Marca fuera del proyecto con copia propia de archivos (logo, colores, letra, estilo, rótulo, entrada y cierre). Cuatro estilos como datos: Dinámico, Elegante, Entrevista y Anuncio. `polish` y botón principal «Déjalo guapo» en fases, en un solo encargo que se deshace de una vez, con rollback si se cancela. Antes: estilo, duración (sin cambiar, 30, 60 o 90 s) y formato. Al acabar: Me gusta, Más corto y Otro estilo, conservando retoques. Revisión propia local siempre y con imágenes si están activadas, corrigiendo hasta dos veces y contando lo que quede mal.
- **E. Publicar.** `shorts`: entre 3 y 8 momentos de 20 a 60 s, con título, motivo y nota; cada uno proyecto vertical propio sin duplicar el archivo grande y borrar uno no rompe otro. Portada: tres propuestas con título corto y marca, editables y exportables. Textos para Instagram, TikTok y YouTube solo desde lo que se dice. Exportar en vertical, horizontal o cuadrado y tamaño, sin publicar en redes.
- **F. Panel y Agentia Code.** Vista principal: vídeo, Déjalo guapo, Texto, Retocar y Exportar; lo de ahora vive en Retocar. Comprobar en 360x800 y 412x915, con teclado abierto, textos sin cortar y botones de al menos 44 px. Actualizar `VIDEO_INSTRUCTIONS` con ejemplos y pruebas. El servidor es una sola máquina sin tarjeta gráfica: trabajos en cola, cancelables y con avance; medir tiempo, memoria y tamaño con el vídeo de 90 s. Objetivo: «Déjalo guapo» en menos de tres veces la duración del vídeo sin contar la exportación.

## Pruebas y entrega

Pruebas automáticas en los dos repositorios (tiempos con transiciones, deshacer `polish` entero, montajes antiguos, motor antiguo, visión apagada, texto con órdenes falsas, cancelación a mitad). Recorrido real en navegador en los dos tamaños de móvil (subir y dejar guapo, quitar y recuperar frase, cambiar de estilo conservando una corrección, deshacer todo, sacar cortos y portada, pedirlo por herramientas, repetir con motor anterior). Examen de calidad de los tres vídeos de prueba con hoja de fotogramas antes y después, puntuación de 1 a 5 en gancho, ritmo, encuadre, luz, sonido, subtítulos y marca, corrigiendo hasta tres rondas; medidas de LUFS, pico, desfase máximo de un fotograma y subtítulos que tapan la cara (cero). Si no se pudo abrir el panel o mirar los vídeos exportados, decirlo en la primera línea.

Entrega: releer la diferencia y corregir; actualizar `docs/EDITOR-EN-DIRECTO.md`, `THIRD_PARTY_NOTICES.md` y `docs/manual/06-CONFIGURACION.md`; construir la imagen Docker del motor y transcribir un audio dentro (o NOT_RUN); abrir los dos PR enlazados sin fusionar (el motor primero); informe final corto con lo hecho, lo probado, tiempos y coste de la visión, y texto listo para el Claude del servidor.
