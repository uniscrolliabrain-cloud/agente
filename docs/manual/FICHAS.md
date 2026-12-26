# Fichas de la empresa

Lo que guarda la empresa sin depender de otro programa: 22 sitios que son una sola descripción en [fichas.ts](../../packages/domain/src/fichas.ts), con sus estados, sus campos, quién lo ve y qué decide quien dirige. El [servidor](../../apps/server/src/fichas.ts), la [pantalla](../../apps/web/src/workspaces/fichas-v1/Fichas.tsx) y los agentes leen esa descripción. Para añadir otro: su descripción ahí, su línea en el [catálogo](../../apps/web/src/workspaces/escritorio-v1/catalogo.ts), sus dos frases en `HINTS` y un ejemplo en `demo/fichas.ts`.

## Quién ve y decide

| Sitio | Lo ve | Solo lo pone quien dirige |
|---|---|---|
| Clientes, Inventario, Atención, Posventa, Objetivos, Automatizaciones, Procedimientos, Mantenimiento, Producción | Toda la empresa | — |
| Compras | Toda la empresa | Aprobada, Rechazada |
| Tienda | Toda la empresa | A la venta |
| Portal | Toda la empresa | Abierto, y dar el enlace |
| Diseño | Toda la empresa | Aprobado |
| Redes | Toda la empresa | Aprobada |
| Gastos | Quien lo apuntó y quien dirige | Aprobado, Pagado, Rechazado |
| Contratos | Quien dirige | Firmado |
| Personal | Quien dirige | — |
| Facturas | Quien dirige | Pagada, Anulada |
| Tesorería | Quien dirige | Hecho |
| Cobros | Quien dirige | Cobrado, Perdido |
| Selección | Quien dirige | Elegida, Descartada |
| Cumplimiento | Quien dirige | Al día, No aplica |

- Quien dirige es la persona con pertenencia `owner`. Se comprueba en cada petición.
- `tras` dice a qué se puede llegar solo después de decidir (una compra no se pide sin aprobar) y `fijos`, lo que ya no cambia (su importe, el texto de una publicación).
- Cada cambio lleva la versión que se leyó; si otra persona guardó antes, responde `409`. Se guardan los últimos 30 cambios con quién los hizo.
- Se archiva y se recupera. Borrar para siempre: solo quien dirige y solo lo archivado.
- En Personal no hay campos para sueldo, documento de identidad ni salud, a propósito.

## Lo que no hacen

- **Facturas** lleva el control; no emite facturas. Eso lo hace un programa que cumpla la norma de facturación.
- **Tesorería** no está unida al banco. **Cobros** no cobra: recuerda, con un mensaje que envía la persona.
- **Tienda** no vende por internet. **Redes** no publica: copia el texto y abre la red.
- **Automatizaciones** no trabaja sola: avisa cuando toca y la persona se lo pide a LAIA con un toque.
- «Firmado» en Contratos es una marca, no una firma electrónica.

## Cómo se conectan

`sigue` propone el paso siguiente y lo abre ya relleno para que la persona lo guarde: factura → cobro → tesorería, compra → inventario, consulta → posventa, diseño → redes, pedido → factura, candidatura → personal. `aviso` dice qué conviene mirar; `GET /api/fichas/avisos` los junta y salen en la tarjeta de Aplicaciones.

## La página del cliente

En Portal, quien dirige abre la página y crea un enlace, `/portal#<llave>`. La llave vale 90 días, se enseña una vez y solo se guarda su huella; una nueva anula la anterior y cerrar o archivar la página la apaga. Va detrás de `#` y en el cuerpo de `POST /api/portal`, así que no queda en los registros de visitas. Solo salen el nombre del trabajo, el de la empresa y los campos «Lo ve el cliente». Código: [Portal.tsx](../../apps/web/src/portal/Portal.tsx).

## Los agentes

En el chat tienen `fichas_buscar`, `ficha_crear` y `ficha_cambiar`, con los permisos de la persona que habla. No deciden, no marcan pagos ni firmas, no dan enlaces, no archivan y no borran. Las instrucciones solo nombran los sitios; los campos se dan al buscar, para no gastar en cada mensaje. No hay ningún proceso que trabaje solo ni avise por su cuenta.

## API

`/api/fichas/avisos` (`GET`), `/api/fichas/:modulo` (`GET`, `POST`), `/api/fichas/:modulo/:id` (`GET`, `PATCH`, `DELETE`), `/api/fichas/portal/:id/enlace` (`POST`) y, sin sesión, `/api/portal` (`POST`). Máximo, 5000 fichas por sitio.

La pantalla de [aplicaciones](APLICACIONES.md) dice qué abre cada una. Los comandos de los módulos de `packages/workspaces` siguen sin ejecutor y se rechazan.

Pruebas: `tests/fichas.test.ts` y `apps/web/tests/fichas.test.ts`.
