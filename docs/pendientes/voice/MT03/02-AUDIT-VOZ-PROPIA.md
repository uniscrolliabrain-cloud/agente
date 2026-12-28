# MT03 — Auditoría estática de voz propia (12 candidatos)
Fecha 2026-12-28. Código inspeccionado en voice@7df5cd3837911a2c033c7806bfabc446c7604d3f, base main 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b. No acceso a métricas reales, sin prueba, sin modificación operativa; todos los candidatos NOT_RUN. Rutas y líneas corresponden a dicho corte.

## Lo que ya está bien
- infra/servidor/voz/instalar.sh:7–9,24–32 fija checkpoint español Pocket y artefacto Nemotron 320 ms int8; verifica prefijos de hashes de ambos pesos principales. No presupongo configuración efectiva de host.
- voz.py:30–44 precarga dos motores por defecto cuantizados, estados de las 22 voces permitidas y warmup con Lola en cada motor.
- voz.py:47–62 remuestreo con estado 24→16 kHz, PCM little-endian. voz.py:108–111 genera chunks, no WAV completo.
- oido.py:22–58 crea reconocedor streaming stateful y stream por frase, es explícito; decodificación incremental.
- call-listen.ts:41–56 abre socket antes de hablar; call-voice.ts:132–152 prefetch especulativo exacto y cancelación por epoch.
- calls.ts:154–167 devuelve PCM con Server-Timing de búsqueda de identidad y tiempo del servicio propio. No sacrificar identidad, permisos, fallback existente ni aislamiento localhost.

## Candidatos específicos
| ID | Hecho en código | Hipótesis / medida / solución a probar |
|---|---|---|
| A03-01 | voz.py:93–99 y 122–138 normaliza texto y espera motor hasta 1 s ANTES de iniciar el cronómetro X-Primer-Sonido-Ms; se inicia incluso después de arrancar hilo. | Métrica parcial subestima la latencia. Marcar recepción, normalización, admisión, inicio de hilo, primer PCM, primer yield; propagar agregados diagnósticos sin datos sensibles. |
| A03-02 | voz.py:19,30–44 dos modelos y dos hilos Torch por defecto; agntia-voz.service:16–21 CPUQuota=250%, CPUWeight=30, Nice=5, 2500M. | Dos inferencias pueden competir por cuota y memoria; medir 1/2 motores x 1/2/3 hilos, throttling cgroup y RSS. No subir cuotas sin proteger backend. |
| A03-03 | oido.py:16–27 usa executor de dos workers, tres hilos de reconocedor y hasta cuatro WS; agntia-oido.service:17–21 cuota 300%, peso 30. | Posible contención STT entre sesiones y con TTS bajo carga; registrar espera executor, tiempo decode y RTF por stream, ensayo simultáneo CPU. No afirmar que usa siempre seis hilos. |
| A03-04 | oido.py:41–58 antepone 400 ms de ceros y agrega 600 ms al cierre. | Es audio sintético procesado, NO 1000 ms de espera de reloj necesariamente. Puede aumentar frames/inferencia y cambiar precisión de sí/no. Barrer padding conservando detección de palabras breves. |
| A03-05 | oido.py:128–140 recibe mensaje individual, espera executor incluso con trozos pequeños, commit hace pasada adicional y crea otro stream. | Exceso de scheduling/cola o backlog bajo carga, no demostrado. Medir timestamps; probar coalescer adaptativo limitado sin retrasar commit ni perder bytes. |
| A03-06 | voz.py:100–120 usa asyncio.Queue sin maxsize y thread programa put_nowait. | Si audio se genera más rápido que salida o hay prefetch, memoria y cola crecen. Limitar segundos PCM, bloquear productor de forma cancelable; nunca descartar audio arbitrario. |
| A03-07 | voz.py:122–138 espera primero fuera del generador sale(); parar.set() vive en finally de sale. | Si desconecta antes del primer chunk, comprobar si se cancela handler y libera motor rápidamente; no se demuestra fuga. Añadir cancelación explícita de fase inicial y durante streaming; el productor devuelve motor solo una vez. |
| A03-08 | calls.ts:158–165 resuelve agente por cada frase; vuelve a invocar ownSpeech si null. own-speech.ts:39–56 dispone 3 s primer audio y 3 s interchunk. call-voice.ts:207–213 reintenta tras 300 ms. | Hasta cuatro síntesis por una frase fallida (si se alcanzan todas las ramas), no latencia normal. Diferenciar 503 ocupado de timeout/abort; presupuesto absoluto por frase, no reintentar tras emisión. Medir lookup; estudiar snapshot de identidad validado/invalidation, sin confiar voiceId del cliente. |
| A03-09 | call-voice.ts:41–65 espera puntuación+espacio, primera cláusula con >=45 chars, o corte >400; prepare:199–205 agrupa hasta 220 chars. | El LLM puede tener texto pronunciable mucho antes del primer request. Medir delta→fragmento, probar cláusulas conservadoras y límite temporal con calidad, no enviar texto parcial de código/listas. |
| A03-10 | call-voice.ts:132–142,190–195,229–234 hace especulación y prefetch siguiente; voz.py:97 pool de dos. | Trabajo especulativo posiblemente compite con primer audio confirmado, aunque existe cancelación. Prioridad/admisión solo si motor libre, registrar aciertos y coste desperdiciado. |
| A03-11 | call-voice.ts:85,255–274 PIECE=4800 bytes equivale a 100 ms PCM16 mono 24 kHz o 150 ms 16 kHz; call-audio.ts:18 reinicia playout con 200 ms si cursor queda atrás. | Medir buffer de arranque y underruns; no sumar como retraso fijo si el primer chunk ya es mayor o hay audio programado. Probar primer buffer dependiente de rate y jitter. |
| A03-12 | call-listen.ts:8,59–66,72–90 usa base64/JSON, commit manual y salida fallback tras 1500 ms; call-audio.ts:83,102 captura 1024 samples (~64 ms a 16 kHz). | Medir tiempo hasta primer parcial/estable y commit, socket bufferedAmount, CPU móvil, fallback; comparar binario solo para endpoint propio y sin romper protocolo Scribe externo. MT04 profundiza. |

## Síntesis
Antes de comprar otra API: aislar queue vs compute vs primer audio y playout. Lo prioritario es A03-01,02,03,07,08,10,11. El modelo ya está caliente y no se justifica reemplazarlo solo por hipótesis. No cambiar ASR/VAD de MT02 al mismo tiempo que TTS en pruebas unifactoriales.
