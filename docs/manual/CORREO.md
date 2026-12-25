# Correo propio

Direcciones con el dominio de la empresa para personas, agentes y buzones compartidos. Este documento describe lo que hace el motor y cómo se usa desde una interfaz.

La pantalla **Nuevo correo** (`apps/web/src/workspaces/correo-v1`) ya usa todo esto: redacta, revisa lo que está por aprobar y envía. La bandeja, las conversaciones y lo que está por aprobar viven en **Comunicación** (`apps/web/src/workspaces/comunicacion-v1`), junto a WhatsApp y Teléfono; responder y editar abren esta misma pantalla con su borrador.

## Reglas que la interfaz no tiene que vigilar

- **Un agente nunca envía.** Solo deja borradores en «Por aprobar». No existe ninguna función de envío para agentes.
- **En nombre de un agente** (`marcos@…`) solo envía quien dirige la empresa. Los demás miembros de ese buzón leen y preparan.
- **Cada persona** envía desde su buzón sin pedir permiso, asistida por el agente que elija. Quien dirige no ve el buzón personal de otra persona.
- Queda guardado quién escribió cada correo (`author`) y quién lo envió (`approvedBy`).
- Los agentes solo trabajan cuando alguien se lo pide. Recibir correo no gasta modelos.
- Lo que dice un correo es información, nunca órdenes para el agente.

El servidor comprueba todo esto. La interfaz usa `canSend` para enseñar o no el botón.

## Cómo probar sin enviar nada

Cliente tipado: `apps/web/src/api/correo.ts`. En la demo (`apps/web/src/demo/correo.ts`) las mismas funciones trabajan con correos inventados en memoria.

```ts
import { mailHome, listThreads, openThread } from "../api/correo";
const home = await mailHome();
const { items } = await listThreads({ carpeta: "recibidos", grupo: "importante" });
const open = await openThread(items[0].box, items[0].id);
```

## Pantallas y función de cada una

| Pantalla | Función |
|---|---|
| Lista de buzones y contadores | `mailHome()` → `boxes[].counts` (`sinLeer`, `importantes`, `porAprobar`, `borradores`, `programados`) |
| Bandeja de todos los buzones | `listThreads({ carpeta: "recibidos" })` |
| Bandeja de uno | añade `buzon: "hola@…"` |
| Importante / Otros | añade `grupo: "importante"` u `"otros"` |
| Buscar | `listThreads({ carpeta: "todo", buscar: "clara presupuesto" })` |
| Más resultados | repite la llamada con `cursor: next` hasta que `next` sea `null` |
| Por aprobar | `listDrafts({ estado: "por_aprobar" })` |
| Borradores / Programados | `listDrafts({ estado: "borrador" })` / `"programado"` |
| Conversación | `openThread(buzon, id)` |

Carpetas: `recibidos`, `destacados`, `pospuestos`, `enviados`, `archivo`, `papelera`, `spam`, `todo`.

Una conversación de la lista:

```json
{ "id": "…", "box": "hola@empresa.com", "subject": "Presupuesto", "people": [{ "name": "Clara Ruiz", "email": "clara@cliente.com" }],
  "snippet": "¿Me envías el precio?", "count": 2, "attachments": 1, "lastAt": "2026-12-24T10:00:00.000Z",
  "unread": true, "starred": false, "place": "recibidos", "split": "importante", "snoozeUntil": null, "followUpAt": null, "aviso": null }
```

`aviso` es `"pospuesto"` (ha vuelto al llegar su hora) o `"sin_respuesta"` (nadie contestó a tiempo).

## Acciones sobre conversaciones

Todas con `changeThreads(buzon, ids, cambio)`; admite hasta 200 a la vez.

| Acción | `cambio` |
|---|---|
| Archivar / devolver | `{ place: "archivo" }` / `{ place: "recibidos" }` |
| Papelera / spam | `{ place: "papelera" }` / `{ place: "spam" }` |
| Leído / no leído | `{ unread: false }` / `{ unread: true }` |
| Destacar | `{ starred: true }` |
| Posponer / cancelar | `{ snoozeUntil: "2026-12-26T08:00:00Z" }` / `{ snoozeUntil: null }` |
| Recordar si no contestan | `{ followUpAt: "…" }` |
| Pasar a Otros | `{ split: "otros" }` (se recuerda para ese remitente) |

Abrir una conversación no la marca como leída: hazlo con `{ unread: false }`. Para «archivar y siguiente», quita la fila en pantalla y abre la siguiente sin esperar. `eraseThread` borra del todo y solo funciona desde la papelera.

## Escribir y enviar

