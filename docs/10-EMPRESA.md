# Empresa compilada, organización y profesionales

La empresa es la unidad de información y gobierno del producto. Su identidad, objetivos, documentos, roles, procedimientos y relaciones pertenecen al dominio empresarial. Los repositorios de capacidades aportan mecanismos para procesarlos, no una copia canónica de la empresa.

## Modelo

`clientes/` contiene definiciones, plantillas y ejemplos; existen directorios para agntia, agntia-iadev, agntia-sevende y maitreya, entre otros. Los manifiestos de empresa, equipo, SOP y personas son entradas a procedimientos de validación y materialización. La presencia de una carpeta no prueba que exista un tenant operativo publicado.

Los roles determinan el trabajo y permisos disponibles; las personas y perfiles profesionales representan identidad y contexto, no un permiso implícito. Las asignaciones conectan personas, roles y tareas. Un objetivo empresarial se desarrolla en planes y operaciones con evidencia; el éxito requiere resultado verificable.

## Implementación

`packages/domain/src/company-definition.ts`, `company-schedule.ts`, `business-schema.ts`, `actor.ts`, `assignment.ts`; `apps/server/src/engine/build-applier.ts`, `actors/`, `assignments/`, `planner/`, `orchestrator/`, `agents/personas/` y `company-routes.ts`.

## Ciclo de vida

Definir → validar → revisar → publicar configuración autorizada → resolver catálogo y roles → operar → observar → proponer cambios. No confundir borrador, vista previa, publicación ni ejecución. El tenant y la versión de configuración deben acompañar el trabajo. Las actualizaciones requieren control de concurrencia, reversión y verificación de consumidores. Las migraciones de datos productivos exigen una decisión explícita.
