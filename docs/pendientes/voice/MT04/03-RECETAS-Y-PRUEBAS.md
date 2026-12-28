# MT04 — Recetas de código, pruebas y decisión
2026-12-28. Ejemplos conceptuales, NO compilados y NOT_RUN. No modificar main, antesala, runtime, despliegue, secretos, proxy real ni proveedor activo. Usar Speaker/LiveEar/CallClock existentes y trazas autorizadas. Mantener voz e identidad, permisos, epoch, kernel, fallback.

## 1. Captura por tiempo y timestamps
En worklet actual sustituir tamaño fijo de 1024 por frames = round(sampleRate * ms / 1000), con acumulador que consume la longitud real de cada entrada. Probar 20/40/64 ms al mismo rate, sin variar VAD simultáneamente (su tiempo debe seguir en ms). Incluir seq y captureFrame = currentFrame+offset real del primer frame de bloque. Transferir ArrayBuffer en vez de clonar cuando se pueda; no reutilizar buffer transferido. Hilo UI/Worker convierte, mide y envía; no hacer JSON, red, await ni locks en process. Comparar sampleRate real de track y AudioContext. Solo campos allowlist de getSettings, sin deviceId/groupId.

```js
// Esquema de emisión worklet, llamado cuando el acumulador se llena.
const chunk = this.buffer;
this.port.postMessage({seq: this.seq++, frame: this.firstFrame, rate: sampleRate,
  samples: chunk}, [chunk.buffer]);
this.buffer = new Float32Array(this.framesPerPacket);
// Optimizar asignaciones con pool de transferibles solo después de medir.
// No asumir que process() recibe siempre 128 frames.
```

Para reducir trabajo al cerrar, alternativa onSaid(() => wav(sealedChunks, rate), silence) y solo materializar si live.finish() no obtiene texto. Preservar datos inmutables de esa frase, descartarlos después de commit/fallback.

## 2. Cola WebSocket y protocolo binario experimental
Monitorizar heldAge, heldAudioMs, bufferedAmount, gaps, session_ready, socket readyState, commitAck. El bufferedAmount es cola local de bytes, no ACK remoto. Capar por edad y volumen; si se supera, abortar stream parcial y activar ruta de WAV completa de ese turno con señalización de degradación; no perder palabras ni enviar commit antes de audio. Mantener Scribe actual. Endpoint propio versionado con token de uso único, framing binario little-endian e IDs de secuencia, rate validado por whitelist, tamaño max y seq monotónico, control commit explícito. No meter secretos en logs.

```ts
function offer(frame: Frame, ws: WebSocket, now: number) {
  // Límites iniciales de laboratorio, no SLA.
  if (ws.readyState !== WebSocket.OPEN ||
      ws.bufferedAmount > MAX_PENDING_BYTES ||
      now - frame.capturedMs > MAX_AGE_MS) {
    return { kind: "degrade-to-full-turn" } as const;
  }
  ws.send(frame.binary);
  return { kind: "sent", seq: frame.seq } as const;
}
// El caller conserva la frase completa autorizada, cancela WS/stale epoch,
// procesa fallback exactamente una vez y nunca ignora ese resultado.
// Definir side control mediante JSON con turnId, lastSeq y commit;
// servidor verifica y confirma todos los frames previos.
```

Para PCM16 mono bytes/s = 2*rate; a 16k son 32 kB/s antes de overhead. Base64 multiplica ~4/3. No equiparar estas tasas con capacidad/RTT real. En red limpia podría no importar; medir CPU, ancho de banda y latencia.

## 3. Playout y buffer
Mantener Speaker actual como interfaz. Añadir métricas de llegada, duración de PCM, cursor, cantidad ya programada, underrun entre fragmentos (no confundir fin de turno con hueco). Probar arranque 40/80/120/200 ms y adaptar entre turnos con distribución reciente de gaps que exceden duración previa. No perseguir jitter de un solo paquete. Si fuente produce más rápido, aplicar backpressure upstream y no acumular indefinidamente en audio nodes. No cortar texto confirmado por llenar cola; cancelar por epoch o degradar explícitamente. Worklet ring SPSC: FIFO de Float32 en rate del contexto; productor resample continuo y valida epoch; consumer llena output con muestras disponibles o ceros, registra underrun fuera de render. Sin locks/alloc por quantum, sin bloqueo en render. SharedArrayBuffer solo si crossOriginIsolated, auditoría de recursos y OAuth; fallback transferibles. Conservar AudioBufferSource como control.

```ts
function estimatePlayoutMs(ctx: AudioContext, scheduledCtxTime: number) {
  const stamp = ctx.getOutputTimestamp?.();
  if (!stamp || !Number.isFinite(stamp.contextTime) || !stamp.performanceTime)
    return null;
  return stamp.performanceTime + 1000 * (scheduledCtxTime - stamp.contextTime);
}
// Estimación de reloj de salida, no medición física.
// NO añadir outputLatency otra vez; registrar baseLatency/outputLatency aparte.
```

Medir loopback con fixture de clicks o tonos originales, capturados mediante canal externo sincronizado; marcar comienzo de voz con energía/detector calibrado. No usar audio privado real. Bluetooth/altavoz/red móvil por separado. Desglosar first bytes, first PCM, scheduled, estimated, physical audible si disponible.

