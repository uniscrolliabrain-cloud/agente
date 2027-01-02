# Adaptación de AgntiaPro a restauración — inventario inicial

> Estado: auditoría estática inicial. No constituye certificación de capacidades ni alta de un tenant.
> Corte inspeccionado: `main` en `4e40c8ebcc8e8dd16cc2f5f654aa66fcf2f63547`.
> Rama de trabajo: `feat/restaurante-adaptacion-agente`.

## Decisión de integración

La restauración se incorpora al sistema existente de empresas de AgntiaPro. No se crea un runtime, kernel, motor de permisos, sistema de memoria ni persistencia paralelos.

El tenant Agntia actual no se modifica ni se convierte en restaurante. La carpeta y el perfil de una empresa de restauración se incorporarán siguiendo el mecanismo existente `clientes/<slug>/`, `agency.json`, `team.json`, `personas/` y `sops.ts`. El alta real requiere identidad del propietario y configuración concreta de la empresa; hasta entonces no se provisiona ni activa ningún tenant.

## Infraestructura existente localizada

| Área de restauración | Módulo existente | Capacidades declaradas localizadas | Estado de evidencia |
|---|---|---|---|
| Compras y proveedores | `packages/workspaces/12-odoo-purchase` | `purchase.request/approve/send/receive/list/read` | Contrato y entidades presentes; comandos genéricos, no flujo de compra certificado |
| Inventario y almacén | `packages/workspaces/26-odoo-inventory` | `stock.receive/issue/transfer/adjust/reserve/list/low_alerts` | Entidades de producto, ubicación, movimiento, balance, lote y alerta; comandos genéricos, no movimientos reales certificados |
| Cocina / producción | `packages/workspaces/28-odoo-manufacturing` | `production.plan/start/consume/record_output/close/read` | Contrato localizado; falta verificar y completar lógica de producción culinaria, recetas, consumos y mermas |
| Personas | `packages/workspaces/18-factorial` | `employee.create/read`, `leave.approve/reject`, `attendance.record`, `schedule.update` | Contrato localizado; falta verificar integración y reglas laborales de hostelería |
| Activos y mantenimiento | `packages/workspaces/27-maintainx` | `asset.register`, `maintenance.open/complete/schedule`, `inspection.record`, `asset.registry` | Contrato localizado; falta verificar ejecución y trazabilidad |
| Cobros y devoluciones | `packages/workspaces/21-stripe` | `payment.record`, `refund.issue`, `dispute.open/resolve`, `revenue.read`, `payment.list` | Contrato localizado; no equivale a TPV presencial ni a conciliación de caja |
| Pedidos y comercio digital | `packages/workspaces/24-shopify` | `order.create/fulfill/return_register`, `inventory.sync`, `refund.issue`, `order.list/read` | Contrato localizado; no equivale a comandas de sala ni a integración de delivery |

Los módulos aparecen en `packages/workspaces/MANIFEST.yaml` con estado `scaffold`, mientras que varios `src/contract.ts` declaran `status: "implemented"`. Esta divergencia de metadatos impide tomar el estado declarado como evidencia suficiente. Debe reconciliarse mediante inspección del registro, ejecutores, pruebas y efectos persistidos.

## Defectos concretos observados en la inspección estática

### 1. Comandos de inventario no representan todavía movimientos de stock

En `26-odoo-inventory/src/application/commands.ts` los handlers validan un objeto `payload` genérico y persisten un registro con la acción y el payload. No validan el contrato de movimiento, producto, ubicación, cantidad, unidad, lote ni saldo resultante.

Además, los handlers `stock.issue`, `stock.transfer`, `stock.adjust`, `stock.reserve` y `stock.low_alerts` emiten el evento `stock.received`. El evento no representa la operación ejecutada. No debe conectarse ningún SOP de restaurante a esos comandos como si actualizasen stock real.

### 2. Compras no cierra el ciclo de aprovisionamiento

