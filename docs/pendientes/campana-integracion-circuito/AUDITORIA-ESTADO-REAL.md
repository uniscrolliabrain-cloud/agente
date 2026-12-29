# Auditoría del estado real

29 de diciembre de 2026. Solo lectura: no se ha cambiado código, ni datos, ni producción.

| Etiqueta | Qué quiere decir aquí |
|---|---|
| **HECHO** | Lo he ejecutado y he visto el resultado |
| **OBSERVADO** | Lo he leído en el código o en la configuración; no lo he ejecutado |
| **HIPÓTESIS** | Se deduce, pero falta probarlo |
| **PROPUESTO** | Diseño mío, sin hacer |
| **PENDIENTE** | Sin comprobar o a falta de decisión |

## 1. Qué se ha comparado

| Fuente | Commit |
|---|---|
| `main` | `e32b578a1181168db1798af4257d37a1762972cf` |
| `Muse` | `47815036329402519a450dbc0eb9ebf1989834bc` |
| Freebuff, `freebuff/c7d90ef77e6d769267260382` | `9c8893539ed2b374c9d276fa4a54b176f7289c6c` (el código está en `569627dc5`) |
| Base común Freebuff–`main` | `88526b202d88cde94f8601301d50cff7485ead35` |
| Base común Muse con los otros dos | `c1f83ba6ad96f01a51ca4f9ddb894491377882b1` |

- **HECHO.** `main` va 8 commits por delante de la base de Freebuff (el Libro y el repaso de pantallas). Freebuff tiene 2 commits propios: 22 archivos, +863/−47. Muse tiene 29, todos de documentos.
- **HECHO.** `git merge-tree` no da conflictos de texto en ninguna de las tres parejas. Que no choquen las líneas no significa que encajen: ver H06, H07 y H09.
- **OBSERVADO.** Muse guarda dos copias distintas de cada gate, en `docs/campana` y en `docs/pendientes`. Aquí se ha usado `docs/campana`, que es la indicada en el encargo.

## 2. Pruebas ejecutadas

| Qué | Dónde | Resultado |
|---|---|---|
| Bloque de 9 archivos de Freebuff | su commit | **63 pasan, 0 fallan.** Coincide con su informe; 12 son de `tests/circuito-gates.test.ts` |
| Tipos (`tsc --noEmit`) | Freebuff y la mezcla | Sin errores |
| Tipos de `apps/worker` | la mezcla | Sin errores |
| Estilo (biome), en los archivos que toca | Freebuff frente a `main` | 39 errores en ambos; 67 avisos frente a 64 |
| Aislamiento en PostgreSQL 17.12 real | Freebuff | 20 pasan. Una necesitó repetirse porque exige un nombre de base concreto |
| Empresa autónoma en PostgreSQL | Freebuff | 2 de 2 |
| Aislamiento en PostgreSQL | mezcla de `main` y Freebuff | 20 de 20 |
| Workers, recibos, lectura de negocio, recuperación de entrega y otros | la mezcla | 27 de 27 y 23 de 23. Una falló primero porque mi base pedía contraseña y la prueba entra sin ella; con esa opción pasa, igual que en `main` |
| Batería completa | la mezcla | 3.083 pruebas: **3.047 pasan, 0 fallan**, 31 saltadas y 5 marcadas como por hacer. Las de PostgreSQL se saltan ahí y casi todas se han ejecutado aparte, en estas filas |
| Copia y restauración en PostgreSQL, datos de prueba | `main` | 1 de 1 |
| Conversación completa en PostgreSQL, con modelo simulado | `main`, Freebuff y mezcla | **Falla igual en los tres**: 16 pasos bien y 1 mal (H19) |
| Sin ejecutar | — | Búsqueda con `pgvector` y las 11 pruebas `e2e-` que están vacías (H20) |
| Sondas propias (13 más barrido y RLS) | Freebuff, y `main` como control | Ver la sección 4 |

**No ejecutado:** ningún modelo, correo, WhatsApp ni proveedor real. Nada en producción. Ninguna prueba en pantalla. Tampoco se han leído datos guardados.

