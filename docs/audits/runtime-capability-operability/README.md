# Auditoría de operabilidad de capacidades y Runtime

Rama: audit/runtime-capability-operability  
Base: main en 5cfb4031225fe37275a2e1b1172310ee9a09b7f7  
Alcance: inspección estática focal. No se han ejecutado suites ni probado el despliegue. No hay cambios en código productivo. La rama se creó desde `5cfb4031225fe37275a2e1b1172310ee9a09b7f7`. En la comprobación actual, `main` avanzó cuatro commits (incluye cambios en `app.ts`, `github.ts` y modelos/UI); se releyeron en `main` los puntos relevantes de composición de ActionService, montaje WhatsApp y autorización de `/api/actions/:id/decide`, y coinciden con la ruta auditada. La rama está divergida respecto a `main` (cuatro commits de `main` desde la base auditada); sus commits propios son documentación de auditoría. No se ha fusionado ni reconciliado.

## Objetivo
Determinar si las capacidades pueden ser descubiertas, comprendidas, autorizadas, ejecutadas, observadas y administradas por el actor/superficie que corresponde.

Distinguir capacidad declarada, registrada, instalada, habilitada en tenant, autorizada para rol, ejecutable por el camino concreto, ejecutada, confirmada y verificada.

## Modelo
La auditoría reconoce la arquitectura distribuida de AgntiaPro: LAIA, cognición, agentes efímeros, departamentos/SOPs, workspaces, capacidades de repositorios hijos, Kernel, Runtime y servicios especializados. No propone un dispatcher nuevo ni un registro único para todos los dominios. Busca puentes que pierden contrato, descubrimientos que prometen más de lo que una ruta ejecuta y superficies de administración incompletas.

## Documentos
- 01-HALLAZGOS.md
- 02-PLAN-VERIFICACION.md
- 03-TRAZADO-PROFUNDO.md
- 04-INVENTARIO-CAPACIDADES-NATIVAS.md

## Estado de esta pasada

Trece hallazgos documentados. El inventario separa 19 tools bootstrap, 5 contratos compuestos y rutas especiales, sin confundir declaraciones con disponibilidad. Incluye brechas de contrato/planner y bridge, comandos workspace cerrados por gobernanza, publicación de patrones sin wiring productivo localizado, elegibilidad por rol, readiness, admisión SOP, semántica del censo, cobertura de pruebas y el bloqueo de la ruta `LEAD_INVESTIGATION_SOP` en perfiles gobernados, el desacople entre los cinco composites bootstrap y sus rutas propietarias, y la brecha de permiso explícito en la aprobación de WhatsApp. CAP-09/10 son hallazgos de observabilidad y tests, no nuevas capacidades de negocio defectuosas. El trazado y los límites de la evidencia están en 01-HALLAZGOS.md y 03-TRAZADO-PROFUNDO.md.

## Clasificación
- Defecto de cableado: información o implementación se pierde entre contratos conectados.
- Capacidad no disponible: declarada/diseñada, pero deliberadamente bloqueada o no instalada.
- Brecha de comprensión: el agente no recibe información suficiente para invocar correctamente.
- Brecha de administración: falta una ruta soportada para instalar, activar, retirar o diagnosticar.
- Riesgo pendiente: evidencia parcial que requiere pruebas de integración.

Los estados deny-by-default no son automáticamente bugs; deben ser visibles y explicables.

## Regla de seguridad
No modificar Kernel, Runtime, contratos, flags, bundles, paquetes, SOPs ni permisos durante esta auditoría. Los fixes se describen con alcance mínimo y pruebas propuestas. No abrir PR ni fusionar.

La ampliación CAP-12/13 rastrea ActionService (Google/Resend), WorkspaceService (Calendar) y WhatsAppOutbound (Meta/Evolution). Sus servicios especializados existen, pero no equivalen a adapters de los composites para OperationExecutor. La ruta WhatsApp requiere una prueba específica de autorización actions.approve.