En `12-odoo-purchase/src/application/commands.ts` los handlers guardan payloads genéricos. Los handlers de aprobación, envío y recepción emiten `purchase.requested`, en lugar de eventos de dominio diferenciados. La recepción no demuestra conciliación entre pedido, albarán, cantidades recibidas y movimientos de inventario.

### 3. Contratos de capacidades sin esquemas útiles

Las declaraciones localizadas en compras, inventario, producción, RR. HH., pagos y mantenimiento usan `inputs: {}` y `outputs: {}`, descripciones iguales a los IDs y riesgos `low` incluso en operaciones con efectos. No son contratos suficientemente expresivos para que un agente comprenda precondiciones, datos, resultados, límites y consecuencias.

### 4. El dominio de restaurante aún no está cubierto por un módulo específico verificado

En la búsqueda estática no se localizaron implementaciones específicas para reservas y mesas, comandas de sala, TPV/caja, recetas y escandallos, alérgenos, APPCC, trazabilidad alimentaria, limpieza y temperaturas. Algunas piezas pueden componerse con módulos existentes, pero no se deben dar por cubiertas sin localizar contratos y ejecutores concretos.

## Capacidades que deben componerse en el tenant de restauración

1. Dirección, sedes, departamentos, puestos y delegaciones.
2. Clientes, fidelización, preferencias y reclamaciones.
3. Reservas, disponibilidad, mesas, turnos y lista de espera.
4. Carta, modificadores, precios, menús y alérgenos.
5. Comandas, pases, impresión/pantallas de cocina y servicio de sala.
6. TPV, pagos, propinas, cierres y arqueos de caja.
7. Recetas, fichas técnicas, escandallos, rendimientos y mermas.
8. Planificación de producción, mise en place y consumos de cocina.
9. Compras, proveedores, pedidos, recepción y conciliación documental.
10. Inventario, ubicaciones, lotes, caducidades, rotación y trazabilidad.
11. Personal, turnos, fichajes, ausencias, formación y costes laborales.
12. Finanzas, facturación, tesorería, contabilidad y rentabilidad.
13. APPCC, temperaturas, limpieza, alérgenos, incidencias y evidencias.
14. Mantenimiento preventivo/correctivo, activos e inspecciones.
15. Delivery, takeaway, catering, eventos y canales digitales.
16. Marketing local, reputación, campañas y CRM.
17. Analítica, previsión de demanda, costes, márgenes y desperdicio.

## Siguiente secuencia técnica

1. Verificar cómo se registran y ejecutan los workspaces: descubrimiento, validación de manifiestos, permisos, aprobación, persistencia, eventos y recibos.
2. Auditar pruebas existentes de compras, inventario, producción, Factorial, Stripe y Shopify. Clasificar pruebas de esquema, handler, persistencia, idempotencia, autorización, eventos y efecto real.
3. Corregir primero los contratos y handlers genéricos de compras e inventario; añadir pruebas de regresión que impidan eventos incorrectos o confirmaciones sin efecto.
4. Auditar producción, personas, pagos y mantenimiento con el mismo criterio.
5. Incorporar el dominio específico de restauración mediante el esquema de negocio de empresa y SOPs del tenant; reutilizar los workspaces maduros sin duplicarlos.
6. Implementar los dominios ausentes —reservas/mesas, sala/TPV, recetas/alérgenos y APPCC— como capacidades gobernadas y verificables dentro de los contratos y runtime existentes.
7. Ejecutar validación de carpeta con `bootstrap-agency.ts --plan`; no provisionar hasta disponer de propietario, datos reales y aprobación explícita.

## Criterio de aceptación

Una capacidad solo se marca como operativa cuando:
- el agente puede descubrir su contrato y entender entradas, salidas, precondiciones, permisos, riesgo y efectos;
- el runtime puede invocarla con identidad y contexto de tenant confiables;
- la ejecución es idempotente y persiste el estado empresarial correcto;
- los eventos describen el efecto real y tienen correlación;
- el recibo aporta evidencia verificable del resultado;
- hay pruebas negativas de autorización, duplicidad, datos inválidos y fallos parciales;
- los procesos end-to-end pueden recuperarse sin duplicar cobros, pedidos ni movimientos.

