# Grok-02 — Recorrido chat → presentación: dónde se pierde la correlación entre lo que dice el modelo y lo que realmente pasó

**SHA:** `3b16f4b98339a55a049702fcaa89ac04701be1d2` (rama `audit/coherencia-ui-agentica-runtime-reframed`).

El marco de GPT dice correctamente que no hay que fusionar ledgers ni tratar el texto del modelo como prueba de efecto. En el código de presentación del chat eso ya está parcialmente implementado, pero de forma incompleta y opaca para el usuario. Por eso la UI sigue sintiéndose como un chat que a veces “hace cosas” y a veces miente o falla sin explicación.

## Lo que sí hay (hecho observado)

En `apps/web/src/lib/recibos.ts` y `apps/web/src/product/composition/ChatViews.tsx` + `Recibos.tsx`:

- Existe una heurística `diceHecho(texto)` que detecta cuando la respuesta del modelo afirma haber hecho algo (“Hecho”, “Ya está apuntado”, “He creado…”, “Ya lo he hecho”, etc.).
- Después de cada respuesta de assistant, si `diceHecho` es true **y** no hay recibos asociados a esa petición (`recibosTras` vacío, y la respuesta ya está “leída”), se pinta `<SinRecibo />`.
- El texto de `SinRecibo` es explícito: “Sin recibo: en esta respuesta no se ha hecho ni cambiado nada.”
- Los recibos reales se muestran en `ReciboCard` con estados tipados (`hecho`, `encargado`, `a_medias`, `no_hecho`, `no_se_sabe`, etc.) y la app a la que pertenecen.

Esto es exactamente el principio que GPT marca como seguridad: no presentar una afirmación del modelo como prueba de efecto externo. La UI ya tiene un mecanismo para contradecir al modelo cuando no hay recibo.

## Dónde se rompe la coherencia experiencial (riesgo / brecha)

1. **El aviso es post-hoc y poco visible.**  
   `SinRecibo` solo aparece si se cumplen varias condiciones (respuesta ya leída, `desde` no null, no hay recibos, etc.). Si el modelo dice “ya lo he hecho” y el usuario sigue hablando o la conversación se refresca de otra forma, el aviso puede no aparecer o aparecer tarde. No hay un estado intermedio claro de “el modelo afirma X, aún no hay evidencia”.

2. **Los fallos de chat son genéricos.**  
   `apps/web/src/lib/chat-errors.ts` → `describeChatError`:
   - Si no es historial no guardado ni cancelación del usuario, el texto es siempre “No se pudo completar el mensaje. Comprueba la conversación antes de continuar.” (o la variante de “no se pudo abrir”).
   - El `detail` (el error real) se pasa, pero no se ha visto todavía dónde se muestra de forma útil en la UI principal. El usuario ve un mensaje opaco; el sistema puede tener más información (timeout, capacidad denegada, resultado incierto, claim perdido, etc.) que no llega a la superficie.

3. **No hay pintura de las piezas Lego que se montaron.**  
   El chat muestra fuentes (`Sources`), vistas servidas (`ViewCard`), creaciones (`MadeCard`) y recibos. No muestra de forma sistemática:
   - qué capacidades o SOPs se propusieron / admitieron,
   - si Slow generó una propuesta que Kernel no admitió,
   - si hubo anticipación / LivePresenter,
   - el estado de un worker o claim cuando algo queda “en marcha”.
   
   Como resultado, la UI se siente como un chat con tarjetas ocasionales, no como una superficie de una inteligencia distribuida donde se ve qué se compuso, qué se autorizó y qué evidencia quedó.

4. **Duplicados y “lo he hecho varias veces”.**  
   Si el modelo afirma varias veces y no hay recibos, sale `SinRecibo` cada vez. Si hay recibos pero el modelo vuelve a decirlo, no hay correlación visual fuerte que diga “esto ya está en el recibo de las 10:32”. El usuario puede interpretar que el sistema está repitiendo el efecto o que el modelo está alucinando de nuevo.

## Preguntas abiertas para el siguiente paso

- ¿Dónde se llama exactamente a `describeChatError` y cómo se renderiza el `detail` en la UI del chat principal? (¿se pierde el error real?)
- Cuando una capacidad queda en `encargado` o `no_se_sabe`, ¿la UI del chat lo muestra de forma que el usuario entienda que no es un fallo definitivo ni un éxito afirmado?
- ¿Existe algún rastro de las propuestas de Slow o de las capacidades invocadas que la UI podría proyectar sin convertirse en fuente de verdad?
