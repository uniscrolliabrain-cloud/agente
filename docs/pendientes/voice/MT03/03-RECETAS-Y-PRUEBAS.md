# MT03 — Recetas de código, banco de pruebas y criterios
2026-12-28. Propuestas de laboratorio, pseudocódigo NO compilado, NOT_RUN. No modificar main, antesala, runtime, despliegue, secretos ni modelos activos. Mantener invariantes del kernel y autoridad, voz correcta por identidad, abort por epoch. Usar instrumentación existente cuando sea posible.

## 1. Contrato de métrica sin datos sensibles
Identificadores aleatorios callId/turnId/phraseId/attemptId, epoch, provider, modelRevision, sampleRate, bytes, queueDepth, resultado. Nunca registrar texto, credenciales ni PCM de usuario real. Reloj monotónico de cada proceso; correlacionar IDs, no restar relojes absolutos diferentes.

```ts
type Stage = "text_first" | "text_ready" | "request" | "identity_done"
  | "first_pcm_received" | "first_pcm_enqueued" | "playout_scheduled"
  | "playout_estimated" | "audio_end" | "abort" | "underrun";
const epochStart = performance.now();
function stamp(stage: Stage, phraseId: string, extra = {}) {
  trace({stage, phraseId, elapsedMs: performance.now() - epochStart, ...extra});
}
// trace = adaptador hacia observabilidad ya existente, no crear un bus.
// WebAudio currentTime mide programación, no la salida física del altavoz.
```

En voz.py: medir t0 antes de decir(); queued antes de motores.get(); acquired tras él; computeStart al entrar al thread; firstPCM tras conversión; firstYield al ceder bytes. En /speech añadir Server-Timing limitado si está autorizado (colas y cómputo, no texto); registrar interchunks y RTF de manera agregada. Usar loopback acústico con fixture para validar marcador audible. Separar TTFB, primer PCM no vacío, primer audio audible, primer parcial, parcial estable, commit, y EOT→respuesta del MT02. RTF = compute/segundos PCM. CPU throttling: leer cpu.stat de cgroup (delta throttled_usec/nr_throttled), RSS, presión CPU y concurrencia. No sumar p95 de etapas.

```py
# Esquema de medición; colocar los markers en el thread/async correctos.
t0 = time.perf_counter_ns()
texto = decir(f.texto)
q0 = time.perf_counter_ns()
motor = await asyncio.wait_for(motores.get(), admission_budget_s)
q1 = time.perf_counter_ns()
# Una vez que el thread entrega su primer PCM, registrar sus timestamps:
# normalize_ms=(q0-t0)/1e6; queue_ms=(q1-q0)/1e6
# first_pcm_ms=(firstPCM-t0)/1e6; compute_first_ms=(firstPCM-computeStart)/1e6
# No usar t0 después de arrancar hilo.
```

## 2. Admisión, cancelación, backpressure
Propuesta: mantener pool existente, pero priorizar frase confirmada por encima de prefetched/speculative. Evitar lanzar trabajo especulativo si hay solicitudes confirmadas pendientes, y cancelar inmediatamente obsoleto. No desalojar frase que ya habla. Medir salida del motor tras abort y bloquear productor si búfer supera presupuesto. Para cola thread→async, una opción es run_coroutine_threadsafe(queue.put(...), loop) con espera corta repetida, checking stop, y cancelación del future si se abandona. La señal de terminal debe entregarse con una ruta que no quede bloqueada por cola llena. El consumidor debe poner stop incluso si se cancela antes del primer chunk; release en finally del productor y solo una vez. No liberar slot mientras el hilo sigue generando. Cuota de buffer inicial sugerida ~0.5–1 s PCM, adaptada al rate y al tamaño real de chunks; no es resultado medido.

```py
# Pseudocódigo de publicación desde thread; integración con shutdown a completar.
def publish(chunk):
    future = asyncio.run_coroutine_threadsafe(bounded_q.put(chunk), loop)
    try:
        while not stop.is_set():
            try:
                future.result(timeout=0.05)
                return True
            except TimeoutError:
                continue
        return False
    finally:
        if not future.done():
            future.cancel()
# En handler, race desconexión / primero PCM / timeout.
# En finally de fase inicial fallida y generador: stop.set().
# Terminal/error fuera del buffer PCM, y devolver motor tras terminar thread.
```

## 3. Un presupuesto de reintento
No dar 3 s nuevos incondicionalmente en cada capa. Mantener deadline local por etapa, propagando solo remainingMs validado y acotado; la API preserva autenticación. No usar reloj del navegador como verdad confiable. No reintentar después de primer byte ya reproducible; si el servicio se corta tras comenzar, mantener subtítulo e informar. No cambiar voz de agente por otra identidad.