**Este documento registra hallazgos de código estático. No afirma que los módulos estén certificados ni que el restaurante esté provisionado.**


## Hallazgo crítico transversal: los comandos de workspace están deliberadamente bloqueados

La inspección de `apps/server/src/engine/workspaces/governed-command-map.ts` muestra que `BINDINGS` es una lista vacía. El comentario del propio módulo establece que ningún comando se considera gobernado por estar declarado en un manifiesto.

En `apps/server/src/app.ts`, el puerto `createGovernedCommandPort` está conectado a autorización y auditoría, pero su ejecutor inyectado devuelve siempre `WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING`. El propio comentario indica que no hay ejecutores `ws-*` en `tool-executors`. Por tanto, aunque los 37 módulos se importan en `ALL_WORKSPACES` y se registran para descubrimiento, sus comandos no constituyen una vía de ejecución operativa desde el runtime.

Esto cambia la clasificación: los módulos son actualmente catálogo/contratos y código de handler local, pero no capacidades de escritura disponibles para los agentes mediante la vía gobernada. No se debe crear el tenant de restaurante con automatizaciones que dependan de esos comandos hasta implementar los adaptadores gobernados.

## Brecha de pruebas localizada

Los directorios `tests/` de `12-odoo-purchase`, `26-odoo-inventory`, `28-odoo-manufacturing`, `18-factorial` y `27-maintainx` contienen únicamente `.gitkeep`: no hay pruebas locales dentro de esos paquetes. Sí existen pruebas transversales en `tests/` del monorepo. En particular, `tests/workspaces/governed-command.test.ts` prueba el puerto aislado; `tests/workspaces-tenant.test.ts` prueba el requisito de tenant en rutas; `tests/acme-workspaces.test.ts` prueba catálogo/vistas de los tres módulos ACME; y `tests/workspace-default-views.test.ts` prueba vistas por defecto. Ninguna de estas pruebas, por su alcance inspeccionado, certifica un comando de workspace de restauración ejecutado de extremo a extremo con contrato, PDP, aprobación, claim, persistencia, evento y recibo.

## Prioridad revisada

**P0 — puente de ejecución gobernada:** diseñar y verificar el adaptador del runtime existente para un comando de workspace; no llamar directamente a `module.commands[...].handle` desde el agente ni saltarse Kernel/PDP/aprobación/recibo. Empezar por una operación de lectura y una escritura reversible en inventario de pruebas, con binding explícito y tests negativos.

**P0 — semántica de inventario y compras:** contratos Zod reales, persistencia de movimientos/recepciones y eventos correctos; no usar payloads opacos como sustituto del estado de negocio.

**P1 — producción culinaria:** adaptar BOM/órdenes/consumos/salidas a recetas, escandallos, mise en place, lotes, mermas y alérgenos, manteniendo las entidades compartidas de producto/stock.

**P1 — huecos de restauración:** reservar/mesas, comandas/sala, TPV/caja y APPCC requieren capacidades específicas aún no localizadas.

No activar el tenant ni marcar módulos como `integrated` o `verified` hasta superar estas puertas.


## Aclaración del camino de ejecución real

Se inspeccionaron además `apps/server/src/engine/workspaces/dispatcher.ts`, `governed-command-port.ts`, `governed-command-map.ts`, `app.ts` y el barrel `packages/workspaces/src/index.ts`.

- El barrel importa 37 workspaces; el registro permite descubrirlos.
- El dispatcher separa lectura y escritura. Las queries se ejecutan con un store de solo lectura y comprobación de ámbito; no concede escritura a los handlers.
- Los comandos pasan obligatoriamente por `executeGovernedCommand`; el dispatcher no ejecuta directamente `module.commands[...].handle`.
- El mapa de bindings está vacío y el ejecutor inyectado desde `app.ts` devuelve `WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING`.

