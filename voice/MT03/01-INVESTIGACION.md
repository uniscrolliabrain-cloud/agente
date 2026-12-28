# MT03 — Investigación: STT/TTS, primer audio y continuidad
Fecha 2026-12-28 (Canarias). Base de código: 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b; rama anterior 7df5cd3837911a2c033c7806bfabc446c7604d3f. Estado: investigación documental; NOT_RUN. Continuación de MT02 (42 hallazgos).

## Hallazgos nuevos (43–60)
Los tiempos publicados no constituyen una clasificación: mezclar TTFB de servidor, TTFA de cliente, retraso algorítmico ASR y tiempo audible sería incorrecto.

| ID | Hallazgo y evidencia | Transferencia a Agntia |
|---|---|---|
| 43 | Pocket TTS declara aproximadamente 200 ms al primer chunk y 6x tiempo real en CPU M4; son cifras del autor, no del host Agntia [S1]. | Conservar baseline local, reproducir con modelo español exacto, CPU y concurrencia reales. |
| 44 | Hay dos clases de streaming: texto completo con audio progresivo y texto incremental con audio progresivo [S2,S3]. | /habla ya devuelve PCM progresivo pero recibe frase completa; no confundirlo con streaming bidireccional. |
| 45 | Cartesia mantiene contexto acústico/prosódico mediante continuaciones en el mismo contexto WS. El SSE con history permite continuidad entre solicitudes completas, no texto incremental [S3]. | Probar una sesión por hablante/turno, comparar prosodia contra frases independientes. |
| 46 | La espera de texto puede dominar: ElevenLabs explica que un umbral de 125 caracteres no dispara con 50 si auto_mode está deshabilitado [S2]. | Instrumentar tiempo hasta fragmento enviable; evitar acumular en frontend y proveedor simultáneamente. |
| 47 | Los límites de buffering del proveedor y del cliente deben acordarse. Cartesia advierte sobre sumar espera de frase propia y su buffer temporal [S4]. | Ensayo de fragmentos por cláusula y flush explícito; no emitir tokens rotos ni introducir cortes semánticos. |
| 48 | ElevenLabs documenta diferencias por tipo de voz y formato, y TTFB de 100–150 ms en Europa con Flash + WS [S2]. | Probar una voz española fija primero; después comparar voces diseñadas y clones autorizados; no inferir que voz más compleja = más rápida. |
| 49 | Inworld publica TTS-2 Flash, 20 ms p90 TTFB interno, vs TTS-2, 100 ms; excluye red explícitamente [S5]. | Control remoto rápido con las mismas entradas y ruta real, no sustituir por marketing. |
| 50 | Inworld TTS-2 ofrece alineación temporal fonética y visemas [S5]. | Medir si alinear boca con audio generado reduce trabajo y esperas del avatar; MT06/07. |
| 51 | Cartesia Sonic 3.6 anuncia ~90 ms hasta primer byte [S6]. | Medir conexión abierta desde España y primera reproducción efectiva; usar contexto por identidad. |
| 52 | Delayed Streams Modeling (Kyutai) modela streams alineados con desfase entre modalidades; ASR retrasa texto, TTS retrasa audio; artículo y código publicados [S7]. | Candidato de arquitectura verdaderamente incremental; comprobar idiomas exactos y hardware antes de integrar. |
| 53 | Nemotron 3.5 cache-aware FastConformer/RNNT reutiliza estados de atención y convolución y evita recalcular audio solapado [S8]. | Lo correcto es alimentar solo audio nuevo y aprovechar stream por frase, como ya hace oido.py; medir coste de reiniciar estado. |
| 54 | El checkpoint de Nemotron permite condicionamiento explícito del idioma [S8]. | Mantener es como baseline y evaluar nombres propios, dialectos y code-switching por separado. |
| 55 | Mistral Voxtral Realtime 2 publica latencia configurable hasta menos de 200 ms, con compromiso de precisión [S9]. | Barrer retraso del modelo y WER/CER, no comparar exclusivamente la primera hipótesis. |
| 56 | Voxtral 3.1 (public preview, 21 dic 2026) anuncia reconocimiento streaming sub-500 ms, detector de turno y flush bajo demanda; familia TTS multilingüe [S10]. | Nuevo control de ASR/TTS externo; verificar español peninsular, precio, condiciones de tratamiento y disponibilidad de cuenta. |
| 57 | Deepgram distingue actualización provisional de texto, finalización acústica y detección de pausa [S11]. | No tratar cualquier parcial como definitivo; permitir preparación reversible sin ejecutar herramientas. |
| 58 | Qwen3-TTS ofrece modelos 0.6B y 1.7B streaming con español entre diez idiomas; distintas capacidades de identidad/diseño [S12]. | Alternativa abierta para calidad; no presuponer velocidad en CPU ni aceptar un acento incorrecto. MT09. |
| 59 | El blog técnico Qwen explica el compromiso entre emitir pronto y conservar contexto futuro para pronunciación y entonación [S13]. | Segmentar por límites naturales y medir calidad además del primer PCM. |
| 60 | Inworld distingue latencia total de síntesis y espera inicial: streaming favorece reproducir pronto, incluso si terminar toda la síntesis no es más rápido [S14]. | Registrar TTFA, RTF, silencio tras inicio, duración generada y coste por turno; optimizar experiencia, no solo throughput. |

