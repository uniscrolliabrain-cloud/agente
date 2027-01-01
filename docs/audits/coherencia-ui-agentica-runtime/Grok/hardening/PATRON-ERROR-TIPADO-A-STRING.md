# Patrón sistémico: el error tipado se convierte en string libre antes de llegar a la superficie

## Por qué este patrón importa más que un bug concreto

Aparece en varias fronteras a la vez (admisión de SOP, ejecutor, chat, censo). Arreglarlo una vez mejora la correlación en todos esos puntos. No requiere cientos de intervenciones.

## Cómo está hecho hoy

`packages/domain/src/errors.ts`:

```ts
export class AppError extends Error {
  constructor(
    message: string,
    public readonly status: 400 | 401 | … = 400,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
  }
}
```

No hay un campo `code` obligatorio. El código tipado (`SOP_GOVERNED_ADAPTER_REQUIRED`, `SOP_CAPABILITY_UNAVAILABLE`, etc.) se pone por convención dentro del `message`.

Cuando el error viaja:
- En el servidor se lanza como `AppError("SOP_GOVERNED_ADAPTER_REQUIRED", 409)`.
- Al serializarse o al capturarse en el stream se convierte en `String(event.message)` o `err.message`.
- En `useChat.ts` llega como string libre.
- `describeChatError` solo especializa dos casos. El resto va al `<details>` colapsado.

## Dónde se ve el mismo patrón

| Frontera | Qué se pierde |
|----------|----------------|
| SOP admisión → ejecutor | El rechazo tipado llega tarde y como string |
| Ejecutor → chat | `SOP_GOVERNED_ADAPTER_REQUIRED` se esconde en "Ver motivo" |
| Censo → planner | `executor: true` no distingue "ruta especial" de "ejecutable ahora" |
| Chat error | No hay estado visual (denegado / sin ruta / incierto) |

## Qué está mal hecho

El tipo existe en el servidor pero no sobrevive a la frontera. La inteligencia distribuida necesita que las piezas se relacionen: el motivo tipado es parte de esa relación. Al aplastarlo a string, la superficie no puede interpretar ni correlacionar.

## Cómo lo solucionaría (una vez, para todas las fronteras)

1. Añadir un campo `code` opcional pero estable a `AppError` (o un helper que lo extraiga del message cuando sea un identificador conocido).
2. En el stream de chat (`RUN_ERROR` o catch), propagar `{ code, message }` en lugar de solo el string cuando el origen sea `AppError`.
3. En `describeChatError` / `ChatErrorNotice`, mapear los códigos conocidos a texto claro y a un estado visual.
4. Mantener el `<details>` para el detalle técnico.
5. No convertir el código en autoridad. Sigue siendo información de presentación.

Con esto se cubren a la vez el SOP que falla tarde, el error de chat opaco y cualquier otro rechazo tipado que hoy se pierde.

## Por qué no auditar path por path

El código es grande porque es una inteligencia distribuida. Las relaciones importan más que las líneas. Buscar patrones que cruzan fronteras (como este) permite mejorar la coherencia con pocas intervenciones en lugar de cientos de parches locales.
