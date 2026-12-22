# Anexo · El circuito comercial

> Uno de los circuitos de la empresa, no su centro. Ver [01-EMPRESA-EN-MARCHA](01-EMPRESA-EN-MARCHA.md).

## El problema que resuelve

Hoy la misma oportunidad puede vivir en tres sitios que no se hablan:

| Dónde | Quién lo usa hoy | Qué tiene |
|---|---|---|
| `leads` (`engine/leads.ts`) | Búsqueda y aceptación de negocios, cualificación, seguimiento por hilo | Ficha con fuente, oposición, hasta tres seguimientos, cita |
| `business-records` con `type: lead / client / invoice` | Los SOP que consultan el negocio (`revisar-pipeline`, `follow-up-3-dias`, `resumen-negocio`…) y Analítica | Filas sueltas con estado e importe |
| `business-entities` y `business-relations` (`engine/business/graph.ts`) | Rutas `/api/business`, formularios | Entidades con versión, procedencia, relaciones y estados |

Consecuencias comprobadas en el código:

- Una empresa aceptada en `leads` **no aparece** en `revisar-pipeline` ni en `follow-up-3-dias`, que leen `business-records`.
- `follow-up-3-dias` redacta recordatorios sin consultar `lead-oppositions`: puede preparar un borrador para quien ya dijo que no. Solo guarda el borrador, no envía, pero hay que cerrarlo antes de unir envíos.
- La web solo usa `/api/leads` en la demostración. En la sesión real no hay pantalla para buscar y aceptar empresas.

## Propuesta: una entidad, no un sistema nuevo

El expediente es una entidad `expediente` del **grafo de negocio que ya existe**, con su máquina de estados y sus relaciones. El resto de registros sigue donde está y el expediente **los enlaza por referencia**.

```text
                       ┌── empresa ........ ficha aceptada (leads)
                       ├── diagnóstico .... artefacto
                       ├── demo ........... artefacto
 expediente ──enlaza───┼── propuesta ...... artefacto con versión
                       ├── conversación ... hilo de correo o WhatsApp
                       ├── anticipo/saldo . documento + movimiento acreditado
                       ├── encargo ........ proyecto y tareas
                       └── entrega ........ pruebas + aceptación
```

- **`leads` es la fuente de la empresa y del permiso de contacto.** Ya resuelve identidad, sucursales, oposición y seguimientos. No se duplica.
- **`business-records` pasa a ser lectura heredada.** Los SOP que la usan cambian su lectura a una proyección de expedientes. Primero se inventaría qué filas reales hay en el teléfono; no se borra ni migra nada sin copia y permiso.
- **El importe no es del expediente.** Es del documento económico, en unidades menores y con moneda. El expediente solo enseña lo que esos documentos acreditan.

## Los pasos

Un paso avanza cuando existe su prueba. La columna «quién» es quien responde, no quien autoriza.

| Paso | Quién | Prueba que lo hace cierto | Necesita tu OK |
|---|---|---|---|
| Descubierta | Marcos | Ficha aceptada, con fuente y fecha | Sí, al aceptar el lote |
| Cualificada | Marcos | Resultado de `investigar-leads` | No |
| Diagnosticada | Marcos | Diagnóstico guardado, con hechos separados de hipótesis | No |
| Contacto permitido | Juan | Base de contacto revisada y sin oposición | Sí |
| En conversación | Marcos | Recibo de envío o mensaje recibido | Sí, por mensaje |
| Propuesta enviada | Marcos | Propuesta con versión + recibo de envío | Sí |
| Aceptada | Marcos | Aceptación explícita del cliente sobre esa versión | No, es un hecho del cliente |
| Anticipo cobrado | Antonio | Movimiento acreditado y conciliado | Sí, la conciliación |
| En producción | Pedro | Alcance, accesos y punto de partida registrados | Sí, la intervención |
| Entregada | Pedro | Pruebas y paquete de entrega | No |
| Entrega aceptada | Marcos | Conformidad explícita del cliente | No, es un hecho del cliente |
| Saldo cobrado | Antonio | Movimiento acreditado y conciliado | Sí, la conciliación |
| Cerrada | Juan | Aprendizaje revisado y expediente completo | No |

Salidas posibles desde cualquier paso: **en pausa** (con motivo y fecha para volver), **perdida** (con motivo o «desconocido») y **no contactar** (oposición; cancela los seguimientos y no se reabre sola).

### Reglas

- Caminos cortos permitidos: un cliente que llega recomendado puede entrar en «En conversación». No se obliga a fingir pasos previos.
- **Sin anticipo no hay intervención**, pero sí demo privada.
- Propuesta enviada no es aceptada; facturado no es cobrado; probado no es aceptado por el cliente.
- Cambiar el alcance crea otra versión de la propuesta. La aceptación vale para la versión que el cliente aceptó.
- Una ampliación es otro expediente enlazado, no una edición del cerrado.
- Un envío sin respuesta clara del proveedor queda **incierto** y se comprueba; no se repite a ciegas.

## Cómo se mueve un paso

```text
persona o Slow propone ─► kernel decide ─► (tu OK) ─► tarea ─► prueba guardada ─► cambia el paso
```

Piezas que ya existen: `transition_entity` en el ejecutor de SOP, `StateMachineRegistry`, versión de entidad y aprobaciones ligadas a una versión exacta.

Lo que falta, y es **contrato compartido que requiere revisión**:

1. **Atar la máquina al expediente.** `updateEntity` solo valida el cambio si la entidad lleva `stateMachineId`, y la creación actual no permite ponerlo. Hoy cualquier estado entraría.
2. **Quitar el atajo.** `/api/business` acepta `status` y `actor` en la petición, y ese `actor` llega como rol a la máquina de estados. Para un expediente, el cambio de paso debe llegar solo por el kernel y el actor debe salir de la sesión.
3. **Exigir la prueba.** Cada cambio lleva la referencia de su prueba y se rechaza si no existe o no es de ese expediente.
4. **No pisar cambios.** Dos personas a la vez: escritura condicionada a la versión, en la misma transacción que el evento.
5. **Clave estable.** Misma empresa y mismo encargo no crean dos expedientes; dos sucursales no se funden por compartir web.

## Lo que se guarda en la tarea

`AgentTask` ya tiene entrada, artefactos, resultado estructurado, conversación de origen y responsable. Basta con que la entrada lleve `expedienteId` y, si viene de la agenda, el identificador de la ventana. Así Agenda, Tareas y Expediente enseñan **lo mismo** sin copiarse.
