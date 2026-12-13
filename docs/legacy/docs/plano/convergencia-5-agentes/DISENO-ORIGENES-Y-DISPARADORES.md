# Diseño · Orígenes de capacidades, datos y disparadores

> 2026-12-11 · Autor: supervisor · Complementa
> [DISENO-NUCLEO-AUTORIDAD](DISENO-NUCLEO-AUTORIDAD.md). Basado en la lectura (solo
> lectura, sin escribir en ellos) de los commits recientes de `agntia-gestoria`,
> `agntia-clientes`, `agntia-iamotion`, `agntia-ciberseguridad` y `agntia-webstudio`.
> Responde a: ¿cómo entran en el núcleo las tareas que lanza el usuario, los datos de la
> empresa, las APIs, los SDK y Composio?

## 1. Lo que hay en los repos hijos (10–11 dic.)

| Repo (rama) | Qué ofrece | Cómo se ejecuta | Estado |
| --- | --- | --- | --- |
| `agntia-gestoria` (`campaign/gestoria-capability-convergence`) | 10 lecturas fiscales/Odoo + 7 escrituras: borradores de factura, asiento, preparación fiscal, clasificación, captura de documentos, importación Odoo | **Servicio remoto** (Python + Odoo). El paquete C8 llama por HTTP firmado (HMAC con tenant, actor, ruta y hash) con un *binding* por empresa que pone el host | Candidato C8 con consumidor sintético; todas las escrituras `requiresApproval`, riesgo alto; Odoo real `NOT_VERIFIED` |
| `agntia-clientes` (`campaign/captacion-prod`) | CRM de captación: lead, consentimiento por canal, pipeline, oferta, secuencia de auditoría gratuita | **Servicio propio** con Postgres y RLS, outbox de eventos `clientes.lead.*` sin datos personales, **webhooks** `/webhooks/:connectionId` con firma | Vertical MT01–MT09; aún **sin paquete C8**; nada se envía (`effect: "none"`) |
| `agntia-iamotion` (`TYPO-MOTION`) | 3 capacidades puras: compilar guion de conversación, plan de conversación y coreografía espacial | **En proceso**, deterministas, sin efectos ni red | Candidato C8 verificado con el validador real del padre; no registrado |
| `agntia-ciberseguridad` (`campaign/capability-export-c8`) | Escaneos, informes, revisiones y retests | **SDK** propio (dos versiones probadas) + servicio; grants por recurso; trabajos que pueden quedar `reconciliation_required` | Candidato C8, 7/7 workflows de CI verdes; ya hay un tarball instalado en el padre (`vendor/`) |
| `agntia-webstudio` (`campaign/webstudio-vertical-mvp`) | 7 paquetes con `capability.json` (ingesta de negocio, brief, diseño, estilo…) + especialización de Agntia Code | En proceso; algunas piezas sobre Agntia Code | Candidatos; "no C8 admitido" todavía |

