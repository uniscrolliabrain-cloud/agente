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

## Panel (`agente`: `VideoPanel.tsx`, `VideoPlayer.tsx`, `useCodeVideo.ts`, `CodeVideo.ts`, `code-video.css`)
- **Hecho (código y pruebas unitarias; no visto en navegador real).**
  - Paso 5: dos `<video>` alternos para cambiar de corte sin espera, reloj de montaje, subida reanudable por trozos con memoria si se corta la red, menú con «Borrar vídeo».
  - Paso 9: pistas de vídeo, audio, subtítulos y música; onda en canvas virtualizada; pellizco para zoom; cabezal; recortar, partir, borrar y reordenar cortes.
  - Pasos 10–11: reproducción con audio aparte, subtítulos quemados en la vista, «Preparando» y aviso de voz/música.
  - Paso 12 (parcial): animación de pasos (600 ms, máx. 6, ráfaga) y botón «Ver los pasos»; barra del agente con Aplicar / Deshacer / Repetir; **no** se hicieron las campanas ni burbujas del chat.
  - Paso 15: edición de texto de subtítulos y elección de plantilla (Limpia, Destacada, Palabra a palabra), posición y color.
- **Pruebas PASS:** `apps/web/tests/code-video.test.ts` 9/9; `tsc --noEmit -p apps/web/tsconfig.json` y `tsc --noEmit -p tsconfig.json`.
- **NOT_RUN:** ningún paso del panel se vio en un navegador real (no hay Playwright con Chromium en este entorno).

## Pasos 26–27 — Recorrido completo y rotura a propósito
- **NOT_RUN.** No se pudo abrir navegador ni Playwright/Chromium; por tanto no hay recorrido a 360/412 px, ni capturas, ni `ffprobe` del archivo exportado desde el panel, ni prueba de montaje antiguo en navegador, ni 20 cortes sin pantalla negra, ni red cortada / motor reiniciado / dos pestañas en vivo.
- Lo que sí se cubrió con pruebas automáticas (motor): 20 cortes y duración tras recortar (lógica de `timing`/`changes`), reinicio simulado del registro de cambios, cola de fondo que no bloquea la principal, Range, borrado y cancelación.
- **FAIL:** ninguno en lo ejecutado.

## Paso 28 — Revisión propia
- **Hecho (parcial).** Revisados los tipos y los módulos nuevos; `ffprobe` no aplica (sin render en navegador). Pruebas pasadas: motor Python 55 PASS; motor TS `corepack pnpm test` 8/8; `PYTHON=.venv/bin/python node tests/agent_integration.mjs` PASS; servidor 20/20 (video-control, video-media-session, video-timing, codex); web 9/9; `tsc` servidor y web PASS; `tsc --noEmit` motor PASS.
- **No verificado:** que el diff no tenga restos de depuración (revisión manual completa pendiente); no hay claves ni medios en el repo (solo vídeos sintéticos en pruebas).
- Cambios de `docs/manual/06-CONFIGURACION.md` hechos en esta rama.

## Paso 29 — Documentación y entrega
- **Hecho.** Manual actualizado; guía `docs/EDITOR-EN-DIRECTO.md` en el motor (rutas y límites) y `README.md` del motor con sección del editor; `THIRD_PARTY_NOTICES.md` con faster-whisper y el modelo small; tipos TypeScript del motor actualizados. PRs abiertos sin fusionar (enlazados abajo).
- **Publicar y volver atrás:** primero el motor (`agntia-video`: `feat/edicion-en-directo` → `main`, imagen Docker nueva con whisper) y después el panel (`agente`: `feat/video-en-directo` → `antesala`). El motor nuevo conserva todas las rutas antiguas y el panel antiguo sigue funcionando contra él; para volver atrás, revertir el despliegue del panel y después el del motor.
- **PRs:** `agente` `feat/video-en-directo` → `antesala`; `agntia-video` `feat/edicion-en-directo` → `main`.

---

# Informe final (paso 29)

## 1. Qué puede hacer ya el fundador
Con el panel nuevo desplegado sobre el motor nuevo: abrir un vídeo y verlo cambiar sin esperas mientras el agente edita; ver la lista de pasos del agente, aplicarla o deshacerla entera (también si luego hubo más cambios, avisando); mover, recortar, partir, borrar y reordenar cortes; editar texto de subtítulos, elegir su estilo y posición; subir desde el móvil aunque se corte la red; borrar un vídeo sin tocar los demás; y pedir al agente quitar silencios, ajustar música y subtitular. El agente responde siempre con la línea fija de duración, cortes y aviso si el tramo pedido no existe.

**Aviso:** el panel está construido y pasa typecheck y pruebas unitarias, pero no se ha abierto en un navegador real. Debe verse antes de publicar.

