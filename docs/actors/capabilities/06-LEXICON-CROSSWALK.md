# Léxico y crosswalk — macroturno 07
Base 5d8e410f2e3379b55eb66e41a5ac6179a5564981. Inventario JSON recontado: 217 declaraciones, 216 IDs. 34 módulos. 54 meta-secciones. 18 superficies principales documentadas. No reextracción de contratos en este turno.
## Reglas
Identidad semántica family/key, binding source/nativeId, referencia tenantId/instanceId/revision según semantic-lexicon.ts c10de773. No deducir slug válido ni equivalencia por puntuación. Cada declaración conserva fuente. refund.issue tiene dos declaraciones, no fusionar hasta comparar inputs, efectos, outputs y políticas. semanticIdentity null hasta resolver. No publicar bindings ni ontología. 
## Crosswalk
ontology-crosswalk.json contiene 217 filas, defaults por workspace, no clasificación atómica validada. Taxonomías 01–18 del blueprint, dominios candidatos abreviados (finanzas incluye gestoría). Familia null cuando no hay correspondencia clara con enum activo. actionCandidate null: revisar cada contrato y elegir un verbo existente, no inferir por nombre. Los defaults requieren revisión por operación: por ejemplo expense.record, inventory.sync, refund.issue, role.assign. No equivalen a grants.
## Proyecciones
Una fuente canónica, índices por actor, dominio, taxonomía, workspace y capacidad. LAIA cobertura holística; Marcos procedimientos; Antonio economía; Juan gestoría; Ana personas; Pedro ingeniería/seguridad. Cada proyección conserva fuente, revisión, madurez, evidencia, límites y autoridad none. No mezclar conocimiento editorial con datos de tenant.
## Representación
contains, represents, supports-intent, offers-interaction según representation-ontology.ts. No usar actor/event como target de represents. Mantener fuentes separadas para IDs locales repetidos. No confundir representación con ejecución.
## Gate
Recuento y unicidad comprobados sobre inventario publicado; no tests del repo, no validación Zod ni verificación backend. Pendiente revisión atómica, slug, bindings, permisos, eventos y subcomponentes. Próximo: dossiers por actor con referencias y cobertura secundaria.
