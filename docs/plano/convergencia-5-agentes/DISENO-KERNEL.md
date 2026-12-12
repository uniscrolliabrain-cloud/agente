# Kernel mínimo · diseño definitivo

> 2026-12-11 · Autor: supervisor · Sustituye en lo estructural a
> [DISENO-NUCLEO-AUTORIDAD](DISENO-NUCLEO-AUTORIDAD.md) (cuyo detalle de puerta, revisión
> y pruebas sigue valiendo) y usa [DISENO-ORIGENES-Y-DISPARADORES](DISENO-ORIGENES-Y-DISPARADORES.md).
> Mandato del founder: **simple, ultra eficaz, ampliable sin cambiar código y sin ningún
> dominio ni ontología de clientes dentro.**

## 1. Qué es el kernel

Cuatro verbos, nada más: **admitir → autorizar → ejecutar → registrar**.

```
propuesta (C4) ─► PUERTA ─► tarea durable ─► RUNNER ─► recibo
                    │  ▲                       │
                 POLÍTICA   REVISIÓN       REGISTRO de contratos
                 (datos)    humana         (paquetes publicados)
```

El kernel **no sabe** qué es un email, una factura, un lead, Odoo, LAIA ni Google. Sabe de
contratos, empresas, actores, políticas, revisiones, tareas, claims y recibos.

## 2. Las seis piezas

| # | Pieza | Responsabilidad única | Base existente |
| --- | --- | --- | --- |
| 1 | **Contratos** | Esquemas versionados: capacidad, propuesta, decisión, procedimiento, regla, disparador | `capability.ts`, `operation-proposal.ts`, `capability-package.ts` |
| 2 | **Registro** | Contratos instalados desde paquetes fijados + bundle publicado por empresa | `capabilities/registry.ts`, `package-loader.ts` |
| 3 | **Política** | Reglas como datos → `allow` \| `review` \| `deny` | `authz/pdp.ts` (añadir `review`) |
| 4 | **Puerta** | `authorize` y `decide` (C5) | nuevo `engine/authority/gate.ts` |
| 5 | **Runner** | Claim, revalidación, binding, ejecución, outcome, recibo | `capability-runner.ts` (sin cambios de reglas) |
| 6 | **Intérprete de procedimientos** | Ejecuta un SOP como lista de pasos `capabilityId` | lo genérico de `sop-executor.ts` + `sop-fence.ts` |

Presupuesto: piezas 3, 4 y 6 nuevas o extraídas, **≤ 300 líneas por fichero y ≤ 1.200 en
total**. El runner y el registro se reutilizan tal cual.

## 3. Ampliable sin cambiar código

| Quiero… | Se hace con | Código nuevo |
| --- | --- | --- |
| una capacidad nueva | instalar un paquete C8 (fijado en configuración) y publicarlo en el bundle de la empresa | no (el paquete trae su ejecutor) |
| un proceso nuevo | un procedimiento (datos): pasos `capabilityId` + plantilla de entrada | no |
| dar más autonomía a un empleado digital | una regla de política | no |
| un disparador nuevo (cron, webhook, evento) | un registro de disparador | no |
| conectar un proveedor para una empresa | una conexión (§ orígenes) | no |
| un tipo de ejecutor nuevo (p. ej. MCP) | un adaptador de ejecutor | **sí, una vez** |

### Contratos genéricos nuevos o ampliados

- **Procedimiento v2** (SOP genérico): `{id, version, steps:[{id, capabilityId,
  input: plantilla, when?: expresión, required}], trigger?}`. Sin lista fija de
  herramientas: un paso vale si su `capabilityId` está en el bundle publicado. La plantilla
  y `when` usan el `interpolate` que ya existe (referencias a entrada y salidas previas),
  sin código ejecutable.
- **Regla de política**: `{subject (rol, tipo de actor, proponente), target (capabilityId
  | tag | riesgo | tipo de efecto), effect: allow|review|deny, scope: empresa}`. Orden:
  `deny` gana, después `review`, después `allow`; sin regla, `deny`.
- **Propuesta C4 v2**: añade proponente `system` (cron, webhook, evento). Aditivo.
- **Disparador**: `{id, source (cron|webhook|event), match, target, inputTemplate,
  principal}`. El principal es **F2**; sin él, solo lecturas.

## 4. Dónde va el dominio: paquetes

Todo lo concreto sale del kernel a **paquetes C8**, sin reescribirlo:

