# Crear tenant — manual operativo inicial (v0.1)
Fecha: 2026-12-14. Auditoría estática de main, árbol 5c6e9cb0d05a123bac63a6e737e7148fed228c42. No ejecutado contra producción. No es autorización de alta, cambio de secretos o despliegue.

## 1. Alcance y fuentes
Separar instalación del producto (infraestructura común), alta de empresa (identidad y persistencia), compilación/publicación de actores, activación y exposición HTTP. No diseñar otra ontología ni otro runtime.
Cuatro entradas reales: [agntia](../../../../../clientes/agntia), [agntia-iadev](../../../clientes/agntia-iadev), [agntia-sevende](../../../clientes/agntia-sevende), [maitreya](../../../clientes/maitreya). Las cuatro tienen agency.json, team.json, sops.ts y personas/. No confundir con default, _example, _base, _template, _academia o ACME histórico. No se ha consultado la DB viva; existencia en Git no certifica alta. Maitreya declara instalación pendiente en su README, aunque fly.toml ya lo incluye en COGNITION_V2_PERSONA_TENANTS; configuración no prueba despliegue.

## 2. Inventario de caminos
- [bootstrap-agency.ts](../../../../../scripts/bootstrap-agency.ts): loadCompanyFolder valida slug=tenantId, SOPs no vacías, team, personas y referencias. Resuelve humanos desde manifiesto privado (--humans=...) o --admin=... . --plan/--dry-run salen antes de crearStore. --create-users crea usuarios de plataforma user con contraseña aleatoria. 
- [agency-bootstrap.ts](../../../../../scripts/lib/agency-bootstrap.ts): bootstrapAgency ejecuta transacción, registro global, comprobación de conflicto de owner, membresía, memorias, schema común, registros iniciales y SOPs/personas. Preserva schema y registros existentes, publicaciones gobernadas; --force puede sobrescribir SOPs. El CLI normal cambia la membresía primaria del owner. No repetir sin revisar.
- [provision-agntia.ts](../../../../../scripts/provision-agntia.ts): camino directo DB, identidad y membresía; puede crear admin global y cambiar primaria. No recomendar como alta genérica de clientes.
- [admin-tenants.ts](../../../../../apps/server/src/admin-tenants.ts): POST /api/admin/tenants solo registro; POST /:tenantId/members incorpora usuarios existentes. Admin de plataforma requerido. Suspensión y tombstone de baja.
- [provision-client.ts](../../../../../scripts/provision-client.ts): camino histórico por HTTP, y modo plan de bundle. No asumir equivalencia con bootstrap.
- [provision-acme-tenant.ts](../../../../../scripts/provision-acme-tenant.ts): demo histórica, no usar credenciales sintéticas ni ejecutar sobre producción.
- [provision-vertical-slice.ts](../../../../../scripts/provision-vertical-slice.ts): plan/apply/check de bundle versionado. Tiene variante existing-owner, preservación de primaria y comprobación de owner. Auditar contrato completo antes de elegirlo como instalador canónico.
- [actors/compile.ts](../../../../../scripts/actors/compile.ts): compilación de actor/candidato/catálogo; no instala tenant.
- [pmv-agentes.ts](../../../../../scripts/pmv-agentes.ts): preparación local y publicación explícita con --confirmo; usa DATABASE_URL si existe, local si no. Publicar no es mera compilación.
- [capability-installations.ts](../../../../../apps/server/src/capability-installations.ts): composición de instalaciones; index.ts consume pins. No inferir disponibilidad por presencia de paquete.

## 3. Entrada mínima actual y planificación
```text
clientes/<slug>/
  agency.json
  team.json
  sops.ts
  personas/<id>/persona.json
```
Manifiesto humano privado separado: array de email, name, role y responsibility opcional, con owner. No guardar contraseñas ni tokens. Para owner único, se puede usar --admin.
```bash
pnpm install --frozen-lockfile
pnpm bootstrap:agency --profile=clientes/<slug>/agency.json --admin="$OWNER_EMAIL" --plan
```
Sustituir <slug> por un ID real, no ejecutar literal. Plan no comprueba DB, CORS, OAuth ni estado del deployment; importa código TS del tenant, por lo que exige fuentes confiables. No copiar datos reales de otro tenant. Un tenant vacío sin SOPs no pasa hoy loadCompanyFolder: decidir en campaña posterior cómo admitir esqueleto mínimo sin introducir SOPs ficticias.

