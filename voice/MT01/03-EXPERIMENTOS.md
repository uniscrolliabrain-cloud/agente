# MT01 — Propuestas técnicas y banco de pruebas

**Borrador de experimentación; no implementación.** Aplicar en rama/sandbox autorizado, nunca congelación/producción. Base 8bada8b1bfdc139cdf22a4b943cbc288bc7c675b. Las muestras TypeScript son pseudocódigo de integración, no contratos existentes ni código compilado. Reutilizar CallClock, CallAhead, CallVoice, puertos de confianza y runtime existentes. No registrar audio/texto sin consentimiento; telemetría de tiempos por defecto.

## E00 — Baseline medible
Activar Ajustes > Voces y caras > Ver cuánto tarda cada respuesta. Copiar reporte en dispositivo, 30 turnos cortos y 30 largos por modo, cold y warm separados. Repetir con Wi-Fi y datos móviles Android; mismas frases, modelo, voz, persona y configuración. Registrar SHA, fecha, región, transporte, CPU, proveedor y errores, nunca claves. Hacer al menos tres repeticiones por variante y aumentar muestra para p95/p99 fiables. Audio grabado de referencia solo en entorno autorizado con consentimiento; eliminar tras el análisis conforme a política.
Registrar end_speech, vad_pause, eot, stt_commit_sent/received, fallback_start/end, chat_wait, dispatch, first_token, phrase_ready, tts_request/first_byte, pcm_push, avatar_ready/first_frame, audio_playout_real, interruption_detected/played_stop. Medir por clock monotónico del mismo proceso; no restar relojes absolutos servidor/cliente desincronizados. CallClock ya estima audible; contraste con audio de prueba de doble canal para establecer error de medición. En vídeo, medir audio y frame correspondientes a la misma unidad, no confundir apertura con respuesta.

```ts
// Propuesta: ampliar CallClock con ids estables sin crear un servicio nuevo.
type Mark = { session: string; turn: number; epoch: number; seq: number;
  point: string; ms: number; source: "client" | "server" | "avatar";
  quality: "measured" | "estimated" };
function makeTrace(session: string, turn: number, epoch: number) {
  const started = performance.now(); let seq = 0;
  return (point: string, quality: Mark["quality"] = "measured"): Mark =>
    ({ session, turn, epoch, seq: ++seq, point, ms: performance.now()-started,
       source: "client", quality });
}
// Correlacionar server spans por ids y duración local. Los eventos tardíos
// conservan su propio turn/epoch, no el current mutable de la UI.
```

## E01–E03 — turnos y bloqueo
- E01 corpus sintético de prueba en castellano: pregunta breve, pausa a mitad ("Quiero que…"), enumeración, corrección, nombre propio, "sí", ruido, eco, dictado, dos interlocutores. Anotar manualmente fin real y si se debe responder. Comparar patience actual frente a modelo EOT local/Flux, misma tasa de falso corte. No encadenarlos secuencialmente.
- E02 añadir contador por timeout de commit, latencia ASR, fallback propio/Scribe y calidad del transcript. Revisar si 1500 ms y operación completa siguen siendo necesarios. Nunca perder audio ni repetir un envío de efecto.
- E03 medir espera chat.streaming/sendDisabled. Probar cancelación de salida de inferencia abandonada y descartar audio tardío sin cancelar a ciegas ejecución durable. Si hay tarea con efectos, su estado se consulta mediante runtime; voz comunica sólo hechos.

```ts
// Boceto dentro de CallAhead/LiveCall: una revisión provisional por turno.
let revision = 0;
let pending: AbortController | undefined;
function resumed() { revision++; pending?.abort(); pending = undefined; }
async function prepare(words: string) {
  resumed(); const rev = revision; const controller = new AbortController();
  pending = controller;
  const draft = await thinkReadOnly(words, controller.signal); // puerto existente por adaptar
  if (rev !== revision || controller.signal.aborted) return;
  return { rev, draft }; // no reproducir ni autorizar efectos aún
}
// Al confirmar: sólo reutilizar si revisión, identidad, contexto y texto
// siguen siendo compatibles; si no, descartar. Medir ahorro y desperdicio.
```

## E04–E05 — especulación y frase hablable
Instrumentar warmup, inicio/fin de CallAhead, reuse de candidato, first token, split.add, first phrase, request TTS, primer byte. Comparar baseline con variantes de segmentación (frase corta coherente / límite de tiempo calibrado / buffer actual). No cortar por caracteres a mitad de abreviatura, importe o nombre. Evaluar prosodia, inteligibilidad, costes. En TTS propio, identificar si se puede recibir texto incremental o si cada frase es request; no fingir compatibilidad con los parámetros de ElevenLabs. Mantener la voz asignada al agente.
```ts
// Pseudocódigo: extender el segmentador phrases() actual y no duplicarlo.
for await (const delta of textStream) {
  if (signal.aborted) break;
  for (const phrase of existingSegmenter.add(delta)) {
    mark("phrase_ready"); enqueueTts(phrase, turnId, epoch);
  }
}
// Se probaría un flush por límite temporal sólo en un límite lingüístico válido;
// no anunciar nada ni modificar la semántica del resultado.
```

