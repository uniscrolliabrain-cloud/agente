# MT02 — Auditoría estática de turnos en AgntiaPro
Base código 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b; rama documental d128550ed76b2abd4fec8647f9f9b73ccf13358a. No medición de host o llamada. Preservar congelación, contratos de autoridad, contexto y store.

## Circuito existente
[call-audio.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-audio.ts): AudioWorklet agrupa 1024 muestras, solicita 16kHz (fallback frecuencia nativa), calcula RMS, SpeechGate escala umbral con ruido ambiente y voz del agente. Pre-roll de ~600ms; si comienza el habla envía antes + frames; onPause alimenta anticipación; onSaid materializa WAV incluso si STT directo termina bien.
[call-listen.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-listen.ts): STT propio/Scribe en conexión viva; commit, esperas, patience 350–1600ms; guarda B64 JSON; timeout 1500ms, lose cierra socket y resuelve pendientes a null.
[LiveCall.tsx](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/components/LiveCall.tsx): regula drop, duck y espera; onSaid espera live.finish o /hear antes de interrumpir; waiting entrega texto cuando chat.streaming termina. Mantiene el filtro isNod/isEcho.
[call-ahead.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-ahead.ts): PAUSE_MS 220ms; OPEN_PAUSE_MS 600ms; máximo 4 intentos; cancela candidato previo, prepara sólo primera frase; marca complete al recibir delta; usa igualdad normalizada.
[api/calls.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/api/calls.ts) thinkAhead -> [calls.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/server/src/calls.ts#L231) -> deps.ahead, que recibe tenant/owner del contexto.
[anticipation.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/server/src/engine/cognition/v2/anticipation.ts): AHEAD_RULES no permite herramientas, marcas MIRAR/SIGUE, caché temporal 20s, límite 200, clave digest identidad+hilo, take compara texto y consume una vez, fits comprueba perfil, historia, bridge, navigation y business. Verificar consumidor efectivo de fits antes de cambiar. No inventar otro caché ni saltar controles.
[call-voice.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-voice.ts): interrupt borra queue e incrementa epoch, para salida; hush cambia nivel, no pausa; expected se invalida con forget. [Anam](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-face.ts) llama interruptPersona y [Simli](https://github.com/uniscrolliabrain-cloud/agente/blob/8bada8b1bfdc139cdf22a4b943cbc288bc7c675b/apps/web/src/lib/call-face-simli.ts) ClearBuffer; no inferir momento real de stop remoto.

## Nuevos candidatos específicos
| ID | Evidencia | Consecuencia posible y medición |
|---|---|---|
| T01 | Worklet 1024 a 16kHz = 64ms por bloque (21.33ms a 48kHz si fallback) | cuantización y cola del main thread; medir llegada de cada bloque y event loop, evaluar 512/256 muestras sin aumentar GC |
| T02 | SpeechGate umbral x2.4 mientras habla agente, start requiere 320ms frente a 120ms | retraso antes de duck, posible usuario suave no detectado. Confirmación acústica rápida no implica stop fuerte; comparar AEC y modelo VAD |
| T03 | quiet >= patience, mínimo voiced 240ms | respuestas cortas legítimas ("sí", "no") podrían caer como drop; medir por contexto |
| T04 | onSaid(wav(...)) siempre construye Blob antes de saber si fallback necesario | CPU/GC sobre todo dictado largo; medir y ensayar materialización lazy conservando audio de fallback |
| T05 | CallAhead sólo se dispara a 220/600ms; máximo 4 intentos | delta útil puede llegar antes/después confirmación; hit rate, wasted tokens y tiempo ganado |
| T06 | patience reduce a 350ms si CallAhead marca complete, a 1600ms si open | veredicto basado en respuesta textual, primer delta no equivale por sí mismo a intención de fin de turno. Comparar detector dedicado |
| T07 | onResume borra texto candidato y aborta; STT parcial no se atribuye con ids; normaliza texto | casos de revisión tardía, pausa corta, misma frase corregida. Probar cambios de sujeto, interrogación, negación y dígitos |
| T08 | while talking sube umbral y luego hush, interrupción fuerte sólo tras commit | el usuario puede esperar hasta terminar su frase para que agente calle; medir onset→duck→stop audible, no sólo llamada stop() |
| T09 | isNod/isEcho tras texto final | un "sí" durante habla vs respuesta a pregunta debe tratarse distinto; falsos positivos y negativos de eco |
| T10 | loudspeaker añade 0.2s cuando next < currentTime | buffer inicial y tras underrun; cuantificar cortes con 50/100/150/200ms en perfiles de red. No quitar buffer a ciegas |
| T11 | live.finish timeout puede cerrar socket y activar /hear completo | cuantificar fallbacks y coste acumulado. Medir propio Nemotron 320ms, Scribe y wait de 1500 |
| T12 | waiting condicionado a chat.streaming y sendDisabled | stop audiovisual no implica fin de tarea; preservar runtime, medir waiting y separar salida abandonada de efecto confirmado |

Las derivaciones numéricas de 64/320/200ms provienen de constantes, no de cronómetro en dispositivo. El buffer de 200ms está en el altavoz local; no atribuirlo a Anam/Simli. No sumar todo: algunas etapas se solapan y el procesamiento cambia según frecuencia de muestreo.

## Hipótesis preferida
Si el problema es conversación lenta, primero evaluar T01–T03, T08, T10 y T11. Si espera tras interrupción, T12. Si respuesta adelantada parece no funcionar, T05–T07 y consumo server. MT01 E00 es requisito para ordenar por impacto. Las rutas de pruebas del mapa existen como referencia de cobertura pero los nombres exactos intentados apps/web/tests/call-*.test.ts no se resolvieron; localizar en árbol antes de ejecutar. No se ejecutó test ni typecheck: sólo documentación.
