# MT03 — Ensamblaje cognitivo nativo
Inspección estática de main, 2026-12-17. No certificación ni publicación. Aplicable a las siete ramas; leer también docs/agentes/PLAN-MAESTRO-INTEGRADO.md en main.

## Mecanismos recuperados
- scripts/pmv-agentes.ts (blob 7d41d1bec490fab2fc26f690a211b8a415103108): rosterFor, pinnedSources, candidateFor, preparar, openSession, probar. Compila actor/identity.json, professional.json y cognition.json desde bytes de commits; no toma persona.json operativo. Publicación/activación separadas. El harness de prueba usa proveedor simulado y memoria working, no acredita aprendizaje durable desde chat ni calidad real del modelo. No ejecutar publicar en producción en esta campaña.
- scripts/lib/viva-actor-publication.ts (0a4681f70c929c88e0ce9a5cb690cdb94c3c9f28): publicación con aprobación, plan staged, revisión y proyección.
- apps/server/src/engine/agents/personas/conversation-profile.ts (60ea835275ba4d1751d6a3acadd9aeb8b4140e7c): perfil autorizado por tenant/actor, activación y canStartWork; render de perfil descriptivo <=8000 bytes, no grant.
- apps/server/src/engine/cognition/v2/prompts.ts (7f1cb545c76b74f3873c378bde24b06a6e5d5f4b): registro durable del prompt servido, snapshot, referencias, presupuesto Fast global 32000 bytes, un prompt por lane/runKey. Es registro de ejecución, no catálogo de prompts especializadas.
- tests/agntes-professional-prompt.test.ts: presupuesto, procedencia de publicación, principal autenticado, referencia workspace y aislamiento. No ejecutados.
- clientes/agntia/sops.ts: SOPs existentes con llm_generate, recall_memory, query_business y save_artifact. No inferir que equivalen a publicación cognitiva o que están instalados.

## Defectos/gaps concretos
1. packages/domain/src/actors/founder-organization.ts (3420100e28f3302c8863d9dcb4f966931bd27db3) contiene seis posiciones digitales; Carla no está. Su incorporación exige manifest/componentes revisados, roster y pruebas, sin conceder permisos por configuración. No activar legacy.
2. LAIA actor/identity.json (84000d2088f539f04d653f1721b917da93b3c6c2) ya tiene 6 rasgos y 10 quirks; Marcos (fd80f9011d3cbcf7d906b3111c9b553e01477700) 5 y 8. Enriquecer de forma selectiva, no reemplazar por borrador MT02. LAIA enumera cuatro compañeros en pautas históricas; reconciliar siete inteligencias. Marcos contiene una pauta comercial anterior; mantener restricciones y resolver vigencia de oferta con founder.
3. LAIA actor/cognition.json (c9f16a9550d2baa45ba3df867db2fda8f357e279) tiene 22 temas, knowledgeRefs vacío, presupuesto 8000. Incluye precio orientativo histórico pendiente de validar, campaña temporal y roster antiguo; no presentar como estado vigente. Temas descriptivos no equivalen a RAG recuperable.
4. PMV remember usa identidad humana y memoria working con TTL 3600000, no prueba de patrimonio departamental persistente ni aprendizaje autorizado desde conversación. No utilizar como sustituto.
5. No se acredita selección de múltiples system prompts por actividad/cliente/proyecto/canal solo por existir PromptRegistry. Localizar catálogo/selector nativo y sus pruebas antes de proponer extensión.
6. COG/RAG 45 candidatos: mapear por semántica y recibos, no inventar IDs registrados. La existencia de recall_memory no acredita escritura gobernada ni recuperación relacional por persona.

## Siguiente ejecución local aislada
En checkout limpio y convergido, con dependencias instaladas, verificar roster, componentes y hashes; usar PMV en entorno de prueba nuevo (no datos reales), proveedor simulado y pnpm pmv:agentes probar conforme script/package.json. Capturar SHA, resultados y errores; no ejecutar publicar --confirmo. Después añadir pruebas focales de selección contextual, aprendizaje aprobado y recuperación tras sesión nueva, revocación, identidad distinta, aislamiento tenant/cliente y trazabilidad. Proveedor simulado no prueba naturalidad; evaluación conversacional real requiere fase separada.
## Estado
Inspección estática; no tests ni cambios de runtime. Este documento no es una configuración activa. Las ramas individuales conservan MT01/MT02 como candidatos. La convergencia deberá integrar cambios mínimos comprobados y preservar originales.
