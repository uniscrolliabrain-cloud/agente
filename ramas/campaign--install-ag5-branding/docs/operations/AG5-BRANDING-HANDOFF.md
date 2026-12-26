# AG5 Branding — handoff de integración

Base padre: BIOPSIA-33 9043ebf878687fda575d88f1c29f8d90f41c8124.
Hijo: campaign/install-ag5-branding, compilador exportado en 64093c9c, tests 3e40a820.

## Frontera
El cuaderno editorial no es una publicación aprobada. C9 fija profile, schema, domain y organization pero no expone en su contrato actual una revisión tipada de design tokens. No se crea un almacén alternativo. El puerto PublishedBrandReader requiere un lector de publicación autorizado y fresco, todavía no montado. No debe conectarse a un GET de notebook sin aprobación.

## Integración pendiente
1. Construir en el hijo npm ci && npm run verify:parent. Transferir los siete tarballs y parent-install.json mediante canal de build confiable; fijar el digest del manifest fuera del paquete. Verificar con scripts/branding/verify-artifacts.mjs.
2. Resolver las siete dependencias locales con pnpm, lockfile y revisión de posibles colisiones de nombres. No instalar paquetes homónimos desde registro público. El padre usa Zod 4, el hijo Zod 3; intercambiar DTO JSON, no schemas.
3. Importar estáticamente compileBrandTokens de @agntia/domain. Conectar createPublishedBrandPort a un lector aprobado real. Montar createBrandingCapabilityPackage e installBrandingPackage en composición C8 con medición confiable de artefactos; no usar un verificador que devuelva el pin sin medir.
4. Publicar contratos y autorizar roles por el mecanismo vigente, exigir perfil governed_v2 y verificar binding de tarea. Ejecutar executeBrandingVertical con pasos compile y save_artifact, pins de contratos y revalidación de fuente.
5. IAMotion y WebStudio deben resolver el artefacto existente mediante autorización del padre, verificar manifest, tenant y SHA256. No compartir automáticamente ni copiar identidad.
6. Ejecutar pruebas del hijo, verify:parent, typecheck del padre, pruebas focales y vertical real con dos tenants, revocación, replay y receipt. Probar límite de 64 KB del adaptador nativo.

## Estado
Código parcial, pruebas no ejecutadas, sin instalación efectiva, sin publicación, sin deploy. No merge a main. No confundir tests con dobles con evidencia productiva. La vertical devuelve receipt nulo para needs_review, y sólo receipt durable de save_artifact en éxito. La disponibilidad entre capacidades requiere comprobar el lector nativo real.
