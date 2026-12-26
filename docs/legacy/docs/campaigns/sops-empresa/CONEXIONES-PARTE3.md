# Conexiones: parte 3

Rama `campaign/sops-empresa`. No se tocan repos hijos ni claves, no se despliega y no se fusiona a `main`.

## Hecho en esta rama

- **WebStudio real.** `webstudio.artifact.inspect` se instala desde `vendor/agntia-webstudio-capabilities-0.3.0.tgz` con el pin de `scripts/webstudio-pin.ts` (`pnpm webstudio:pin`), que ya queda en `.env.example` (`CAPABILITY_PACKAGE_PINS`). La receta real `auditar-web-lead` ejecuta su paso `inspeccion_html` con esa capacidad cuando recibe `html`; la prueba ejecuta la receta completa y comprueba que el paso no se salta y devuelve el resultado del paquete. El perfil gobernado exige además el bundle de empresa con la capacidad.
- **Aprobación de capacidades.** Si un paso `capability` usa una capacidad con `requiresApproval`, la tarea queda en `waiting_approval`, la propuesta aparece en las aprobaciones existentes (`actions`, `/api/actions/pending`) y la tarea no despacha nada. Al aprobarla, la tarea continúa por ese mismo paso una sola vez con `state.approvalId`; el `CapabilityRunner` revalida capacidad, tarea, tenant, principal, revisión, datos y caducidad antes de despachar, y el claim impide repetir. Al denegarla, la tarea falla sin llamar al adaptador. Se conservan las reglas de caducidad, hash, tarea activa, aprobador explícito y permiso `actions.approve`; no se pide conexión Google/Resend porque no hay proveedor externo.
- **Detalle de webstudio.** La capacidad fijada es la inspección pura del HTML que aporta la receta (`createWebstudioInspectionPackage`); `webstudio.audit.html` (auditoría contra `web_artifact` aprobado de la empresa) sigue disponiblesolo con un puerto de host que lea el grafo de empresa.

## Lista corta del resto (eligir cuáles)

| Área | Qué da | Qué hace falta de ti | Estado |
|---|---|---|---|
| Ventas | `sales.quote.calculate`: presupuesto calculado sobre catálogo y precios vigentes; exige aprobación. | Paquete `@agntia-ventas/sales` y snapshots autorizados y vigentes de catálogo/precios (`SALES_QUOTE_SNAPSHOTS`) en el host. | No instalada; el instalador necesita puerto de host. |
| Branding | `branding.compile-design-tokens`: compila los tokens de diseño desde un snapshot de marca aprobado; no exige aprobación propia. | Paquete de branding, snapshot de marca aprobado y el compilador de branding en el host. | No instalada; sin snapshot no compone. |
| Marketing | `marketing_segment_audience`: audiencia de un segmento desde snapshot y criterios autorizados; exige aprobación. | Paquete `@agntia/marketing-sdk` y puertos de snapshot/criterios de marketing en el host. | No instalada; sin puerto falla al componer. |
| Redes | `social.account.health` (salud de cuentas locales autorizadas) y `social.publication.prepare` (prepara publicación, nunca publica: `published:false`). Sin aprobación. | Paquete `agntia-redes`, cuentas sociales autorizadas y proyección/evidencia de la empresa. | No instalada; sin puerto no compone. |
| Clientes | `clientes.case.read` (leer un caso) y `clientes.case.open` (abrir caso; exige aprobación). | Paquete `agntia-clientes` y store/lectura de casos (`ClientesReadPort` o `clientesPg`) con autoridad de lectura. | No instalada; sin puerto de host no compone. |
| Vídeo | `video_preview`: vista previa de un clip; exige aprobación. | Paquete `@agntia/video` 0.4.0 (`dogfooding-02/`) y puente de vídeo + identidad de ejecución en el host. | No instalada; sin puente falla. |
| Seguridad | `security.assets.read`, `security.findings.read`, `security.jobs.read`: lectura de activos, hallazgos y trabajos; exigen aprobación. | Paquete de ciberseguridad y puente SDK + identidad + delegación de un uso en el host. | No instalada; sin puente falla. |
| Drive | `search_drive_files`, `read_drive_file`: buscar y leer archivos de Drive; solo lectura, sin aprobación. | Conexión Google Drive del tenant (OAuth ya existente) y pin nativo `@agntia/google-drive-read`; perfil publicado/tenant en modo live. | No instalada; sin pin no hace nada y sin conexión se deniega. |

Cada una se conecta luego igual que WebStudio: pin verificado en `CAPABILITY_PACKAGE_PINS`, puerto de host explícito en la composición y prueba con la receta real que la use. Este documento no instala ni activa ninguna de las ocho.