La mezcla es un commit local de usar y tirar: `main` más Freebuff. No se ha subido.

## 3. Estado por componente

«Montado» significa que el servidor lo arranca de verdad. «Real» significa que hay evidencia fuera de una prueba: aquí casi siempre está PENDIENTE, porque no se ha tocado producción.

| Componente | Existe | Instanciado y conectado | Montado | Guarda de verdad | Pruebas | Real | Rutas antiguas | ¿Listo para integrar? |
|---|---|---|---|---|---|---|---|---|
| Identidad de empresa: `TenantService`, `runInTenantScope`, `TenantScopedStore` | Sí | Sí | Sí | Sí, por prefijo `empresa:persona` | Sí | PENDIENTE | `?? owner` y `?? "default"` en unos 15 sitios | Sí; quedan residuos |
| Puerta de autoridad `AuthorityGate` y sus puertos | Sí | Sí | Sí | Sí | Sí | PENDIENTE | SOP v1, vetado para Slow | Falta H02 |
| Revisión humana y liberación | Sí | Sí | Sí | Sí | Sí, sin el barrido | PENDIENTE | — | **No**, hasta corregir H01 |
| Atribución y causa | Freebuff | Sí, solo Slow la rellena | En su rama | En la decisión | Sí | No | Los registros viejos no la llevan | Falta H07 |
| Catálogo de Slow con SOP | Freebuff | Sí | En su rama; **apagado** (H13) | — | Sí | No | `main` solo enseña capacidades | Faltan H02 y H06 |
| Procedimientos v2 | Sí | Sí | Sí | Sí, sin empresa ni estado dentro | Sí | PENDIENTE | SOP v1 en otra tabla | Falta H04 |
| Cargador de procedimientos | Freebuff | A mano | No | — | Sí, sobre otra partición | No | `cargar-recetas.ts`, para SOP v1 | **No** (H05) |
| Intentos y reserva: `CapabilityRunner`, `idempotency-claims` | Sí | Sí | Sí | Sí | Sí | PENDIENTE | Perfil `legacy_v1` | Sí: es la base de INT-5 |
| Recibo de aceptación | Freebuff | Sí | En su rama | En la decisión | Sí | No | — | Falta H11 |
| Recibo de efecto nuevo | Freebuff | Se escribe; **nadie lo lee** | En su rama | Dentro de la tarea | Sí | No | Ya hay otro `effectReceipt` | **No** (H10, H12) |
| Bus `EventBus` | Sí | Sí | Sí | Sí | Sí | PENDIENTE | Resolver → `owner` | Sí, con H09 |
| Proyectores `DurableProjector` | Sí | Sí, 4 consumidores | Solo para empresas con cognición | Sí | Sí, en PostgreSQL | PENDIENTE | Suscriptores solo en vivo | Falta decidir H14 y H15 |
| Memorias `FiveMemories` y `ReceiptMemoryProjector` | Sí | Sí | Sí | Sí | Sí | PENDIENTE | Memoria anterior, separada | Sí; falta H16 |
| Permisos y revocación | Sí | Sí | Sí | Sí | Sí | PENDIENTE | — | Sí; un procedimiento no se puede revocar |
| Aislamiento RLS en `records` | Sí | Solo con varias empresas compartiendo | **No en producción** | — | Sí, en PostgreSQL | No | Prefijo de clave | Es INT-9 |
| Recuperación tras caída | Sí | Sí | Sí | Sí | Sí | PENDIENTE | — | **No**, hasta corregir H01 |
| Traducción | No | — | — | — | — | — | `lang="es"` fijo | Es INT-T |

## 4. Hallazgos

### H01 · El repaso automático estropea una operación ya aprobada
**HECHO. Está en `main`; Freebuff ni lo causa ni lo arregla. Gravedad alta.**

`Store.recoverInterruptedActions` marca como «resultado incierto» toda acción en `executing` que no tenga un registro `action-dispatch` pendiente. Al aprobar una operación, `AuthorityGate` pone la revisión en `executing`, pero ese registro solo lo crea `actions.ts`. El repaso corre al arrancar los procesos y cada 60 segundos.

