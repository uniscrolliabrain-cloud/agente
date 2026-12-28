# MT01 — Inventario de 26 hallazgos de arquitectura

Fecha: 2026-12-27. Base de contraste: 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b. Investigación bibliográfica, no certificación. Las cifras de proveedor/paper no equivalen a latencia extremo a extremo en AgntiaPro. Hipótesis de esta campaña: el tiempo agregado, no un proveedor aislado, explica parte de la mala experiencia. Se debe medir.

## OpenAI
Fuente primaria: [ingeniería GPT-Live (03-08-2026)](https://openai.com/index/continuous-voice-interaction-with-gpt-live/), [delegación](https://developers.openai.com/api/docs/guides/live-delegation), [evaluación](https://developers.openai.com/cookbook/examples/audio/voice_agent_evaluation).
1. Full-duplex e inferencia sostenida: evitar que cada intervención sea un archivo independiente. Probar modelo nativo como control sin sustituir el cerebro actual. Distinguir escucha simultánea de comprensión/generación realmente full-duplex.
2. Separar camino multimedia y trabajo cognitivo: el audio no debe esperar tareas durables. Fast comunica estado autorizado; Kernel conserva autoridad y Runtime ejecuta. No emitir confirmaciones falsas para rellenar.
3. Preparar sesión y contexto: precalentar conexiones, identidad, herramientas y prefijo estable. Medir cold/warm, invalidar por revisión/tenant, no habilitar trabajo autónomo fuera de llamada.
4. Compactación asíncrona: preparar snapshot nuevo sin parar la interacción; validar revisión y cambio atómico. No inventar otro store ni dejar datos obsoletos autorizar efectos.
5. Delegación incremental y conexiones persistentes: emitir resultados parciales verificados; paralelizar lecturas independientes autorizadas. Separar tiempo de primer reconocimiento y respuesta útil.

## Kyutai
Fuentes: [Moshi paper](https://arxiv.org/abs/2410.00037), [código](https://github.com/kyutai-labs/moshi), [Unmute](https://kyutai.org/unmute/), [TTS abierto](https://kyutai.org/blog/2025-07-03-tts-unmute-open-source/).
6. Dos flujos de audio simultáneos para conversación natural, solapamiento e interrupción. Moshi reporta 160 ms teóricos y ~200 ms prácticos bajo su configuración GPU L4; no comparable con nuestros tiempos de navegador.
7. Inner Monologue: representación textual temporalmente alineada con la voz propia del modelo. Investigar como patrón de investigación; no atribuirlo a DeepSeek convencional.
8. Códec Mimi en bloques de 80 ms: representación acústica de streaming. Estudiar coste de códec, CPU, frame y resampling; no cambiar el códec sin tests de compatibilidad.
9. Unmute: cadena STT/LLM/TTS separada con streaming concurrente. El laboratorio anuncia respuesta inferior a 1 s en su demo. Mantener DeepSeek y probar nuestro canal con idéntico modelo/voz/prompt. Castellano y hardware: no certificados.
10. Delayed Streams Modeling: TTS puede empezar con texto parcial. Verificar latencia al primer PCM, prosodia, pronunciación y continuidad; estudiar TTS 1.6B y requisitos/licencia, no instalar aún.

## LiveKit
Fuentes: [turn tuning](https://docs.livekit.io/agents/logic/turns/tuning/), [preemptive speech](https://docs.livekit.io/agents/multimodality/audio/), [opciones](https://docs.livekit.io/reference/agents/turn-handling-options/), [EOT benchmark](https://github.com/livekit/eot-bench), [metrics](https://docs.livekit.io/testing/observability/data/).
11. Generación especulativa de LLM y opcionalmente TTS. Ya existe equivalente propio; medir aciertos, descartes, coste y tiempo ahorrado. Sólo liberar frase si resultado confirmado y revisión coincide.
12. Endpointing adaptativo: la duración de silencio depende de completitud, no de un fijo universal. Evaluar castellano con pausas naturales.
13. Interrupción adaptativa: distinguir eco, tos, ruido, asentimiento e intención de tomar el turno; baja latencia sin cortar por falsos positivos.
14. EOT benchmark con conversaciones de 14 idiomas incluyendo español: reproducir comparación con corpus local autorizado; medir false cutoff a igual latencia, no solo accuracy.

## Daily/Pipecat
Fuentes: [Smart Turn](https://docs.pipecat.ai/api-reference/server/utilities/turn-detection/smart-turn-overview), [pipeline](https://docs.pipecat.ai/pipecat/learn/pipeline), [Hotato](https://docs.pipecat.ai/pipecat/evals/platforms/hotato).
15. Smart Turn ONNX local: estima fin conversacional a partir de señales acústicas, combinado con VAD. Probar coste CPU en hardware real y falsos cortes.
16. Frames urgentes: interrupción/cancelación no deben esperar detrás de audio; invalidar epoch y purgar colas remotas/locales sin perder identidad ni historial audible.
17. Hotato: analizar audio bidireccional para talk-over, missed barge-in, dead air y latencia. Incorporar un evaluador offline con material consentido.

## Deepgram
Fuentes: [Eager EOT](https://developers.deepgram.com/docs/flux/voice-agent-eager-eot), [parámetros EOT](https://developers.deepgram.com/docs/flux/configuration), [barge-in](https://developers.deepgram.com/guides/deep-dives/audio-preprocessing-barge-in).
18. EagerEndOfTurn, EndOfTurn y TurnResumed: preparar al primero, confirmar al segundo, descartar al tercero. Comparar con CallAhead propio, no sumar un segundo mecanismo activo.
19. Evitar detectores redundantes; medir VAD, commit, debounce, fallback. No eliminar filtrado de eco ni controles de calidad a ciegas; comprobar soporte es-ES del modelo elegido.

## ElevenLabs
Fuentes: [latencia](https://elevenlabs.io/docs/eleven-api/guides/how-to/best-practices/latency-optimization), [streaming](https://elevenlabs.io/docs/eleven-api/concepts/audio-streaming), [metodología](https://elevenlabs.io/docs/eleven-api/concepts/latency-methodology).
20. HTTP streaming de salida no es entrada incremental bidireccional: distinguir audio chunks desde texto completo vs. texto incremental y PCM incremental. Main usa voz propia; ElevenLabs es fuente técnica y fallback STT, no asumir que es TTS actual.
21. Umbral del texto: un buffer de 125 caracteres puede bloquear generación si sólo llegan 50. Evaluar first speakable unit, auto_mode (si se usa proveedor compatible), frase mínima y flush por tiempo, con pruebas de prosodia.
22. Warm sockets/sesiones y reutilización de conexión. Contrastar la voz propia ya precalentada, pool de conexiones y número de requests.
23. Tipo de voz/clon también cambia coste; usar voz real del agente con comparativas de calidad; medir modelos calientes vs fríos.

## Cartesia
Fuentes: [Sonic](https://www.cartesia.ai/blog/sonic), [Ink](https://www.cartesia.ai/blog/introducing-ink-speech-to-text), [documentación](https://docs.cartesia.ai/get-started/overview).
24. State Space Models (S4/Mamba y derivados) son una línea de eficiencia secuencial. No basta copiar el nombre; comparar ejecución en hardware disponible.
25. Modelos específicos de streaming audio: Sonic 3.6 anuncia ~90 ms hasta primer audio según proveedor; Ink incorpora detección de turnos. Evaluar por separado STT, TTS, idioma y latencia audible, sin equiparar cifra comercial con experiencia.

## Vídeo Kyutai AURA
Fuente: [AURA (20-11-2026)](https://kyutai.org/blog/2026-11-20-aura/), [demo técnica](https://kyutai.org/aura/).
26. Reducir tamaño del bloque de generación de vídeo: AURA reporta ~2 s de retraso audiovisual con bloques de 1 s y ~1.2 s con 0.5 s, en su demo. Medir audio→vídeo, playout, lipsync y preparación de sesión. No reproducir audio delante de labios sin política de sincronización explícita.

## Fuentes adicionales y continuidad
[OpenAI transporte WebRTC WARP](https://developers.openai.com/api/docs/guides/realtime-webrtc-warp), [OpenAI infraestructura de voz](https://openai.com/index/delivering-low-latency-voice-ai-at-scale/), [Anam benchmark](https://anam.ai/tools/latency-benchmark) (benchmark del proveedor), [Beyond Presence speech-to-video](https://www.beyondpresence.ai/glossary/speech-to-video) (cifras comerciales). [Stivers et al., turn-taking](https://www.mpi.nl/publications/item66202/universals-and-cultural-variation-turn-taking-conversation): referencia de ritmos humanos, no SLA de software.
Siguiente: MT02, profundizar en algoritmos EOT, VAD, interrupción y corpus español, con comparación de código ya existente.
