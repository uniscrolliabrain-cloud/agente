# Agntia Ops — MT01: auditoría de acceso operativo
Fecha: 2026-12-18 (Canarias). Base main: `aa1e398e05b6692b6e7fb831bc22a67286044891`. Rama: `campaign/agntia-ops`.

## Mandato y alcance
Codex y Claude Code deben poder diagnosticar y operar la infraestructura autorizada sin que el fundador navegue entre paneles. No se ha modificado un secreto, permiso, cuenta, despliegue o base de datos. El código vigente prevalece sobre documentación histórica. Esta auditoría examina el repositorio y evidencia Actions; no certifica el estado actual de las credenciales de los proveedores ni las sesiones externas.

## Hallazgos verificables
| ID | Evidencia y defecto | Severidad | Corrección propuesta |
|---|---|---|---|
| OPS-01 | `.doppler.yaml` configura `agntiapro/dev_campaign_transversal_leads_ia`; `doppler.yaml` configura `agntiapro/dev`. Documentación y workflow usan `prd`, no `prod`. Los dos archivos discrepan; no está demostrada su precedencia en cada sesión. | Alta | Selección explícita de proyecto/config por entorno, sin autodetección implícita; comprobar identidad del destino; no fallback a prd. |
| OPS-02 | `apps/server/src/code/tool-gateway.ts` fija `doppler.names` a dev y `fly.machines.read` a `agente-eb4t4a`, mientras deploy certificado y configs actuales usan agntiapro-api/worker. No hay matriz de destinos. | Alta | Corregir targets mediante catálogo validado; nunca permitir que un parámetro libre elija producción. |
| OPS-03 | `apps/computer/Dockerfile.coder` instala pi/opencode, Node y utilidades básicas, pero no instala gh/doppler/flyctl/vercel. `providers.ts` excluye intencionadamente credenciales del entorno de hijos. Por tanto el gateway actual depende de CLIs/config externa y no prueba acceso del sandbox. | Alta | Ejecutor separado de la sesión de código con herramientas fijadas y credenciales por operación; NO ampliar allowlist de secretos del motor. |
| OPS-04 | `scripts/lib/connections.ts`: Fly retorna ok con token presente sin FLY_APP_NAME; Vercel prueba /v2/user, Cloudflare solo verify, Grafana /api/org, Sentry solo formato DSN. No acreditan permisos operativos sobre recursos concretos. | Alta | Diferenciar PRESENTE/AUTENTICADO/RECURSO_VERIFICADO/OPERACIÓN_PROBADA; un target ausente nunca es PASS. |
| OPS-05 | `tool-gateway.ts` solo tiene comandos fijos de consulta; sin operaciones sobre Supabase, Grafana, Sentry, Cloudflare o Neon. Persistencia de stdout acotada para sesiones pese al comentario «No output persistence»; no retornar respuestas arbitrarias de proveedores. | Alta | Reutilizar canal existente donde proceda, con resultados estructurados y redacción, no shell arbitrario. |
| OPS-06 | `.github/workflows/deploy.yml` usa `vars.DOPPLER_CONFIG || 'prd'` también en preview; exige apps preview específicas, pero la config de secretos debería comprobarse explícitamente para que preview no use secretos prd. | Alta | Rechazar combinación entorno/destino/config incompatible; revisar solo en cambio autorizado. |
| OPS-07 | Deploy completo falló el 17/12 en `pnpm test`, antes de acceder a proveedores. No atribuir ese fallo a Doppler/Fly. | Media | Separar fallos de gate, auth, red, recurso y operación. |
| OPS-08 | `scripts/secrets-check.ts` valida contrato/presencia; `scripts/connections.ts` diferencia shell de Doppler, ya hay infraestructura de observación. | Reutilizar | No crear un segundo sistema de secretos ni observabilidad. |

