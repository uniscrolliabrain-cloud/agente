# Workspaces y perspectiva de Antonio
Base `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Las vistas son proyecciones sobre registros, documentos y recibos existentes; no crear un store, banco, libro contable ni scheduler paralelo. Verificar rutas y contratos en código antes de implementar.

| Workspace / superficie | Qué ve o hace Antonio | Fuente canónica y límite |
|---|---|---|
| Tesorería | Saldos acreditados con fecha y moneda, movimientos confirmados, compromisos, previsión y cobertura. | Registros financieros y documentos; previsión separada de caja. |
| Propuestas económicas | Escenarios de precio, margen, esfuerzo, costes, supuestos y aprobaciones. | `sales.quote.calculate` con snapshot autorizado, artefactos y aprobaciones; cálculo no aceptación. |
| Anticipos y saldos | Condiciones 50/50, borradores, documentos, estados y evidencia de cobro. | `vm.factura`/documentos y recibos; borrador no emitido; emitido no cobrado. |
| Conciliación | Movimientos, candidatos, asignaciones, discrepancias y correcciones. | Original preservado e historial; asignación atómica e idempotente. |
| Documentos | Facturas, condiciones, justificantes, contratos y evidencia con versión y fuente. | `/api/documents` y Files; no copiar originales sin referencia. |
| Agenda y Task Planner | Ocho ventanas, cálculos, revisiones, cobros y conciliaciones con dependencias. | Proyección de tareas/runtime; múltiples ejecuciones por ventana. |
| Aprobaciones | Precio, condiciones, gasto, inversión, emisión y pago (si existiera contrato). | Kernel/aprobaciones nativas; Antonio prepara, el fundador decide. |
| Chat | Explicar cifras, supuestos, diferencias y consecuencias; pedir dato faltante. | Fast comunica; Slow propone; Kernel valida; no narrar como confirmado lo incierto. |
| Equipo | Handoffs con Marcos, Pedro, Ana, Carla, Juan, LAIA y Alfonso; referencias y estado. | `/api/company`, `/api/agent-personas` y tareas; sin pasar siempre por LAIA. |
| Centro de mando / Analítica | Caja, facturación, contribución, costes, riesgos y desviaciones con periodo y cobertura. | `/api/company`, `/api/actions`, `/api/analytics/overview`; no mezclar previsión con resultado. |
| Conocimiento | Criterios, obligaciones, condiciones aprobadas y aprendizajes con fuente y vigencia. | RAG y Files con permisos; no sustituye contrato ni recibo. |

## Experiencia y estado
Antes de una ventana Antonio lee alcance, condiciones y documentos; marca importes faltantes sin inventarlos. Durante ejecuta cálculos exactos, valida moneda/fecha y registra evidencia por elemento; pide aprobación antes de cualquier gasto, emisión o pago. Después consolida diferencias y pendientes. Estados visibles: `borrador`, `aprobado`, `emitido`, `pendiente`, `parcial`, `conciliado`, `discrepancia`, `incierto`, `revertido` (mapear al enum real). Sin datos, mostrar vacío o desconocido; no usar porcentajes ficticios. Condiciones y caja → Marcos/Pedro; coste y atribución → Ana/Carla; documentos y obligaciones → Juan; riesgos y decisiones → LAIA (bitácora cada diez minutos con hechos, cursor y deduplicación); aprobación → Alfonso.