## Fuentes primarias consultadas
- S1 Kyutai, Pocket TTS: https://github.com/kyutai-labs/pocket-tts y https://kyutai-labs.github.io/pocket-tts/ . No extrapolar la cifra de CPU M4 a español/host actual.
- S2 ElevenLabs: https://elevenlabs.io/docs/eleven-api/guides/how-to/best-practices/latency-optimization y https://elevenlabs.io/docs/eleven-api/concepts/audio-streaming
- S3 Cartesia: https://docs.cartesia.ai/build-with-cartesia/capability-guides/stream-inputs-using-continuations
- S4 Cartesia: https://www.cartesia.ai/learn/lowest-latency-tts-api (publicación del proveedor, diciembre 2026).
- S5 Inworld: https://docs.inworld.ai/tts/tts-models
- S6 Cartesia: https://docs.cartesia.ai/get-started/overview
- S7 Kyutai, paper: https://arxiv.org/abs/2509.08753 y https://github.com/kyutai-labs/delayed-streams-modeling
- S8 NVIDIA, model card: https://huggingface.co/nvidia/nemotron-3.5-asr-streaming-0.6b
- S9 Mistral: https://mistral.ai/news/voxtral-transcribe-2/
- S10 Mistral: https://docs.mistral.ai/resources/release-notes/2026-12-21-voxtral-3-1-audio-family
- S11 Deepgram: https://developers.deepgram.com/docs/understand-endpointing-interim-results/
- S12 Qwen/Alibaba: https://github.com/QwenLM/Qwen3-TTS
- S13 Qwen Audio: https://qwenaudio.github.io/en/blog/streaming-tts/
- S14 Inworld: https://inworld.ai/blog/how-to-measure-tts-latency

## Lectura transversal
TTFA local = tiempo hasta PCM desde una frontera explícita. TTFA audible = habla del usuario termina -> primer sonido de respuesta en dispositivo. TTFB = primer byte; puede no contener voz audible. RTF = tiempo de cómputo / duración del audio producido; menor que 1 necesario para sostener generación larga, insuficiente si hay grandes huecos. ASR: tiempo al primer parcial, primer parcial estable y commit son distintos. Medir retraso real y jitter con audio de prueba, no sumar percentiles de etapas. Los resultados internos de vendedores no equivalen a habla-a-habla ni se han comprobado. No instalar servicios ni cambiar proveedores sin autorización.
