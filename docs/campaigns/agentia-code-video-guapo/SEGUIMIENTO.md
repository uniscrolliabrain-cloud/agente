# Seguimiento de la campaña «vídeos guapos»

Rama `agente`: `feat/video-guapo`, sale de `origin/antesala` `196801e54`.
Rama motor: `feat/video-guapo`, sale de `main` actualizada + PR #6 incorporado (fast-forward `11f74de`).
No se ha tocado `main`, `antesala`, producción, claves ni datos reales. No se ha fusionado ningún PR.

## Estado por mejora

| N.º | Mejora | Estado | Qué hay y qué falta |
|---|---|---|---|
| 1 | «Déjalo guapo» con estilos | A medias | Motor `polish` con cuatro estilos, fases, rollback y `group`; botón y hoja en el panel. Recorrido real en navegador NOT_RUN. |
| 2 | Ver imágenes y revisar | A medias | Ficha local, visión opt-in en motor con límite/caché/uso, `see`, revisión local y descripciones; casilla con la frase exacta en el panel. Visión real con Gemini NOT_RUN (sin clave). |
| 3 | Quitar «eh», repeticiones y tomas falladas | A medias | `clean_speech` con niveles suave/normal/fuerte, márgenes y conservación de sentido. El modelo real de transcripción y los sonidos cortos sin palabra asociada no se probaron; «eh» no fiable. |
| 4 | Editar tocando el texto | A medias | Pestaña Texto: ir a una frase, corregir subtítulo sin cortar y quitar muletillas; salto en el reproductor. Falta seleccionar palabras y borrar el trozo con tachado y Recuperar. |
| 5 | Subtítulos con más vida | A medias | Plantillas `bounce` y `pop`, palabra clave, color/acento, posición automática sin tapar cara y márgenes verticales en motor; botones Rebote y Palabra clave. Emoji NO implementado. |
| 6 | Zooms automáticos con cara | Hecha en motor | `auto_zoom` y fase de `polish`; prueba automática PASS. Falta examen visual. |
| 7 | Sonido profesional | A medias | Perfil v2 a -14 LUFS y tope -1 dBTP, legacy -16, microfundidos y voz limpia; mezcla de música existente. Faltan efectos suaves de títulos/cortes y medición real de LUFS. |
| 8 | Color y luz automáticos | A medias | Corrección automática por estilo en motor y prueba PASS. Falta botón Antes/Después en el panel. |
| 9 | Tomas de apoyo | A medias | `kind: "video"` en overlays y fotos con movimiento en motor; prueba de render PASS. Elección automática por contenido y propuesta de grabaciones: parcial. |
| 10 | Transiciones | No hecha | Sin implementar (riesgo de descuadre en tiempos). |
| 11 | Marca guardada | A medias | `DATA/brand/brand.json`, copia propia de archivos, logo por API, estilos como datos, edición básica de nombre/cargo/colores en panel. Falta botón de logo y rótulo/entrada/cierre en panel. |
| 12 | De un vídeo largo, varios cortos | A medias | Motor propone 3-8 cortos de 20-60 s y crea proyectos verticales con archivo compartido por hardlink; prueba PASS. Panel solo enumera propuestas: falta marcar y crear. |
| 13 | Portada, título y descripción | A medias | Motor propone tres portadas, las exporta y genera textos solo con lo dicho; panel muestra textos con Copiar. Falta editar/exportar portada desde el panel. |

## Pruebas ejecutadas

- Motor: `cd agntia-video && .venv/bin/python -m pytest -q` → **76 passed, 12 subtests passed** (PASS). Incluye `tests/test_guapo.py` (11 pruebas): estado 3 y estilos, ficha local/caché, visión apagada e inyección como dato, limpieza de voz y deshacer, subtítulos y evitación de cara, perfiles de audio, auto zoom, `polish` con deshacer total, cortos con archivo compartido, portadas/textos, overlay de vídeo y formato cuadrado.
- Agente: `node --import tsx --test apps/server/src/code/video-control.test.ts apps/web/tests/code-video.test.ts` → **23 tests, 23 pass** (PASS). Incluye herramientas nuevas, motor antiguo, visión apagada, rutas del puente y panel.
- Tipos: `corepack pnpm typecheck` → **exit 0** (PASS).
- Generador de material: `python3 agntia-video/scripts/make_test_media.py --out /tmp/agntia-test-media` → **PASS** (exit 0). Genera 3 vídeos (72 s vertical, 300 s horizontal, tres tomas de producto de 8/7/6 s), dos fotos PNG y WAV sintéticos; no sube nada. El detector Haar incluido detectó **1 cara** en cada dibujo sintético (`face_a` y `face_b`), así que el seguimiento de caras tiene material válido; el examen visual de los zooms sigue NOT_RUN.
- Voz: **NOT_RUN con TTS** (no hay `espeak`/`flite`/Docker ni modelo de voz con licencia comprobada); el generador usa una voz sintética de armónicos, no una voz humana ni un TTS.
- Docker: `which docker` vacío → build y transcripción dentro de la imagen **NOT_RUN**.
- Visión real con Gemini, medición de LUFS/pico y desfase: **NOT_RUN**.
- Recorrido real en navegador 360x800 / 412x915 y revisión visual de fotogramas: **NOT_RUN**.
- Exportación «antes» con el editor actual y examen de calidad con notas 1-5: **NOT_RUN**.
- Medición de tiempo/memoria de «Déjalo guapo» con 90 s: **NOT_RUN**.

## Decisiones sencillas

- Nuevo proyecto nace con `audio_profile: "v2"` y `vision: false`; proyectos antiguos conservan `legacy` y -16 LUFS.
- La marca vive fuera del proyecto en `DATA/brand`; los cortos comparten el archivo grande por hardlink y al borrar uno no se rompe otro.
- `live_editor: 3` en `/api/status` y `/api/projects/{pid}/live`; el puente deriva `editor` 3 y el panel usa `modern` para editor ≥2 y `v3` para editor ≥3.
- La voz del material de prueba es sintética (armónicos) porque no hay TTS local con licencia comprobada; las caras son dibujos sintéticos. No se subió nada.


## Entrega y PRs

- `agente`: rama `feat/video-guapo` subida; PR abierto y sin fusionar: https://github.com/uniscrolliabrain-cloud/agente/pull/216 (hacia `antesala`). Commit `c3c62f8e2`.
- `agntia-video`: rama `feat/video-guapo` con commit local `288d8ca` (sobre `11f74de`, con PR #6 incorporado). El `git push` falló por falta de credenciales en este entorno (`could not read Username for 'https://github.com'`), así que la rama no está subida y el PR hacia `main` queda pendiente de subir desde una máquina con acceso. `main` y `antesala` no se tocaron.
- Material de prueba en `/tmp/agntia-test-media`, fuera de los repositorios y sin subir. No se exportó el «antes» ni se hizo el examen de calidad (NOT_RUN).
