# VOICE — Investigación de conversación audiovisual de baja latencia

Fecha de apertura: 2026-12-27 (Canarias). Rama: voice. Base examinada: 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b (main).
Responsable de autorización: fundador. Estado: campaña documental, no implementación ni integración; respetar AGENTS.md y la congelación. No modificar main, antesala, runtime, despliegue, secretos ni proveedores activos. El directorio raíz voice/ aloja exclusivamente informes temporales, fuera del manual canónico.

## Objetivo
Reducir latencia audible y visual, interrupciones ignoradas, silencios y cortes sin sacrificar identidad, memoria, autoridad ni naturalidad en español. No confundir tiempo de inferencia del proveedor con tiempo audible del usuario. Mantener el sistema existente y experimentar con cambios mínimos en un entorno autorizado.

## Índice
- [MT01: Hallazgos y fuentes](MT01/01-HALLAZGOS.md) — 26 hallazgos de investigación, con evidencia y aplicabilidad.
- [MT01: contraste de código](MT01/02-CONTRASTE-MAIN.md) — piezas existentes y puntos de bloqueo potencial verificados estáticamente.
- [MT01: experimentos y código propuesto](MT01/03-EXPERIMENTOS.md) — recetas, instrumentación, criterios de aceptación; no desplegado.

- [MT02: investigación de turnos](MT02/01-INVESTIGACION.md) — hallazgos 27–42 y benchmark español.
- [MT02: auditoría de turnos](MT02/02-AUDIT-TURNOS.md) — 12 candidatos estáticos.
- [MT02: recetas y pruebas](MT02/03-RECETAS-Y-PRUEBAS.md) — seis experimentos y código propuesto.

- [MT03: investigación STT/TTS](MT03/01-INVESTIGACION.md) — hallazgos 43–60, fuentes y métricas comparables.
- [MT03: auditoría voz propia](MT03/02-AUDIT-VOZ-PROPIA.md) — 12 candidatos estáticos de Pocket/Nemotron, colas, cuotas y buffers.
- [MT03: recetas y pruebas](MT03/03-RECETAS-Y-PRUEBAS.md) — ocho experimentos, ejemplos de código y rollback.

- [MT04: investigación transporte](MT04/01-INVESTIGACION.md) — hallazgos 61–80 y fuentes.
- [MT04: auditoría transporte](MT04/02-AUDIT-TRANSPORTE.md) — 14 candidatos estáticos.
- [MT04: recetas y pruebas](MT04/03-RECETAS-Y-PRUEBAS.md) — nueve experimentos y código propuesto.

- [MT05: investigación LLM y especulación](MT05/01-INVESTIGACION.md) — hallazgos 81–100, fuentes y técnicas.
- [MT05: auditoría de anticipación](MT05/02-AUDIT-ANTICIPACION.md) — 14 candidatos estáticos.
- [MT05: recetas y pruebas](MT05/03-RECETAS-Y-PRUEBAS.md) — nueve experimentos y código propuesto.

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
MT01–MT05: documentación publicada; mediciones reales y pruebas de ejecución NOT_RUN. Acumulado: 100 hallazgos de investigación; 64 candidatos estáticos y 42 experimentos acumulados (pueden solaparse). MT06: avatares, audio-to-video, apertura y sesiones; pendiente de turno autorizado.
