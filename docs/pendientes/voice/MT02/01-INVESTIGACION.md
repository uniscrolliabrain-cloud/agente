# MT02 — Turnos, anticipación e interrupciones
Fecha 2026-12-27. Rama voice, base documental d128550ed76b2abd4fec8647f9f9b73ccf13358a; código original 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b. Investigación documental, no autorización de despliegue. Continuación de los 26 hallazgos MT01.

## Benchmark en español
Fuente primaria [LiveKit eot-bench](https://github.com/livekit/eot-bench), [informe por lenguas](https://github.com/livekit/eot-bench/blob/main/output/livekit__eot-bench-data__validation__min_silence_100ms/language_comparison/report.md), consultado 2026-12-27. Tabla del informe actual (v1.1, no v1 inicial). Latencia media de política EOT; no inferencia, STT ni audio audible. Puntos óptimos bajo presupuesto de falsos cortes del benchmark; no comparar con cifras comerciales de TTFT. Benchmark del proveedor, reproducible pero no independiente; dataset y configuración deben fijarse antes de repetir. — = dato no publicado en la tabla.

| Detector | ms a 5% cutoff | ms a 10% cutoff | cutoff a 300ms | cutoff a 600ms |
|---|---:|---:|---:|---:|
| LiveKit v1.1 | 528 | 301 | 10.4% | 4.7% |
| LiveKit v1.1-mini | 722 | 502 | 18.2% | 8.2% |
| Deepgram Flux | 820 | 536 | 16.4% | 8.7% |
| ultraVAD | 986 | 764 | 41.6% | 17.6% |
| SmartTurn v3.2 | 980 | 769 | 38.7% | 17.3% |
| AssemblyAI | 1031 | 792 | 52.5% | 18.3% |
| Soniox | 800 | 611 | — | 11.4% |
| OpenAI GPT Realtime 2 | 1044 | 755 | — | — |
| Cartesia Ink 2 | 808 | 545 | — | 9.1% |
| Gradium | 934 | 709 | 58.9% | 15.2% |
| ISSEN-EOT streaming | 671 | 340 | 11.7% | 5.9% |
| Inworld SAVA | 944 | 725 | 37.2% | 16.0% |
| VAP silent agent | 1067 | 841 | 52.6% | 18.8% |
| VAD baseline | 1200 | 1000 | 58.9% | 24.5% |

El baseline no equivale a nuestro SpeechGate adaptativo: no afirmar ahorro de 672ms en AgntiaPro sin medir. El 5% no es SLA propuesto; es punto de comparación. A 300ms algunos modelos cortan mucho, razón para optimizar frontera de Pareto y no reducir timeout a ciegas.

## 16 descubrimientos nuevos (27–42)
27. EOT ≠ VAD ≠ transcripción final. La decisión conversacional necesita predecir que el hablante ha cedido turno; STT puede estar todavía cerrando palabras. Medir tres latencias separadas. [EOT bench](https://github.com/livekit/eot-bench).
28. Comparar a igual tasa de falsos cortes, con pausas reales y corpus español, en vez de comparar un valor de inferencia. Ver tabla anterior. Preservar pausas intraturno.
29. Contexto de la última pregunta: [LiveKit v1.1](https://community.livekit.io/t/we-just-released-livekit-turn-detector-v1-1-and-v1-1-mini/2602) añade mensaje previo del agente al audio; ayuda a interpretar respuestas cortas. Medir pares "sí" tras pregunta vs asentimiento durante habla. Publicación de proveedor, mejoras anunciadas no garantizadas español.
30. [Adaptive interruption](https://docs.livekit.io/agents/logic/turns/adaptive-interruption-handling/): inferir intención de interrumpir con señales acústicas, no sólo volumen. Separar duck reversible y stop confirmado. Mantener filtrado de eco.
31. [SmartTurn code](https://github.com/pipecat-ai/smart-turn) y [ONNX local](https://github.com/pipecat-ai/pipecat/blob/main/src/pipecat/audio/turn/smart_turn/local_smart_turn_v3.py): entrada log-mel 16kHz, hasta 8s, salida probabilidad EOT. README anuncia ~65ms inferencia en entorno Pipecat Cloud; no es decisión de turno completa ni CPU de Agntia. Local y no requiere enviar audio a tercero para EOT.
32. [ISSEN-EOT v1.2](https://huggingface.co/isseninc/issen-eot), [artículo](https://www.issen.com/isseneot/): anuncio del 21/12/2026, basado en Voxtral Mini 4B Realtime, Apache 2.0 según model card. Streaming incremental de caché y modo estéreo de dos canales con EOT e interrupción. El benchmark citado no demuestra que esa revisión exacta sea la medida; probar versión fijada, GPU/CPU/RAM y coste. No asumir que 4B cabe en servidor actual.
33. [SAVA](https://inworld.ai/blog/introducing-sava), [código](https://github.com/inworld-ai/sava), [uso](https://github.com/inworld-ai/sava/blob/main/docs/USAGE.md): probabilidades de habla y fin de turno en único modelo cada 40ms, licencia abierta; publicación reporta menos de 3ms por frame en hilo M3 Max, no es hardware de usuario. Candidato local por coste de inferencia. Confirmar lookahead efectivo y CPU.
34. [Silero VAD](https://github.com/snakers4/silero-vad): frames de 512 muestras a 16kHz (32ms); estado incremental. Usar como candidato de detección de voz, no confundirlo con EOT semántico. Comparar RMS actual; no duplicar filtros.
35. [VAP](https://erikekstedt.github.io/VAP/), [paper tiempo real](https://arxiv.org/abs/2401.04868), [código](https://github.com/ErikEkstedt/VoiceActivityProjection): predicción de actividad futura de ambos participantes con audio separado. Investigar cesión de turno, prosodia, backchannel e interrupción. Usar canal de audio reproducido y micro alineados; la modalidad silent-agent de benchmark no evalúa una llamada en full-duplex.
36. [Deepgram Flux v1.5](https://developers.deepgram.com/docs/flux/migrate-to-v1-5), [17/12/2026](https://developers.deepgram.com/changelog/2026/12/17): modelo multilingüe y contexto entre turnos, útil para nombres/respuestas cortas. Alias aún v1.0 al anunciar; fijar versión y comprobar es. [Eager EOT](https://developers.deepgram.com/docs/flux/voice-agent-eager-eot) y [config dinámica](https://developers.deepgram.com/docs/flux/configuration): preparar, confirmar, cancelar al reanudar, ajustar umbral sin reconectar cuando disponible.
37. [Cartesia Ink 2](https://docs.cartesia.ai/build-with-cartesia/stt/latest), [integración](https://www.cartesia.ai/es/learn/livekit-voice-agent): eventos de turno nativos y anticipación, valorar STT integrado como fuente única frente a dos detectores encadenados. Verificar idioma y endpoint exacto; publicación inicial en inglés no prueba español actual.
38. [Soniox endpointing](https://docs.soniox.com/stt/rt/endpoint-detection), [finalización](https://docs.soniox.com/stt/rt/manual-finalization): distingue final de segmento semántico y finalización manual; al usar manual recomienda enviar aproximadamente 200ms de silencio antes de finalize. No sumar esta espera a otra arbitrariamente.
39. [AssemblyAI endpointing](https://www.assemblyai.com/blog/turn-detection-endpointing-voice-agent), [best practices](https://www.assemblyai.com/docs/voice-agents/best-practices): silencio mínimo para evaluar y máximo para forzar, protección de entidades (teléfonos, emails). Presets documentados 128/1280ms balanced; no copiarlos a nuestro VAD sin test.
40. [OpenAI semantic VAD](https://developers.openai.com/api/docs/guides/realtime-vad): eagerness regula espera según contenido; modo separado de GPT-Live full-duplex. [Referencia](https://developers.openai.com/api/reference/resources/realtime/server-events): posibilidad de desactivar creación e interrupción automáticas y conservar eventos. Usarlo como control de detección sin delegar autoridad.
41. [Pipecat STT latency tuning](https://github.com/pipecat-ai/docs/blob/main/pipecat/fundamentals/stt-latency-tuning.mdx): ajustar espera de transcripción según distribución TTFS por proveedor, no constante universal. Medir el tiempo tras último frame audible y no sólo tras request HTTP. [AssemblyAI benchmarking](https://www.assemblyai.com/blog/streaming-stt-latency-vs-turn-detection) separa endpoint forzado de detección natural.
42. [TurnBench critique, diciembre 2026](https://arxiv.org/abs/2612.05869): un benchmark de predicción puede premiar reglas triviales de actividad si la ventana de evaluación filtra el resultado real. Prohibir datos futuros al reproducir; distinguir detección retrospectiva y anticipación causal. Hacer evaluación held-out y dataset local independiente.

## Prioridad experimental
A: reaprovechar SpeechGate, CallAhead, Anticipation, mejorar trazas y probar ajustes locales. B: comparar SAVA/SmartTurn/Silero local y LiveKit v1.1 con el mismo corpus; no forzar proveedor. C: ISSEN y VAP estéreo si presupuesto hardware y privacidad lo autorizan. D: integrado Flux/Cartesia/Soniox/AssemblyAI como controles sin cambiar cerebro ni voz. Ninguna descarga, instalación o API real ejecutada.