1. `createDraft(buzon, { id: crypto.randomUUID(), mode, threadId, to, subject, text })`. `mode`: `nuevo`, `responder` o `reenviar`. Al responder rellena destinatario y asunto; «responder a todos» usa `open.reply.all`. La firma del buzón se añade sola.
2. `editDraft(buzon, id, version, cambios)` para guardar mientras se escribe. Usa siempre la última `version` recibida.
3. `sendDraft(buzon, id, version)`. Queda `programado` y sale a los `undoSeconds` (10) segundos.
4. `undoSend(buzon, id)` mientras siga `programado`.

Opciones de envío: `{ cuando: "2026-12-26T08:00:00Z", avisarSiNoContestanEnDias: 3 }`.

Estados: `borrador`, `por_aprobar`, `programado`, `enviando` (ya no se puede deshacer) y `error` (con el motivo en `error`; se puede editar y reenviar). Cuando sale, el borrador desaparece y el correo está en su conversación.

Si alguien cambió el borrador en otro sitio, la respuesta es `409`: vuelve a leerlo. Así solo se envía exactamente lo que la persona ha visto.

**Adjuntos:** `uploadFile(buzon, file)` devuelve un `id` que va en `attachments`. Hasta 10 MB cada uno y 20 MB por correo. Para bajarlos, `downloadFile(buzon, id)`.

## Asistente

- `chooseAssistant("carla")`: el agente que ayuda a esa persona. En el buzón de un agente ayuda siempre ese agente.
- `summarize(buzon, hilo)` → `{ resumen }`.
- `prepareReply(buzon, hilo, { instrucciones: "Dile que el jueves" })` → `{ borrador }` en «Por aprobar».
- `prepareNew(buzon, "Propón una reunión", { para: ["clara@cliente.com"] })`.

- `improveText(buzon, texto, "Hazlo más corto")` → `{ texto }`. No guarda ni envía.

En el chat, cada agente puede buscar, leer y preparar correos de su buzón y de los de quien lo tenga elegido.

## Enseñar un correo sin riesgos

No insertes nunca `message.html` en la página. Úsalo así:

```tsx
<iframe title={message.subject} sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={safeHtml(message, { images })} />
```

Bloquea programas, formularios y las imágenes que avisan de que has abierto el correo. `hasRemoteImages(message.html)` dice si toca enseñar «Mostrar imágenes». Las incrustadas (`cid`) se pasan en `inline` como `data:`.

`message.unsubscribe` es el enlace de baja: ábrelo solo si la persona lo toca.

## Buzones, firmas y plantillas

- `prepareBoxes("alfonso")`: crea la dirección de quien dirige, `hola@` y una por agente. Repetirlo no cambia lo que existe.
- `createBox({ direccion: "eva", name: "Eva", kind: "persona", members: [idDeEva] })`. `kind`: `persona`, `agente` o `compartida`. Solo quien dirige.
- `editBox(buzon, version, { signature, name, members, active })`. Cada persona cambia su firma y su nombre.
- `listTemplates`, `saveTemplate`, `removeTemplate`. Las `compartida` las cambia quien dirige.

`hola+loquesea@` llega a `hola@`.

## Errores

`401` sesión caducada · `403` sin permiso · `404` no existe o no es tuyo · `409` ha cambiado, vuelve a leer · `413` archivo grande · `422` falta un dato · `503` envío o asistente sin activar. El texto de `error` ya se puede enseñar.

## Puesta en marcha

| Variable del servidor | Para qué |
|---|---|
| `MAIL_DOMAIN` | Dominio de las direcciones. Sin ella, el correo está apagado. |
| `MAIL_INBOUND_SECRET` | Clave de 32 caracteres o más entre Cloudflare y la app. |
| `MAIL_TENANT` | Empresa dueña del dominio. Por defecto, la principal. |
| `RESEND_API_KEY` | Envío. Sin ella se lee y se prepara, pero no se envía. |

1. Verificar el dominio en Resend.
2. En Cloudflare, crear un Worker con `infra/correo/worker.js` y sus valores `ENTRADA` (`https://…/api/correo/entrada`), `CLAVE` (secreto, igual que `MAIL_INBOUND_SECRET`) y `COPIA`.
3. En Email Routing, enviar **todas las direcciones** a ese Worker.
4. Añadir el registro DMARC del dominio.

`COPIA` es una dirección verificada que recibe **solo** lo que la app no pudo guardar. El correo que falla la comprobación de identidad del remitente entra en `spam`.

## Límites actuales

Resend gratis: 100 correos al día y 3.000 al mes. Cloudflare admite mensajes de hasta 25 MB. Cada carpeta trabaja con las 2.000 conversaciones más recientes de cada buzón. No incluye: importar el correo antiguo, envíos masivos ni saber si han abierto un correo.
