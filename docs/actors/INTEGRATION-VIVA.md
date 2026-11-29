# ACTORS / VIVA — contrato de coordinación inicial
Baseline d56da2c68d17c0fcbd8951c1c2bc08d3499b5809. Main observado 7048c9b8d699c589c808e9a8c2daf5d1e09f6320. No merge ni deploy.
## Ownership
ACTORS: dossiers declarativos nuevos bajo clientes/*/personas, docs/actors, módulos aislados packages/domain/src/actors, scripts/actors y tests/actors. No cambiar persona.json ni stats.json existentes hasta verificar consumidores. VIVA conserva kernel, bootstrap, registry, Cognition, grafo, bus, runtime, compilador empresarial, rutas, vistas y configuración de producción. Landing y UI Lab: adaptadores independientes, sin sustitución visual.
## Contratos observados
- packages/domain/src/agent-persona.ts: schema estricto; capabilities y metadata son descriptivos para ACTORS. No copiar metadata arbitraria a artefactos nuevos.
- apps/server/src/engine/agents/personas/loader.ts: descubre subdirectorios con persona.json. Añadir ese archivo puede provocar carga automática: prohibido para dossiers no instalados.
- registry.ts: register permite fallback enabled desde metadata; nunca usar ese fallback para nuevas instancias. canStartWork no sustituye autorización del kernel.
- kernel/personas-bootstrap.ts: InstalledPersonaRecord, id tenantId:personaId, activación explícita; malformada se registra deshabilitada. ACTORS no escribe persona-instances.
- conversation-profile.ts: perfil descriptivo, authority none; selección autorizada por tenant y owner.
- resolver.ts: AgentSkin efímero; no usar como autorización ni presencia verificada.
## Handoff propuesto
Compilador offline recibe catálogo, revisión y referencias fijadas. Devuelve plan sin escrituras, digest y candidato AgentPersona validado; sin activación efectiva, owners ni SOPs asignadas. VIVA resuelve instancia, membership, activación y autorización. Identidad global y personaId local son claves diferentes. Ningún dato empresarial entra en catálogo reutilizable.
## Gates
G0 remoto verificado, checkout local y baseline ejecutable pendientes. G1 inventario parcial en 04-CATALOG.md. G2-G5 pendientes. No se han ejecutado tests. Antes de integrar comparar HEAD de VIVA, revisar cambios y ejecutar typecheck, pruebas focales y gate. Rollback por revert de commits ACTORS, nunca force push.
