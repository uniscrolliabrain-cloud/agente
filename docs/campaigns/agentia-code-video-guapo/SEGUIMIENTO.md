# Seguimiento de la campaña «vídeos guapos»

Rama `agente`: `feat/video-guapo`, sale de `origin/antesala` `196801e54`.
Rama motor: `feat/video-guapo`, sale de `fix/subtitulos-requests` (`11f74de`, que incluye PR #6) y el trabajo de la campaña. PR del motor: https://github.com/uniscrolliabrain-cloud/agntia-video/pull/7 (hacia `main`, abierto, sin fusionar).
No se ha tocado `main`, `antesala`, producción, claves ni datos reales. No se ha fusionado ningún PR.

## Estado por mejora

| N.º | Mejora | Estado | Qué hay y qué falta |
|---|---|---|---|
| 1 | «Déjalo guapo» con estilos | Hecha en motor y panel | Motor `polish` con cuatro estilos, fases, rollback y `group`; botón y hoja en el panel. Recorrido real en Chromium 360x800 con founder local y «Hazlo guapo» por el proxy real (cambió el proyecto a 14 segmentos con transiciones). Vision real: NOT_RUN (sin clave). |
| 2 | Ver imágenes y revisar | A medias | Ficha local, visión opt-in en motor con límite/caché/uso, `see`, revisión local y descripciones; casilla con la frase exacta en el panel. Visión real con Gemini: NOT_RUN (sin `GEMINI_API_KEY`). |
| 3 | Quitar «eh», repeticiones y tomas falladas | A medias | `clean_speech` con niveles, márgenes y conservación de sentido; `polish` lo usa. El modelo real de transcripción: NOT_RUN (sin `faster-whisper` en el venv); material de prueba con voz sintética. |
| 4 | Editar tocando el texto | Hecha | Pestaña Texto: palabras clicables, «Quitar palabra» (tachado `<s>`), «Recuperar», «Quitar» subtítulo entero y corrección. Probado en 360x800; visto en 412x915. |
| 5 | Subtítulos con más vida | Hecha | Plantillas `bounce`/`pop`, palabra clave, color/acento, posición automática sin tapar cara, título arriba y subtítulos abajo si hay conflicto. Emoji opcional por bloque; en export se dibuja con `NotoEmoji.ttf` (subset monocromo OFL, 12 KB) porque libass no pinta Noto Color Emoji. |
| 6 | Zooms automáticos con cara | Hecha en motor | `auto_zoom` y fase de `polish`; detección de caras corregida con aspecto real (13 caras en vertical, 30 en horizontal). Visto en fotogramas; examen humano fino pendiente. |
| 7 | Sonido profesional | A medias | Perfil v2 a -14 LUFS y tope -1 dBTP, legacy -16, microfundidos y voz limpia; medido en los tres exports (1 y 2 con voz sintética; 3 silencio). Efectos suaves de títulos/cortes: pendientes. |
| 8 | Color y luz automáticos | A medias | Corrección automática por estilo y prueba PASS. Botón Antes/Después en el panel: NOT_RUN. |
| 9 | Tomas de apoyo | A medias | `kind: "video"` y fotos con movimiento en motor; overlay de imagen en los exports. Elección automática por contenido: parcial (sin visión real). |
| 10 | Transiciones | Hecha | `Segment.transition = {type: mix|slide|zoom|fade, seconds}`; `timing.py`/`video-timing.ts` con solape (`segmentStarts`, `transitionSeconds`, `planLength`, `to_output`, `to_source`, `project_subtitles`); render con `xfade`/`acrossfade`; `polish` aplica mix 0.25 / fade 0.35 / zoom 0.3 / interview ninguna. `timing-cases.json` idéntico en ambos repos. |
| 11 | Marca guardada | A medias | `DATA/brand/brand.json`, copia propia de archivos, logo por API, estilos como datos, edición básica de nombre/cargo/colores. Botón de logo y rótulo/entrada/cierre en panel: pendiente. |
| 12 | De un vídeo largo, varios cortos | A medias | Motor propone 3-8 cortos de 20-60 s y crea proyectos verticales con archivo compartido por hardlink; prueba PASS. Sacar cortos desde el panel: NOT_RUN. |
| 13 | Portada, título y descripción | A medias | Motor propone tres portadas, las exporta y genera textos; panel muestra textos con Copiar. Exportar/editar portada desde el panel: NOT_RUN. |

## Entorno preparado

- **Navegador real**: Chromium de Playwright contra Vite en `0.0.0.0:3002` y API live en `127.0.0.1:8787` con founder local y datos en `/tmp/agente-live2`; motor en `127.0.0.1:8901` con datos en `/tmp/agntia-data`. Proxy `/api/code/*` con `CODE_PROXY_ENABLED=1` y `ALLOWED_ORIGINS` con el origen del preview.
- **Docker**: daemon rootless arrancado en `/tmp/docker2/docker.sock`, pero la construcción de la imagen falla al registrar la capa (`failed to register layer: failed to Lchown "etc/gshadow" for UID 0, GID 42`) por falta de `/etc/subuid` y de permisos; sin sudo/root no se puede corregir. Build y transcripción dentro de la imagen: **NOT_RUN**.
- **Fuente de emoji en el repo remoto**: `NotoEmoji.ttf` (12.460 B, SHA-1 `527f216958ef020d778aacc60c4e7c07b65c1710`) viaja como 4 partes base64 `NotoEmoji.font.b64.1..4`; `agntia/__init__.py` lo reconstruye al importar el paquete si falta el binario. Comprobado: al quitar el TTF local y arrancar, se recrea con el mismo SHA-1, `EMOJI_FONT.is_file()` es verdadero y `emoji_for("Este truco funciona")` devuelve 🎯. En Docker `/app/agntia/resources/fonts` es escribible por el usuario `agntia` (`chown -R agntia:agntia /app`), así que la reconstrucción cae en el repo y `media.py` la copia al render.
- **Correcciones reales encontradas en el recorrido**:
  - `VideoPanel.tsx`: estado `style` declarado dos veces (impedía compilar); renombrado a `polishStyle`/`setPolishStyle`.
  - `apps/server/src/app.ts`: el proxy devolvía 404 en `polish`, `texts`, `brand`, `shorts`, `covers`, `vision`, `clean-speech`, `see`, `auto-zoom`; allowlist ampliada y comprobada por HTTP real.
  - `media.py`: `caption_tools.ass(...)` recibía `position` como quinto argumento posicional, que era `font`; el ASS salía con `Fontname: None` y **los subtítulos no se quemaban en ningún export**. Corregido con `position=position` y comprobado en fotogramas.
  - `captions.py`: Noto Color Emoji no se dibuja con libass; cambiado a `NotoEmoji.ttf` monocromo OFL con override `{\fnNoto Emoji}`, comprobado en fotograma (🔥 visible).
  - `media.py`: si hay título arriba, `caption_position` baja los subtítulos para que no se pisen.
  - `code-video.css`: botones de acción a 44 px y hoja `agvid-sheet` con `flex-wrap` para que no corte textos en 360/412.
- **Medición en navegador** (Playwright, JS reales):
  - 360x800: login real, Ajustes → Agntia Code → Añadir → Vídeo; proyecto 1-hablando (0:14); Texto con palabras, «Quitar palabra» (15 cortes, `<s>`=1, «Recuperar» 44 px), «Quitar» subtítulo y recuperar; hoja Déjalo guapo sin desbordes (`scrollW=360`, botones 44 px).
  - 412x915: panel, Texto y hoja Déjalo guapo (`scrollW=412`, botones de acción 44 px, todos dentro de 402 px; los únicos nodos <44 px son las etiquetas de la línea de tiempo, de 20 px).
  - Capturas en `.tmp/shots/` (no se commitean).
  - NOT_RUN desde el panel: subir vídeo, exportar con el botón Exportar/descargar, portada/cortos, casilla de visión y deshacer `polish` entero.

## Exportaciones y examen visual

Ruta `/tmp/agntia-exports` (fuera de los repos, sin subir). Ronda 2 con subtítulos y emoji ya corregidos; hojas en `*-r2-sheet.jpg` y reports en `*-report.json`. Medidas tomadas con `ffprobe`, `loudnorm` y `stat`.

| Vídeo | Antes | Guapo | Medidas guapo | Notas |
|---|---|---|---|---|
| 1-hablando (vertical) | 72.0 s, 1.42 MB, 1080x1920, 25 fps, -13.18 LUFS, -4.29 dBTP | 14.90 s, 0.70 MB, 1080x1920, 25 fps, -12.88 LUFS, -4.78 dBTP | 14 segmentos, 2 transiciones `mix` 0.25 s; issues `[]` | Título arriba; subtítulos abajo con emoji monocromo (🔥, 🔑, 🎬) en los tramos con cue. Algunos huecos sin subtítulo porque los subtítulos sintéticos no coinciden con los cortes que elige `polish`. Nota de `polish` dice «subtítulos arriba» aunque el render los baja por el título. |
| 2-entrevista (horizontal) | 300.0 s, 5.85 MB, 1920x1080, 25 fps, -13.48 LUFS, -4.09 dBTP | 5.92 s, 0.65 MB, 1920x1080, 25 fps, -13.38 LUFS, -3.75 dBTP | 5 segmentos, 3 `fade` 0.35 s; issues `[]` | Corte muy agresivo (300→5.9 s) con el material sintético. Solo 2 cues exportados («La clave está en la práctica. 🔑» y «El error más común es la prisa. ❌»); el resto se descarta por no solapar con los cortes. |
| 3-producto (horizontal) | 21.0 s, 0.29 MB, 1920x1080 | 20.40 s, 0.36 MB, 1920x1080, 25 fps, silencio (`-inf` LUFS) | 3 segmentos, 2 `zoom` 0.3 s; issues `frozen`×3 + `silent` | Fotos/tomas sin voz: sin subtítulos (esperado). Título «Producto estrella» 0.2–3.5 s; revisión local avisa de imagen congelada y silencio. |

Revisión técnica (escala 1-5, juicio del agente, no de una persona):

| Vídeo | Gancho | Ritmo | Encuadre | Luz | Sonido | Subtítulos | Marca |
|---|---|---|---|---|---|---|---|
| 1-hablando | 3 | 4 | 4 | 3 | 3 | 2 | 2 |
| 2-entrevista | 2 | 2 | 4 | 3 | 3 | 2 | 3 |
| 3-producto | 2 | 3 | 3 | 4 | 1 | 1 | 2 |

Rondas: la ronda 1 mostró subtítulos ausentes en el MP4 y emoji sin pintar; se corrigieron la fuente del ASS y la fuente de emoji, y la ronda 2 se exportó y revisó de nuevo. La ronda 2 es la entregada. La causa principal de las notas bajas de subtítulos es el material sintético (voz de armónicos y subtítulos sintéticos), no una medida de calidad con voz real.

## Pruebas ejecutadas

- Motor: `cd agntia-video && .venv/bin/python -m pytest -q` → **78 passed, 13 subtests passed** (PASS). Incluye `tests/test_guapo.py` con transiciones, emoji con fuente real (`Style: Default,Instrument Sans` + `{\fnNoto Emoji}🎯`), ficha local, visión apagada, limpieza, audio, zoom, polish, cortos, portadas, overlay de vídeo y formato cuadrado.
- Agente: `node --import tsx --test apps/server/src/code/video-control.test.ts apps/server/src/code/video-timing.test.ts apps/web/tests/code-video.test.ts` → **27 tests, 27 pass** (PASS).
- Tipos: `corepack pnpm typecheck` → **exit 0** (PASS); `corepack pnpm --filter @agente/web typecheck` → **exit 0** (PASS). El typecheck raíz no cubría `apps/web`.
- Contrato de tiempos: `agntia-video/tests/timing-cases.json`, `apps/server/src/code/video-timing.cases.json` y `apps/web/src/workspaces/code-v1/adapters/video-timing.cases.json` son idénticos byte a byte (`cmp` PASS).
- Rama motor remota: los 24 archivos del PR #7 están subidos; sus blobs coinciden con los locales salvo un espacio inocuo en `tests/test_guapo.py` (`replace(".", " " )` en remoto frente a `replace(".", " ")` en local; misma semántica). La fuente se verificó decodificando las 4 partes remotas: SHA-1 idéntico al TTF local.
- Navegador real (Chromium Playwright): recorrido 360x800 y 412x915 PASS en lo enumerado arriba; resto NOT_RUN.
- Docker build y transcripción dentro de la imagen: **NOT_RUN** (fallo de subuid, evidencia arriba).
- Transcripción real con faster-whisper: **NOT_RUN** (sin modelo/paquete en el venv).
- Visión real con Gemini: **NOT_RUN** (sin `GEMINI_API_KEY`).
- TTS real: **NOT_RUN** (no hay TTS local con licencia comprobada; voz de armónicos sintética).
- Medición de tiempo/memoria de «Déjalo guapo» con 90 s y coste de visión: **NOT_RUN**.
- Exportación desde el botón del panel y subida desde el panel: **NOT_RUN** (los tres exports se generaron y midieron por la API real del motor).

## PRs

- `agente`: rama `feat/video-guapo`, commit `b3a525a54` (más el commit de docs de este cierre); PR abierto y sin fusionar: https://github.com/uniscrolliabrain-cloud/agente/pull/216 (hacia `antesala`).
- `agntia-video`: rama `feat/video-guapo`, cabeza `b96887574e865128746de2525ba4b9fdff35e9aa`; PR abierto y sin fusionar: https://github.com/uniscrolliabrain-cloud/agntia-video/pull/7 (hacia `main`; 15 commits y 24 archivos, incluye los arreglos previos de `fix/subtitulos-requests`). Se subió con la integración de GitHub porque el entorno no tiene credenciales de push para ese repositorio; el commit local `288d8ca` no está en el remoto, pero todos sus archivos están subidos y verificados.
- `main` y `antesala` no se tocaron. Ningún PR se fusionó.

## Decisión sencilla pendiente de copiar al servidor

- El HAAR cascade ya no se guarda en el repo: `analysis.py` usa el que trae `opencv-python-headless` (`cv2.data.haarcascades`) y mantiene el archivo local si existe. Menos tamaño y misma detección.
- Para el emoji exportado se usa `NotoEmoji.ttf` monocromo (OFL) porque libass no dibuja color; el panel sigue mostrando emoji a color del sistema.

## Cierre y revisión (26-12-2026, rama `feat/video-guapo-cierre`)

Fallos encontrados al probarlo entero, ya corregidos con su prueba:

- El panel solo reconocía el motor de versión 2 exacta; con el nuevo dejaba de leer los pasos del agente y el Aceptar/Deshacer.
- Recortar y resumir no contaban que las transiciones solapan los cortes.
- Las portadas salían dañadas (pasaban por una ruta de texto) y había una ruta de cortos que el motor no tiene.
- Motor: exportar un minuto en 1080p con transiciones agotaba la memoria (más de 3 GB); ahora 0,9 GB. Limpiar la voz se comía palabras normales repetidas en frases distintas.

Añadido en el panel: elegir y crear cortos, galería de portadas con guardar y la frase de entrada de la marca. La casilla de visión solo sale si el motor la tiene.

Pruebas: agente, batería completa PASS. Motor dentro de su imagen: 79 PASS y 1 FAIL conocido (`test_captions_unavailable_reports_instead_of_inventing` supone que no hay transcriptor, y la imagen lo trae). Exportación real 1080×1920 de un minuto: PASS. Visión real con Gemini, y poner el logo encima del vídeo: NOT_RUN / no existe todavía.