| Caso | Tarea | Revisión | Efectos |
|---|---|---|---|
| Se aprueba y el worker la coge | `succeeded` | `succeeded` | 1 |
| Se aprueba, pasa el repaso y la coge el worker | `failed`, `approval not valid … outcome_unknown` | `outcome_unknown` | 0 |

Mismo resultado en `main` y en Freebuff. Lo bueno: falla hacia el lado seguro, no ejecuta. Lo malo: dice «incierto» cuando no ha salido nada y el «sí» del responsable se pierde.

**Ampliado al hacer INT-1A (HECHO).** Afecta a tres casos más, todos reproducidos con prueba:
- El repaso cae mientras se ejecuta: el efecto se hace y la revisión queda «incierta».
- Un corte entre el «sí» y soltar la tarea: aprobar otra vez ya no sirve.
- El permiso de un paso dentro de una receta caduca a los cinco minutos, aunque su tarea siga esperando. Lo cierra también `ActionService.reconcileDispatchIntents`.

### H02 · Los puertos ignoran la empresa que se les pide
**HECHO. Gravedad alta; hoy no se alcanza por el camino normal.**

`resolveTarget` (procedimientos), `rules` y `trigger` reciben `tenantId`, pero leen con la empresa del ambiente. Freebuff añade otro caso, `slowTargets`.

| Petición | `main` | Freebuff |
|---|---|---|
| HTTP: B pide el procedimiento de A | `TARGET_NOT_INSTALLED` | `TARGET_NOT_INSTALLED` |
| Mismo identificador en A y en B | Cada una ejecuta el suyo | Cada una ejecuta el suyo |
| Puerto: `resolveTarget(B)` con ambiente A | **Devuelve «De A»** | **Devuelve «De A»** |
| Puerto: `slowTargets(B)` con ambiente A, modo `legacy` | Vacío | **Devuelve «De A»** |
| Puerto: `rules(B)` con ambiente A | 0 reglas | 0 reglas: se aplican las de fábrica |
| Puerta completa: contexto B, ambiente A | — | `EXECUTOR_ROLE_DENIED` |

Conclusión: **el ámbito ambiental no resuelve el problema por sí solo.** Protege mientras todas las llamadas entren con el ámbito correcto, y hoy lo hacen las que he encontrado en `app.ts` y en las rutas. Si una se equivoca, lo único que frena es la búsqueda del rol, que está ahí por otro motivo. Con el rol y el paquete de B guardados dentro de A, el catálogo de B enseñó el procedimiento de A.

### H03 · RLS no corrige H02
**HECHO.** Con PostgreSQL 17, RLS activado y un usuario restringido: sin ámbito no se ve nada y B con ambiente B no ve lo de A. Pero al pedir **B con ambiente A sale «De A»**. RLS usa el mismo ambiente que el código, así que se equivoca igual. Es una segunda barrera contra otros fallos, no un sustituto.

### H04 · Un procedimiento guardado no dice de quién es ni si está publicado
**HECHO.** `procedureSchema` no tiene empresa ni estado. Una copia de A puesta por error en B se acepta sin aviso. Guardar la versión 2 pisa la 1, que deja de poder leerse. **OBSERVADO.** Tampoco se puede retirar sin borrarlo. Las reglas y los disparadores sí llevan `tenantId`.

### H05 · El cargador mira en el sitio equivocado
**HECHO.** `scripts/cargar-procedimientos.ts` lee el paquete en la clave `A`; el servicio lo guarda en `A:A`. Contra la partición real responde `CAPABILITY_BUNDLE_REQUIRED`. Su prueba prepara el dato donde el cargador mira y por eso pasa. **OBSERVADO.** En modo `legacy`, el de producción, no hace falta ningún paquete, y aun así lo exige. `cargar-recetas.ts` y `activation.ts` tienen la misma doble clave desde antes.

### H06 · Con muchas capacidades los procedimientos desaparecen
**HECHO.** El tope es 40 y las capacidades van primero. Con 39 el procedimiento sale; con 40 no, y nadie lo avisa.

