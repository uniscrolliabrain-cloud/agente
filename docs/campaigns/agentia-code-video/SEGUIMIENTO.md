# Seguimiento — editor de vídeo en directo (Agentia Code)

Ramas: `agente` → `feat/video-en-directo` (PR a `antesala`); `agntia-video` → `feat/edicion-en-directo` (PR a `main`).
Aquí se apunta cada paso: qué hay, qué pruebas pasan y qué falta o está pendiente del fundador.

## Paso 1 — Arranque y comprobación inicial
- **Hecho (parcial).** Motor y servidor arrancan; línea base de pruebas: motor 55 PASS, panel/subida (`apps/web/tests/code-video.test.ts`) PASS, `codex.test.ts` PASS.
- **NOT_RUN:** arranque completo con `codex-fake-server.cjs` y navegador a 412 px (se hará con las pruebas de navegador del paso 26).

## Paso 2 — Tiempo único (motor y TypeScript)
- **Hecho.** `agntia/timing.py` (`segment_length`, `plan_length`, `to_output`, `to_source`, `project_subtitles`); espejo `apps/server/src/code/video-timing.ts` y copia web `apps/web/src/workspaces/code-v1/adapters/video-timing.ts`; casos compartidos `timing-cases.json` copiados a los dos lados. `media.py`, `audio.py` y el puente usan este cálculo (`video-control.ts` `length()` = `planLength`).
- **Pruebas PASS:** `tests/test_timing.py`, `apps/server/src/code/video-timing.test.ts`.

## Paso 3 — Dos colas (principal y fondo)
- **Hecho.** `agntia/jobs.py`: carriles `main` y `background`, deduplicación, cancelar, activos. Material ligero y transcripción van a la cola de fondo con prioridad baja (`nice -n 10`, `-threads 1`).
- **Pruebas PASS:** `tests/test_changes.py` (cola y deduplicación).

## Paso 4 — Borrar montaje y limpiar vistas previas
- **Hecho (motor y puente).** `storage.delete_project`, `cleanup_previews` (conserva la última vista previa y todas las exportaciones; nunca originales), `DELETE /api/projects/{pid}` (400 con trabajo activo), ruta cerrada `DELETE /video/projects/{pid}` en el puente y `DELETE /api/code/video/…` en el proxy. Panel: botón «Borrar vídeo» — ver paso 5/9 (panel).
- **Pruebas PASS:** `tests/test_changes.py`; `video-control.test.ts` (borrar montaje).

## Paso 5 — Panel: reproductor instantáneo y subida reanudable
- Ver estado en la sección «Panel» al final de este archivo (se actualiza al terminar el panel).

## Paso 6 — Línea fija del agente
- **Hecho.** Cada herramienta que cambia el montaje (`edit`, `trim`, `remove_silences`, `match_beats`, `captions`) termina con `Duración anterior: X s · Duración nueva: Y s · Cortes: N`, calculado con el motor después del cambio. Aviso honesto de 2 s→6 s: «Ese trozo no existe: el montaje dura 2 s.» Instrucciones de Codex actualizadas.
- **Pruebas PASS:** `video-control.test.ts` (línea fija, aviso 2 s→6 s, cifras del motor).

## Paso 7 — Material ligero (copia, onda, tira) y cola de fondo
- **Hecho (motor y puente).** `agntia/materials.py`: copia 480 px, 25 fps, clave 0,5 s, faststart, orientación; onda 50 picos/s; tira JPEG ≤160 px y ≤300 fotogramas; rutas `GET /api/projects/{pid}/assets/{aid}/preview/{proxy|wave|strip}` con Range. Rutas cerradas en el puente y prueba de proxy. Panel: canvas virtualizado (ver panel).
- **Pruebas PASS:** `tests/test_editing.py` (vertical con giro, muda, solo audio, VFR, fallo no bloquea, Range).

