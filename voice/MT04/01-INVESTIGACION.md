# MT04 — Transporte y reproducción de baja latencia
2026-12-28 (Canarias). Base examinada: 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b; corte voice 110167638e3592a8b2f82cfdea192b22e09bed75. Investigación documental, NOT_RUN. Continuación 61–80.

## 20 descubrimientos
| ID | Hallazgo respaldado | Aplicación |
|---|---|---|
| 61 | OpenAI recomienda WebRTC para conexión de voz desde navegador, WS para determinados flujos de servidor; GPT-Live favorece WebRTC también entre servidores [S1]. | Reproducir condiciones del cliente, sin sustituir el LLM ni asumir arquitectura interna de apps comerciales. |
| 62 | LiveKit y Daily distinguen entrega fiable TCP de puntualidad de medios RTP/UDP; retransmisión TCP bloquea mensajes posteriores ante pérdidas [S2,S3]. | Comparar WebRTC vs WS con pérdidas/jitter, no solo LAN perfecta. |
| 63 | WebRTC usa RTP/RTCP, feedback y control de congestión, no UDP crudo [S4]. | Evitar construir un protocolo UDP casero; usar implementación probada. |
| 64 | Opus sobre RTP permite ajustar tasa y duración de paquetes; bloques largos reducen overhead pero aumentan espera y sensibilidad a pérdidas [S5,S6]. | Empezar con 20 ms como referencia, medir 10/20/40 si viable; no equiparar chunk del STT con paquete de red. |
| 65 | NetEq de Google adapta retardo de jitter según llegadas, y oculta pérdidas [S7]. | Sustituir margen fijo por cola adaptativa o delegarlo en RTC; medir gaps por separado. |
| 66 | NetEq descarta paquetes que llegan demasiado tarde y puede ajustar duración de la señal [S7]. | En conversación la actualidad importa, pero no descartar PCM de una frase válida de forma indiscriminada. Cancelar epoch completo. |
| 67 | W3C define métricas acumulativas de buffer; la media de intervalo se obtiene dividiendo diferencias de jitterBufferDelay por diferencias de jitterBufferEmittedCount [S8]. | Medir por pista, no tomar acumulados como milisegundos instantáneos. |
| 68 | W3C separa mínimo de buffer, objetivo y retraso efectivo; estimatedPlayoutTimestamp permite aproximar sincronía de pistas del mismo origen [S8]. | Distinguir retraso causado por red de sincronización/objetivo del receptor; MT07. |
| 69 | jitterBufferTarget es una preferencia del receptor, no garantía y depende de soporte [S9]. | Feature-detect, comparar default vs objetivo corto; no imponer cero. |
| 70 | WebSocket clásico no ofrece backpressure automática en recepción; bufferedAmount indica bytes pendientes de transmisión local [S10]. | Acotar cola, monitorizar pendientes y ACK de secuencia; no confundir bytes pendientes con RTT o entrega remota. |
| 71 | WebTransport ofrece streams con backpressure y datagramas no fiables [S10]. | Posible futuro control, no implementar RTP/codec/sincronía desde cero; RTC preferido para media interactiva si se justifica. |
| 72 | AudioWorklet procesa en real-time; ring buffer resuelve incompatibilidad entre tamaños de quantum y bloques de DSP, pero no amplía presupuesto CPU [S11]. | Sacar hot path del hilo UI, manejar longitud real de frames y no bloquear callback. |
| 73 | Chrome describe Worker + SharedArrayBuffer + Atomics para mover audio entre procesamiento y render [S11]. | Alternativa a mensajes/copias repetidas; fallback transferibles, sin usar Atomics.wait en worklet. |
| 74 | SharedArrayBuffer requiere aislamiento cross-origin en página web normal (COOP/COEP, entorno seguro) [S12]. | No añadir headers globales sin evaluar OAuth, iframes, SDK avatares, recursos externos. |
| 75 | Web Audio getOutputTimestamp relaciona reloj de audio y performance; outputLatency/baseLatency son estimaciones, no micrófono físico [S13]. | Reemplazar lead supuesto por estimación de playout y calibrar loopback. No sumar latencias ya incluidas. |
| 76 | Constraint de captura no equivale a ajuste conseguido: getSettings informa sample rate/AGC/AEC/NS cuando se soportan [S14]. | Registrar propiedades permitidas y pruebas altavoz/auricular/BT; no guardar deviceId. |
| 77 | LiveKit requiere conectividad ICE UDP y contempla TCP/TURN si falla; la ruta seleccionada puede variar por red [S15]. | Medir candidate pair, RTT, protocolo y relay; comprobar infra real, no asumir que un túnel HTTP expone UDP. |
| 78 | Cloudflare Realtime TURN es un relay para conexiones con NAT/firewall; documenta UDP/TLS; Tunnel publicado es otro producto [S16]. | Con tu estrategia de túneles, validar ruta de media y señalización por separado. No abrir puertos de producción. |
| 79 | Caddy documenta buffering/flush y particularidades de streaming WS [S17]. | Comparar loopback vs endpoint público con fixture; si proxy realmente es Caddy, consultar config exacta y probar solo ruta de laboratorio. |
| 80 | LiveKit distingue apertura de la sesión, latencia por turno, geografía, red e inferencia [S18]. | Medir frío/caliente, navegador real y ruta de audio completa; WebRTC no resuelve por sí solo esperas de LLM o TTS. |

## Fuentes
S1 OpenAI https://developers.openai.com/api/docs/guides/realtime y https://developers.openai.com/api/docs/guides/voice-websockets
S2 LiveKit https://livekit.com/blog/why-webrtc-beats-websockets-for-voice-ai-agents
S3 Daily https://daily-co.github.io/voice-ai-primer-web/
S4 IETF https://www.rfc-editor.org/info/rfc8834/
S5 IETF https://www.rfc-editor.org/info/rfc3551/
S6 IETF https://datatracker.ietf.org/doc/html/rfc7587
S7 Google NetEq https://webrtc.googlesource.com/src/+/main/modules/audio_coding/neteq/g3doc/index.md (documento consultado: https://webrtc.googlesource.com/src/%2Bshow/e51918f9cedc78e760ce30e2e50b781ce42e8917/modules/audio_coding/neteq/g3doc/index.md )
S8 W3C https://www.w3.org/TR/webrtc-stats/
S9 MDN https://developer.mozilla.org/en-US/docs/Web/API/RTCRtpReceiver/jitterBufferTarget
S10 MDN https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/bufferedAmount y https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
S11 Chrome https://developer.chrome.com/blog/audio-worklet-design-pattern
S12 MDN https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated
S13 W3C https://www.w3.org/TR/webaudio/
S14 MDN https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/getSettings
S15 LiveKit https://docs.livekit.io/transport/self-hosting/ports-firewall/
S16 Cloudflare https://developers.cloudflare.com/realtime/turn/ y https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/
S17 Caddy https://caddyserver.com/docs/caddyfile/directives/reverse_proxy
S18 LiveKit https://livekit.com/blog/understand-and-improve-agent-latency

## Decisión provisional
Conservar transporte actual como control; probar primero playout, captura, gestión de conexión y cola. Después comparar transporte completo WebRTC/Opus con el mismo STT/LLM/TTS y avatar deshabilitado. Separar control fiable (identidad, epoch, mensajes, herramientas) de media en vivo. No reducir jitter, AEC ni buffer a cero por defecto. No hay medición real aún.
