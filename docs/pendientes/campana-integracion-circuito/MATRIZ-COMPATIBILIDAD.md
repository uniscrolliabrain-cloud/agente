# Matriz de compatibilidad

Freebuff frente a Muse y frente a `main`. Los hallazgos (H01…) están en la [auditoría](AUDITORIA-ESTADO-REAL.md).

**Veredictos:** *Tomar* tal cual · *Adaptar* antes de unir · *Reusar* lo que ya hay en `main` · *No traer*.

## 1. Por gate

| Gate | Pide Muse | Tiene `main` | Aporta Freebuff | Veredicto |
|---|---|---|---|---|
| 2 Identidad | Fallar si no hay empresa; identidad de servicio explícita; conservar lo antiguo como desconocido | Identidad estricta en producción; repuestos sueltos | Vista del kernel, mediateca, objetivos y bus sin repuesto | *Tomar* los tres primeros. *Adaptar* el bus (H09) |
| 3 Causa | Cadena de causa; quién propuso, aprobó y ejecutó; zona de cada persona | Eventos con causa; `zona.ts` | Causa y `approvedBy` en la decisión; zona en cuatro sitios | *Tomar* zona y `approvedBy`. *Adaptar* la causa (H07) |
| 4 SOP para Slow | Referencia con versión y huella; no proponer lo retirado; aprobación intacta | Procedimientos v2, SOP v1 vetado para Slow | Catálogo con SOP, separación en el encargo, cargador | *Adaptar*: H02, H04, H05, H06, H08 |
| 5 Recibo | Seis cosas separadas; confirmar solo con prueba; **no crear un recibo paralelo** | Reserva, clasificación y recibo de acciones | Recibo de aceptación y de efecto | *Tomar* el de aceptación más H11. *Reusar* `main` para el de efecto |
| 6 Memoria | No fusionar; mapa de quién escribe y lee; decir cuándo falta memoria | Cinco memorias, revocación, aviso `degraded` | Una prueba | *Tomar* la prueba. Falta H16 |
| 7 Bus durable | Matriz por consumidor; ACK tras procesar; retraso visible | Proyectores y recuperación | Una prueba de replay | *Tomar* la prueba. Falta casi todo el gate |
| 8 Adversarial | 12 situaciones con caídas y restauración | Pruebas sueltas | Nada propio | Por hacer |
| 9–12 | Condicionados | Piezas parciales | Fuera de su alcance | Por hacer |

**OBSERVADO.** Que Freebuff diga «Gates 2–8» describe la intención. Los gates 6, 7 y 8 no cambian código de producto: suman pruebas.

## 2. Por archivo de Freebuff

| Archivo | Cambio | ¿Choca con `main`? | Veredicto | Gate |
|---|---|---|---|---|
| `kernel/graph/views.ts` | Empresa del contexto | No | *Tomar* | INT-2 |
| `media-routes.ts` | Sin empresa, no sigue | No | *Tomar* | INT-2 |
| `engine/routes.ts` | Sin `?? owner` | No | *Tomar* | INT-2 |
| `engine/events/bus.ts` | El error del resolvedor sube | Conducta: H09 | *Adaptar* | INT-2 |
| `elia.ts`, `gift.ts`, `mail/service.ts`, `modelos-chat.ts` | Zona de la persona | No | *Tomar*; en Elia, solo la hora | INT-3 |
| `operation-proposal.ts` | `cause` opcional | Conducta: H07 | *Adaptar* | INT-3 |
| `authority/slow-proposals.ts` | Rellena y liga la causa | H07 | *Adaptar* | INT-3 |
| `authority/gate.ts` | Causa, `approvedBy`, recibo, tope 40 | H06, H08, H11 | *Adaptar*, repartido | INT-3, 4 y 5 |
| `authority/adapters.ts` | SOP en el catálogo | H02 y error callado | *Adaptar* | INT-1B y 4 |
| `cognition/v2/slow.ts`, `provider.ts` | Separa capacidades y SOP | No | *Tomar* tras INT-1B | INT-4 |
| `response-edit-admission.ts` | Solo capacidades | No | *Tomar* | INT-4 |
| `app.ts` | Conecta el catálogo | Texto limpio; `main` también lo cambió | *Tomar* con revisión | INT-4 |
| `cargar-procedimientos.ts` | Cargador | H05 | *Adaptar* | INT-4 |
| `effect-receipt.ts` | Recibo nuevo | Nombre repetido: H10 | *No traer* como contrato; aprovechar casos | INT-5 |
| `authority/operations.ts` | Guarda ese recibo | H12 | *Adaptar* | INT-5 |
| `circuito-gates.test.ts` | 12 pruebas | No | *Tomar* por partes con su gate; la del cargador y la del recibo se corrigen | Todos |
| `docs/legacy/docs/campana/*` | Su informe | No | *Tomar* sin retocar | INT-0 |

## 3. Datos que ya existen

| Dato guardado | Qué cambia | Compatibilidad exigida |
|---|---|---|
| `operation-decisions` | Campos nuevos opcionales | Se lee sin ellos y dice «sin dato» |
| `procedures` | Empresa, estado e historia en una envoltura | El registro antiguo se sigue leyendo; no se reescribe solo |
| `actions` en revisión | Huella del objetivo | Lo pendiente conserva su validez o se vuelve a pedir con un aviso claro |
| `idempotency-claims` | Nada | No se toca su forma |
| `tasks.state.operationOutcome` | Vista del efecto | Lo antiguo se muestra como «sin confirmar» |
| Eventos | Campos opcionales | No se reescriben ni se vuelven a emitir |

## 4. Diferencias entre Muse y esta campaña

| Tema | Muse | Aquí | Por qué |
|---|---|---|---|
| Primer paso | Identidad | Arreglar el repaso y el aislamiento | H01 y H02 estaban sin detectar |
| Recibo | «No paralelo si existe equivalente» | Igual, y se nombra el equivalente | H10 |
| Bus | Inventario antes, publicación después | Igual: 7A y 7B | Su orden es correcto |
| RLS | Aislamiento de empresa | No cuenta como arreglo de H02 | H03 |
| Traducción | Varios macroturnos | Un piloto y parar | Hoy no hay clientes en otro idioma: decide Alfonso |