## 4. WebRTC sin reemplazar cerebro
Prototipo aislado: navegador ↔ media gateway RTC (LiveKit/Daily u otro SDK validado) ↔ PCM de STT/TTS existentes. Gateway convierte Opus↔PCM mono rate requerido con resampler stateful, envía audio nuevo a Nemotron, entrega PCM de Pocket a pista publicada y pacea en reloj RTP. Control fiable (SSE/WS actual o data channel fiable validado) correlaciona turnId/phraseId/epoch. El kernel/runtime sigue en API existente, no delegar herramientas al gateway. Token corto scoped por llamada, acceso a único agente/tenant autorizado, cierre y revoke; no exponer credenciales ni localhost de Python. Medir ICE selected candidate pair UDP/TCP/relay y conexión warm/cold. TURN requiere infra separada compatible, no asumir que Cloudflare Tunnel publica UDP. No cambiar puertos/firewall real.

```ts
// Reporte de intervalo W3C; prev/curr son la misma pista y generación de stats.
// Reinicios o campos ausentes => null, no cero.
function intervalJitterMs(prev: any, curr: any) {
  const count = curr.jitterBufferEmittedCount - prev.jitterBufferEmittedCount;
  const seconds = curr.jitterBufferDelay - prev.jitterBufferDelay;
  return curr.id === prev.id && count > 0 && seconds >= 0 &&
    Number.isFinite(seconds) ? 1000 * seconds / count : null;
}
// getStats(): inbound-rtp audio: packetsLost, jitter, concealedSamples,
// jitterBufferTargetDelay / emittedCount (deltas), jitterBufferMinimumDelay;
// candidate-pair seleccionado: currentRoundTripTime, protocol/relay vía candidate.
// Evitar IP/SDP/tokens en registros; feature detect y manejar resets.
```

## 5. Avatar no debe bloquear primer audio
Abrir token/SDK en paralelo a voz. Variante A: actual. B: al iniciar, altavoz propio habla sin esperar avatar; avatar solo se activa en límite entre frases/turnos, después de que salida anterior haya drenado y si identidad/epoch siguen vigentes. Nunca reproducir ambos audios, no reenviar una frase ya pronunciada, no permitir avatar viejo al cambiar persona, cancelar sesiones obsoletas, mostrar retrato mientras abre. Separar estado ready de pista realmente reproducible. C: prueba audiovisual con sync real y prewarm autorizados en MT06/07. Los 400/500 ms de remaining son supuestos y no miden primer frame.

## 6. 9 experimentos (todos NOT_RUN)
Mantener corpus sintético de MT03, misma voz, frase, LLM y hardware; medir WiFi estable, 4G/5G real, red emulada con RTT 30/80/150ms y jitter 0/20/60ms, pérdidas 0/1/3% por separado; en entorno autorizado simular cortes. No afectar red de producción. 100 turnos por variante exploratoria, 3 rondas aleatorias; >=1000 para decisión p99 con incertidumbre. Reportar N, errores, ausencia de audio, reconnect, CPU, RSS, red y coste. Warm/cold separados y resultados por salida (altavoz, auriculares, BT; sin atribuir generalizaciones). A/B cambiar un factor.

| ID | Variante | Aceptación propuesta y rollback |
|---|---|---|
| E04-01 | Fixture PCM periódico a través de localhost, API y endpoint público; timestamps por hop | Localizar retraso/gaps reproducibles y medir conexión reusada; no alterar proxy; si necesita ajuste, ruta staging aislada. |
| E04-02 | Captura 20/40/64ms, rate constante | p95 capture→primer envío -20% sin aumentar dropouts/WER >1 punto ni CPU excesiva; rollback 1024 frames. |
| E04-03 | WAV eager vs lazy y UI nivel actual vs throttle en ensayo separado | Reducir CPU/hilo UI y p95 commit sin pérdida de fallback; rollback callbacks actuales. |
| E04-04 | WS JSON/base64 vs binario propio con límites | Menor CPU/bytes, secuencia exacta y fallback fiable; p95 sin regresión, rollback JSON. |
| E04-05 | Limitación held/socket y cancelación ante stalling | Cola acotada, ninguna palabra descartada silenciosamente, cero audio/commit obsoleto; rollback protocolo actual. |
| E04-06 | Playout 40/80/120/200ms y posterior buffer adaptativo | p95 PCM→audible -20%, underruns <=baseline +1/100 turnos, cero audio epoch inválido; rollback valores. |
| E04-07 | AudioBufferSource vs ring worklet | p95 y gaps bajo carga UI, calidad e integridad, no exigir SAB global; rollback Speaker. |
| E04-08 | WS/HTTP vs gateway RTC/Opus mismo pipeline STT/TTS (sin avatar) | Menor p95 y menos stalls con pérdidas, sin WER >1pp, identidad intacta; comparar LAN y red mala, conexiones/relay y coste; rollback transporte actual. |
| E04-09 | Avatar bloqueante vs audio-first en transición segura | Reducir primer sonido en cold video, cero doble audio, cero replay y cruce de agentes; medir sincronía cuando avatar disponible; rollback a actual. |

Gate adicional: p95 cancel→silencio y p95 gap entre chunks; objetivos exploratorios, calibrar baseline primero. No presentar RTT/TTFB/estadísticas del SDK como E2E audible. No declarar PASS de producción. Siguiente MT05 LLM, generación especulativa y primer fragmento.
