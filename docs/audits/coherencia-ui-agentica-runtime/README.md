# Auditoría: coherencia UI agéntica y Runtime

**Rama:** `audit/coherencia-ui-agentica-runtime`  
**Base:** `main` en `32e570357beeaf38443f8cabdd5253b46bd529e6`  
**Alcance:** inspección estática de solo lectura; esta rama añade únicamente documentación de auditoría y propuestas.  
**No se han modificado** implementaciones, contratos, migraciones, configuración ni pruebas existentes. No se han ejecutado tests, builds, typechecks ni pruebas de navegador.

## Documentos

- [Auditoría y registro de hallazgos](./01-AUDITORIA.md)
- [Arquitectura objetivo y plan de corrección](./02-ARQUITECTURA-Y-FIXES.md)

## Tesis

La UI, el chat, Cognition V2, ConversationAgent, el orquestador, las capacidades y el Runtime deben ser proyecciones y consumidores de una misma realidad operativa del tenant. No deben convertirse en autoridades paralelas ni inferir estados a partir de texto, eventos incompletos o cachés locales.

**Principio rector:** un tenant, un contexto de ejecución verificable, un modelo canónico de operación/efecto/evidencia y varias vistas autorizadas. La UI presenta y solicita; el Kernel decide; el Runtime ejecuta; los recibos acreditan; la memoria y las proyecciones informan.

## Resultado de la inspección

Se identifican hallazgos de distinta certeza: defectos estáticos, riesgos de integración y brechas de certificación. Cada uno está etiquetado. Los hallazgos históricos solo se reutilizan cuando se han contrastado con el código actual; por ejemplo, el antiguo defecto de coerción del LLM verifier ya tiene una defensa explícita en el código actual y no se registra como bug vigente.
