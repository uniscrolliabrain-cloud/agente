# MT07 · Infraestructura, coding y despliegues

| Servicio | Evidencia acotada | Decisión pendiente |
| --- | --- | --- |
| GitHub | Token de Doppler autentica. El padre y los 16 repos hijos del inventario son legibles. En todos reporta push/admin. | Leer con GitHub App o token fino. Separar permisos de paquetes, escritura y administración del operador. |
| GitHub Actions | API de workflows 200, 27 declarados. CI de MT-02 en main verde. | Valor de rollback por workflow y entorno. Los dispatches quedan reservados. |
| Fly | App configurada coincide. Una máquina started y un volumen en ams. La máquina no informó checks configurados. | El entorno observado no acredita región de Fast en producción. Verificar API, worker, Computer bridge y volúmenes separadamente. |
| Vercel | Tres proyectos visibles con su token. | Seleccionar equipo/proyecto correcto y revisar despliegue actual e historial de rollback en lectura. |
| Cloudflare | Token activo, zona 200, 62 registros DNS informados, cero scripts Workers visibles. | Confirmar zona/cuenta del servicio previsto, permisos de lectura mínimos y alertas. |
| Doppler | Solo una configuración autorizada. | Visibilidad de dev, dev_personal, stg y prd se mantiene pendiente. |
| Supabase | JWKS HTTPS 200 con una clave ES256; DSN de sesión Supavisor. | Falta rol efectivo PostgreSQL, políticas RLS de producción y verificación de una sesión firmada. |
| Neon | Referencia histórica en documentación. | Sin configuración activa acreditada. |
| Grafana / Sentry | Grafana 503 al consultar organización; Sentry 403 al consultar el proyecto. | Revisar egress y disponibilidad para Grafana. Confirmar token project:read, región y organización para Sentry. |
| Docker Registry / storage | Sin ámbito de registro/bucket certificado. | Identificar registro, identidad de pull, namespace y digests. Storage de pruebas necesita ACL por tenant. |

Los 16 repos se verificaron por API contra [child-inventory.ts](../../../packages/domain/src/child-inventory.ts).
Un 200 de metadatos no certifica checkout de dependencias privadas ni instalación de un paquete C8. La
selección/publicación de capacidades permanece con A08/B06. No se ejecutó código de los repos hijos.
El bridge privado y embebido de Agntia Code conserva su circuito [Code](../../../apps/server/src/code/bridge.ts).
B09 certifica VM, identidad de run, entradas, aislamiento de proveedores, recibo y cancelación.

MT-02 integrado en `761686a8`. Su [informe](../../plano/informes/MT-02.md) propone backup, dry-run y rollback.
El diagnóstico histórico probó PostgreSQL 17.11, pgvector 0.8.2 y `BYPASSRLS=true` para un candidato. La campaña
solo leyó JWKS y metadatos. Para producción, cotejar el DSN efectivo de API/worker con un login restringido
y observar las políticas de `records` directamente. Grants de PostgREST, Auth y `service_role` se revisan
aparte de las garantías del runtime.

Para futuras verificaciones, Fly permite inspeccionar máquina, volumen, status y release, Vercel el historial
de deployments, Cloudflare la zona y revisiones. El runbook de rollback debe identificar release, imagen y
configuración exactas, y comprobar health por entorno antes de cualquier control operativo.

[CI de MT-02](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48654235798) ·
[Diagnóstico histórico Supabase](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/44746607204)
