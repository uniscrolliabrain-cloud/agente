# MT48 — Recibos verificables
Base aa1e398e05b6692b6e7fb831bc22a67286044891.
Inspeccionados BusinessReceiptReader, businessEffectState, execution/outcome.ts, effectsCensus, RuntimeOutcomeProjector, domain/outcome y ReceiptCard.
## Hallazgos
- La taxonomía canónica distingue aceptación, confirmación por adaptador, incertidumbre y ausencia de efecto declarada. No equivale al logro empresarial.
- BusinessReceiptReader ya verifica autorización, operación, propietario, revisión por digest y revocación en claims privados. readTurn enlaza origen humano exacto. No ofrece evidencia externa vinculada en el DTO.
- RuntimeOutcomeProjector valida un recibo persistido de Slow y lo convierte en hecho de ámbito slow_cognition_job; no reutilizar como prueba de efecto externo.
- effectsCensus consulta hasta 2000 claims y muestra hasta 50 pendientes. No acredita totales globales. La UI anterior imprime estados técnicos.
## Entrega
Proyección de agregados con etiquetas humanas, comprobación de sumas y límite, separación de estados desconocidos. Integrada en lente Efectos. Sin nueva autoridad, almacenamiento, endpoint ni reintentos. Sigue tras piloto. Pruebas escritas no ejecutadas.
## Cierre backend
Extender el circuito canónico de recibos solo cuando el adaptador pueda aportar evidencia verificable: referencia exacta a operación, paso, intento/fence, proveedor, revisión, observación temporal, estado, digest y procedencia. Reusar verificación existente, scope y revocación; no equiparar una referencia cualquiera con evidencia válida. Separar confirmación técnica de logro de objetivo. En conciliación usar lectura autorizada, nunca reenviar por incertidumbre. No declarar éxito por tarea finalizada, LLM o ausencia de error. Revisar permisos y redacción antes de servir evidencia; no exponer payloads privados, tokens ni IDs internos innecesarios. Tests de replay, evidencia cruzada, revocación, tenant, intentos contradictorios, aceptación sin entrega, efecto externo confirmado y objetivo no logrado. Mantener sin conexión las operaciones que carecen de evidencia.
