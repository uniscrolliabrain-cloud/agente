# MT06 · Marketing, SEO y redes

## Evidencia

Ocho pares de ID/token de Facebook Page devolvieron metadatos 200. En dos apareció una cuenta profesional
Instagram vinculada. En una muestra se obtuvo un registro de existencia de publicación y en Instagram un
tipo de medio IMAGE. Las llamadas usaron campos mínimos. No se registraron IDs, nombres de cuentas, posts
ni imágenes. Los scopes de métricas y publicación, los límites contratados y la revisión de cada app
necesitan una comprobación separada.

Para Meta Graph, resolver la página o cuenta profesional a partir del binding de empresa. Las métricas
requieren el scope y modelo de producto vigentes de Graph. Media, publicación y programación son permisos
distintos. El [stub de Social](../../../packages/integrations/src/stubs/social.ts) no certifica el runtime
productivo. B08, A07 y A18 poseen adaptación, autoridad y uso desde el workspace.

| Proveedor | Cómo incorporar con autorización |
| --- | --- |
| LinkedIn | App y revisión de Community Management, organización aprobada, scopes de lectura y escritura separados. |
| YouTube | OAuth `youtube.readonly`, canal de prueba y cuota. La cuenta actual devolvió 403 por scope. |
| TikTok | Login Kit y revisión de Content Posting; probar primero lectura y usar cuenta sandbox si existe. |
| Business Profile | Proyecto con acceso a API y ubicación autorizada. OAuth de diagnóstico devolvió 403. |
| GA4 / Search Console | Propiedades verificadas del tenant y grants `analytics.readonly` / `webmasters.readonly`. Ambos devolvieron 403. |
| Substack | Enlace o RSS público autorizado. Sin API oficial de escritura acreditada en esta campaña. |
| WordPress | REST desde sitio staging con credencial de aplicación acotada. Versionar media y borrador antes de aprobar publicación. |
| SEO | Search Console y reportes GA4 primero. Si se compra una API externa, revisar licencia, cuota y cacheo antes de usarla. |

Mapeo de destino: Agntia Marketing y Redes para publicación y reporting; Agntia Webdesign para CMS,
SEO técnico y Search Console; Agntia IAMotion para artefactos multimedia previos a publicación.
Una capacidad de generar un artefacto no le concede permiso de publicar.

[Meta Pages](https://developers.facebook.com/docs/pages-api/) ·
[Instagram Platform](https://developers.facebook.com/docs/instagram-platform/) ·
[Google Search Console](https://developers.google.com/webmaster-tools/v1/api_reference_index)
