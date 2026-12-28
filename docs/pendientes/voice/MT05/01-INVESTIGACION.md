# MT05 — LLM, generación anticipada y primer fragmento hablable
2026-12-28 Canarias. Base main 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b; corte voice 3a301c873e9aa8ebf92f9889071234ac14c293ac. Investigación documental, NOT_RUN. Numeración 81–100.

## 20 descubrimientos
| ID | Hallazgo y evidencia | Transferencia |
|---|---|---|
| 81 | LiveKit anticipa LLM antes de confirmar fin de turno; TTS especulativo es opcional, con coste de desperdicio [S1]. | A/B del mecanismo existente, no construir otro. |
| 82 | LiveKit descarta respuesta si cambia contexto/herramientas; anticipar es menos rentable con dictados extensos [S1]. | Política selectiva por estabilidad ASR, duración, contexto y coste. |
| 83 | PredGen prepara candidatos mientras habla el usuario; experimentos simulados reportan mejora de latencia cercana a 2x, no un SLA de voz [S2]. | Medir cuánto adelanta primera cláusula, no solo primer token. |
| 84 | Trabajo de robot de diálogo separa preparación de prefacio y momento de emitirlo mediante VAP [S3, preprint]. | Prefacio informativo y autorizado, nunca hablar sobre hipótesis antes de confirmar turno. |
| 85 | RelayS2S propone dos caminos: prefijo rápido de modelo duplex, continuación fuerte condicionada al prefijo y verificador [S4, preprint]. | Inspiración Fast/Slow, NO copiar entrega inmediata de prefijo no verificado; el Kernel y contexto real gobiernan. |
| 86 | DuplexCascade propone microturnos y señales del modelo para flujo de voz duplex [S5, preprint]. | Probar microturnos conversacionales no transaccionales sin modificar journal ni dividir acciones de negocio. |
| 87 | RESPOND estudia backchannels y cesión del turno basados en semántica incremental [S6, preprint]. | Backchannel opcional solo cuando apropiado y no afirma hechos; no llenar silencios artificialmente. |
| 88 | SpeakStream genera audio incremental con texto que aún llega [S7]. | Reducir espera LLM→TTS, complementar MT03 sin asumir soporte español o hardware. |
| 89 | OpenAI distingue TTFT de experiencia E2E e indica medir preprocesado, caché y salida [S8]. | Medir dispatch→primer delta público, no confundir con turno→primer delta. |
| 90 | Generar menos tokens y no usar LLM donde una operación determinista basta reduce espera [S8]. | Respuestas habladas concisas por defecto, sin recortar datos necesarios ni usar frases prefabricadas engañosas. |
| 91 | Paralelizar pasos independientes y streaming reduce camino crítico [S8]. | Reutilizar warmup existente y medir dependencias de DB, sin saltarse autorización. |
| 92 | OpenAI cachea prefijos reutilizados en modelos compatibles; una sesión no garantiza hit [S9]. | Separar prefijo estable de datos variables y registrar cached input; no cachear decisiones de permisos. |
| 93 | Anthropic permite cache_control y TTL, con priming documentado y métricas de reads/writes [S10]. | Probar solo adaptador compatible, medir coste de escribir cache y hit real. |
| 94 | DeepSeek tiene context caching por prefijo y persistencia de estados; requiere coincidencia [S11]. | Útil en prompts repetidos si proveedor efectivo lo soporta; API nativa no equivale a cualquier endpoint OpenRouter. |
| 95 | OpenRouter ofrece routing por latencia/throughput/coste, y sticky routing para cache [S12]. | Medir modelo+endpoint real y política de datos; no cambiar orden de modelos del usuario sin autorización. |
| 96 | vLLM automatic prefix caching reutiliza KV de prefijos compartidos [S13]. | Si se despliega localmente, aislar tenants, vigencia de contexto y cache; MT09. |
| 97 | vLLM chunked prefill limita monopolio de solicitudes largas y permite ajustar latencia de otros requests [S14]. | Si es servidor propio, medir efecto de carga larga sobre TTFT/ITL de voz. |
| 98 | NVIDIA Dynamo separa prefill/decode, con coste de transferencia KV y capacidad diferenciada [S15]. | Solo para infraestructura que justifique complejidad; no recomendación de despliegue actual. |
| 99 | Speculative decoding de Leviathan/DeepMind verifica tokens candidatos en target; vLLM lo orienta a ITL en cargas apropiadas [S16–S18]. | Distinto de anticipar ASR. No asumir beneficio en TTFT ni acceso a control de API hosted. |
| 100 | Issue reportado en LiveKit agents-js alerta de respuesta preemptiva iniciada durante herramientas pendientes y contexto incompleto [S19, reporte no verificado de tercero]. | Test negativo prioritario: sin prefijo obsoleto, sin afirmar resultado de herramienta pendiente, sin doble audio. |

## Fuentes
S1 LiveKit https://docs.livekit.io/agents/multimodality/audio/
S2 PredGen https://arxiv.org/abs/2506.15556
S3 Low-Latency Turn-Taking via Context-Aware Preface Generation https://arxiv.org/abs/2607.23204
S4 RelayS2S https://arxiv.org/abs/2603.23346
S5 DuplexCascade https://arxiv.org/abs/2603.09180
S6 RESPOND https://arxiv.org/abs/2603.21682
S7 SpeakStream https://arxiv.org/abs/2505.19206
S8 OpenAI https://developers.openai.com/api/docs/guides/latency-optimization
S9 OpenAI https://developers.openai.com/api/docs/guides/prompt-caching
S10 Anthropic https://platform.claude.com/docs/en/build-with-claude/prompt-caching
S11 DeepSeek https://api-docs.deepseek.com/guides/kv_cache/
S12 OpenRouter https://openrouter.ai/docs/guides/routing/provider-selection y https://www.openrouter.ai/docs/guides/best-practices/prompt-caching
S13 vLLM https://docs.vllm.ai/en/stable/features/automatic_prefix_caching/
S14 vLLM https://vllm-project.github.io/2025/09/05/anatomy-of-vllm.html
S15 NVIDIA https://docs.nvidia.com/dynamo/latest/knowledge-base/concepts/system-architecture/disaggregated-serving
S16 Leviathan et al. https://arxiv.org/abs/2211.17192
S17 Chen et al. https://arxiv.org/abs/2302.01318
S18 vLLM https://docs.vllm.ai/en/latest/features/speculative_decoding/
S19 reporte issue https://github.com/livekit/agents-js/issues/1365

## Distinciones
Anticipación de input (genera antes de EOT), decodificación especulativa (optimiza inferencia), prompt/KV cache (reutiliza prefill), warmup de contexto (lee datos), hedged request (race de solicitudes) y TTS anticipado (PCM antes de confirmación) son mecanismos distintos. El criterio es audio útil audible, no velocidad de llenar pantalla. Medir TTFT del proveedor, TTFC (primer fragmento completo hablable), EOT→audio, ITL y hit/coste especulativo. No trasladar números de papers a Agntia sin medición.
