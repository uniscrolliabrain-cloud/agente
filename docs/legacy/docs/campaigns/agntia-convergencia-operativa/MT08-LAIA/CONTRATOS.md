# LAIA — contratos compartidos y dirección colectiva

Diseño inicial. Base técnica 8243716370a6adecf5f785b7cc504035a37f0d28; fuente empresarial fc55e715d0f11f070132b95a6c4eba41114456f4. Una empresa agntia. Reutilizar kernel, runtime, PG, tareas, eventos, cognición, Files y RAG. No crear otro orquestador ni lógica empresarial paralela.

## Circuitos candidatos
- Situación compartida: consultar registros canónicos de oportunidades, encargos, pruebas, aceptación, caja, campañas, documentos y tareas; relacionar por referencias y revisiones, no copiar estados. Mostrar fecha y cobertura. Una lectura incompleta no autoriza inferir éxito o fracaso.
- Colaboración: necesidad concreta → fuente y destinatario profesional → propuesta de handoff → validar referencia, duplicados y autoridad → tarea o comunicación interna por contrato existente → recibo. Los profesionales pueden colaborar directamente sin pasar por LAIA. No usar mensajes como única fuente de estado.
- Dependencias: identificar requisito y responsable, distinguir bloqueos reales de espera artificial, proponer trabajo independiente; resolver conflictos de recursos y compromisos por mecanismos nativos. Prioridad propuesta no equivale a cancelación o reasignación autorizada. Mantener concurrencia acotada y evitar duplicación de efectos.
- Decisión del fundador: problema, hechos, alternativas, costes, riesgos, alcance, vigencia y consecuencias → aprobación específica mediante kernel → ejecución autorizada → recibo. No pedir aprobación de cada lectura o acción ordinaria ya autorizada. No agrupar autorizaciones heterogéneas como permiso general. Si cambia revisión o alcance, comprobar validez antes de ejecutar.
- Ciclo comercial: Marcos acredita aceptación; Antonio confirma anticipo; Juan vincula documentación y permisos; Pedro ejecuta y prueba con autoridad; aceptación explícita habilita seguimiento del saldo según condiciones; Juan conserva aprendizaje; Ana/Carla comunican solo con permiso. LAIA observa y facilita, no fabrica estados ni es paso obligatorio. Si no hay anticipos, exploración privada y captación continúan.
- Inteligencia colectiva: eventos y recibos reales → indicadores deterministas con cobertura → hipótesis de mejora → contraste profesional → propuesta de prioridad o SOP empresarial → revisión. No convertir storytelling en memoria factual ni atribuir causalidad sin evidencia.

## Disciplina computacional
Slow propone, Kernel valida, Runtime ejecuta, Fast comunica. Chat y voz son interfaces, no autoridades. Reutilizar contratos de tareas, approvals, eventos, asignaciones y capacidades; comprobar IDs y puertos antes de programar. Sin nuevas capas multitenant, aprovisionamiento SaaS ni duplicación de estado; conservar identidad, autorización, atomicidad, idempotencia, auditoría y recuperación. RAG descriptivo, no fuente de permisos. No usar LLM para aritmética financiera o transiciones deterministas. Ocho ventanas de supervisión, no duración mínima ni barrera de ejecución. Limitar recursos según medición real en OPPO; no inventar capacidad instalada.

## UX para Claude
Vista dirección: objetivos y decisiones vigentes, seis profesionales con actividad real, agenda, cartera, producción, caja, demanda, conocimiento, dependencias, aprobaciones y evidencia. Cada indicador enlaza fuente canónica; estados desconocidos explícitos. Diferenciar objetivo, previsión y resultado. Mostrar alternativas de decisión y consecuencias; navegar a expediente, tarea o recibo sin duplicar datos. Agenda de ocho ventanas y múltiples ejecuciones por ventana; progreso por unidades reales. Mantener chat como interfaz adicional, no condición de operación. Handoffs directos y trazables. Estado conceptual de decisión: propuesta, pendiente, aprobada, rechazada, caducada, ejecutada, incierta; mapear a contratos nativos, no crear máquina paralela.

## Implementación posterior
Verificar contratos y puertos reales, lectura autorizada, consistencia de proyecciones, deduplicación, concurrencia, revisiones de aprobación, recuperación, fallos parciales y continuidad independiente de LAIA. Tests NOT_RUN. No cambios de código, datos, permisos ni producción.

## Bitácora transversal
Decisión del fundador: actualización cada diez minutos. Ver [contrato candidato](BITACORA-10-MIN.md). Independiente de los 112 sprints.


## Bitácora empresarial
Decisión del fundador: actualización cada diez minutos. Ver [contrato de bitácora](BITACORA-10-MIN.md), transversal a las 14 jornadas y al handoff MT09.