## E06–E07 — cara y audio
Comparar misma voz en modo teléfono y vídeo; primera llamada vs sesión caliente, abrir cara antes de respuesta con consentimiento. Si B06 domina, ensayar preparar sesión durante apertura de llamada y/o fallback a voz al vencer presupuesto experimental. Cambiar al avatar únicamente en límite de frase y cuando pistas estén sincronizadas; nunca duplicar audio. No aumentar indefinidamente buffer para aparentar estabilidad. Contar underruns, tamaño y edad cola, tiempo de primer push, fallos de conexión y lip-sync. Medir WebRTC getStats (jitterBufferDelay / jitterBufferEmittedCount, packet loss, RTT disponible) y cronometraje local. Investigar PCM PIECE, tamaño de muestras y resampling; mantener framing correcto, limitar backlog, cancelar por epoch. Usar RTCStats según soporte real, no inventar campos.
```ts
// Boceto para evitar que cambio de salida bloquee la cola de voz.
const faceReady = warmFace(identity, sessionSignal); // preparar en paralelo
// No cambiar out durante frase ni duplicar audio. En límite de frase:
const face = await readyWithinBudget(faceReady, budgetMs);
if (face && stillSameIdentityAndSession()) switchAtPhraseBoundary(face);
else keepSameVoiceOnly();
// Cancelar y cerrar una cara tardía que ya no pertenece a la sesión.
```
E07 incluye perfil Android: base64, GC, AudioContext, main thread, red. Considerar AudioWorklet/frames binarios sólo si mediciones justifican. No cambiar interfaces públicas en fase documental.

## E08 — TTS y CPU
Separar búsqueda de identidad, tiempo cola, inferencia primer PCM, stream y overrun. Registrar reintentos propios (calls.ts) y de cliente (call-voice.ts); limitar políticas redundantes sin tocar efectos. Verificar Pocket TTS y Nemotron realmente warm, concurrencia 1/2 y bajo carga representativa. No instalar servicios ni aplicar claves sin autorización. Probar alternativa externa sólo como control emparejado.

## E09 — Interrupción
Registrar speech onset, duck, intención confirmada, cancelación, último audio audible, frames descartados. Comparar eco/asentimiento (no cortar) frente a interrupción real (cortar). Priorizar stop frente a cola. Conservar transcript de lo realmente comunicado si se registra, no texto que no llegó a reproducirse.
```ts
// Propuesta en CallVoice.interrupt() y su Speaker, manteniendo su epoch.
function onConfirmedBargeIn() {
  mark("interrupt_confirmed");
  voice.interrupt(); // ya aborta/purga cola y detiene salida local
  // medir remote clear/ack si proveedor lo soporta; sin ACK no asumir stop
  mark("local_stop_requested");
}
// Separar abandono de respuesta audiovisual de cancelación de acción del kernel.
```

## Métricas y gates propuestos (hipótesis, no SLA)
Baseline real primero. Objetivo experimental para conversación simple (sin herramientas): p50 audible <=800 ms y p95 <=1500 ms en voz sola, con calidad no inferior. No prometer subsegundo ni imponer umbral sin medir. Para vídeo evaluar diferencial sobre voz sola, p50/p95 y lip-sync; presupuesto de conexión separado. Medir tasa de turno cortado, silencio, barge-in, calidad lingüística, uso CPU, coste. Para interrupciones buscar mejora respecto al baseline sin subir falsos positivos; gate cuantitativo después de etiquetado suficiente.
PASS sólo si mejora repetible en mismas condiciones con regresiones de identidad, autorización, orden, cancelación, eco, rollback y memoria satisfechas. Bajo carga medir también p99 con muestra suficiente. Rechazar si aumenta coste de forma inaceptable, corta frase, duplica audio, pierde intervención o afirma efectos falsos.

## Seguridad, rollback y handoff
Experimentos apagados por defecto (si luego se autorizan), separados del despliegue vigente. No guardar datos sensibles en reporte, no tocar permisos ni secretos. Cualquier cambio de contrato requiere revisión. Usar tests focales y typecheck cuando haya implementación. La documentación no modifica comportamiento. Rollback: retornar configuración anterior y cerrar sesiones candidatas de forma segura, conservar operaciones durables.
Estado: E00–E09 NOT_RUN. Sólo contraste estático y bibliografía. Siguiente MT02: buscar implementaciones concretas de EOT, benchmark en castellano, estrategias de interrupción, comparar contra patience/CallAhead y decidir experimento focal.