### H07 · La causa choca con lo que ya estaba en marcha
**HECHO.** La misma nota de Slow, propuesta antes sin causa y después con causa, da `OPERATION_IDEMPOTENCY_CONFLICT`. En `main` se reconoce como la misma. Afecta a lo que esté a medias el día de actualizar.

### H08 · Cambia la huella de los procedimientos pendientes de aprobar
**HECHO** el cambio de huella: añadir `version` y `name` al objetivo pasa de `e534014b6d54` a `7a521f0e1551`. **HIPÓTESIS:** las revisiones de SOP pendientes en ese momento se cerrarían como `TARGET_CHANGED`. Es seguro, pero obliga a volver a pedirlas.

### H09 · El bus estricto deja caer avisos de fondo
**HECHO.** Un aviso cuyo dueño es la propia empresa, sin ámbito y con la identidad estricta de producción: en `main` se guarda; en Freebuff, `persisted: false`. Con ámbito se guarda en los dos. **OBSERVADO.** Hay 43 llamadas a `bus.emit` en 21 archivos. **PENDIENTE:** saber cuáles corren sin ámbito. La intención de Freebuff es buena, porque no inventa empresa; falta que el aviso no se pierda.

### H10 · El recibo de efecto duplica lo que ya existe
**OBSERVADO.** Ya hay tres piezas:
- `ActionProposal.effectReceipt`, de tipo `WorkspaceExecutionEffect`: correo, calendario y Drive.
- `engine/execution/outcome.ts`: rechazado antes de salir, fallido sin efecto, aceptado, confirmado y desconocido.
- `idempotency-claims`, que `businessEffectState` ya convierte en estado legible y `effectsCensus` ya cuenta.

El nuevo usa **el mismo nombre con otra forma**, y ningún lector lo consulta.

**HECHO.** Además contesta mal en tres casos: «falló» con una prueba positiva da `confirmed`; un rechazo definitivo con prueba positiva da `confirmed`; y «aceptado» con el número del proveedor da `confirmed`. Aceptar no es confirmar: contradice el contrato de `main` y el gate 5 de Muse.

### H11 · El recibo de aceptación no sale de la decisión
**OBSERVADO.** `audit()` en `authority/adapters.ts` solo pasa cinco campos, y `receiptId` no está entre ellos. El evento `kernel.operation.decided` no lo lleva.

### H12 · Cuando algo falla o queda en duda, no hay recibo
**HECHO.** Si el paso acaba en duda, `execute` lanza el error y no guarda nada. Y un guardado interno confirmado sale con el paso `confirmed` y el recibo `unknown`, marcado como efecto externo: dos verdades sobre lo mismo.

### H13 · Slow no propone en producción
**OBSERVADO.** `COGNITION_V2_SLOW_EXECUTORS` no está puesta en ninguno de los tres procesos. Sin ella el catálogo sale vacío. Integrar el gate 4 no encenderá nada. Encenderlo es decisión de Alfonso.

### H14 · Dos clases de consumidores del bus
**OBSERVADO.** Los cuatro proyectores duraderos y las notificaciones y reacciones se recuperan. Las métricas, la auditoría y los consumidores de turno del kernel solo escuchan en vivo: lo que pase con el proceso caído no lo ven después. Puede ser aceptable; tiene que estar escrito uno a uno.

### H15 · Un evento imposible detiene la proyección de su empresa
**OBSERVADO.** Tras 5 intentos, `DurableProjector` lo aparta como `dead_letter` y no sigue con los siguientes de esa empresa. Conserva el orden. Falta una salida guiada para el operador.

### H16 · Decidir no crea recuerdo, y «se hizo» puede ser demasiado
**OBSERVADO.** `kernel.operation.decided` no genera memoria. `toldAs` cuenta `action.executed` como «se aprobó y se hizo», mientras la memoria anota que el efecto no está establecido. Con un correo aceptado por el proveedor, «se hizo» promete más de lo sabido.

### H17 · Una operación incierta no tiene salida en pantalla
**OBSERVADO.** Las acciones inciertas se resuelven en `ApprovalModal`. Las operaciones con reserva incierta solo aparecen en el censo de observación. No he encontrado pantalla para cerrarlas.