Por tanto, el hallazgo preciso no es que todos los workspaces sean invisibles: se descubren y pueden exponer consultas privadas permitidas. La brecha crítica es que no existe todavía un puente de escritura gobernada desde estos comandos hacia el runtime. Esta separación es intencional y debe conservarse; el trabajo consiste en completar el adaptador, no en eliminar la puerta ni invocar los handlers por fuera.


## Segunda pasada: incoherencias entre comandos, eventos y consultas

Se revisaron los handlers de producción, RR. HH., mantenimiento, Shopify y Stripe, además de las queries de compras e inventario.

| Módulo | Defecto estático observado | Consecuencia |
|---|---|---|
| Compras | `purchase.request/approve/send/receive` escriben kinds por acción; las queries leen `ws-odoo-purchase-all`. | La lectura no consulta los registros que escriben los comandos. |
| Inventario | Los comandos escriben kinds por acción; `stock.list` lee `ws-odoo-inventory-all`. | La consulta no refleja los movimientos que registran los comandos. |
| Producción | `production.start/consume/record_output/close` emiten todos `production.planned`. | Los consumidores no pueden distinguir el efecto real; no hay ciclo de producción verificable. |
| Factorial | Baja/alta, asistencia y horario comparten payload opaco; varias acciones emiten `employee.created`. | No se puede reconstruir el estado laboral ni confiar en la semántica del evento. |
| MaintainX | Apertura/cierre de mantenimiento e inspecciones emiten `asset.registered`. | Se confunden incidencias, mantenimiento y altas de activos. |
| Shopify | Cumplimentar, devolución, sincronización de inventario y reembolso emiten `order.created`. | Los eventos no describen el efecto y pueden disparar consumidores incorrectos. |
| Stripe | `payment.record` persiste el pago con estado `pending` y emite `payment.succeeded`. | Se anuncia un cobro confirmado sin evidencia de confirmación del proveedor. |

En consecuencia, no basta con implementar el puente gobernado. Antes de enlazar estos handlers hay que corregir la semántica de cada comando, el modelo de persistencia, la lectura correspondiente y los eventos. La existencia de esquemas de dominio en algunos workspaces (por ejemplo, movimientos/lotes de inventario y BOM/consumos/salidas de producción) es una base reutilizable, pero los handlers genéricos aún no los aplican.

**Regla de seguridad reforzada:** un comando no puede emitir un evento de éxito de dominio por el mero hecho de insertar una fila local. Para pagos, pedidos externos y otras integraciones, el evento debe depender de una confirmación verificable; si el resultado es incierto, debe registrarse como incierto y recuperarse mediante reconciliación.

## Tercera pasada: puente real entre catálogo de workspace y runtime

Se inspeccionaron apps/server/src/engine/workspaces/bridge.ts, apps/server/src/engine/execution/tool-executors.ts, apps/server/src/engine/authority/operations.ts y los puntos de composición de apps/server/src/app.ts.

### Hallazgo P0-A — el puente de catálogo no es un adaptador de ejecución

bridgeWorkspaceCapabilities() crea contratos provisionales para las capacidades declaradas por cada módulo:
- inputs y outputs vacíos; no copia ni deriva esquemas de entrada/salida de los comandos.
- permissions y preconditions vacíos.
- La presencia de sideEffects se reduce a un efecto genérico write; no conserva tipo, destino, reversibilidad ni distinción entre escritura local y efecto externo.
- La capacidad se marca at-most-once si declara efectos e idempotent si no los declara, sin que eso implemente por sí mismo deduplicación o una semántica de negocio.
- Los IDs declarados por más de un workspace se excluyen del registro plano para evitar colisiones.

Esto sirve como puente de descubrimiento limitado, no como contrato ejecutable fiable. No se deben publicar estos contratos provisionales como capacidades listas para que un agente las invoque.

### Hallazgo P0-B — el registro intermedio no conecta automáticamente los handlers

En app.ts se construye un workspaceCapabilityRegistry independiente y se le pasan las declaraciones de ALL_WORKSPACES. Más tarde, solo se incorporan a agent.capabilities y agent.toolExecutors las capacidades para las que existen simultáneamente un contrato real de contratoEnFichas(cap.id) y un ejecutor en ejecutoresDeFichas(). El resto se omite deliberadamente.