## 2. Tabla de los 29 pasos
| Paso | Estado |
|---|---|
| 1 Arranque y línea base | Parcial: pruebas de línea base PASS; navegador NOT_RUN |
| 2 Tiempo único | Hecho |
| 3 Dos colas | Hecho (motor) |
| 4 Borrar montaje y limpiar vistas previas | Hecho |
| 5 Panel: reproductor y subida reanudable | Hecho en código; no visto en navegador |
| 6 Línea fija del agente | Hecho |
| 7 Material ligero | Hecho (motor y puente); canvas del panel no visto |
| 8 Cookie de medios | Hecho; prueba HTTP real NOT_RUN |
| 9 Pistas, onda, gestos | Hecho en código; no visto en navegador |
| 10 Reproducción con audio aparte | Hecho en código; no visto en navegador |
| 11 Subtítulos en la vista y avisos | Hecho en código; no visto en navegador |
| 12 Animación de pasos y barra del agente | Parcial: falta campana y burbujas del chat |
| 13 Registro de cambios | Hecho |
| 14 Aplicar y deshacer encargo | Hecho (motor y puente; botones del panel sin ver) |
| 15 Editar subtítulos a mano | Hecho (motor y puente; editor sin ver) |
| 16 Deshacer con conflicto | Hecho |
| 17 Transcripción local | Hecho en código; modelo real y Docker NOT_RUN |
| 18 Agrupación en bloques | Hecho |
| 19 ASS escapado y plantillas | Hecho |
| 20 Subtítulos por tandas | Hecho (motor y puente) |
| 21 Títulos | No hecho |
| 22 Zoom | No hecho |
| 23 Transiciones | No hecho |
| 24 Velocidad y color | No hecho |
| 25 `see` | No hecho |
| 26 Recorrido completo en navegador | NOT_RUN |
| 27 Rotura a propósito | NOT_RUN (parcial en pruebas automáticas) |
| 28 Revisión propia y todas las pruebas | Parcial |
| 29 Documentar y entregar | Hecho (PRs abiertos, sin fusionar) |

## 3. Pruebas
- **PASS:** motor Python 55 (+12 subtests); motor TS `pnpm test` 8/8; `agent_integration.mjs` PASS; servidor TS 20/20; web 9/9; `tsc` servidor y web PASS; `tsc` motor PASS.
- **FAIL:** ninguno.
- **NOT_RUN:** navegador/Playwright (pasos 1, 26, 27, capturas); prueba HTTP real de la cookie de medios; imagen Docker y transcripción real con faster-whisper; mp4 exportado verificado con `ffprobe`.

## 4. Pendiente del fundador
- Publicar: primero el motor (reconstruir imagen Docker con whisper) y después el panel.
- Probar en un móvil real a 360 y 412 px y en dos pestañas.
- Descargar/verificar el modelo real de whisper y medir la transcripción.
- Decidir si quiere los pasos 21–25 (títulos, zoom, transiciones, velocidad/color, `see`) y las campanas/burbujas del chat del paso 12.

## 5. Qué retocar primero
1. Abrir el panel en navegador real y pasar el recorrido del paso 26; corregir lo que salga.
2. Prueba HTTP de la cookie de medios y Range contra el servidor real.
3. Construir la imagen Docker y probar whisper con voz sintética.
4. Revisar la animación de pasos y la barra Aplicar/Deshacer en móvil.

## 6. Segunda pasada (2026-12-25)
Lo de arriba describe la primera entrega. En esta se corrigieron sus fallos y se completó lo que faltaba:

- **Pasos 21, 22 y 24, hechos:** títulos, imágenes encima, zoom, velocidad, color y fundidos de entrada y salida, en el panel, en la exportación y en las herramientas del agente.
- **Paso 23, parcial:** fundido a negro o blanco. No hay fundido cruzado entre dos cortes, porque cambiaría la duración del montaje.
- **Paso 25, no hecho:** el agente no mira fotogramas; trabaja con cortes, silencios, texto y ondas.
- **Paso 12, parcial:** sin hora en las burbujas del chat, porque los mensajes no la guardan.
- **Paso 26, PASS en Chromium emulando un móvil de 412x915** con material sintético y transcriptor de prueba: subir, reproducir varios cortes, partir, recortar, mover, borrar, velocidad, zoom, color, títulos, imagen, subtítulos, repetición de los pasos del agente, Aceptar, Deshacer, Vista fiel, Exportar y Parar. También con el motor anterior (`editor: 1`).
- **NOT_RUN:** móvil real, voz real con el modelo de Whisper e imagen Docker del motor.
- **Pendiente del fundador:** reconstruir en el servidor el motor y después el puente de Code. La antesala publica solo la aplicación.