| Paquete | Qué lleva | De dónde sale |
| --- | --- | --- |
| `@agntia/base` | las 17 herramientas actuales (leer espacio, PDF, web, `llm_generate`, `computer_command`, `code_run`…) como contratos + ejecutores | se **mueven** los `case` de `sop-executor.ts` y `tool-executors.ts` |
| `@agntia/google` | email, calendario, Drive con `requiresApproval` | se mueve lo específico de `actions.ts` |
| `@agntia/whatsapp` | envío y respuestas | `whatsapp-outbound.ts` |
| Repos hijos | gestoría, iamotion, ciberseguridad, webstudio, clientes | sus candidatos C8 |

`actions.ts` queda como **almacén genérico de revisiones** (A06). Las personas (LAIA,
Juan…), ontologías y definiciones de empresa son **datos de la empresa** (C9), nunca del
kernel.

**Garantía automática** (regla nueva en `tests/arquitectura`): los ficheros del kernel no
pueden importar de `clientes/`, `personas`, `integrations` ni paquetes concretos, ni
contener vocabulario de proveedores o clientes. Su lista permitida empieza vacía y solo
puede quedarse así.

## 5. Ultra eficaz

- **Una decisión = una transacción**: propuesta + decisión + (tarea o revisión) se
  escriben juntas.
- **Una lectura del bundle por decisión** (instantánea fijada por digest); el runner solo
  revalida el digest en el efecto.
- **Cero LLM en el kernel.** `llm_generate` es una capacidad más del paquete base, con
  presupuesto.
- **Un solo camino**: no hay ruta "legacy" dentro del kernel nuevo. Lo antiguo sigue vivo
  fuera, detrás de la configuración actual, hasta demostrar equivalencia (A10/A22).

## 6. Sin perder nada

1. Mover, no reescribir: cada `case` pasa a su ejecutor con el mismo código y sus tests.
2. `sop.ts` v1 se sigue aceptando: un SOP v1 se convierte a v2 (`tool` → `capabilityId`
   del paquete base) al cargarlo. Los 35 SOPs de las tres empresas deben dar el mismo
   resultado por las dos vías (test de equivalencia).
3. Google sigue igual: tests que fijan su comportamiento actual antes de moverlo.
4. `test:capacidades` verde antes y después de cada paso.

## 7. Macroturnos (AG1, en este orden)

| # | Entrega | Hecho cuando |
| --- | --- | --- |
| K1 | Contratos v2 (procedimiento, regla, disparador, C4 `system`) + regla de arquitectura "kernel sin dominio" | tests de contrato y arquitectura verdes |
| K2 | Política como datos con efecto `review` | denegar por defecto, `deny` gana, `review` gana a `allow` |
| K3 | Puerta `authorize`/`decide` sobre revisiones genéricas | pruebas 1–6 del diseño del núcleo |
| K4 | Paquete `@agntia/base` (mover las 17) + intérprete de procedimientos | 35 SOPs equivalentes por las dos vías |
| K5 | Paquete `@agntia/google` + `actions.ts` genérico | Google sin cambios; una capacidad no Google con revisión |
| K6 | Circuito completo en las tres empresas | turno → Slow → propuesta → revisión → procedimiento → recibo → memoria → Fast |

K1–K3 no dependen de nadie. AG3 instala paquetes de los hijos tras K4. AG2 conecta Slow tras
K3. AG4 conecta la agenda tras K1 y F2. AG5 pinta revisión y botones tras K3.

## 8. Después: jardinería

Con K6 verde y certificado, la jardinería limpia `main`:

- **Archivar** toda la documentación actual en `docs/archivo/` (queda en el historial y en
  una rama de archivo; nada se borra).
- **Doce documentos nuevos**, cortos y vigentes:

| # | Documento | Contenido |
| --- | --- | --- |
| 1 | `README.md` | qué es AgntiaPro y cómo arrancarlo |
| 2 | `CONCEPTO.md` | Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica |
| 3 | `ARQUITECTURA.md` | capas, carpetas y flujo de una petición |
| 4 | `KERNEL.md` | las seis piezas y cómo ampliarlas sin código |
| 5 | `CONTRATOS.md` | C1–C11 en una tabla, con su fichero |
| 6 | `CAPACIDADES.md` | paquetes, instalación, publicación, conexiones |
| 7 | `EMPRESAS.md` | definición de empresa, empleados digitales, agenda |
| 8 | `COGNICION.md` | Fast, Slow, memoria, atención, conocimiento |
| 9 | `SUPERFICIES.md` | web, voz y avatar, Agntia Code, canales |
| 10 | `SEGURIDAD.md` | multiempresa, RLS, permisos, secretos, revisiones |
| 11 | `OPERACION.md` | CI, despliegue, entornos, recuperación |
| 12 | `AGENTS.md` | reglas para quien toque el código (humano o agente) |

