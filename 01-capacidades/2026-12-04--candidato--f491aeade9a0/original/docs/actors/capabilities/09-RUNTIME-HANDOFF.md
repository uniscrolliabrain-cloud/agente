# Handoff ACTORS → VIVA/runtime
Base 437cc506ab0f7c7ecc31e4c364af31c2b848896d. Propuesta no implementada.
## Integración existente contrastada
resolver.ts compone AgentSkin desde registry tenantId/personaId; estado efímero, nodeId persona.id. No introducir otro resolver. compiler.ts exige manifest reviewed y digest, verifica componentes JSON, devuelve installable false, authority none, activation disabled y referencias pendientes. No acepta directamente Markdown de knowledge; diseñar adaptador validado, no modificar compiler aquí. projections.ts aún no vincula componentes por digest.
## Publicación propuesta
Inventario fuente → revisión semántica por operación → manifest de conocimiento con hashes y procedencia → validación de referencias y límites → aprobación conforme a política → publicación versionada → indexación autorizada → recuperación por turno. Mantener revisión previa ante fallo; retirar fragmentos obsoletos; no inventar eventos ni contratos. VIVA decide integración con bus y grafo. 
## Límites
RAG es datos no autoridad. Separar canon, narrativa, profesional, datos tenant, evidencia y efímero. Filtrar autorización antes de retrieval y verificar al servir. No persistir secretos ni memoria privada en git. No usar K como grant. Slow propone procedimiento, kernel autoriza, runtime ejecuta, Fast comunica. Correlacionar evidencia con turno usando contratos existentes verificados.
## Gates pendientes
Validación de schema y hashes, resolución de referencias, aislamiento negativo, inyección documental, revocación, stale revision, presupuesto, rollback de índice, trazabilidad, idempotencia de publicación, prueba end-to-end. No declarar GO.
