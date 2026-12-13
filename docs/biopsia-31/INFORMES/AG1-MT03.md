# AG1 / MT03 — Revocación y fronteras de identidad
2026-12-13 · REV3 · biopsia-31-ag1 · implementación parcial, sin certificación.
 
## Cambios verificados por lectura remota
- a4595bb3e16ddfb2539f58f2b71b6c2709a8750d: PDP valida roles humanos frescos mediante actorRolesSchema, rechaza rol agent y falla cerrado si el lookup lanza.
- 261ff6cec0c663d605fa0d71c6ec9d4a33d36db1: JWT proyecta admin empresarial a manager, igual que human-authority.ts; owner solo por membresía owner.
- 8dc541f370d25db6be40d4b8e6baacfbc0ea0fbe: prueba focal de dos tenants, revocación individual y última membresía, sin recreación.
- b81dcdff04f4970fd08b8ddb8c7fd9248458a8ec: dos pruebas focales PDP, evidencia inválida/indisponible y revocación entre decisiones.
 
## Residuales de integración prioritarios
Mantener el hunk exacto app.ts de MT01 para sustituir ActorService por JwtMembershipActorResolver. El middleware exige instancia del nuevo resolver (d0220c52f6fc9b5e87fd60c97efb2fe84252d24c); de lo contrario devuelve 503, no llama al bootstrap antiguo. Aplicar también hunk de createHumanRoleResolver y requireFreshHuman de MT02, y assertActiveAccount para enlaces de MT01. No editar app.ts fuera de propiedad. Revisar pruebas históricas que esperan alta implícita y adaptar fixtures al aprovisionamiento administrativo explícito; no restaurar JIT. AG10: consumidores directos de ActorService; AG3: Gate y Google OAuth; AG5: CAS/alcance físico. No se garantiza atomicidad entre comprobación y efecto remoto. 
 
## Evidencia y límites
Adenda y BIO-22 reconsultados: BIO-22 sigue plantilla; informe arqueológico reciente no localizado en revisión previa; mapa anterior conservado, CORE13 ya contrastado MT01 sin recuperación compatible de JWT. No se afirma lectura analítica exhaustiva de todas las biopsias. Pruebas añadidas, no ejecutadas; solo API GitHub, sin typecheck ni CI acreditado. No main, merge, despliegue ni efectos externos. Cierre del carril con residuales explícitos; el coordinador debe integrar y certificar antes de producción.
