# MT03 — runner compartido y certificación

El runner se invoca desde una misma interfaz GitHub Actions, sin entregar credenciales de proveedores al modelo. Ejecuta solamente GET explícitos, valida el recurso esperado y emite códigos de diagnóstico, sin cuerpos de proveedor, tokens ni valores de secretos. No acredita escritura o despliegue. Los comandos de despliegue existentes quedan sujetos a sus propios gates.

## Puesta en servicio (pendiente de autorización/configuración externa)
1. Revisar y certificar el SHA, integrar en main. El workflow requiere main protegido, entorno GitHub restringido a main revisado, y variable de entorno `OPS_RUNNER_ENABLED=true`. No confiar solo en la condición del YAML. No ejecutar desde ramas de agente ni habilitar secretos de producción en PR.
2. En cada entorno GitHub (development, preview, production), usar un servicio Doppler separado y limitado al config dev, stg, prd respectivamente. Reutiliza `DOPPLER_TOKEN` del entorno si existe y es adecuado; nunca copiar tokens al chat. El runner selecciona explícitamente proyecto y config y recupera solo los nombres de credenciales de proveedores que necesita. Confirmar scopes mínimos. El valor real se mantiene en memoria del runner. No se descargan todos los secretos.
3. Configurar IDs concretos con vars de entorno: OPS_FLY_API, OPS_FLY_WORKER (prod tiene targets actuales conocidos), OPS_FLY_WORKER_SEPARATE_TOKEN si procede, OPS_VERCEL_PROJECT_ID, VERCEL_ORG_ID, OPS_CLOUDFLARE_ZONE_ID, OPS_SUPABASE_PROJECT_REF, OPS_NEON_PROJECT_ID, OPS_GRAFANA_ORIGIN, OPS_GRAFANA_DASHBOARD_UID, OPS_SENTRY_ORG, OPS_SENTRY_PROJECT, OPS_GOOGLE_CLOUD_PROJECT. No inventar IDs ni duplicar destinos entre entornos sin decisión explícita. El token temporal de Google Cloud se obtiene por identidad federada cuando esté configurada; no guardar un token de larga duración. Credenciales Doppler previstas: FLY_API_TOKEN, FLY_WORKER_API_TOKEN opcional, VERCEL_TOKEN, CLOUDFLARE_API_TOKEN, SUPABASE_ACCESS_TOKEN, NEON_API_KEY, GRAFANA_SERVICE_ACCOUNT_TOKEN, SENTRY_AUTH_TOKEN. Son nombres esperados, no evidencia de existencia o alcance.
4. Dar a Codex y Claude Code identidades GitHub distintas y acceso limitado al repo y Actions para disparar y leer el workflow; secreto de proveedor NO se comparte con ellos. El acceso a Actions no equivale a autorización para desplegar: políticas de entorno deben restringir workflows privilegiados; no abrir permisos de administración. La configuración de estas identidades no se ha hecho en esta sesión.

## Ejecución por cada agente (después de integrar/habilitar)
```bash
gh workflow run agntia-ops-readonly.yml --repo uniscrolliabrain-cloud/agente --ref main -f config=dev
gh run list --repo uniscrolliabrain-cloud/agente --workflow agntia-ops-readonly.yml --limit 5
gh run view RUN_ID --repo uniscrolliabrain-cloud/agente --log
```
Repetir con stg/prd y con cada identidad; verificar run ID, SHA, configuración y resultado de cada proveedor. No repetir a ciegas si error. Diagnóstico de escritura/despliegue sigue con `.github/workflows/deploy-api-certified.yml`, `deploy.yml`, `vercel-web.yml` y políticas del entorno; no activar ninguna mutación con este workflow.

## Evidencia
- 3 pruebas nuevas offline del runner PASS mediante Node; 3 previas del Doctor PASS. No son pruebas de red ni de credenciales.
- CI del SHA MT02 951c9151621f808ecfef4f31a4afef95ef75a26c: typecheck servidor/web/worker PASS; CODE PMV PASS; PostgreSQL RLS aislado PASS; suite completa seguía corriendo al preparar este commit.
- Entorno de esta sesión: gh binario instalado, sin autenticación CLI; codex binario disponible; claude/doppler/flyctl/vercel/wrangler/supabase/gcloud no disponibles; no hay credenciales de proveedores en entorno. El conector GitHub permite acceso al repo, no certifica esas identidades ni despacho autenticado.
- Autenticación: pruebas completas Hono, despliegue y acceso real con cuenta autorizada siguen pendientes. No declarar recuperados email, Google y GitHub antes de llegar al panel y comprobar /api/auth/me en el tenant correcto.
- No se ha modificado producción, secreto, permiso ni panel. No se ha invocado el runner live.