### H18 · Quedan identidades de repuesto
**OBSERVADO.** Freebuff quita las de la vista del kernel, la mediateca, los objetivos y el bus. Siguen otras en `service.ts`, `actions.ts`, `conversation.ts`, `notification-prefs.ts`, `audit-trail/service.ts` y `model.ts`. No todas son un fallo: `system` y la demostración las necesitan.

### H19 · Una prueba de la conversación completa falla en `main`
**HECHO.** `tests/transversal/conversacion-real-postgres.test.ts` falla en «cada agente tiene su chat»: pedir el cambio a otro agente llama una vez al modelo cuando no debía (27 frente a 26). Falla igual sin PostgreSQL si se hacen todos los pasos seguidos, y pasa si ese paso se prueba aparte. Depende, por tanto, de lo hablado antes. La batería normal se la salta. **PENDIENTE** la causa: puede ser la app o la propia prueba.

### H20 · Once pruebas de punta a punta están vacías
**HECHO.** En `tests/campaign-3/`, las pruebas `e2e-01` a `e2e-05` y `e2e-07` a `e2e-12` se saltan siempre. Llevan nombres importantes —fallo del kernel, aislamiento, repetición, worker interrumpido— y no comprueban nada. No cuentan como cobertura; INT-8 cubre ese hueco.

## 5. Los doce puntos pedidos

| Punto | Estado |
|---|---|
| 1. Identidad y aislamiento | Bien en las entradas, frágil por dentro: H02, H18 |
| 2. Atribución | Freebuff la añade bien. `proposedBy`, `approvedBy` y rol ejecutor quedan en la decisión. Falta H07 |
| 3. Catálogo y procedimientos v2 | H02, H04, H06, H13 |
| 4. SOP, huella, versión y capacidades | La huella se comprueba al aprobar y al liberar. Falta historia: H04, H08 |
| 5. Autorización y aprobación humana | Intacta en Freebuff: Slow siempre espera a una persona. Fallo previo: H01 |
| 6. Recibos | H10, H11, H12 |
| 7. Idempotencia y reconciliación | Fuerte en `CapabilityRunner`: reserva, relevo y nada de repetir lo dudoso. Faltan H07 y H17 |
| 8. Bus, ACK y replay | Existe. Freebuff solo añade una prueba de replay. H09, H14, H15 |
| 9. Proyectores y memorias | Existe y está montado. H16 |
| 10. Revocaciones y permisos | Memoria y miembros, sí. Procedimientos, no: H04 |
| 11. RLS | Pasa sus pruebas. Apagado en producción, y el código impide encenderlo junto con la cognición (`COGNITION_V2_SHARED_RLS_NOT_CERTIFIED`). H03 |
| 12. Caída e incertidumbre | H01 y H17. La prueba que mata un proceso existe para tareas, no para el circuito completo |

## 6. Lo de los gates 9 a 12 y la traducción

- **Empresa real (9). OBSERVADO.** Sesiones con caducidad, roles, alta y baja, y comprobación de miembro ya existen. No he encontrado un segundo factor de entrada.
- **Canales (10). OBSERVADO.** `whatsapp-outbound.ts` distingue `accepted`, `rejected`, `failed` y `outcome_unknown`. La entrada de WhatsApp se salta los avisos de entrega. El correo recibe avisos firmados de Resend: entregado, rebotado, retrasado, fallido y suprimido.
- **Dinero y legal (11). OBSERVADO.** El aviso de Stripe está firmado. «Borrar y olvidar» y el anonimizador existen. La revisión legal está PENDIENTE.
- **Operación (12). OBSERVADO.** Hay copia diaria programada, tope de uso por empresa y censo de efectos. La copia fuera del servidor espera un permiso de Alfonso. La restauración pasa con datos de prueba; no se ha restaurado una copia real.
- **Traducción. HECHO el recuento.** Ninguna biblioteca de idiomas, 305 archivos de pantalla, `lang="es"` fijo y 116 líneas con `es-ES`. Existen piezas útiles: la zona horaria por persona en `zona.ts`.
