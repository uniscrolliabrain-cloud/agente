# El `detail` del error de chat sí se muestra, pero es texto libre

## Por dónde pasa

1. `useChat.ts` captura el error del stream:
   - `RUN_ERROR` → `runErrorMessage = String(event.message ?? "Error del modelo")`
   - catch del stream → `setError(err instanceof Error ? err.message : "Error en el stream")`
   - fallo de guardado → `setError(HISTORY_NOT_SAVED)`
   - cancelación → `setError(CANCELLED_BY_USER)`

2. `ChatErrorNotice.tsx` llama a `describeChatError(error, blocked)`.

3. El componente renderiza:
   ```tsx
   {text}
   {detail && <details className="chat-error-detail"><summary>{txt("Ver motivo")}</summary>{detail}</details>}
   ```

El `detail` **sí llega** a la UI, dentro de un `<details>` colapsado.

## Qué está mal hecho

- El `error` que llega es un string libre (`event.message` o `err.message`). No es un código tipado (`SOP_GOVERNED_ADAPTER_REQUIRED`, `SOP_CAPABILITY_UNAVAILABLE`, etc.).
- `describeChatError` solo especializa dos casos (`HISTORY_NOT_SAVED` y `CANCELLED_BY_USER`). Todo lo demás se convierte en el texto genérico “No se pudo completar el mensaje…” y el string original va al `detail`.
- El usuario tiene que abrir “Ver motivo” para ver algo. No hay clasificación visual de si fue denegación de autoridad, falta de ruta, resultado incierto o error de modelo.
- Un rechazo de Kernel o de `sop-executor.ts` (`SOP_GOVERNED_ADAPTER_REQUIRED`) puede llegar como texto de excepción y quedar escondido en el `<details>`.

## Consecuencia

La correlación existe en el servidor (código de error tipado) pero se pierde al convertirse en string libre antes de llegar a la superficie. La UI puede mostrar el motivo, pero no lo interpreta ni lo relaciona con el resto de la inteligencia distribuida (propuesta, admisión, recibo).

## Cómo lo solucionaría

- Propagar un código tipado mínimo (o un objeto `{ code, message }`) desde el servidor hasta `useChat` cuando el error sea de autoridad, ruta o resultado incierto.
- En `describeChatError` / `ChatErrorNotice`, mapear esos códigos a textos claros y a un estado visual (denegado, sin ruta, incierto, error de modelo).
- Mantener el `<details>` para el detalle técnico, pero no esconder el motivo principal.
- No convertir el error en autoridad: sigue siendo información de presentación.
