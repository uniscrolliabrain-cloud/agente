# MT05 — Recetas de código y pruebas de anticipación
2026-12-28. Ejemplos conceptuales, NO compilados y NOT_RUN. No modificar main, antesala, runtime, despliegue, modelos, secretos ni proveedores activos. Reusar Anticipation, CallAhead, LivePresenter, InferenceLane, PromptRegistry y CallClock. No crear un segundo kernel, store, bus ni modelo de identidad.

## 1. Instrumentar camino crítico real
Por llamada/turno/epoch/attempt y modelo autorizado, registrar timestamps monotónicos locales, resultado y coste. No conservar transcripción, prompt, razonamiento interno, audio ni credenciales en telemetría.
- ASR: first partial, stable partial, EOT, final.
- Ahead: warm hit/miss, base load, compose, lane admit, request, first event, first public delta, first speakable, TTS first PCM, cancel, decision, take, fits, snapshot check, adopt, first public emit, cost.
- Fast: admission, RAG, profile, navigation, ledger, prompt record, provider dispatch, stream open, first visible delta, TTFC, first public emit, TTS, audible, completion.
- Presenter: generation start, revision parcial, finished/partial, delivered age, no result/stale, compute/tokens.
- Proveedor: model, endpoint/provider efectivo si reportado, input/output/cached/reasoning token COUNTS, hedge attempts y canceled/unknown usage; no asumir costo 0 cuando no existe usage.
Métricas: provider TTFT = first visible delta - provider dispatch; UI TTFT y TTFC separados; adoptionRate=adopted/attempts y adopted/eligible confirmed turns; wasted tokens/audio por turn; rate de discard por reason. Ahorro real = diferencia aleatorizada de EOT→audible a igualdad de task/carga/modelo, no aheadMs. Trazas con monotonic performance.now() por proceso; no restar relojes absolutos diferentes.

```ts
type SpecOutcome = "adopted" | "changed_words" | "changed_basis" |
  "revoked" | "needs_tool" | "open_turn" | "budget" | "timeout" |
  "cancelled" | "error";
type SpecTrace = { turnId: string; epoch: number; attemptId: string;
  outcome: SpecOutcome; providerMs?: number; decisionMs?: number;
  cachedInputTokens?: number | null; outputTokens?: number | null;
  wastedAudioMs?: number | null };
// Añadir al observador existente; null = desconocido, no cero.
```

## 2. Admisión selectiva y tiempo máximo de adopción
Política inicial a probar: ningún speculative si herramienta pendiente, contexto mutando, dictado, usuario interrumpiendo, recurso saturado, o turno no permitido. No pasar partial a herramientas/acciones. Elegir umbrales con corpus español y estabilidad de ASR; no ampliar TRIES ni cupos. Adelantar lecturas puras por identidad/versión, luego redactar texto sin tools, y solo si TTS tiene slot libre sintetizar borrador inaudible. A la confirmación, comparar transcript de forma conservadora, matches con base actual y permisos, revalidar y persistir turno/prompt en camino canónico. Si no sirve, seguir normal.

```ts
function maySpeculate(s: {
  stablePartial: boolean; plainTurn: boolean; pendingTools: boolean;
  mutatingContext: boolean; capacity: boolean; inBudget: boolean;
}) {
  return s.stablePartial && s.plainTurn && !s.pendingTools &&
    !s.mutatingContext && s.capacity && s.inBudget;
}
// En runtime, usar deadline corto calibrado frente a preparación normal.
// prepareUsual existente ya se inicia en paralelo si ahead indeciso.
// Si no se decide dentro de presupuesto, cancel y fallback, nunca await infinito.
// Mantener fits, readSnapshot, adopt, ledger, prompt record y checks de entrega.
```

Revisar A05-05: tratar MORE/LOOK como estados estructurados previos a texto, exigir intención clara antes de adoptar. Si esto requiere segunda inferencia, medir coste; no introducir clasificador LLM obligatorio donde reglas/resultado actual bastan. Una frase que comienza con «ya he enviado» requiere recibo real, no borrador. Test marcas fragmentadas y tardías, negación corregida, decimal 2.5/2,5, pregunta vs afirmación, herramientas en vuelo, cambio de agente, fuentes revocadas, cambio de permisos, turno anterior incompleto. Mantener transcript de evidencia exacto e impedir reuso si incertidumbre.

