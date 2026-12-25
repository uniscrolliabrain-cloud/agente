# Fichas de la empresa

Clientes, compras, gastos, inventario, contratos y personal, sin depender de otro programa. Los seis módulos son una sola descripción en [fichas.ts](../../packages/domain/src/fichas.ts): estados, campos, quién lo ve y qué decide quien dirige. El [servidor](../../apps/server/src/fichas.ts), la [pantalla](../../apps/web/src/workspaces/fichas-v1/Fichas.tsx) y los agentes leen esa descripción.

## Quién ve y decide

| Módulo | Lo ve | Solo lo pone quien dirige |
|---|---|---|
| Clientes, inventario | Toda la empresa | — |
| Compras | Toda la empresa | Aprobada, Rechazada |
| Gastos | Quien lo apuntó y quien dirige | Aprobado, Pagado, Rechazado |
| Contratos | Quien dirige | Firmado |
| Personal | Quien dirige | — |

- Quien dirige es la persona con pertenencia `owner`. Se comprueba en cada petición.
- Una compra no se puede pedir sin aprobar y, aprobada, no cambia de proveedor ni de importe.
- Cada cambio lleva la versión que se leyó; si otra persona guardó antes, responde `409`. Se guardan los últimos 30 cambios con quién los hizo.
- Se archiva y se recupera. Borrar para siempre: solo quien dirige y solo lo archivado.
- «Firmado» es una marca: no es una firma electrónica. Aquí tampoco se emiten facturas ni se pagan cosas.
- En Personal no hay campos para sueldo, documento de identidad ni salud, a propósito.

## Los agentes

En el chat tienen `fichas_buscar`, `ficha_crear` y `ficha_cambiar`, con los permisos de la persona que habla. No aprueban, no marcan pagos ni firmas, no archivan y no borran. No hay ningún proceso que trabaje solo ni avise por su cuenta.

## API

`/api/fichas/:modulo` (`GET`, `POST`) y `/api/fichas/:modulo/:id` (`GET`, `PATCH`, `DELETE`). Máximo, 5000 fichas por módulo.

## El catálogo de aplicaciones

`DESTINO`, en [mi-empresa.ts](../../apps/web/src/components/mi-empresa.ts), dice qué pantalla abre cada aplicación o qué le falta. Al terminar una, se cambia ahí. Los comandos de los módulos de `packages/workspaces` siguen sin ejecutor y se rechazan.

Pruebas: `tests/fichas.test.ts` y `apps/web/tests/fichas.test.ts`.
