# Cloudflare / WhatsApp DEV — bitácora 2026-11-28

## Fuentes
Auditoría estática de main en 7048c9b8d699c589c808e9a8c2daf5d1e09f6320, no certificación de un deploy:
- scripts/lib/connections.ts:291–299,671–677: sonda Cloudflare verifica token; no demuestra permisos de escritura Workers.
- docs/operacion/INVENTARIO-CONEXIONES-Y-GUIA-COPILOTO.md:74–80,166–206: inventario y flujo de operación manual por Doppler.
- docs/operacion/AUDITORIA-EXTERNA-2026-11-06.md:86–105,153: token amplio llegó a Fly y se retiró de ambas apps; rotación pendiente de confirmar. No inferir que el token actual sea el mismo.
- docs/operacion/DESPLIEGUE.md:142–148,400–404: token Fly histórico limitado a agente-eb4t4a, exclusión de credenciales de infraestructura del runtime.
- .github/workflows/configure-prod-db.yml:44–75,147–149: busca candidatos de DSN, incluidos Supabase, y cambia DATABASE_URL productivo. NO ejecutar para inventario.
- apps/ui-lab/src/full-app.tsx y apps/ui-lab/src/comunicaciones/ComunicacionesWorkspace.tsx: demo actual con fixtures; conservar componente y CSS.
- apps/ui-lab/docs/dashboards/06-settings/agntia-code/10-infraestructura/CAPACIDADES-FUTURAS.md: recursos por entorno, plan previo, nunca credenciales en navegador.
- pnpm-workspace.yaml: incluye apps/*, packages/*, workspaces/*.
Búsqueda en main por wrangler y agntia-whatsapp-dev sin resultados; no se acredita configuración Worker preexistente por esa búsqueda.

## Evidencia del operador
Doppler autenticado desde ~/agente; config explícito agntiapro/dev_campaign_transversal_leads_ia. Se observaron los cinco nombres de WhatsApp y las tres variables Cloudflare. Presencia no equivale a vigencia.
| Operación GET | Resultado | Interpretación |
|---|---|---|
| Workers scripts | HTTP 200, success=true, sin nombres impresos | Lectura de la lista autorizada; no prueba edición ni ausencia absoluta de recursos |
| Pages projects | HTTP 403 | Acceso denegado a esa operación |
| D1 database | HTTP 401 | No autorizado en esa operación; no prueba falta de D1 |

No hubo creación, modificación ni despliegue. No se almacenan IDs, tokens ni cuerpos.

## Decisión provisional
Usar Worker con assets como candidato a laboratorio autónomo. No se necesita Pages si esa opción pasa validación. Preferir credencial dedicada DEV para deploy, separada del token DNS/histórico; nombre propuesto CLOUDFLARE_WORKERS_DEV_API_TOKEN. Verificar permisos y cuenta en dashboard sin cambiar token anterior. No introducirlo en bundle, runtime, Git ni logs. D1 dedicado es alternativa a Supabase si se aprueba permiso y recurso; no usar base compartida.
Destino de código propuesto: apps/whatsapp-dev/ (aislado bajo apps/*). No creado aún; confirmar arquitectura y gate de datos antes de añadir build/configuración. No tocar UI Lab original, workflows de producción ni campañas. El laboratorio solo recibe texto, no envía ni simula resultados del runtime. Ver WHATSAPP-DEV.md.

## Próximo gate
Inspeccionar permisos efectivos del token (lectura no equivale a edit); comprobar tipo de destino de DATABASE_URL y SUPABASE_DATABASE_URL sin imprimir DSN, y verificar independencia de producción antes de cualquier consulta de negocio o escritura. Después decidir D1 dedicado o Supabase DEV. Si token requiere nuevo permiso, crear credencial de despliegue acotada con autorización, no ampliar la histórica. Verificar coste y plan. No cambiar callback de Meta hasta tener endpoint autenticado y almacenamiento DEV certificado.
