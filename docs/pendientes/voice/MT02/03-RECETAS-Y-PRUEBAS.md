# MT02 — Recetas de código, pruebas y criterio de aceptación
Propuestas documentales, no código integrado ni ejecutado. Reutilizar SpeechGate, CallAhead, Anticipation, CallVoice y CallClock. No operar en producción, no sustituir kernel ni runtime. Aplicar sólo en sandbox autorizado; telemetría sin contenido sensible por defecto.

## R21 — Registrar decisiones con clock y revisión
Añadir a CallClock puntos de traza de frame, speech_onset_estimated, gate_start, pause, eot, partial, commit_request/response, fallback, duck, stop_requested, last_audible_frame, next_turn. Correlacionar por session/turn/revision/epoch. onset y fin de frase validados con referencia acústica, no con el callback que se evalúa. El audio de prueba debe ser autorizado y destruirse según política. No tratar remote clear como stop audible hasta medir.

```ts
// Boceto de extensión de CallClock: campos y nombres internos por validar.
type TurnPhase = "partial" | "pause" | "eager" | "resumed" | "committed" | "duck" | "stop";
function markTurn(clock: CallClockTracePort, turn: number, revision: number, phase: TurnPhase) {
  clock.mark({ turn, revision, phase, t: performance.now() });
}
```
CallClockTracePort es interfaz propuesta; usar clock existente, no otro servicio. Prueba: eventos atrasados de turno 1 no se atribuyen al 2, timestamps de distintos relojes no se restan.

## R22 — Detener solapamientos con dos fases
En LiveCall, inicio acústico plausible → duck reversible (hush existente), y decisión de intención → interrupt fuerte (CallVoice existente). No esperar siempre a STT final. Implementar observador shadow inicialmente sin accionar. Clasificar ruido/eco/asentimiento/intentional/unknown; mantener unknown reversible hasta decisión o timeout explícito. No duplicar stop por retransmisión, no emitir confirmaciones falsas. Si un falso inicio es sólo duck restaurar nivel; si detuvo realmente una pista no fingir reanudación exacta si el proveedor no lo soporta.
```ts
// Propuesta de consumidor en LiveCall. El clasificador entrega una revisión.
type Intent = "unknown" | "noise" | "echo" | "backchannel" | "interrupt";
function decideBargeIn(event: { epoch: number; intent: Intent }, currentEpoch: number, voice: CallVoice) {
  if (event.epoch !== currentEpoch) return;
  if (event.intent === "unknown") { voice.hush(true); return; }
  if (event.intent === "interrupt") { voice.interrupt(); return; }
  voice.hush(false);
}
// Dedupe de confirmación por epoch y estado antes de entrar aquí.
// Sólo cancela respuesta audiovisual, no la operación durable.
```
Probar con usuario hablando suave, voz baja, auriculares, altavoz, ruido y eco. Anam interruptPersona y Simli ClearBuffer deben verificarse escuchando salida remota. Medir interrupción real onset→último audio, falsos cortes, volumen y recuperación.

## R23 — Comparar detectores en sombra
Opción A: RMS + patience actual. B: Silero VAD + política actual, sin doble gate. C: SmartTurn local EOT con VAD actual. D: SAVA VAD/EOT único. E: LiveKit v1.1 como control; F: ISSEN-EOT fijando versión y hardware. G: integrado Flux o Cartesia como control si autorizado. Todos reciben mismos bloques reproducidos en tiempo real (no mirar futuro); si remuestreo se necesita, computar coste. Activar sólo una decisión de EOT; modelos sombra no generan respuesta. No introducir inferencia de 4B en host sin presupuesto medido.

