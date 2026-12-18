# Handoff final por fases
Base de referencia PR161, head previo 00fbaa9aa299169fef0269f2d4f1287075bae4b9. Revalidar main y PR antes de trabajar. Leer MT58, MT60, MT62, MT42, MT27, MT16 y docs/manual. MT58 contiene ocho heads exactos. PR161 parcial, no certificado integralmente.
## Roles
Claude prepara misiones y contratos, no implementa ni despliega. Freebuff ejecuta unidades concretas, pruebas y commits. GPT revisa propuestas, diffs, evidencia y regresiones entre fases mediante GitHub. Founder dirige. No esperar aprobaciones ordinarias dentro de una unidad; no avanzar a otra sin revisión.
## Fases
F00 convergencia y baseline: comparar main y PR144/158/159/160/161, recuperar ocho ramas, preservar cambios ajenos, verificar tipos y tests.
F01 conversación transversal/contexto: recuperar productor autorizado, revisión congelada al envío, identidad y memoria aislada.
F02 documentos/conocimiento/editor: digest persistido, migración explícita, autorización de contenido, cliente binario, revisión y fuentes.
F03 tareas/Kanban/Cartera/Estudio: CAS y permisos explícitos, unlink, estados de planificación distintos de ejecución, piloto real.
F04 comunicaciones/decisiones/efectos: identidad cuenta receptora, tests de agrupación, envío gobernado, reconciliación, evidencia externa.
F05 empresa/SOP/analítica: directorio, atomicidad edición/publicación, revisión, autorización agregada, fuentes y métricas.
F06 Code/Observabilidad: converger trabajo independiente, ejecución autorizada, evidencia y diagnósticos.
F07 certificación: suite, navegador desktop/móvil, dos tenants y actores, revocación, concurrencia, errores, idempotencia, autenticación, merge y despliegue autorizado, verificar SHA. Formación solo media publicada real.
## Contrato de misión
Cada fase en este directorio: SHA base, dependencias, código reutilizable, heads, allowlist de archivos, firmas reales, cambios por archivo, orden, prohibiciones, comandos, pruebas positivas/negativas, bloqueo/rollback, recibo. Claude entrega primero plan y F00; GPT revisa antes de ejecutar. Freebuff no decide arquitectura, no cambia contratos ni amplía permisos, no inventa mocks de producción, no desactiva tests, no fuerza pushes ni ejecuta efectos externos innecesarios. Slow propone, Kernel valida, Runtime ejecuta, Fast comunica. Reutilizar SOPs y capacidades, sin duplicar autoridad o persistencia.
## Recibo
Fase/unidad, SHA inicial/final, archivos, cambios, comandos/códigos de salida, pruebas PASS/FAIL/NOT_RUN, desviaciones, bloqueos y evidencia. Subir commits. GPT devuelve PASS/FIX_REQUIRED/BLOCKED. No certificar por cantidad de componentes. Actualizar matriz 198 solo con evidencia. No merge/deploy por Freebuff sin misión autorizada. Este archivo no implica ejecución de Claude o Freebuff.