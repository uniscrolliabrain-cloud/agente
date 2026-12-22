# Reparto inicial — MT01 (solo investigación)
Los agentes de ingeniería son sesiones de trabajo, no los empleados digitales de la empresa. Se propone un máximo inicial de cuatro, ajustable por Alfonso. Todos leen el mismo README, AGENTS y PROMPT. Ninguno modifica código en MT01.

| Agente | Misión y fuentes iniciales (lectura) | Escritura exclusiva |
|---|---|---|
| AG1 | Núcleo de tareas y planificación: kinds, estados, admission, planner/replanner, service, worker, SOPs, idempotencia, recuperación. Contratos y tests existentes. | agentes/AG1/ |
| AG2 | Trabajo empresarial: objetivos, asignaciones, agenda, roles, SOPs/capacidades, bitácora LAIA y fuentes reales. Traducir necesidades a contratos ya existentes. | agentes/AG2/ |
| AG3 | Superficies Task Planner: web, workspace tareas/automatizaciones, UI Lab de referencia, API cliente y proyecciones. Inventariar UX real, vacíos y estados falsos; no rediseñar aún. | agentes/AG3/ |
| AG4 | Circuitos transversales y certificación: rutas HTTP, store, persistencia, permisos, paginación, observabilidad, tests y trazabilidad extremo a extremo. Independiente de implementadores. | agentes/AG4/ |

Cada agente entrega MT01.md en su zona: inventario funcional con rutas/símbolos y SHA; contratos productor-consumidor; qué funciona solo por código, qué tiene test y qué tiene evidencia real; hallazgos priorizados con reproducción; propuesta de un corte mínimo con criterio medible; archivos candidatos (no reservados todavía); dependencias y trabajo que no se debe duplicar.

## Reserva MT02 (pendiente)
El coordinador revisará los cuatro informes y registrará aquí por tarea: ID, propietario único, rutas exactas autorizadas para escritura, dependencias, contrato acordado, pruebas y criterio de salida. Sin reserva no hay implementación. Los cambios en fronteras se programan secuencialmente y se valida cada corte antes del siguiente.
