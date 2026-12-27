# VOICE — Investigación de conversación audiovisual de baja latencia

Fecha de apertura: 2026-12-27 (Canarias). Rama: voice. Base examinada: 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b (main).
Responsable de autorización: fundador. Estado: campaña documental, no implementación ni integración; respetar AGENTS.md y la congelación. No modificar main, antesala, runtime, despliegue, secretos ni proveedores activos. El directorio raíz voice/ aloja exclusivamente informes temporales, fuera del manual canónico.

## Objetivo
Reducir latencia audible y visual, interrupciones ignoradas, silencios y cortes sin sacrificar identidad, memoria, autoridad ni naturalidad en español. No confundir tiempo de inferencia del proveedor con tiempo audible del usuario. Mantener el sistema existente y experimentar con cambios mínimos en un entorno autorizado.

## Índice
- [MT01: Hallazgos y fuentes](MT01/01-HALLAZGOS.md) — 26 hallazgos de investigación, con evidencia y aplicabilidad.
- [MT01: contraste de código](MT01/02-CONTRASTE-MAIN.md) — piezas existentes y puntos de bloqueo potencial verificados estáticamente.
- [MT01: experimentos y código propuesto](MT01/03-EXPERIMENTOS.md) — recetas, instrumentación, criterios de aceptación; no desplegado.

## Secuencia de macroturnos
| MT | Tema | Entregable y criterio |
|---|---|---|
| 01 | Arquitectura y diagnóstico | Fuentes + contraste + protocolo reproducible sin certificar producción |
| 02 | Turnos, silencios, interrupciones | Comparativa EOT/VAD y corpus es-ES, código de detección y cancelación |
| 03 | Voz/STT/TTS | Streaming, chunking, warmup, latencia y coste medibles |
| 04 | Transporte | WebRTC, WebSocket, jitter, AudioWorklet, resampling, trazas cliente |
| 05 | LLM y especulación | TTFT, primer fragmento hablable, caché, reuso, cancelación |
| 06 | Avatares | Anam, Simli, Protoface, Beyond Presence, Tavus, etc.; audio-to-video |
| 07 | Sincronización | Audio/vídeo, colas, playout y métricas de sincronía |
| 08 | Observabilidad | Banco de pruebas y gates p50/p95/p99, audio real |
| 09 | Modelos abiertos | Kyutai, AURA, alternativas locales; requisitos y límites |
| 10 | Consolidación | Recomendaciones ordenadas por evidencia y riesgo, handoff de ejecución |

Cada nodo registra fecha, SHA base, enlaces primarios, hipótesis separadas de hechos, rutas productoras/consumidoras, propuestas de cambios, pruebas, aceptación, rollback y paso siguiente. No se autoejecuta. Resultados: PASS / FAIL / SKIP / TODO / NOT_RUN; sin falsos éxitos. No sustituir kernel, runtime, store, bus ni cognición.

## Estado de apertura
MT01: documentación iniciada; pruebas de ejecución y mediciones reales NOT_RUN. MT02: siguiente nodo, pendiente de turno autorizado. La investigación puede ampliarse sin integrar código.