## 9. Decisiones del founder

F2 (principal de disparadores), F10 (autonomía de Slow), F11 (Composio y UE), F12 (primeras
capacidades a activar). El kernel funciona sin ellas: lo que no está decidido se deniega.

## 10. Estado de la implementación (rama `plano/kernel-minimo`)

| Pieza | Fichero | Estado |
| --- | --- | --- |
| Contratos v2: procedimiento, regla, disparador; C4 con proponente `system` y `executorRoleId` | `packages/domain/src/kernel-contracts.ts`, `operation-proposal.ts` | hecho |
| Política como datos (`allow`/`review`/`deny`, `deny` por defecto) y política por defecto F10 | `engine/authority/policy.ts`, `defaults.ts` | hecho |
| Puerta `authorize`/`decide` (C5): idempotencia, objetivo fijado por digest, rol ejecutor, revisión con hash, revalidación al aprobar | `engine/authority/gate.ts` | hecho |
| Adaptadores a lo existente y rutas `POST /api/operations`, `POST /api/operations/reviews/:id/decide` | `engine/authority/adapters.ts`, `routes.ts`, montaje en `app.ts` | hecho |
| Tarea durable `operation` en el TaskWorker de siempre y ejecutor por el runner gobernado | `engine/authority/operations.ts`, `service.ts` | hecho |
| Intérprete de procedimientos v2 (plantillas solo de datos, `when`, opcionales, incierto nunca omitido) | `engine/authority/procedure.ts` | hecho |
| Procesos como datos: procedimiento v2 guardado en `procedures` y ejecutado sin código | adaptadores + intérprete | hecho (pasos con aprobación propia: aún denegados) |
| Instalación de paquetes C8 en el mismo registro y runner | `engine/capabilities/package-tools.ts`, `service.toolExecutors` | hecho |
| Lectura sin claim con valor (`readWithResult`) | `capability-runner.ts` | hecho |
| Enganche de Slow (A04): borrador → C4 por la puerta | `engine/authority/slow-proposals.ts` | hecho; falta que AG2 lo llame |
| Regla de arquitectura "kernel sin dominio" | `tests/arquitectura/reglas.test.ts` regla 8 | hecho |
| Paquete base con las 17 herramientas y equivalencia de los 35 SOPs v1 | — | pendiente |
| Google como paquete y `actions.ts` sin proveedor fijo | — | pendiente (la revisión genérica ya funciona para paquetes) |
| Disparadores ejecutándose (cron/webhook → C4 `system`) | contrato y puerta listos | pendiente de F2 |

Pruebas: `tests/kernel/gate.test.ts` (política, intérprete, puerta), `tests/kernel/slow.test.ts`
y `tests/kernel/circuit.test.ts` (app real: humano → puerta → tarea → runner → recibo;
revisión con hash; proceso v2 de dos pasos).

## 11. Dirección axiomática (founder, rama `nucleo-del-kernel`)

El kernel sigue la primitiva del founder sin fijar axiomas que aún no están aprobados:

| Principio | Cómo lo aplica el kernel hoy |
| --- | --- |
| **1 · Totalidad** | Cada operación es un todo con identidad propia: una propuesta, una clave, una decisión, un recibo. |
| **2 / 3 · Polaridad** | Toda decisión se resuelve en uno de dos polos: permitir o denegar. `review` no es un tercer polo, es conocimiento indeterminado que resuelve un humano. |
| **Recursividad** | Un proceso es un todo de pasos y cada paso es a su vez un todo: se autoriza, ejecuta y recibe por separado. |
| **Relatividad** | El mismo objetivo vale distinto según quién propone, con qué rol, riesgo y efectos: lo dicen las reglas, no el código. |
| **Transformación y feedback** | Cada efecto deja recibo; el recibo vuelve a la memoria (A03) y alimenta el siguiente ciclo. |

Las nueve preguntas candidatas (identidad, existencia, evidencia, intención, autoridad,
coherencia, viabilidad, transformación, feedback) y los 18 axiomas siguen abiertos. Cuando el
founder los formule, entrarán como **datos** (reglas y contratos) sobre esta base, sin cambiar
su código.