## 4. Infraestructura común y fases
Node >=22.6, pnpm 11.19 según package.json; lockfile congelado. API: build:server y start; frontend: apps/web/Vite; API local 8787. PGlite para entorno embebido local, DATABASE_URL para Postgres compartido y workers separados; BUSINESS_DATABASE_URL independiente cuando corresponda. Fly declara puerto 8787 y configuración de personas; comprobar entorno real, sin imprimir secretos. PUBLIC_API_URL determina callback OAuth. Revisar Dockerfile, Vite y configuración de despliegue antes de crear frontend separado. No crear DB, Fly o cliente OAuth adicional por defecto. DNS/Vercel/subdominio son exposición posterior, no alta del tenant.
Secuencia propuesta: fijar SHA → preparar fuentes → plan sin escrituras → comprobar destino y colisiones en entorno aislado → autorizar identidades → aprovisionar/bootstrap → publicar actores mediante contrato gobernado → comprobar API y worker → configurar frontend y acceso privado → certificar → autorización explícita de activación. No se ha certificado aún esta secuencia de extremo a extremo.

## 5. Identidad y aislamiento
Registro system/tenant-membership/<tenantId>; UserService para humanos; user-tenants bajo usuario para rol de membresía; tenant-membership/default bajo usuario para primaria. No confundir rol owner del tenant con admin de plataforma. TenantScopedStore y RLS para persistencia, TenantService para resolver. OAuth verifica email, aplica OAUTH_ALLOWED_EMAILS global a cuentas nuevas y existentes; no legacy exige usuario previamente aprovisionado, primaria válida, membresía y tenant no suspendido (excluye ACME). Revisar scopeMode efectivo. Callback en oauth-login.ts deriva de PUBLIC_API_URL, escribe sesión localStorage en su origen y retorna a raíz. No demuestra retorno seguro a otro subdominio: pendiente protocolo de origen y sesión, vincular tenant solicitado con membresía y negar acceso cruzado en servidor. No confiar solo en Host o frontend. Maitreya tiene además ruta privada especial con Resend, owner/recovery autorizados y AUTH_PROVIDER=session; no generalizar ni activar.
Fuentes: [OAuth](../../../../../apps/server/src/oauth-login.ts), [TenantService](../../../../../apps/server/src/engine/tenant.ts), [signup Maitreya](../../../apps/server/src/maitreya-signup.ts), [config](../../../../../apps/server/src/config.ts).

## 6. Checklist de certificación (NOT_RUN)
- SHA, lockfile, pnpm typecheck, pnpm verify:server-dist, tests focales.
- Plan válido para las cuatro empresas, repetir con slug nuevo de prueba. Registrar resultados y diferencias.
- Usuario no aprovisionado denegado; owner autorizado; usuario de A no entra B ni lee registros B; tenant suspendido y dado de baja denegado.
- Repetir bootstrap sin sobrescribir datos, sin mover primaria ajena y sin ampliar autoridad; probar recuperación tras fallo.
- Verificar registro, membresías, schema, publicaciones, capacidades, worker y sesión; comprobar DB local vs destino real.
- Verificar callback y frontend independiente, CORS y origen; prueba negativa con dos owners; ningún secreto en frontend.
- Tests candidatos: tests/agency-bootstrap.test.ts, tests/core-12/bootstrap-preservation.test.ts, tests/vertical-slice-provision.test.ts, tests/auth-me-tenant.test.ts, tests/tenant-http-e2e.test.ts, tests/core-02/tenant-lifecycle.test.ts, tests/core-02/tenant-switch.test.ts, tests/maitreya-signup.test.ts. No ejecutados mediante API GitHub.

## 7. Próximos macroturnos
MT04: comparar los cuatro manifests, contratos y rutas de instalación sin revisar contenidos de ontología. Entregable matriz de diferencias y evidencia.
MT05: trazar provision:slice, existing-owner y publicación hasta consumidor runtime; elegir entrada canónica sin añadir código. Entregable árbol de llamadas y estados.
MT06: auditar arranque API, workers, DB/RLS, configuración, dependencias, frontend y sesión entre orígenes. Entregable matriz de infraestructura obligatoria/opcional.
MT07: manual ejecutable en sandbox, comandos, precondiciones, diagnóstico y recuperación, pruebas positivas/negativas. Entregable receta certificada solo si se ejecuta realmente.
MT08: cerrar manual con resultados, gaps, decisiones explícitas y procedimiento reproducible; proponer cambios de código aparte si fueran necesarios.
