# N1 · Inventario de capacidades hijas en el padre

Base comprobada en el código de esta rama (`claude/computer-grande`, 2026-12-23). No se leen README de los hijos ni se copia nada de ellos: solo cuenta lo que tiene contrato y ejecutor en `apps/server/src/engine/capabilities/` y en `vendor/`.

## Cómo se instalan hoy

- `apps/server/src/index.ts` construye las instalaciones desde `CAPABILITY_PACKAGE_PINS` (`buildCapabilityInstallations`, `apps/server/src/capability-installations.ts`). Si la variable está vacía, **no se instala ninguna capacidad hija**.
- `apps/server/src/app.ts` aplica el lote con `installCapabilityBatch`. No pasa `childCapabilityPorts` en `index.ts`: los instaladores que necesitan un puerto del host (`sales`, `marketing`, `redes`, `branding`, `clientes`, `motion`…) fallan al arrancar con `*_TRUSTED_HOST_PORTS_REQUIRED` o equivalente.
- Los contratos exigen principal, rol, governance y claim durable. Una capacidad con `requiresApproval: true` necesita `approvalId` vinculado a tarea, contenido y conexión; un paso `capability` de SOP no tiene hoy aprobación propia, así que el runner la deniega con `requires approval: <id>`.
- `capabilityRunner.runWithResult` envuelve los fallos en `RuntimeStepFailure(..., "reconcile")`; por eso el paso `capability` del SOP hace su propia comprobación previa (capacidad ausente, sin rol, requiere aprobación) y las marca como `retry_safe` **solo** cuando el fallo ocurre antes de cualquier despacho. Un fallo posterior al despacho conserva `reconcile`.

## Capacidades hijas

| Capacidad | Hijo / paquete | Dónde en el padre | Pin | ¿Aprobación? | Puerto que necesita | ¿Respondería hoy? |
|---|---|---|---|---|---|---|
| `sales.quote.calculate` | agntia-ventas · `@agntia-ventas/sales` 0.1.0 | `sales-package.ts`, `sales-bootstrap.ts` | `@agntia-ventas/sales` (verifica contratos, dominio y sales) | Sí (`requiresApproval: true`) | `SALES_QUOTE_SNAPSHOTS` con snapshots autorizados y vigentes (precios, catálogo) | No está instalada. Con pin y snapshots, el runner la deniega sin aprobación vinculada. |
| `webstudio.artifact.inspect` | agntia-webstudio · `@agntia/webstudio-capabilities` 0.3.0 | `webstudio-package.ts`, `webstudio-installation.ts` | SHA `bf47dca1…` (versión 0.3.0) | No | Ninguno: perfil de inspección con HTML autorizado; la variante de empresa exige `business-entities` `web_artifact` aprobado | No instalada por defecto. Con pin se instala la inspección pura (sin red ni escritura). |
| `webstudio.audit.html` | agntia-webstudio | `webstudio-package.ts` | el mismo | No | `web_artifact` aprobado de la empresa (`TenantScopedStore.get`) en la variante ligada | No instalada; sin fuente autorizada no se usa. |
| `marketing_segment_audience` | agntia-marketing · `@agntia/sdk` / `@agntia/marketing-sdk` | `marketing-package.ts`, `final-child-packages.ts` | `@agntia/marketing-sdk` 0.1.0 | Sí | `MarketingSdkPort` + `MarketingParentPort` (snapshot y criterios autorizados) | No instalada; sin puerto falla `MARKETING_TRUSTED_HOST_PORTS_REQUIRED`; con puerto, el runner la deniega sin aprobación. |
| `social.account.health` | agntia-redes | `redes-package.ts` | `agntia-redes` 0.1.0 | No | `RedesHealthAuthorization` (lectura local de cuentas) | No instalada; sin puerto no se compone. |
| `social.publication.prepare` | agntia-redes | `redes-package.ts` | `agntia-redes` 0.1.0 | No | `RedesPreparationAuthorization` (proyección aprobada, cuenta y evidencia) | No instalada; prepara, nunca publica (`published:false`). |
| `branding.compile-design-tokens` | agntia-branding · `@agntia/domain` / `@agntia-branding/domain` | `branding-package.ts` | pin de `@agntia/domain` | No | `BrandingCompilerPort` (snapshot aprobado) | No instalada; sin snapshot falla `BRANDING_APPROVED_SNAPSHOT_REQUIRED`. |
| `motion.behavior.compile` | agntia-iamotion · `@agntia/motion` | `iamotion-package.ts`, `iamotion-v2/install.ts` | alpha.1 en `vendor/dogfooding-02`; `installConfiguredIamotion` todavía busca alpha.0 en `vendor/` | No | Compilador de movimiento + resolución de activo autorizado (`IAMOTION_ASSET_GRANTS`) | No instalada; el instalador configurado no coincide con el archivo presente (`vendor/agntia-motion-0.0.1-alpha.1.tgz`). |
| `video_preview` | agntia-video · `@agntia/video` 0.4.0 | `video-package.ts` | `dogfooding-02/agntia-video-0.4.0.tgz` | Sí | `VideoSdkBridge` + identidad de ejecución | No instalada; sin puerto falla `VIDEO_TRUSTED_HOST_PORTS_REQUIRED`; con puerto, el runner la deniega sin aprobación. |
| `clientes.case.read` | agntia-clientes | `clientes-package.ts`, `final-child-packages.ts` | `agntia-clientes` 0.1.0 | No | `ClientesReadPort` o `clientesPg` (store + autoridad de lectura) | No instalada; sin puerto falla `CLIENTES_PG_TRUSTED_HOST_REQUIRED`. |
| `clientes.case.open` | agntia-clientes | `clientes-package.ts` | `agntia-clientes` 0.1.0 | Sí | `ClientesOpeningPort` | No instalada; exige aprobación. |
| `security.assets.read` | agntia-ciberseguridad | `cyber-package.ts`, `security-v2/capabilities.ts` | `dogfooding-02/agntia-ciberseguridad-0.1.0-alpha.4.tgz` | Sí | `CyberSdkBridge` + identidad + delegación de un uso | No instalada; sin puerto falla `CYBER_TRUSTED_HOST_PORTS_REQUIRED`; con puerto, el runner la deniega sin aprobación. |
| `security.findings.read` | agntia-ciberseguridad | idem | idem | Sí | idem | igual |
| `security.jobs.read` | agntia-ciberseguridad | idem | idem | Sí | idem | igual |
| `search_drive_files`, `read_drive_file` | `@agntia/google-drive-read` (nativo) | `google-read-package.ts`, `google-read-install.ts` | `manifestDigest` o pin nativo; exige `live` y modo `published`/`tenant` | No | `GoogleReadAuthorization` (conexión Google Drive del tenant) | No instalada; sin pin no hace nada; con pin exige conexión autorizada. |

## Utilidades sin instalador

`vm-skill-package.ts` define ocho utilidades (`vm.factura`, `vm.facturacion`, `vm.propuesta`, `vm.audit-web`, `vm.alta-cliente`, `vm.gmb-post-prepare`, `vm.social-post-prepare`, `vm.whatsapp-reply-prepare`). No hay entrada en `capability-installations.ts` ni en `index.ts` que las instale: **hoy no están disponibles**.

## Consecuencia para las recetas

Todas las recetas funcionan sin ninguna capacidad hija. Cada uso opcional es un paso `capability` con `required: false`; si la capacidad no está instalada, el paso se salta, deja constancia en el resultado y la receta sigue con el paso de modelo que ya hacía el trabajo. No se declara ninguna capacidad hija como imprescindible.
