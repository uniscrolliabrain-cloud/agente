# Registro forense de persistencia

Fuente: árbol c783baed391d7df8bb1568dbeaee0a914629a8f6. Prioridades preliminares. Distinguir defecto de código, riesgo condicionado y estado productivo sin verificar.

| ID | Hallazgo | Evidencia y condición | Prioridad |
|---|---|---|---|
| DB01 | Incompatibilidad Cognition V2 / shared RLS | apps/server/src/app.ts L128–145: full V2 rechaza MULTI_TENANT_SHARED=true; persona tenants se desactivan y chat sigue V1. .github/workflows/configure-prod-db.yml L141–151 impone ese modo al cambiar DSN. No bajar seguridad para activar V2. | P0 |
| DB02 | TLS acoplado al certificado anterior | fly.toml L21, fly.worker.toml L21, db.ts L628–647: DATABASE_CA_FILE /app/prod-ca-2021.crt y verificación estricta. Configurar CA/hostname adecuados al destino, jamás desactivar verificación por conveniencia. | P0 migración |
| DB03 | Backup local excluye DB externa | backup.ts L96–138: copia files y session-signing-key, delega recuperación DB al proveedor (texto Neon). Copias locales no sustituyen PITR ni recuperación fuera del volumen. Preservar además datos de clientes y demás artefactos tras inventario. | P0 |
| DB04 | Candidato histórico con BYPASSRLS | 20 nov workflow run 44746607204, job 136323444833: PostgreSQL 17.11, vector 0.8.2, rol_bypassrls=t, 1 tabla public, origen Doppler prd. Aplicación Fly omitida; no prueba rol efectivo actual. db-rls.ts L102–142 rechaza roles privilegiados/propietarios y privilegios peligrosos. | P0 condicionado |
| DB05 | Selección DSN por conectividad, cambio parcial de workers | configure-prod-db.yml L110–151 elige primer SELECT 1 exitoso; no verifica identidad ni integridad dataset; fallo de actualización worker tolerado. Riesgo de split-brain de aplicación o base equivocada, no incidente demostrado. | P0 |
| DB06 | Fallback RAG costoso si falta vector | engine/rag.ts L244–306,539–578: consulta vectorial SQL frente a recorrido keyset, coseno y BM25 en aplicación. db.ts L805–855 puede dejar pgvectorReady false. Medir cobertura y latencia; exigir extensión e índices en destino de producción. | P1 |
| DB07 | Segunda conexión que debe conservarse | config.ts L181–188, app.ts, docs/manual/06-CONFIGURACION.md: BUSINESS_DATABASE_URL distinto de DATABASE_URL. No consolidar ni sustituir automáticamente. Es riesgo de migración, no bug funcional demostrado. | P0 migración |

## Evidencias adicionales
- package.json L106–115: PGlite y pg; no SDK Supabase en búsqueda.
- apps/server/src/auth.ts L28–77 sesiones persistidas, users.ts scrypt; oauth-login.ts OAuth propio; config.ts L255–262 AUTH_PROVIDER session por defecto y alternativa supabase.
- apps/server/src/engine/auth/jwt.ts, jwt-verify.ts, app.ts L790–800: Supabase JWT verificable con firma/JWKS y claims, activación condicionada. Mantener compatibilidad si hay consumidores.
- kernel/config/database-resolver.ts y kernel/tenancy/database-resolver.ts: adaptadores Supabase declarados no cableados; revisar imports efectivos antes de eliminar.
- files.ts usa fs, escrituras atómicas y metadatos Store; no equivale a inventario completo de todos los archivos.
- worker-entry.ts y cognition-worker-entry.ts exigen DATABASE_URL; PGlite pertenece al proceso API.
- db-rls.ts L36–142: migración explícita de RLS, FORCE ROW LEVEL SECURITY, binding app.tenant_id y rol runtime restringido. No usar superusuario en runtime.
- [CI B01 14 dic](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49284618714): postgres:17-alpine, test records-rls y paso Cognition transactions, durable bus and RLS exitosos. Compatibilidad parcial PostgreSQL estándar, no certificación integral ni de pgvector en ese fixture.
- [Diagnóstico 20 nov](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/44746607204/job/136323444833): prueba de conexión exitosa, pasos de aplicar y health omitidos.
- fly.toml L5–10,84–94: RTT transatlántico histórico Neon Ohio ~100 ms y arranque ~20 s; no prueba región ni latencia actuales.
- No se ha consultado DSN efectivo, contenido real de DB, tamaños, roles productivos, backups del proveedor, dependencias de repos hijos completos ni consumidores externos. No publicar secretos.