```ts
const until = performance.now() + configuredFirstAudioBudgetMs;
const budget = () => Math.max(0, until - performance.now());
for (let i=0; i<2 && budget()>0; i++) {
  signal.throwIfAborted();
  const result = await attempt({signal, timeoutMs: budget()});
  if (result.kind === "stream") return result.stream;
  if (!result.retryable || result.emittedAudio) break;
}
throw new Error("voz no disponible en el presupuesto");
// attempt / result son interfaces propuestas: distinguir ocupado, rechazo,
// desconexión y error de formato. No añadir retry frontend por encima de esta política.
```

## 4. Segmentación y continuidad
Comparar actual phrases(), cláusula temprana sin puntuación final cuando sintaxis/abreviaturas permiten, y TTS bidireccional con contexto. Conservar speakable y evitar texto inseguro/ambiguo; la normalización incremental debe retener abreviaturas y números hasta que estén completos. No generar relleno engañoso. No enviar a motor remoto información que no esté autorizada.

```ts
interface SpeechContext {
  push(text: string): Promise<void>; // límite a tokens y cola
  finish(): Promise<void>;
  cancel(): Promise<void>;
  audio: AsyncIterable<Uint8Array>;
}
// Adaptador de laboratorio; cada contexto queda ligado a identidad autorizada y epoch.
// [texto previo -> contexto], simultáneamente [audio -> salida existente].
// Cartesia: ctx.push() y ctx.no_more_inputs(); ElevenLabs: WS auto_mode.
// El adaptador HTTP actual sigue funcionando para Pocket; no simular streaming
// de entrada cuando el modelo exige texto completo.
```

## 5. Experimentos priorizados (8; todos NOT_RUN)
Mismo corpus sintético de es-ES: 40 respuestas (sí/no, números/fechas, nombres, 1–3 cláusulas, listas seguras), 60 muestras ASR con hablantes y ruidos consentidos, fixture fijo. Mínimo 100 turnos por variante para exploración, repetir 3 rondas aleatorizadas; >=1000 para decisión p99 con incertidumbre. Reportar N, errores/timeout incluidos, percentiles definidos por fase, hardware, commit, paquete, revision, rate, región, carga, factura real si procede. Warm y cold separados; no reiniciar producción. Comparación calidad ciega: WER/CER, exactitud sí/no y cifras, naturalidad 1–5, cortes y voz/identidad.

| ID | Cambio único | Métrica y aceptación provisional | Rollback |
|---|---|---|---|
| E03-01 | Solo instrumentación; baseline 1 llamada, frío/caliente, voz y rate fijo | Trazas correlacionadas >=99%; separación cola, inferencia, red, playout; validar loopback. | Desactivar tracing |
| E03-02 | Pool 1/2 y 1/2/3 hilos por motor; matriz 1/2/4 llamadas y carga backend | Bajar p95 primer PCM al menos 20% vs baseline equivalente, sin degradar p95 backend >10%, ni aumentar error. Medir throttling y memoria. | Configuración original |
| E03-03 | Prefetch off/on/admisión prioritaria | Mejorar p95 confirmado y huecos; medir hit y trabajo cancelado; cero audio de epoch inválido. | Política original |
| E03-04 | Original padding ASR vs 0.2/0.4 delante, 0.2/0.4/0.6 detrás (barrer por separado); probar coalescing 64/128 ms en fase aparte | Reducir p95 commit >=15% sin empeorar WER >1 punto absoluto ni perder sí/no más que baseline. | Padding original |
| E03-05 | Segmentador actual vs inicio por cláusula; contexto continuo externo como tercera prueba separada | Reducir text_ready - text_first >=20%, conservar naturalidad (diferencia media <=0.2/5) y exactitud cifras. | phrases() original |
| E03-06 | Límite cola, cancelación antes y después primer PCM, deadline global | Cero audio tardío; motor recuperado y cola acotada; sin retries tras salida. Medir p95 release y errores. | Adaptador actual |
| E03-07 | Buffer inicial 40/80/120 ms vs 4800 bytes y scheduling 200 ms actual (cada variable por separado) | Reducir p95 PCM→audible; underruns <=baseline +1 por 100 respuestas, probar red móvil. | Valores actuales |
| E03-08 | Control Pocket vs Inworld Flash/TTS2, Cartesia, ElevenLabs Flash y opcional Mistral; ASR Nemotron vs Scribe y Voxtral/Deepgram compatibles es | Misma ruta cliente, texto, hardware, red; probar sesión fría y persistente, TTFA/RTF/quality/coste; no aceptar proveedor por TTFB anunciado, verificar derechos y política de datos. | No alterar producción |

## Gates propuestos (hipótesis, no SLA)
Fijar primero baseline y objetivos EOT del MT02; objetivo exploratorio de TTFA audible p50 <=700 ms, p95 <=1200 ms en casos simples, excluyendo ni ocultando timeouts (se reportan separados y como fallos); p95 primer PCM del TTS local <=350 ms en caliente si host permite; reducción p95 >=20% como criterio de avance. Sin audio obsoleto, sin cruce de agentes y sin regresión de kernel/autoridad. No certificar producción ni imponerse compromisos sin datos. MT04: transporte, jitter, AudioWorklet, captura/reproducción y sincronización.