## 3. Cache de contexto y proveedor
Fix potencial compare-and-delete de aheadBases (pseudocódigo; comprobar pruebas de concurrencia):
```ts
value.catch(() => {
  if (this.aheadBases.get(key)?.value === value) this.aheadBases.delete(key);
});
```
No usar TTL como prueba de permiso. Prefijo del prompt: contrato estable (identidad, reglas canónicas y versión), luego información volátil y transcript. Mantener prioridades de instrucciones y orden semántico; comparar prompts y outputs del baseline, registro exacto. Caching SDK según modelo y proveedor; no introducir provider flags no soportados; no enviar datos fuera de proveedores autorizados. Cache namespace tenant+actor+perfil+revision si local; invalidación por autoridad en contexto de cada turno, no confiar en cache del proveedor. OpenRouter sticky routing puede aumentar hit pero latencia/throughput varían: ensayo solo dentro de endpoints autorizados y perfiles ya elegidos. Nunca cambiar modelos sin permiso.

## 4. Hedge, streaming y continuación
Diferenciar first response headers, first part, first public text. Instrumentar openStream actual; no abrir dos streams de herramientas que puedan ejecutar acciones (actual carrera se decide antes de leer). Comparar hedge desactivado, actual 4s y umbral p95 calibrado con capacidad; si se ensaya race hasta primer texto, restringir a turnos text-only sin acciones, asegurar cancelación de perdedor y límite de dos solicitudes; ningún evento de perdedor se emite. Medir coste aunque proveedor no devuelva usage. No reemitir una respuesta comenzada por otro modelo.

Fast habla tras verificación, Slow sigue preparando datos. No convertir Slow en bloque obligatorio de cada turno. Primera cláusula útil y breve, continuación natural de mismo modelo; si realmente se prueba dos-modelos RelayS2S, el prefijo se valida antes de emitir y queda inmutable como contexto de continuación; no prometer resultado externo ni sustituir identidad. No enviar razonamiento interno al TTS. La calidad y exactitud de respuesta completa deben medirse; no sacrificar inteligencia por frase vacía.
 
## 5. Nueve experimentos propuestos
Corpus 120 turns sintéticos es-ES: 30 simples, 20 follow-up, 20 dictados abiertos, 20 autocorrecciones/negaciones/cifras, 15 herramientas/resultado pendiente, 15 cambios de persona/permisos/contexto. Misma ruta, modelo, voz, temperatura/config, carga, red y corpus. A/B aleatorizado 3 rondas x 100+ por variante; >=1000 para decisión p99 con incertidumbre. No lanzar en producción sin autorización; medir coste, p50/95/99, fallos, audio útil y exactitud, latencia percibida con loopback MT04. Separar ausencia de audio del percentil de éxitos y contar como fallo.

| ID | Cambio | Criterio provisional y rollback |
|---|---|---|
| E05-01 | Baseline tracing ahead/Presenter/Fast/voz | >=99% trazas correlacionadas; separar tiempos y ages. Desactivar tracing. |
| E05-02 | CALLS_AHEAD off vs actual vs selectivo | Reducir p95 audible >=15% vs off en simples; no empeorar p95 turnos no elegibles >5%; informar coste y hit. Restaurar flag. |
| E05-03 | Wait máximo 2500 actual vs 200/400/800ms (solo laboratorio) | Reducir p95 misses, sin perder beneficio neto en hits, sin audio no autorizado. Restaurar constante. |
| E05-04 | Comparación conservadora y validación de intención | Cero adopción inválida en corpus adversarial, cero efectos especulativos/replay; informar falsos misses. Rollback tras comprobar baseline; nunca relajar checks. |
| E05-05 | Prefetch TTS off/on/admisión según slots | Reducir TTFA confirmado sin saturar pool; coste por hit, cero audio obsoleto. Restaurar política. |
| E05-06 | Prompt caching y predisposición de prefijo | Mayor hit y p95 TTFT menor sin pérdida de calidad/autoridad ni crecimiento injustificado de prompt; separar proveedor real. Restaurar prompt. |
| E05-07 | Hedge off vs 4s vs umbral calibrado, text-only | Reducir cola p95/p99 si justifica coste; cero doble evento ni efecto; medir uso desconocido; restaurar openStream actual. |
| E05-08 | Presenter revision tracking y stale suppression | No entregar intención corregida, no esperar Slow, sin deterioro calidad; medir read cost y age. Restaurar entrega actual. |
| E05-09 | Primer fragmento corto y streaming vs baseline; quick soportado por modelo (factor separado) | Reducir p95 TTFC y audible, naturalidad no cae >0.2/5, exactitud crítica sin regresión, sin prefijo engañoso. Restaurar parámetros. |

## Gates no negociables
Cero adopción/habla de identidad revocada, cero acciones sin autorización, cero duplicado, cero uso de hipótesis como memoria, registro de prompt/recibo y cancelación intactos. Métricas provisionales no SLA: EOT→audio p50 <=700ms, p95 <=1200ms para casos simples solo si baseline/infra permite; mejora relativa >=15% con calidad igual. No certificar sin evidencia. Siguiente MT06: avatares, proveedores, audio-to-video, inicio y reuso.