**Composio no existe en ningún repo.** Solo aparece como plan ("matriz
Composio/MCP/API directa por capacidad", traspaso del 3 de diciembre). El plano ya lo
recoge como cuarto origen de capacidades (00 §3, capa 2).

## 2. Cuatro formas de ejecutar, un solo contrato

Todas entran igual: contrato en el registro → bundle de la empresa → puerta → runner.
Lo que cambia es el ejecutor que hay detrás de cada `CapabilityExecutor` (C8):

| Forma | Ejemplo | Qué necesita del host |
| --- | --- | --- |
| **Pura en proceso** | iamotion, partes de webstudio | Nada. Entrada y salida acotadas |
| **SDK** | ciberseguridad | Grant por recurso y empresa |
| **Servicio remoto propio** | gestoría, clientes | *Binding* por empresa: URL, token, clave de firma |
| **Conector externo** | Google y WhatsApp hoy; Composio, MCP o API directa mañana | Conexión OAuth/clave por empresa, con generación y revocación |

Las tres últimas comparten una necesidad que **hoy no está resuelta de forma general**:
de dónde sale la credencial de cada empresa para cada proveedor.

## 3. Pieza que falta: conexiones de empresa

Hoy el padre tiene cifrado de secretos (`packages/integrations/src/vault.ts`, AES-256-GCM)
y conexiones solo para Google (con **generación**, que el runner ya comprueba en
`KERNEL_CONNECTION_VERIFIER_V1`) y WhatsApp. Gestoría pide `resolveBinding` y
`resolveWriteBinding`; ciberseguridad, grants; Composio pediría cuentas conectadas.

Diseño, **generalizando lo de Google, sin crear otro almacén**:

- Kind `connections` por empresa (TenantScopedStore): `{id, provider, scopes, status,
  generation, secretRef (cifrado con vault), createdBy, revokedAt}`.
- `ConnectionResolver.bindingFor(tenantId, actorId, capabilityId, signal)` (**nuevo**,
  AG3): lo único que se pasa a los paquetes. Devuelve el binding mínimo para esa
  capacidad o falla cerrado. Nunca entra en el contexto de un modelo.
- El contrato de la capacidad declara `provider` y `scopes`. La puerta (paso 3) deniega
  si la empresa no tiene una conexión activa que los cubra. El runner fija la
  **generación** en la aprobación y la revalida en el efecto, como ya hace con Google.
- Alta y revocación de conexiones: pantalla de AG5; solo humanos con permiso.

## 4. Composio (cuando se decida)

Composio entra como **un paquete C8 más y un proveedor de conexiones**, no como otra vía:

- Lista **fijada** de acciones (no dinámica): cada acción de Composio que se active es
  un contrato con su esquema, efectos, riesgo y `requiresApproval`. Nada de "llama a
  cualquier acción".
- Las cuentas conectadas de Composio son `connections` con `provider: "composio"`.
- Sus *triggers* (eventos de Gmail, Slack, etc.) entran por la vía de disparadores (§5).
- **Decisión del founder (F11)**: Composio procesa los datos fuera de Europa salvo que
  ofrezca región UE. Choca con "todo en Europa". Alternativas: API directa o MCP
  autohospedado en la UE para los proveedores que importen.

## 5. Disparadores: quién puede pedir que algo pase

| Disparador | Ejemplo | Cómo entra |
| --- | --- | --- |
| **Usuario** | botón en un espacio, petición en el chat | C4 con `proposer.kind = "human"` → puerta (ya diseñado) |
| **Slow** | "conviene preparar el borrador de IVA" | C4 `slow` → registro → puerta según F10 |
| **Agenda** | cron de un SOP del empleado (A16) | C4 con proponente de **sistema** → puerta |
| **Evento externo** | webhook de lead (clientes), email entrante, trigger de Composio, WhatsApp | El webhook se verifica (firma + `connectionId`), se guarda en la bandeja existente y se convierte en C4 de **sistema** → puerta |
| **Evento interno** | reacción a otro evento del bus | C4 de **sistema** → puerta |

Consecuencia sobre el contrato: **C4 necesita un tercer proponente**,
`{kind:"system", triggerId, source:{kind:"cron"|"webhook"|"event", ref}}`, como versión
aditiva (`schemaVersion: 2`). Su principal (en nombre de quién actúa) es **F2**. Hasta
decidirlo, la puerta deniega todo proponente de sistema con efectos: fail-closed.

## 6. Datos de la empresa

- Los datos que vienen de fuera (Odoo, leads, ingesta de negocio de webstudio, informes de
  ciberseguridad) se leen **con capacidades de lectura**, no con accesos directos.
- Lo leído entra a la cognición como **evidencia con recibo** (C3 → memoria, AG2) y al
  conocimiento de empresa (C10, A14). Así Slow puede citarlo en sus propuestas, y la
  evidencia de otra empresa queda excluida por el propio C4.
- Los eventos de los hijos (outbox de clientes, trabajos de gestoría) entran al bus con
  referencias opacas, **sin datos personales** (regla que clientes ya cumple).

## 7. Dos riesgos detectados

1. **Doble revisión humana.** Gestoría tiene su propia cola de revisión
   (`pending_human_review`) además de la aprobación del padre. Regla propuesta: la
   aprobación del padre autoriza **llamar**; si el hijo necesita una revisión de negocio
   posterior, se expone como capacidad de lectura (pendientes) y otra de escritura con
   `requiresApproval`, de modo que el humano vea **una sola bandeja**, la del padre.
2. **Trabajos asíncronos.** Importaciones Odoo o escaneos devuelven "pendiente". El
   runner ya distingue `accepted` de `confirmed`; falta el camino de cierre: el resultado
   llega por lectura periódica o webhook y **cierra el mismo claim**. Nada de un segundo
   worker por hijo.

## 8. Quién hace qué

| Agente | Trabajo |
| --- | --- |
| AG1 | proponente `system` en C4 v2 y su regla fail-closed en la puerta; cierre de trabajos asíncronos en el runner |
| AG3 | `connections` + `ConnectionResolver`; `packageExecutorTool`; registrar gestoría, iamotion y ciberseguridad (versión fijada) |
| AG4 | la agenda produce propuestas de sistema |
| AG5 | pantallas de conexiones y bandeja única de revisión; webhooks de entrada montados |
| AG2 | lecturas de capacidades como evidencia para Slow (C3/C10) |
| Hijos | nada nuevo: siguen con sus candidatos C8. Clientes necesitará su paquete C8 |

## 9. Decisiones del founder

- **F2**: en nombre de quién actúan los disparadores de sistema.
- **F11 (nueva)**: Composio y residencia de datos (UE).
- **F12 (nueva)**: qué capacidades de cada hijo se activan primero en las tres empresas
  propias (propuesta: iamotion y lecturas de gestoría, que no tienen efectos).
