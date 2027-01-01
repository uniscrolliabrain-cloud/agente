# Patrón sistémico: la afirmación del modelo y el recibo se relacionan tarde y de forma condicional

## Por qué este patrón importa

La inteligencia distribuida necesita que lo que el modelo dice y lo que el sistema sabe (recibo) se relacionen de forma visible. Hoy la relación existe, pero es post-hoc, condicional y no cubre todos los casos. Arreglarlo una vez mejora la correlación en el chat y en cualquier otra superficie que muestre afirmaciones de efecto.

## Cómo está hecho hoy

`apps/web/src/lib/recibos.ts`:

- `diceHecho(texto)`: heurística de regex que decide si el texto afirma haber hecho algo.
- `recibosTras(...)`: filtra recibos que pertenecen al mensaje de usuario anterior.

En `ChatViews.tsx`:
- Si `diceHecho` es true y no hay recibos para esa petición → `<SinRecibo />`.
- Si hay recibos → `ReciboCard`.

La contradicción al modelo solo se muestra cuando se cumplen varias condiciones (respuesta ya leída, `desde` no null, etc.). No hay estado intermedio visible de “el modelo afirma X, aún no hay evidencia” o “propuesto pero no admitido”.

## Qué se pierde

- Si el modelo dice “ya lo he hecho” y ya hay un recibo anterior, no hay vínculo visual fuerte. El usuario puede interpretar que se está repitiendo el efecto o que el modelo alucina otra vez.
- Un rechazo de Kernel o un resultado `no_se_sabe` no se proyecta de forma sistemática junto a la afirmación.
- La UI no muestra de forma sistemática las piezas Lego del turno (capacidades propuestas, resultado de admisión, estado de recibo). La inteligencia existe en esas relaciones, pero la superficie no las hace visibles.

## Consecuencia

La relación entre afirmación y evidencia se rompe en varios puntos. El usuario ve o una afirmación suelta o un aviso genérico de falta de recibo, pero no la correlación completa.

## Cómo lo solucionaría (una vez)

- Cuando el modelo afirma algo ya cubierto por un recibo anterior, enlazar visualmente a ese recibo en lugar de dejar la afirmación suelta.
- Proyectar, de forma no autoritativa, un motivo tipado mínimo (admitido / denegado / ejecutado / incierto / sin recibo) junto a la afirmación cuando la correlación exista.
- Mantener `SinRecibo` como aviso, pero no como única señal. El usuario puede abrir el detalle; no tiene que ver toda la complejidad.
- No fusionar ledgers. No convertir la UI en fuente de verdad.

Con esto se mejora la correlación en el chat sin romper la arquitectura distribuida.
