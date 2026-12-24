# 04 · Preparación para auditar con Claude

Guía para que Claude CLI (dentro del servidor o en una copia del repositorio) audite esta entrega con contexto, sin repetir trabajo y sin romper invariantes.

## 1. Qué debe saber antes de leer código

- Repo: `uniscrolliabrain-cloud/agente` (**público**). Rama de entrega: `informe/auditoria-observabilidad-2026-12-24`.
- La rama contiene los commits de ayer y de hoy:
  - `f89320f41` observabilidad real y diseños;
  - `91a282e75` auditorías transversales;
  - `abeb92554` merge de `campaign/informes-sprints` (`8613992cd`, `e29b70995`);
  - `d544126a7` paquete de reportes;
  - `17483b7bf` integración de `main` actualizado (`54db1324c`);
  - `6042093fa` reauditoría y mejoras.
- Base: `campaign/sops-empresa` (`abc91a3c4`); `origin/main` en `54db1324c` (incluye el PR #178 y 96 commits nuevos; antes `7b839fa7f`).
- Invariantes del repositorio (`AGENTS.md`): el tenant, el rol y la política salen de puertos confiables, nunca de un LLM; no convertir resultado incierto en éxito; no tocar secretos, cuentas, Fly, Doppler ni bases productivas sin autorización; no hacer force-push, reset, despliegue ni merge a `main`.
- Alcance de auditoría: solo **leer y verificar**. Si se pide un arreglo, que sea mínimo, en rama aparte, con pruebas.
- Lo que no se puede verificar desde el repositorio: estado real del servidor, base de datos, Doppler, Fly, GitHub Actions, créditos de modelos. Debe figurar como `NOT_RUN` o `VERIFICAR`, no como supuesto.

## 2. Orden de lectura recomendado

1. `AGENTS.md`
2. Este paquete:
   - `docs/observabilidad/entregas/2026-12-24/README.md`
   - `docs/observabilidad/entregas/2026-12-24/01-relacion-de-trabajo.md`
   - `docs/observabilidad/entregas/2026-12-24/03-catalogo-de-descubrimientos.md`
   - `docs/observabilidad/entregas/2026-12-24/05-verificacion-y-pendientes.md`
   - `docs/observabilidad/entregas/2026-12-24/06-reauditoria-2026-12-24.md`
   - `docs/observabilidad/entregas/2026-12-24/hallazgos.json`
3. Auditorías de detalle:
   - `docs/observabilidad/auditorias/README.md`
   - `docs/observabilidad/auditorias/2026-12-24-codigo-muerto.md` y `.json`
   - `docs/observabilidad/auditorias/2026-12-24-duplicados-sin-web.md`
   - `docs/observabilidad/auditorias/2026-12-24-multitenant-por-instalacion.md`
   - `docs/observabilidad/auditorias/2026-12-24-multitenant-anexo-tecnico.md`
4. Diseños:
   - `docs/observabilidad/2026-12-24-diseno-ux-observabilidad.md`
   - `docs/observabilidad/2026-12-24-diseno-botones-auditoria.md`
5. Cambios reales:
   - `git show --stat f89320f41`, `git show f89320f41`
   - `git show --stat 91a282e75`
   - `git show --stat abeb92554`
   - Código nuevo: `apps/server/src/engine/observation/overview.ts`, `apps/web/src/workspaces/observability-v1/{OverviewPanel,ContextPanel,workspace-registry}.tsx|ts`, `tests/observacion/overview.test.ts`.

## 3. Preguntas para falsificar las afirmaciones (no dar nada por bueno)

1. ¿`GET /api/observation/overview` exige administrador y tenant de sesión? ¿Respeta la frontera de operador para la salud de exportadores? ¿Puede filtrar datos de otra empresa o secretos?
2. ¿El informe usa solo reglas existentes (`evaluateAlerts`) o duplica umbrales?
3. ¿Los 30 espacios de servidor y web coinciden en id, etiqueta y estado? ¿24 listos, 2 parciales y 4 sin fuente?
4. ¿`entregas`, `contexto` y `egress` muestran datos reales y declaran lo que falta? ¿Algún espacio sin fuente pinta ceros?
5. ¿Los enlaces externos solo aceptan https público sin usuario/consulta? ¿Se puede colar un token en un enlace?
6. ¿Los cambios de gates dejan el informe publicable pero ponen el run en rojo si falla un gate? ¿El artefacto y el resumen se suben siempre?
7. ¿El arreglo CSS de `.ob-finding-list header` es suficiente y no rompe móvil? (No se probó móvil: decirlo.)
8. ¿Los 6 ficheros de `andamiaje` siguen sin uso? ¿Los 7 de `sin-uso-revisar` tienen alguna referencia viva? ¿Las huellas SHA-256 del JSON coinciden?
9. ¿Las 7 claves de `package.json` siguen sin consumidores? ¿`dev:doppler` sí se usa?
10. ¿Las 5 listas de gates existen tal como se describen? ¿Siguen sin usar el registro único?
11. ¿Los duplicados de serialización canónica son realmente distintos (filtrado de `undefined`)? ¿Unificarlos cambiaría hashes?
12. ¿El multitenant usa 3 lecturas de store mínimas por petición? ¿RLS abre transacción y `set_config` por operación fuera de transacción? ¿Los `scanPartitions` consultan por empresa?
13. ¿La membership se usa en 25 ficheros? ¿Qué pasa si se quita del todo en vez de conservar una fila por usuario?
14. ¿`configure-prod-db.yml` escribe `MULTI_TENANT_SHARED=true`? ¿Qué implica si producción ya lo aplicó?
15. ¿`backup-tenant.ts` y `backup.ts` omiten la base? ¿`databaseMode()` clasifica `127.0.0.1` como embebido?
16. ¿Los tests de RLS se saltan sin fixture y el workflow no corre en esta rama?
17. ¿`acme-owner.ts` no tiene importadores? ¿`DatabaseTenantResolver` no se instancia?
18. ¿Las 62 recetas SOP y los sprints N1–N6 mantienen sus resultados PASS/SKIP/NOT_RUN? ¿El merge de `.env.example` conserva las dos variables?
19. ¿El resumen para agentes (`format=md`) no incluye secretos y sirve para una lectura rápida?
20. ¿Las fases 5–6 del diseño de UX (fuentes `rag`/`rls`/`auditoria`, lectura interna de Grafana/Sentry, resumen con modelo) siguen sin implementar?
21. ¿`/overview` devuelve 400 `INVALID_QUERY` con ventana o formato inválidos, y 403 a un miembro no administrador?
22. ¿Sin sesión de operador, Sentry queda `unknown` aunque `SENTRY_ORG` exista? ¿Con salud refleja `configured`, `disabled`, `invalid` o `degraded`?
23. ¿El validador web rechaza ids duplicados, URLs con consulta/fragmento y hallazgos con espacio destino inexistente?
24. ¿Las 7 claves inertes de `package.json` ya no están y `dev:doppler` sigue presente?
25. ¿Coinciden las cifras actualizadas de multitenant (tenantId 4.960 en 349 `.ts`; `"default"` 126; tests 588, 402 con tenant)?

## 4. Comandos de verificación

```bash
# Estado y commits
git status --short
git log --oneline --graph -12
git show --stat f89320f41 91a282e75 abeb92554

# Referencias del código sin uso (sin legacy ni estos informes)
git grep -n -E 'kafka|with-read|user-header|response-edit|userHeaderMiddleware|withRead|branding-source|acme-owner|DatabaseTenantResolver' \
  -- ':!docs/legacy' ':!docs/observabilidad' ':!*lock*'

# Huellas del código sin uso
sha256sum apps/server/src/engine/events/exporters/kafka.ts \
  apps/server/src/engine/authz/with-read.ts \
  apps/server/src/middleware/user-header.ts \
  dev.ps1 scripts/audits/capture-log-samples.ps1 \
  scripts/audits/check-secret-redaction.ps1 \
  scripts/audits/find-hanging-before.ps1 scripts/audits/test-coverage-report.ps1

# Comprobaciones de multitenant
git grep -n -E 'findMembership\(|membershipsFor\(|tenantState\(|hasDurableMemberships\(|tenantAccess\(' -- apps/server/src | wc -l
git grep -n 'MULTI_TENANT_SHARED' -- ':!docs/legacy'
git grep -n -E 'backup-tenant|databaseMode|server-signing' -- apps/server/src/backup.ts apps/server/src/backup-tenant.ts

# Pruebas focales (sin desplegar nada)
corepack pnpm typecheck
corepack pnpm --filter @agente/web exec tsc --noEmit
corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=180000 --test-force-exit \
  tests/observacion/overview.test.ts tests/sprints-runtime.test.ts
```

Para ejecutar RLS real hace falta un Postgres desechable y lanzar `b01-rls-fixture.yml` o poner `B01_RLS_FIXTURE_URL`; no apuntar nunca a una base real.

## 5. Prompt listo para Claude CLI

Pegar tal cual en una sesión de Claude CLI abierta en el repositorio, en la rama `informe/auditoria-observabilidad-2026-12-24`.

```text
Eres auditor de solo lectura del repositorio uniscrolliabrain-cloud/agente.
Trabaja en la rama informe/auditoria-observabilidad-2026-12-24 (no cambies de rama, no hagas push, no despliegues, no toques main).

Objetivo: auditar de forma independiente el trabajo de ayer y hoy y sus descubrimientos. No des nada por bueno sin comprobarlo en el código versionado.

Lee, en este orden:
1. AGENTS.md
2. docs/observabilidad/entregas/2026-12-24/README.md
3. docs/observabilidad/entregas/2026-12-24/01-relacion-de-trabajo.md
4. docs/observabilidad/entregas/2026-12-24/03-catalogo-de-descubrimientos.md, 05-verificacion-y-pendientes.md, 06-reauditoria-2026-12-24.md y hallazgos.json
5. docs/observabilidad/auditorias/*.md (código muerto, duplicados, multitenant y anexo)
6. docs/observabilidad/2026-12-24-diseno-ux-observabilidad.md y 2026-12-24-diseno-botones-auditoria.md
7. git show f89320f41, git show --stat 91a282e75, git show --stat abeb92554

Reglas:
- Sin uso no es igual a muerto: no propongas borrar andamiaje ni ficheros sin-uso-revisar sin confirmación.
- Separa lo comprobado (con fichero y línea) de lo no comprobado. Si no puedes ejecutar algo, escribe NOT_RUN y por qué.
- No leas secretos ni config productiva. No ejecutes nada que escriba en bases, Fly, Doppler o GitHub.
- No confíes en los informes: intenta falsarlos. Si una cifra o afirmación no coincide, dilo con evidencia.
- Puedes ejecutar typecheck y pruebas focales; no la suite completa ni workflows.
- No propongas cambios de la web fuera de observabilidad; el resto de la web está excluido.
- Repo público: no incluyas datos de empresa, tokens ni rutas locales sensibles.

Responde con este formato:
1. Veredicto breve (qué aguanta y qué no).
2. Tabla de hallazgos: ID | afirmación | resultado (CONFIRMADO / REFUTADO / PARCIAL / NO VERIFICABLE) | evidencia (fichero:línea o comando).
3. Discrepancias con los informes de la rama.
4. Riesgos que faltan en el catálogo.
5. Siguiente paso mínimo y seguro, en orden.
6. Comandos ejecutados y resultados; lista NOT_RUN.

Empieza leyendo los documentos y verificando las 20 preguntas de la sección 3 de 04-prep-auditoria-claude.md.
```

## 6. Decisiones que necesita el responsable (no se pueden tomar solas)

1. **Ficheros sin uso:** confirmar qué es andamiaje y qué es obsoleto (R01–R07); no se borra nada.
2. **Claves de `package.json`:** autorizar o no la limpieza de las 7 claves.
3. **Migración de gates:** llevar las 5 listas al registro único y después retirar `run-gates.ts`.
4. **Botones de auditoría:** token fino de GitHub, confirmar `workflow_dispatch` en `main`, presupuesto/clave de IA, publicación en `observatorio` y sesión de operador.
5. **Multitenant:** confirmar si producción usa `MULTI_TENANT_SHARED=true` y/o `AUTH_PROVIDER=supabase`; decidir si se conserva una membership por usuario; aprobar fases de migración por cliente; resolver el backup de la base antes del primer cliente de pago.
6. **Servidor:** ejecutar el diagnóstico de solo lectura y pasar la salida (ver [05](05-verificacion-y-pendientes.md)).
7. **Datos que faltan:** Grafana/Sentry dentro de la app, fuentes de `rag`, `rls`, `auditoria`, resumen con modelo y latencia de voz.
