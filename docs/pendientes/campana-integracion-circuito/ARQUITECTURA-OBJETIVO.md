# Arquitectura objetivo

Todo esto es **PROPUESTO**. No añade ningún motor: une los que hay.

> Slow propone. El Kernel autoriza. El Runtime ejecuta. Fast comunica.

## 1. El recorrido

```mermaid
flowchart TD
  P[Persona habla] --> F[Fast contesta]
  P --> S[Slow prepara una propuesta]
  S --> G{Kernel: AuthorityGate}
  G -->|no| X[Denegada, con motivo]
  G -->|necesita un sí| H[Persona aprueba]
  H --> G
  G -->|autorizada| W[Runtime: TaskWorker y CapabilityRunner]
  W --> R[Reserva del intento: idempotency-claims]
  R --> E[Efecto]
  E --> B[Bus de eventos]
  B --> D[Proyectores]
  D --> M[Memorias y pantallas]
  M --> F
```

## 2. Qué pieza manda en cada cosa

| Pregunta | Fuente única | Lo demás |
|---|---|---|
| ¿De qué empresa es? | El contexto de la petición, comprobado con el ámbito | El ambiente ayuda, no decide |
| ¿Qué se puede proponer? | Contratos de capacidad y procedimientos publicados | Catálogo, que es una vista |
| ¿Se permite? | `AuthorityGate` y su decisión guardada | Ni avatares ni modelos autorizan |
| ¿Se intentó? | `idempotency-claims` | La tarea cuenta su avance |
| ¿Ocurrió? | Reserva más evidencia del proveedor | Recibo visible, que es una vista |
| ¿Quién se enteró? | Posición de cada consumidor | — |
| ¿Qué se recuerda? | `FiveMemories`, con su origen | Nunca sirve de autorización |

## 3. Tres recibos que no se mezclan

| Recibo | Dice | No dice |
|---|---|---|
| Aceptación | El Kernel lo admitió | Que se hiciera |
| Efecto | Qué se sabe de lo que pasó fuera | Que alguien se enterara |
| Consumo | Este consumidor procesó este evento | Que el efecto sea cierto |

### Estados del efecto

Se parte de `businessEffectState` y de `outcome.ts`. No se guarda otra copia de la verdad: se calcula al leer.

| Lo que hay guardado | Estado | Frase de Fast |
|---|---|---|
| Sin reserva y con decisión aceptada | Pendiente | «Está aprobado, aún no ha empezado» |
| `claimed` | En marcha | «Lo estoy haciendo» |
| `done` y `confirmed` | Confirmado | «Hecho» |
| `accepted` | Aceptado, sin confirmar | «Enviado; no sé aún si ha llegado» |
| `failed` con ausencia declarada de efecto | No se hizo | «No se ha hecho» |
| Cualquier otra cosa, o pruebas que se contradicen | Incierto | «No sé si se hizo. Hay que mirarlo» |

Dos marcas aparte: si el efecto es **interno o externo**, y si solo era un borrador.

## 4. Empresa explícita en cada puerto

1. Cada función que recibe `tenantId` comprueba que coincide con el ámbito. Si falta o no coincide, se para con `TENANT_SCOPE_MISMATCH`.
2. Lo leído se comprueba después: la empresa del registro tiene que ser la pedida.
3. Un error de lectura no se convierte en «no hay nada».
4. RLS queda como otra barrera, no como la única.

La comprobación vive en un solo sitio, dentro de `createGatePorts`. No hace falta cambiar todo el almacén.

## 5. Procedimientos con historia

El contrato `procedureSchema` no cambia, para no alterar huellas. Lo nuevo va en una envoltura en el mismo almacén:

| Campo | Para qué |
|---|---|
| `tenantId` | De quién es |
| `state`: `draft`, `published`, `revoked` | Si se puede proponer |
| `digest`, `version` | Qué se aprobó exactamente |
| `publishedBy`, `publishedAt`, `revokedAt` | Quién y cuándo |
| `procedure` | El contenido, igual que hoy |

- Cada versión se guarda aparte y no se pisa. Un puntero dice cuál está vigente.
- Slow solo ve la vigente. Lo que ya estaba aprobado termina con su versión, salvo que se haya retirado.
- Los registros antiguos siguen leyéndose para ejecutarse. A Slow no se le ofrecen hasta publicarlos.
- Publicar es un acto de una persona autorizada.

## 6. Bus: quién puede perderse algo y quién no

| Clase | Ejemplos | Regla |
|---|---|---|
| Duradero | Cognición, recibos, memoria de recibos, recuperación de entregas | Confirma después de procesar; se reanuda; su retraso se ve |
| Recuperable | Notificaciones, reacciones | Se repasan desde su posición |
| Solo en vivo | Métricas, avisos de pantalla | Se acepta la pérdida **por escrito** |

Un aviso sin empresa conocida no se atribuye a nadie ni se tira: queda en una bandeja de la instalación con lo mínimo —tipo, momento y origen—, sin contenido. Se usa el mismo almacén.

No se promete «una sola vez» en todo el sistema. Se promete: reserva única por operación, repetición segura al consumir, y duda visible cuando el proveedor no aclara.

## 7. Lo que no cambia

- La autoridad del Kernel y la aprobación humana de todo lo que propone Slow.
- Los avatares no reciben claves, herramientas ni permisos directos.
- Las memorias de Elia, Agntia Code y Gonzo siguen separadas.
- Las rutas antiguas siguen hasta demostrar que nadie las usa, y retirarlas es otra decisión.
- La identidad de Elia y el diseño de las pantallas.

## 8. Lo que se descarta

| Idea | Motivo |
|---|---|
| Traer `effect-receipt.ts` como contrato nuevo | Sería un segundo recibo con el mismo nombre |
| Encender RLS para tapar H02 | No lo tapa: H03 |
| Pasar todos los consumidores a duraderos | Muchos son métricas; más coste sin valor |
| Unir la rama de Freebuff de una vez | Mezcla lo sano con lo que hay que corregir |
| Un almacén nuevo para las cosas inciertas | `idempotency-claims` ya las tiene |
