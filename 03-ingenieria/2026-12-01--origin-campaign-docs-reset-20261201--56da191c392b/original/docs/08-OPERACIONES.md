# Operaciones, seguridad y certificación

Stack de operación reportado: dominio agntiapro.com en Vercel, API Fly.io agntiapro-api, UI Lab Cloudflare Workers, PostgreSQL/Neon y PGlite local. Confirmar en cada despliegue la relación entorno→SHA→servicio→ruta→readiness. Última imagen Fly comunicada b8f9ea3, v41 FRA, health passing; no revalidada aquí. Política de secretos GitHub-first con Doppler espejo por dev/stg/prd; nunca registrar valores. OTel/Grafana/Sentry previstos; export batch reportado 1024/lote y timeout 5s, comprobar contrato vigente.

## Comandos existentes en main

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build:server
pnpm test
pnpm test:cognition-v2
pnpm gate:cognition-v2
pnpm verify:slice
pnpm gate
````

Verificar scripts del candidato y pruebas web/worker fuera del glob raíz. Pruebas aisladas sin credenciales ni efectos externos; sonda de proveedor solo con autorización. W0–W7 según [handoff VIVA](https://github.com/uniscrolliabrain-cloud/agente/blob/a56c0464/docs/viva/consolidation/07-EXECUTION-LEDGER.md). Registrar entorno, SHA, lockfile, comandos, exit codes, logs, SKIP/TODO y riesgos. PostgreSQL real para RLS; PGlite no sustituye prueba de aislamiento real. Restauración de DB no sustituye restart de proceso. Nunca repetir efecto desconocido.

## GO/NO_GO (0/9 acreditados en esta revisión)

- [ ] Typecheck y builds reproducibles.
- [ ] Regresiones críticas resueltas; skips justificados.
- [ ] Aislamiento multitenant, membership y autoridad real, incluidas negativas.
- [ ] Aprobaciones, idempotencia, revocación y sesiones obsoletas.
- [ ] Recuperación, replay y conciliación sin doble efecto.
- [ ] Trazabilidad de extremo a extremo y observación independiente.
- [ ] Instalación reproducible de hijos seleccionados.
- [ ] UI real sin datos sintéticos encubiertos y estados de ausencia correctos.
- [ ] Circuito empresarial real de aceptación con owner GO explícito.

No hay permiso de merge, deploy, provisioning real ni activación TRAINING por este documento. Canary, backup/restore y rollback verificados antes de release; si un gate falla, conservar evidencia y corregir el candidato. El estado operativo se actualiza únicamente con resultados reproducibles.