## Evidencia operativa de GitHub Actions (histórica)
- [Deploy general 50124216745](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50124216745): typecheck PASS, pnpm test FAIL, Fly/Vercel/humo SKIP. No se consultaron logs con contenido potencialmente sensible.
- [Fly API certificado 50130326454](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50130326454): 17/12 PASS, paso de deploy API preservando secretos PASS. No acredita worker ni token Doppler ni acceso desde Codex/Claude.
- [Vercel canonical web 50144577616](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50144577616): 17/12 PASS, validación exacta de proyecto, despliegue, promoción y humo PASS. No acredita acceso desde sesiones externas.
- [Observatorio 50269890861](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50269890861): 18/12 PASS del workflow; no implica que todos los conectores estén operativos.

## Matriz de certificación pendiente
| Proveedor | Evidencia de código o CI | Prueba real requerida (solo lectura inicialmente) |
|---|---|---|
| Doppler | configs y preflight de CI | dev/stg/prd elegidos explícitamente; nombres/recuento sin valores; alcance de servicio |
| GitHub | CI y conector de esta sesión accesibles | identidad separada Codex/Claude, repo exacto, lectura; dispatch solo política autorizada |
| Fly | API prod CI PASS histórico | API+worker, identidades y apps por entorno; lista/estado exactos |
| Vercel | CI PASS histórico | organización/proyecto agntiapro-site exacto; acceso a deployments |
| Cloudflare | sonda de token | cuenta/zona/Worker específicos; permisos de lectura |
| Supabase | sondas JWKS y contrato auth | acceso a proyecto de administración; no confundir anon/service key con management |
| Neon | Postgres documentado y configs Fly | proyecto/rama concretos por entorno, metadata de lectura; no consultar datos de clientes |
| Grafana | dashboard provisioning y sonda org | dashboard/datasource exactos con identidad operativa |
| Sentry | exportador y DSN | organización/proyecto e incidencias mediante token de lectura; DSN no es gestión |
| Google Cloud | integración OAuth de producto | proyecto y servicios de infraestructura mediante identidad apropiada |
Toda prueba real sin acceso autorizado = NOT_RUN, nunca PASS por presencia de una variable.

## MT02 — implementación mínima
1. Inventariar recursos reales mediante runner autorizado (sin volcar valores), identidades diferenciadas por agente y entorno. Catálogo con targets permitidos; no inventar IDs.
2. Aprovechar `scripts/connections.ts`, gateway de Code y Actions actuales. Interfaz común doctor/status/deploy/logs/rollback, inicialmente solo diagnósticos; schema tipado y acciones enumeradas. Utilizar el runner privilegiado separado de procesos de código, no pasar DOPPLER_TOKEN ni secretos globales al LLM.
3. Doctor: CLI instalada/versión, red, credencial, tenant/proyecto/config, recurso, permiso verificado, recibo con fecha y error clasificado. Prohibir impresión de secretos, dumps, respuesta cruda y ejecución de shell libre. Timeouts, auditoría y fail-closed.
4. Separar CI de producción de ramas no confiables: acciones de mutación ejecutadas únicamente desde revisión/artefacto trusted y política explícita; secretos inyectados solo en proceso necesario, evitando acceso por código de ramas arbitrarias. Lectura limitada por entorno; aprobar operaciones críticas. Reutilizar workflow certificado, no duplicarlo.
5. Documentar instrucciones comunes AGENTS.md y CLAUDE.md (referencia a un solo procedimiento). Verificar tests positivos/negativos (target ausente, config incorrecta, scope insuficiente, red caída, redacción, cambios no autorizados).
6. MT03: ejecutar desde Codex y Claude Code por separado; recoger recibos reales DEV y PROD de lectura; validar deploy/rollback únicamente con autorización y destino acordado; emitir lista exacta de credenciales faltantes o de autorizaciones iniciales inevitables.

## Estado de entrega
MT01: auditoría estática y evidencia histórica CI completadas. Acceso directo a paneles, permisos/token actuales y certificaciones de los agentes: NOT_RUN. No se han ejecutado tests ni despliegues nuevos (cambio documental). No merge a main.