```ts
// Puerto experimental, no contrato de proveedor.
type Evidence = { speech: number; eot: number; atSample: number; availableAtMs: number };
interface TurnDetector {
  push(pcm16k: Float32Array, sampleOffset: number): Promise<readonly Evidence[]>;
  reset(): void;
}
// El evaluador declara fin con política calibrada al final verdadero,
// no con etiquetas de futuro. SAVA: eot+speech por frame.
// SmartTurn: llamada sobre ventana de audio previa cuando VAD pausa.
// ISSEN: incremental si cumple restricciones de CPU/GPU/memoria.
```
Para proveedores externos usar control de configuración, sin reenviar audio sensible; obtener permiso, licencia y credenciales antes. En Python pin de entorno, revisión del modelo, hashes y licencia; no ejecutar aquí. [SAVA uso](https://github.com/inworld-ai/sava/blob/main/docs/USAGE.md), [SmartTurn inference.py](https://github.com/pipecat-ai/smart-turn/blob/main/inference.py), [ISSEN model card](https://huggingface.co/isseninc/issen-eot).

## R24 — Política dual EAGER/CONFIRMED
Experimentar en CallAhead existente: candidato con revisión, no reproducir hasta texto final y revalidación servidor. Eager y confirmación pueden proceder de un único modelo o política. Al reanudar, drop actual; al cambiar transcripción, invalidar si cambia sentido; si falla, camino normal. No liberar candidato basándose sólo en coincidencia de primera frase; conservar Anticipation.take, fits, identidad, permisos. No enviar herramientas en anticipación.
```ts
// Esquema de eventos; adaptar al CallAhead existente, no duplicarlo.
type TurnEvent =
 | { kind: "eager"; turn: number; revision: number; partial: string }
 | { kind: "resume"; turn: number; revision: number }
 | { kind: "confirm"; turn: number; revision: number; final: string };
function onTurn(event: TurnEvent, currentTurn: number) {
  if (event.turn !== currentTurn) return;
  // eager -> preparar por puerto read-only y medir
  // resume -> drop + cancelar TTS candidato
  // confirm -> ruta normal con adopción condicionada por Anticipation.take/fits
}
// Prueba: "envía..." seguido de "no envíes" nunca ejecuta efecto especulativo.
```
Evaluar tasa de hit, retry, descarte, tokens y CPU extra. Calibrar 220/600ms y 4 intentos con resultados, no reducir ambos por intuición. No introducir respuestas relleno ni acuses que impliquen éxito.

## R25 — Commit STT y fallback
Separar timeout por proveedor y warm/cold según TTFS observado. Probar lazy WAV con representación PCM preservada y mismo contrato de hear; no perder audio si streaming falla. Evitar doble envío o stale transcript; mantener correlación de commit y turno, y protección de tokens/identidad. Medir socket ready, último frame, commit sent→received, fallback_start→end. Si proveedor integrado hace endpoint automático, no añadir espera de silencio redundante; mantener fallback claro y medido.

## R26 — Buffer y frames
Comparar worklet 1024/512/256 muestras, mismo rate, con y sin main-thread bajo carga, perfil GC/drops; no cambiar callbacks ni transferir buffers sin tests. Altavoz base 200ms, variantes 50/100/150ms y adaptación por jitter/underrun. Usar métricas perceptuales; en vídeo no equiparar buffer local y remoto. P50 y p95 medidos; rechazar si cortes de audio suben.
```ts
// Ejemplo de criterio experimental para el parámetro ya presente en loudspeaker.
const startupLeadSeconds = variant === "baseline" ? 0.2 : trialLeadSeconds;
if (next < context.currentTime) next = context.currentTime + startupLeadSeconds;
// Sólo habilitado en sandbox; medir underruns y recuperar configuración anterior.
```

## Corpus local y matriz de evaluación
Crear fixtures es-ES con permiso: al menos 30 conversaciones por clase inicial; ampliar para p95/p99 y separar entrenamiento/calibración/evaluación por hablante/sesión. No presentar sintético como humano real. Clases: frase cerrada; enumeración; dictado largo; pausa reflexiva 0.2/0.5/1/1.5s; "sí/no" respuesta; "sí/ajá" mientras habla el agente; tos; ruido/TV; eco; usuario suave; corrección/negación; nombres de agentes y términos técnicos; cifras, email; corte a mitad de palabra; reconexión; escalado de carga.
Reproducir eot-bench en revisión fijada y registrar parámetros/punto de corte. Código portable de cálculo de falsos cortes y latencia:
```ts
type Pause = { kind: "hold" | "end"; start: number; duration: number; decision?: number };
function score(rows: Pause[]) {
  const holds = rows.filter(r => r.kind === "hold");
  const ends = rows.filter(r => r.kind === "end");
  const cut = holds.filter(r => r.decision!=null && r.decision >= r.start && r.decision < r.start + r.duration).length;
  const delays = ends.filter(r => r.decision!=null && r.decision >= r.start).map(r=>r.decision!-r.start).sort((a,b)=>a-b);
  const p = (q:number)=>delays.length ? delays[Math.ceil(q*delays.length)-1] : null;
  return { cutoff: holds.length?cut/holds.length:null, p50:p(.5), p95:p(.95),
    missed:ends.length-delays.length, nHold:holds.length,nEnd:ends.length };
}
// Ilustrativo, no reemplaza metodología oficial eot-bench.
// Reportar anticipación (decision < start) por separado como early, no esconderla.
// No aceptar modelo con muchas omisiones aunque sus tiempos sean excelentes.
```
A igual cutoff (5% y 10% como exploratorios), comparar latencia media y percentiles, missed/early, errores de palabra, naturalidad observada, tiempo audible, CPU/RAM/concurrencia y coste. Confianza/intervalos y conjunto held-out. Pruebas focales: turno corto en contexto, cambio de negación, resume, timeout/fallback, interrupción remota, stale epoch, no cross-tenant, no operación especulativa. Localizar nombres reales en árbol: mapa y código no sustituyen test runner. Ejecutar pnpm typecheck/test focal al implementar, no ahora.
PASS de propuesta de implementación sólo si mejora estadística/práctica repetible vs baseline y mantiene seguridad/calidad. Umbrales operativos se acuerdan tras datos reales. Rollback: desactivar variante, volver estrategia existente, cerrar sesiones y conservar historial y estado durable. E21–E26 NOT_RUN: documentación y código de referencia no compilado. Siguiente MT03: TTS/STT, chunking, primer PCM, warmup y rendimiento de voz propia y proveedores.
