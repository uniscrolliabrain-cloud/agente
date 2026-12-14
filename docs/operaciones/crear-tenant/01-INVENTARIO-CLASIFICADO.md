# Inventario clasificado — fase descriptiva
Fecha: 2026-12-14. Base inspeccionada: main 170d772dab1dadc765967c35193ef8a4a8678f31. Esta fase sustituye cualquier intención anterior de elegir un instalador canónico antes de completar el inventario. No propone refactor, contratos nuevos ni cambios de código.

## Método
Cada ficha debe identificar ruta, símbolo, entrada, consumidor, salida, persistencia, dependencias, alcance (global/tenant/usuario), obligatoriedad según camino y evidencia. Estados: PRESENTE (árbol), LEÍDO (fuente), TRAZADO (productor-consumidor), EJECUTADO (prueba real), NO_VERIFICADO. No confundir existencia en Git con instalación en DB o actividad en producción. Las rutas siguientes son relativas a raíz.

## 24 familias
| ID | Familia | Inventario inicial de piezas | Estado |
|---|---|---|---|
| 01 | Identificación | engine/tenant.ts, admin-tenants.ts, system/tenant-membership, tenantId/slug | LEÍDO |
| 02 | Fuentes | clientes/{agntia,agntia-iadev,agntia-sevende,maitreya}/{agency.json,team.json,sops.ts,personas/} | LEÍDO parcial |
| 03 | Repositorios/build | package.json, pnpm-workspace.yaml, pnpm-lock.yaml, tsconfig.build.json, vendor; repos privados externos pendientes de contraste | PRESENTE |
| 04 | Identidad humana | apps/server/src/users.ts, scripts/admin-create.ts, manifiesto --humans privado | PRESENTE/LEÍDO parcial |
| 05 | Autenticación | auth.ts, auth-routes.ts, auth-signup.ts, oauth-login.ts, google-auth.ts, maitreya-signup.ts | LEÍDO parcial |
| 06 | Autorización | engine/tenant.ts, engine/authz/tenant-permissions.ts, user-tenants, tenant-membership/default, middleware app.ts | LEÍDO parcial |
| 07 | Aislamiento | tenant-principal.ts, tenant-scope.ts, db-tenant.ts, db-rls.ts | LEÍDO parcial |
| 08 | Persistencia | db.ts, TenantScopedStore, withTenantRls, DATABASE_URL, BUSINESS_DATABASE_URL, DATA_DIR | LEÍDO parcial |
| 09 | Configuración | config.ts, kernel/config/tenant-config.ts, .env.example, fly.toml | LEÍDO parcial |
| 10 | Secretos | GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, OAUTH_ALLOWED_EMAILS, configuración Resend, scripts/secrets-check.ts; valores no consultados | LEÍDO parcial |
| 11 | Infraestructura | Dockerfile, fly.toml, fly.worker.toml, fly.browser.toml, infra/compose.yaml, .github/workflows/vercel-web.yml, deploy-api-certified.yml; DNS y despliegues reales no inspeccionados | PRESENTE |
| 12 | Compiladores | scripts/actors/compile.ts, packages/domain/src/actors/compiler.ts, engine/execution/pattern-compiler.ts; loadCompanyFolder y planVerticalSlice son validadores/planificadores, no equivalentes al compilador de actores | LEÍDO parcial |
| 13 | Aprovisionamiento | scripts/provision-{client,agntia,acme-tenant,vertical-slice,whatsapp}.ts; admin-tenants.ts | LEÍDO parcial |
| 14 | Bootstrap | scripts/bootstrap-agency.ts, scripts/lib/agency-bootstrap.ts, kernel/personas-bootstrap.ts, engine/capabilities/bootstrap.ts | LEÍDO parcial |
| 15 | Actores | team.json, personas/<id>/persona.json, engine/agents/personas/bootstrap.ts, persona-instances | LEÍDO parcial |
| 16 | Publicación | scripts/pmv-agentes.ts, scripts/lib/viva-actor-publication.ts, viva-domain-publication.ts, maitreya-publication.ts, actor-publications | LEÍDO parcial |
| 17 | Capacidades | apps/server/src/capability-installations.ts, scripts/capability-pins.ts, engine/capabilities/registry.ts, CAPABILITY_PACKAGE_PINS | LEÍDO parcial |
| 18 | Kernel | apps/server/src/kernel/, composición en app.ts, tenant-config.ts | PRESENTE/LEÍDO parcial |
| 19 | Runtime | apps/server/src/engine/, app.ts, ejecución y tareas | PRESENTE/LEÍDO parcial |
| 20 | Cognición | COGNITION_V2_PERSONA_TENANTS, COGNITION_V2_TENANTS, cognition-worker-entry.ts, app.ts | LEÍDO parcial |
| 21 | Interfaces | apps/web/package.json, vite.config.ts, src/, deploy/; callback OAuth y localStorage | LEÍDO parcial |
| 22 | Procesos | index.ts, worker-entry.ts, cognition-worker-entry.ts, AGENTE_PROCESS_ROLE | LEÍDO parcial |
| 23 | Ciclo de vida | admin-tenants.ts, backup-tenant.ts, scripts/backup-tenant.ts, migrate-tenant-*.ts, backfill-task-tenant.ts | LEÍDO parcial |
| 24 | Verificación | package.json scripts test/typecheck/gate/verify:server-dist, tests/agency-bootstrap.test.ts, tests/core-12/bootstrap-preservation.test.ts, tests/vertical-slice-provision.test.ts, tests/tenant-http-e2e.test.ts, CI | PRESENTE; NOT_RUN |

