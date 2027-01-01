# 05 — Correlación de evidencia: lo que el modelo dice, lo que el sistema sabe y lo que el usuario ve

## Por dónde pasa

1. Modelo Fast genera texto.  
2. `diceHecho()` en `apps/web/src/lib/recibos.ts` decide si el texto afirma haber hecho algo.  
3. `ChatViews.tsx` mira si hay recibos para esa petición (`recibosTras`).  
4. Si afirma y no hay recibos → `<SinRecibo />`.  
5. Si hay recibos → `ReciboCard` con estados (`hecho`, `encargado`, `a_medias`, `no_hecho`, `no_se_sabe`…).  
6. Si el chat falla → `describeChatError` colapsa casi todo a un mensaje genérico. El `detail` existe pero su renderizado útil no está demostrado.

En paralelo, en el servidor:  
- Slow puede proponer.  
- Kernel admite o deniega.  
- Runtime ejecuta o deja resultado incierto.  
- Se escribe recibo (o no).  
- El censo y el planner pueden haber prometido más de lo que la ruta real permite.

## Qué está mal hecho

1. **La contradicción al modelo es post-hoc y condicional.**  
   `SinRecibo` solo aparece si se cumplen varias condiciones (respuesta ya leída, `desde` no null, etc.). No hay un estado intermedio visible de “el modelo afirma X, aún no hay evidencia” o “propuesto pero no admitido”.

2. **Los fallos se pierden.**  
   Un rechazo de Kernel, un `SOP_GOVERNED_ADAPTER_REQUIRED`, un resultado `no_se_sabe` o un timeout pueden llegar al usuario como “No se pudo completar el mensaje”. El motivo tipado no viaja de forma fiable hasta la superficie.

3. **No se pintan las piezas Lego que se montaron.**  
   El chat muestra fuentes, vistas, creaciones y recibos. No muestra de forma sistemática:  
   - qué capacidades o SOPs se propusieron,  
   - si Kernel las admitió o denegó,  
   - si hubo anticipación / LivePresenter,  
   - el estado de un claim o worker.  
   La inteligencia distribuida existe en esas relaciones, pero la superficie no las hace visibles.

4. **Repeticiones sin correlación.**  
   Si el modelo vuelve a decir “ya lo he hecho” y ya hay un recibo anterior, no hay un vínculo visual fuerte. El usuario puede interpretar que se está repitiendo el efecto o que el modelo alucina otra vez.

## Consecuencia en la inteligencia distribuida

La inteligencia no está en que un agente “haga todo”. Está en que las piezas (propuesta, autoridad, ejecución, evidencia, presentación) se relacionen correctamente y que esa relación sea visible cuando importa. Hoy la relación se rompe en varios puntos y la UI no la reconstruye.

## Cómo lo solucionaría (sin romper coherencia)

No fusionar ledgers. No convertir la UI en fuente de verdad. No dar autoridad al texto del modelo.

- Hacer viajar un motivo tipado mínimo (admitido / denegado / ejecutado / incierto / sin ruta / sin recibo) desde Kernel/Runtime hasta la proyección del chat, cuando la correlación exista.
- Mostrar ese motivo junto a la afirmación del modelo, no solo después y condicionalmente.
- Proyectar, de forma no autoritativa, las piezas relevantes del turno: capacidades propuestas, resultado de admisión, estado de recibo. El usuario puede abrir el detalle; no tiene que ver toda la complejidad.
- Cuando el modelo afirma algo ya cubierto por un recibo anterior, enlazar visualmente a ese recibo en lugar de dejar la afirmación suelta.
- Los errores genéricos de `describeChatError` se mantienen como fallback, pero el `detail` tipado se muestra cuando existe.

La inteligencia sigue estando en las relaciones. La superficie solo deja de ocultarlas.
