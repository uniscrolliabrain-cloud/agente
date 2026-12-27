# MT01 — Contraste estático contra main

SHA inspeccionado: 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b. Fecha 2026-12-27. No se ha ejecutado la app ni conectado a la instalación. Una ruta observada no prueba que esté activa en producción. Manual de integración puede estar desactualizado: prevalece código de ese SHA.

## Qué ya existe (no duplicar)
- [LiveCall.tsx, 90–176](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/components/LiveCall.tsx#L90-L176): micrófono, escucha continua, modelo adelantado, precalentamiento, streaming de texto, voz, cara, filtrado eco/asentimiento. Activa CallAhead (129–136), adelanta contexto (125–128), reenvía palabras (139–144). No reconstruir esta infraestructura.
- [call-listen.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-listen.ts): WebSocket STT persistente, commit manual; código propio/Scribe en español, fallback. patience() decide 350/1600 ms por veredicto; 400/700/1000 ms por heurística. No es simplemente un silencio fijo.
- [call-ahead.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-ahead.ts): respuesta especulativa con AbortController, invalidación y frase candidata. Medir tasa de aciertos.
- [call-voice.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-voice.ts): cola, unión de frases hasta 220 caracteres, prepara frase siguiente, consume ReadableStream PCM, cancela por epoch, voz especulativa sólo si persona y texto coinciden; cara fallida degrada a voz.
- [call-timing.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-timing.ts): tiempos de silencio, dictado, espera turno, pensamiento, frase, creación vocal y audible estimado. No diseñar un observatorio paralelo. Mejorar correlación y contraste físico.
- [calls.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/server/src/calls.ts): autorización de identidad y selección de voz/cara, /speech con Server-Timing y reintento de voz propia si no obtiene body; pase efímero Anam/Simli.
- [own-speech.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/server/src/own-speech.ts): puente a voz propia, espera primer chunk con plazo y reenvía stream; WebSocket dictado.
- [VOZ-PROPIA.md](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/docs/manual/VOZ-PROPIA.md): Pocket TTS español en memoria, hasta dos frases simultáneas; Nemotron ASR a trozos de 320 ms, CPU; fallback Scribe. Documentado, no comprobado en host.
- [12-INTEGRACIONES.md](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/docs/manual/12-INTEGRACIONES.md): voz/cara de la llamada, independiente de engine/voice-v2 y Vapi. Determinar qué superficie está reproduciendo el problema antes de atribuirlo a una de ellas.

## Puntos de bloqueo candidatos (no atribución causal hasta medir)
| ID | Evidencia estática | Hipótesis comprobable | Experimento |
|---|---|---|---|
| B01 | call-listen.ts L110–118 | paciencia 350–1600 ms, espera significativa antes de confirmar | E01 corpus español y distribución por rama |
| B02 | call-listen.ts L60–66, LiveCall L162–175 | commit espera hasta 1500 ms; si falla, /hear completo se suma al silencio | E02 medir fin, commit, fallback y primer texto separadamente |
| B03 | LiveCall L196–200 | nuevo texto queda waiting mientras chat.streaming o sendDisabled | E03 medir espera de turno y efecto de aborto; no cancelar efectos autorizados |
| B04 | LiveCall L129–135 | thinkAhead excluido si streaming/estado ausente; warm y generación pueden no reutilizarse | E04 tasa ready/reuse/discard + motivos, CPU/coste |
| B05 | call-voice.ts L125–139, L188–219 | fragmentación, unión backlog y espera/respuesta TTS; reintento 300 ms | E05 tiempo primer token→primera frase→primer byte; medir con texto breve y largo |
| B06 | call-voice.ts L225–242, 277–292 | switch bloquea runner mientras abre cara; la primera frase está preparada pero no necesariamente se reproduce | E06 inicialización cara concurrente y transición en límite de frase, sin desincronizar |
| B07 | call-face.ts L17–21 | timeout de apertura de 15 s puede ser visible en ruta de switch | E06 medir cold/warm, timeout y fallback |
| B08 | call-voice.ts L255–273 | retiene PCM hasta PIECE salvo flush; agregación + resampling podrían retrasar playout | E07 registrar tamaño y tiempo de primer push, jitter/underrun |
| B09 | calls.ts L156–167; own-speech.ts L41–56 | consulta quién habla por frase, espera de primer PCM y posible segundo intento | E08 separar lookup, cola CPU y generación; evitar doble retry entre capas |
| B10 | LiveCall L152–175 | al detectar voz baja volumen; stop fuerte tras texto final; interrupción podría tardar toda paciencia + commit | E09 sonido usuario→audio efectivamente silenciado; distinguir eco/nod vs intención |
| B11 | call-timing.ts L27–69 | current/last mutable y pre-TTS antes de sent() pueden generar atribución ambigua; audible es estimación | E00 añadir ids correlacionados y prueba grabación externa |
| B12 | call-listen.ts L11–17, 72–82 | base64/JSON/held; coste real de CPU GC y red en Android desconocido | E07 perfil y backpressure, comparar PCM binario sólo en adaptador controlado |

## Componentes a abrir en MT02
openMic y su VAD; implementaciones de phrases(), loudspeaker()/heardBy(), /hear y thinkAhead, rutas de chat y su evento agntia.call.timing; tests correspondientes y configuración de despliegue. No afirmar ausencias por no haber leído todavía. Verificar documentos y rutas desde el SHA del siguiente nodo, preservar trabajos concurrentes.

## Prioridad de triage
1. E00: exportar tiempos existentes, medir audio con loopback, identificar tramos dominantes.
2. Aislar voz sola vs la misma voz con avatar; cold/warm; propio vs Scribe en STT cuando esté autorizado.
3. Probar un cambio a la vez por mayor contribución p95.
4. Si el primer retraso es espera de turno, investigar B01–B03 antes de comprar APIs.
5. Si es vídeo solamente, investigar B06–B08.

Estado de pruebas: lectura de código completada, runtime/host/ASR/TTS/avatar NOT_RUN. Ningún fallo reproducido, ninguna modificación funcional.
