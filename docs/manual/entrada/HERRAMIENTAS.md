# Herramientas

**Dentro** quiere decir que la herramienta ya existe y la usan hoy los agentes de AgntiaPro. Falta abrirla por la entrada. **Por hacer** quiere decir que todavía no hay código.

La entrada ofrece las mismas que usan los agentes de dentro, con el mismo nombre, desde el punto común de [app.ts](../../../apps/server/src/app.ts) (`companyTools`). No se escriben otras.

## Por dónde empezar

| Quieres | Usa |
|---|---|
| Saber quién eres y en qué empresa | `yo` |
| Todo sobre un cliente, proyecto o persona | `todo_de` |
| Lo que pide atención hoy | `fichas_buscar` sin decir dónde, y `agenda_ver` |
| Lo que pasó ayer | `explain_previous_day` |
| A quién pedir algo | `quien_es_quien` |
| Que se haga un trabajo entero | `encargar_procedimiento` |

## Ver · fase 2

Ninguna cambia nada.

| Herramienta | Para qué | No la uses para | Estado |
|---|---|---|---|
| `yo` | Quién eres, para quién y en qué empresa | | Por hacer (existe la ruta) |
| `manual_abrir` | Abrir una página de este manual | | Por hacer |
| `todo_de` | Reunir fichas, notas, documentos y chats de un asunto | Una cifra suelta: ve a su ficha | Dentro |
| `fichas_buscar` | Clientes, facturas, cobros, compras y los demás sitios. Dice también qué estados y datos admite cada uno | Archivos o correos | Dentro |
| `agenda_ver` | La agenda entre dos días. Sin días, los próximos siete | Huecos libres del calendario de Google | Dentro |
| `correo_buscar` | Encontrar conversaciones de correo | | Dentro |
| `correo_leer` | Leer una conversación entera. No la marca como leída | Buscar | Dentro |
| `archivos_buscar` | Encontrar archivos por nombre o por lo que ponen | | Dentro |
| `archivos_leer` | Leer un documento, PDF, Word o texto | | Dentro |
| `archivos_relacionados` | Otros archivos que tratan de lo mismo | | Dentro |
| `documento_versiones` | Ver cómo estaba un documento antes | | Dentro |
| `hojas_ver` | Hojas de cálculo, con sus fórmulas calculadas | | Dentro |
| `patrimonio_ver` | Ideas, decisiones, proyectos y conocimiento guardado | Datos de clientes o dinero: eso son fichas | Dentro |
| `buscar_en_chats` | Algo que ya se habló con cualquier agente | Saber si algo está hecho | Dentro |
| `read_work` | Trabajos y proyectos con su estado real | | Dentro |
| `quien_es_quien` | El equipo: qué hace cada uno y en qué está | | Dentro |
| `list_pending_approvals` | Lo que espera el sí de la persona | Aprobar | Dentro |
| `explain_previous_day` | Lo que pasó ayer, con registros | | Dentro |
| `system_health` | Si Google y los trabajos de fondo funcionan | Por rutina: solo si preguntan | Dentro |
| `observar` | Ver por dentro un turno: qué se dijo, qué entregó el Presenter, qué pensó Slow y qué autorizó el kernel | Datos de empresa | Por hacer (existen las rutas de [observación](../OBSERVABILIDAD.md)) |

## Trabajar · fase 3

Solo cuando la persona lo pide.

| Herramienta | Qué hace | Mira antes | Estado |
|---|---|---|---|
| `ficha_crear` | Crea una ficha | `fichas_buscar` | Dentro |
| `ficha_cambiar` | Cambia una ficha. Manda solo lo que cambia | `fichas_buscar` | Dentro |
| `agenda_apuntar` | Apunta algo en la agenda. No despierta a ningún agente | `agenda_ver` | Dentro |
| `agenda_cambiar` | Mueve, cambia o da por hecho algo | `agenda_ver` | Dentro |
| `correo_preparar` | Deja un correo escrito en «Por aprobar». **No lo envía** | `correo_leer` si contestas | Dentro |
| `documento_crear` | Documento nuevo en Drive | `archivos_buscar` | Dentro |
| `documento_cambiar` | Cambia un documento. Manda el texto completo; lo anterior queda en sus versiones | `archivos_leer` | Dentro |
| `archivos_ordenar` | Carpetas, mover, renombrar, papelera. Se puede deshacer | `archivos_buscar` | Dentro |
| `hoja_crear` | Hoja nueva. Los totales, con fórmula | `hojas_ver` | Dentro |
| `hoja_cambiar` | Escribe celdas sin tocar las demás | `hojas_ver` | Dentro |
| `patrimonio_hacer` | Guarda ideas, decisiones, tareas y proyectos | `patrimonio_ver` | Dentro |
| `encargar_procedimiento` | Pone en marcha un procedimiento del equipo | `quien_es_quien` | Dentro, atada a un mensaje de la persona: hay que adaptarla |
| `trabajo_ver` | Cómo va un trabajo encargado y qué salió | | Por hacer |
| `hablar_con_agente` | Habla con un agente de dentro y trae su respuesta | `quien_es_quien` | Por hacer |

## Lo que no se puede por aquí

- Aprobar, rechazar, firmar o marcar como pagado: lo hace la persona en la app.
- Pagar o borrar para siempre: pide tarjeta a la persona.
- Cambiar el código de AgntiaPro: se hace por GitHub.
- Crear claves, cambiar permisos o ver otra empresa.

El fundador quiere dar a Claude permiso para trabajar sin preguntar cada vez. Cuando exista, lo dirá `yo`. Hasta entonces, lo que sale fuera queda preparado y espera su sí.

## Cómo se escribe una herramienta nueva

1. Nombre en español, cosa y acción: `ficha_crear`.
2. La descripción dice qué hace, cuándo usarla, qué mirar antes y qué **no** hace.
3. Pocos datos, con su forma y un ejemplo si hay duda.
4. Devuelve poco y útil: lo que pasó, su estado y el siguiente paso.
5. El error dice cómo arreglarlo.
6. Si dos herramientas se confunden, sobra una.