Las rutas abreviadas de servidor se resuelven bajo apps/server/src/. No es un inventario exhaustivo aún.

## Comparativa de cuatro fuentes
| Característica | agntia | agntia-iadev | agntia-sevende | maitreya |
|---|---:|---:|---:|---:|
| agency.json / team.json / sops.ts | sí | sí | sí | sí |
| persona.json físicos | 5 | 5 | 5 | 6 |
| personas declaradas | 5 | 5 | 5 | 5 |
| referencias SOP en team (no SOP únicas) | 13 | 12 | 11 | 13 |
| domain | sí | no | no | no |
| businessSchema | no | sí | sí | sí |
| pipeline | sí | sí | sí | no |
| communication-cards.json | sí | no | no | no |
| alta privada específica localizada | no | no | no | sí |

Todos los agency.json tienen tenantId igual a su carpeta y claves displayName, offer, icp, pricing, tone, boundaries. No se inventaría su contenido. team.json tiene clave personas. Maitreya tiene personas/maitreya/persona.json adicional no declarada en team; loadCompanyFolder recorre team.personas, no todas las carpetas. Otro consumidor podría cargarla: pendiente de trazar. No deducir activación.

## Composición observada de infraestructura y autoridad
- index.ts llama buildCapabilityInstallations y compone createApp; el bootstrap de personas de disco que se ve en index.ts enumera default y _example. No inferir que los cuatro tenants se cargan automáticamente desde disco por esa ruta.
- app.ts crea TenantService y TenantScopedStore, resuelve principal y establece runInTenantScope antes de authzMiddleware. Completar trazado de cada rama de autenticación.
- tenant-scope.ts ofrece runInTenantScope/currentTenantScope; db-tenant.ts combina prefijo de tenant y owner con withTenantRls.
- db-rls.ts contiene enableRls, assertRecordsRls, withTenantRls; el último condiciona aplicación a store.recordsRls. Estado RLS productivo no consultado.
- worker-entry.ts y cognition-worker-entry.ts exigen DATABASE_URL cuando son procesos separados, crean store y consumen buildCapabilityInstallations; PGlite embebido pertenece al API.
- fly.toml declara COGNITION_V2_PERSONA_TENANTS para cuatro tenants; app.ts contiene guardas ante MULTI_TENANT_SHARED. No confundir flag con activación verificada.

## Próxima fase
Completar fichas de cada familia y dependencias transitivas. Clasificar obligatoriedad por camino (registro mínimo, bootstrap, bundle, publicación, acceso y ejecución), sin imponer una secuencia nueva. Inventariar consumidores de cada campo y registro. Contrastar repos externos y manifiestos privados únicamente por estructura y permisos disponibles, nunca extraer credenciales. Mantener propuestas de mejora fuera de esta fase.
