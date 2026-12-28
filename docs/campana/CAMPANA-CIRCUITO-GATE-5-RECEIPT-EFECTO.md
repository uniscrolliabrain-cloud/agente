# Gate 5 — Receipt de efecto: separar aceptación, ejecución y prueba

Campaña: cerrar el circuito. Simulación documental en `Muse`; nada construido.
Dependencias: Gates 2–4 y base durable del Gate 7. El Gate 7 debe inventariar y habilitar el transporte durable antes de conectar estos receipts.

## Diagnóstico

La auditoría encontró `receiptId: decisionId` en la aceptación del gate y memorias con `effectConfirmation: "not_established"`. No son necesariamente errores: pueden representar correctamente que la decisión fue aceptada sin que el efecto se haya probado. El error sería interpretar el receipt de aceptación como prueba del mundo externo.

Ya existen claims/CAS, leases, dead-letter y outcomes en varios caminos SOP/conector. Antes de añadir una abstracción global, Freebuf debe mapear los receipts y outcomes reales por ejecutor y reutilizar sus contratos.

## Modelo semántico obligatorio

Mantener estados separados y enlazados:

- **Proposal:** intención sugerida por Slow/humano/sistema.
- **Decision/approval:** resolución del Kernel y, cuando corresponda, aprobación humana.
- **Execution attempt:** intento concreto del Runtime, con idempotency key y actor ejecutor.
- **Acceptance receipt:** confirma que una puerta/cola aceptó la orden; no prueba ejecución.
- **Effect receipt:** resultado del efecto, con estado `confirmed | failed | unknown | not_applicable`.
- **Consumption/projection receipt:** acredita que un consumidor durable procesó el evento; no acredita el efecto externo.

Cada receipt referencia IDs inmutables anteriores, tenant y causa; conserva timestamps y versión de contrato. No se reutiliza `decisionId` como si fuera un ID de receipt distinto.

## Contrato de efecto

1. `confirmed` exige evidencia positiva verificable del ejecutor/proveedor (ID externo, versión/ETag posterior, confirmación de entrega, resultado firmado o lectura posterior consistente). La evidencia incluye tipo, origen, referencia, instante y método de verificación.
2. `failed` requiere resultado terminal verificable; un timeout no demuestra fallo.
3. `unknown` es obligatorio ante timeout, desconexión o caída entre efecto y persistencia del receipt. Nunca se convierte en éxito por ausencia de error.
4. `not_applicable` se reserva para operaciones sin efecto externo (p. ej. preparar borrador), no para esconder falta de instrumentación.
5. No reintentar un efecto externo incierto a ciegas. Solo reintento con idempotencia documentada o reconciliación que demuestre que no ocurrió.
6. La memoria conserva `not_established` en hechos históricos sin prueba. No se reescriben como confirmados retroactivamente.

## Qué terminar y qué recablear

- Reutilizar el outcome del worker/conector y los receipts ya existentes; añadir correlación explícita con decisión/ejecución solo donde falte.
- Publicar el receipt por el sink durable existente del Gate 7, con clave idempotente por intento/efecto.
- Proyectar a memoria solo después de validar receipt, causa, visibilidad y evidencia.
- Crear una bandeja de incertidumbre que muestre propietario, operación, última evidencia y próximo paso permitido. No crear un reconciliador universal todavía: cada proveedor necesita contrato propio y el diseño global queda como diagnóstico si requiere intervención grande.

## Puertas de aceptación

- Aceptación sin efecto queda visible como aceptación, no como éxito.
- Timeout tras una posible escritura produce `unknown`, no `failed` ni `confirmed`.
- Caída después del efecto y antes del receipt no genera segundo efecto automático; se reconcilia o permanece unknown.
- Confirmed sin evidencia positiva es rechazado por schema y por runtime.
- Pregunta “¿se hizo?” responde desde el receipt de efecto y su evidencia, no desde una memoria generativa.
- Un borrador preparado puede ser `not_applicable`; no se presenta como enviado.
- Todos los estados conservan causa, actor, tenant y correlation ID.

## No hacer

No crear un receipt paralelo si el ejecutor ya tiene uno equivalente; no afirmar exactly-once externo; no convertir logs en prueba; no reintentar unknown automáticamente; no elevar memorias antiguas a confirmadas.

**Cierre:** cada intento termina en efecto probado, fallo terminal o incertidumbre explícita y recuperable.