Por tanto:
- que una capacidad aparezca en el módulo o en el registro intermedio no significa que exista en el catálogo ejecutable del agente;
- que el ID esté registrado tampoco demuestra que haya un ejecutor;
- no se puede solucionar el bloqueo añadiendo bindings al mapa: antes tiene que existir el adaptador tipado y el contrato real de esa operación.

### Hallazgo P0-C — el puerto gobernado no usa aún la autoridad específica de la capacidad

La composición actual del puerto en app.ts comprueba membership, usuario activo y tenantAccess(..., "actions.approve") para cualquier comando. El campo risk del binding no se usa para seleccionar política ni flujo de aprobación. Esta comprobación es una puerta genérica adicional, no sustituye al PDP, a la decisión de operación ni a la aprobación vinculada al contenido concreto.

No conviene reutilizar actions.approve como permiso universal para inventario, compras, RR. HH. o cocina. La autoridad debe resolverse por capability y operación, usando el sistema de políticas y la puerta existente.

### Hallazgo P0-D — existe una ruta de autoridad reutilizable, pero no está conectada al puerto de workspace

AuthorityGate ya se compone en app.ts; su ejecución se delega a tareas durables y al OperationExecutor, que utiliza CapabilityRunner.runWithResult() o readWithResult(). La ruta de operaciones ya tiene:
- propuesta y decisión durable;
- identidad de tenant, actor y rol;
- revisión/aprobación ligada a la operación cuando corresponde;
- revalidación antes de los pasos y antes de los efectos;
- digest de contrato fijado;
- claim con fencing/CAS para operaciones con efecto;
- resultado estructurado y evidencia/recibo.

Esta es la ruta que debe investigarse y adaptarse para workspace commands. No se debe construir un segundo runner ni una cola nueva, ni invocar directamente los handlers de workspace. La siguiente tarea de diseño es traducir un comando concreto a una propuesta de operación tipada, con contrato real y executor registrado, y dejar que la puerta existente lo admita y el worker lo ejecute.

Límite importante: la existencia de AuthorityGate y OperationExecutor no prueba que una orden de workspace pueda recorrerlos hoy. No se ha implementado ni probado todavía esa traducción.

### Cobertura de pruebas transversal revisada

| Prueba | Qué acredita | Qué no acredita |
|---|---|---|
| tests/workspaces/governed-command.test.ts | Mapa vacío deniega; autorización deniega; un binding de prueba llama al callback inyectado; no llama a module.handle. | No integra dispatcher + AuthorityGate + CapabilityRunner ni prueba una escritura real. |
| tests/workspaces-tenant.test.ts | Las rutas exigen tenant resuelto y no sustituyen tenant por owner. | No prueba autorización de un comando con permiso específico. |
| tests/acme-workspaces.test.ts | Registro de 37 módulos; vistas ACME; módulos ACME sin comandos ni eventos. | No prueba comandos ni persistencia. |
| tests/workspace-default-views.test.ts | Cada módulo expone al menos una vista. | No prueba la ejecución de queries ni comandos. |

### Decisión técnica derivada

No modificar todavía governed-command-map.ts ni poblarlo. La primera vertical slice debe ser una capacidad de lectura de inventario o compras —sin efecto—, pero solo después de comprobar que su contrato real y su query leen el mismo modelo de datos. Después, una escritura reversible en un entorno de prueba, pasando por AuthorityGate y OperationExecutor, con pruebas de:
1. identidad y tenant cruzados;
2. permiso ausente/revocado;
3. contrato o versión modificados tras la propuesta;
4. doble solicitud y concurrencia;
5. fallo antes de dispatch frente a resultado incierto;
6. persistencia y query posterior;
7. evento de dominio correcto;
8. recibo correlacionado con claim y decisión.

La primera capacidad de restaurante que se habilite no debe ser pago, reembolso, cierre de caja ni envío externo. Esas operaciones necesitan reconciliación específica y evidencia del proveedor.