## Paso 8 — Cookie de medios en el servidor (`agente`)
- **Hecho (servidor).** `apps/server/src/code/video-media-session.ts`: cookie `agntia_video_media` firmada con HMAC y clave aleatoria al arrancar; HttpOnly, SameSite=Strict, Path `/api/code/video/media/`, 15 min, Secure salvo HTTP local; guarda persona, empresa y caducidad. Ruta `GET /api/code/video/media/:project/:kind/:asset` registrada antes del auth Bearer: solo proxy/wave/strip con ids `[a-f0-9]{32}`, Range validado, vuelve a comprobar `isFounder` en cada petición. `POST /api/code/video/media-session` (solo fundador) emite la cookie.
- **Pruebas PASS:** `apps/server/src/code/video-media-session.test.ts` (sin cookie, caducada, alterada, otra clave, otra persona/empresa, ruta manipulada, atributos y Secure local).
- **NOT_RUN:** prueba HTTP de extremo a extremo con el servidor real y el motor (necesita arranque completo; se intenta en el paso 26).

## Pasos 9–12 y 15 — Panel nuevo (pasos, pistas, onda, gestos, barra del agente)
- Se implementan juntos en `VideoPanel.tsx`, `useCodeVideo.ts`, `CodeVideo.ts` y `code-video.css`. Estado en la sección «Panel» al final.

## Pasos 13, 14 y 16 — Registro de cambios, aplicar y deshacer
- **Hecho (motor y puente).** `agntia/changes.py` (`apply`, `steps`: `apply(antes, pasos) == después`, o `replace` si no se puede garantizar; verificado con 1000 montajes aleatorios). `storage.record/changes_since/apply_group/undo_group` dentro de `project.json` (`changes`, `change_seq`, `seen_groups`, máx. 50) bajo el mismo `LOCK` que el montaje. Rutas `GET /changes?after=`, `POST /changes/{group}/apply`, `POST /changes/{group}/undo` (`force`, 409 `later_changes`, 404 desconocido). Cabeceras `x-change-group`, `x-change-actor`, `x-change-tool` puestas por el puente (grupo = run de Codex, autor `agent`); sin ellas autor `person` y grupo nuevo. `history.json` antiguo solo se lee.
- **Pruebas PASS:** `tests/test_changes.py` (3 herramientas, conflicto, límite 50, reinicio, history antiguo); `video-control.test.ts` (cabeceras y rutas cerradas, cursor `?after=` reenviado).
- **Pendiente (panel):** barra del agente con Aplicar/Deshacer y animación de pasos.

## Pasos 17–20 — Subtítulos
- **Hecho (motor y puente).** `agntia/captions.py`: transcripción opcional (`FasterWhisperTranscriber`, small int8, VAD, es) con caché, medición de `seconds_per_minute` y `rss_mb`; agrupación 1–7 palabras, 2 líneas, 42 caracteres, pausa 0.35 s, puntuación, mínimo 0.5 s sin solape; ASS escapado (`\`→`／`, `{`→`(`, `}`→`)`) con plantillas `clean`, `highlight`, `word`; `Plan.subtitles/Subtitle/SubtitleWord`, `Settings.caption_style`; colocación por tandas (job `captions`, `POST /captions`, `POST /cancel`); render con ASS + SRT (`outputs[].ass`); `without_silences` conserva subtítulos; montajes antiguos con `captions` se convierten al editar (`edited: true` protegido). Herramienta `captions` y estilo por `edit` en el puente.
- **Pruebas PASS:** `tests/test_editing.py` (transcriber falso progresivo, caché, `edited` protegido, sin modelo → error «no está disponible», ASS escapado, corrección sobrevive a ordenar/recortar, montaje antiguo convertido); `video-control.test.ts` (captions, estilo, subtítulos sobreviven al recorte).
- **Docker:** `Dockerfile` instala `.[whisper]` (`faster-whisper==1.1.1`) y descarga `Systran/faster-whisper-small` en `/app/models/faster-whisper-small`; `THIRD_PARTY_NOTICES.md` actualizado. **NOT_RUN:** construir la imagen Docker y calidad real de transcripción (modelo no descargado aquí).
- **Pendiente (panel):** pista de subtítulos, edición de texto, plantillas.

## Pasos 21–25 — Títulos, zoom, transiciones, velocidad/color y `see`
- **No hechos** (prioridad E). No se añaden al puente ni a las instrucciones del agente; las instrucciones siguen diciendo que zooms, títulos y transiciones no existen.

## Pasos 26–29 — Navegador, rotura, revisión, documentación y PRs
- Se completan al final de este archivo.
