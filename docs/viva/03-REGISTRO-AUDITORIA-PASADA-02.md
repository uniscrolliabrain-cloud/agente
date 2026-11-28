# Macroturno 03 — segunda pasada
Baseline ffb10b943a9550a483124969f861d2347ffea944. Lectura estática de 16 archivos adicionales por rangos 1–100, algunos truncados en salida. No tests ni acceso a DB. 
## Evidencias
- apps/ui-lab/docs/agntia-demo/README.md: jerarquía raw founder/CEO sobre propuestas, fases 0–8 (2 no especificada, 7 requiere definición), paquete documental no certifica materialización.
- 03-compilacion-y-dataset/BLUEPRINT-ONTOLOGICO-OPERACIONAL.md: 18 taxonomías y seis ejes; atributos conceptuales no migración. No confundir taxonomías con workspaces.
- 03-instrucciones-founder-raw/03-JERARQUIA-LANDING-VERBATIM.md: landing conserva puerta comercial.
- 05-campana-unificacion-tenants/00-AUDITORIA-CODIGO-VIVO.md: auditoría histórica 23 nov distingue Interfaz navegador, ACME persistente, Studio local y fixtures adicionales. Sus hallazgos no son verificación actual de DB.
- scripts/provision-acme-tenant.ts y apps/server/src/acme-owner.ts: patrón de alta por servicios, registro system, membership, UUID; binding OAuth GitHub específico de ACME reasigna admin y tenant por defecto. No reutilizar literalmente ni renombrar ACME. Confirmar identidad real Uniscroll/Abrain antes de cualquier alta.
- apps/server/src/tenant-scope.ts: AsyncLocalStorage tenant/actor por petición.
- apps/server/src/db-rls.ts: RLS records condicionado a Postgres y MULTI_TENANT_SHARED; captura error y retorna false; verificar gate de arranque.
- apps/server/src/engine/cognition/v2/rls.ts y storage.ts: inventario estático RLS, FORCE, USING y WITH CHECK; comparar inventario con tablas instaladas, especialmente prompts y módulos nuevos. No afirmar fuga.
- apps/server/src/engine/cognition/v2/jev-composition.ts: fábrica por tenant, policy explícita, deniega sin scope/policy; secreto no concede consentimiento.
- apps/server/src/engine/capabilities/bootstrap.ts y packages/domain/src/ontology-seed.ts: vocabulario base, registro de tools y metamodelo cognitivo; preparación local separada de efecto externo. No confundir capacidad registrada con autorizada/operativa.
- apps/server/src/engine/agents/personas/bootstrap.ts: carga por tenant desde clientsDir, fail-soft; verificar stats omitidas y contadores.
- apps/web/src/api/client.ts: bifurcación demoRequest vs fetch autenticado ya existente.
- apps/ui-lab/src/registry.tsx: previews lazy, mezcla fixture/demo/api, versiones legacy explícitas; inventario parcial, no identificar automáticamente los 18 solicitados.
## Pendiente
Fuentes raw completas, rutas auth y arranque, consumidores, inventario exacto de workspaces, compilación efectiva, SOP/skills, SDK cyber y pruebas. No se cierra auditoría exhaustiva ni se inicia etapa 04. No cambios funcionales.
