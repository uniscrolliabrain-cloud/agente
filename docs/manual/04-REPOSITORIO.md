# Mapa del repositorio

El manifiesto raíz identifica el proyecto `agente`. pnpm organiza los workspaces `apps/*`, `packages/*` y `workspaces/*` cuando existen. El lockfile fija la resolución de dependencias.

| Ruta | Responsabilidad |
|---|---|
| `apps/server` | API Hono, autenticación, núcleo, runtime y servicios |
| `apps/web` | Aplicación React/Vite y workspaces |
| `apps/computer` | Entorno aislado de ejecución y herramientas Python |
| `apps/worker` | Worker de navegador Playwright |
| `apps/site` | Sitio web |
| `apps/ui-lab` | Laboratorio e histórico de prototipos |
| `packages/domain` | Contratos TypeScript/Zod |
| `packages/integrations` | Adaptadores de servicios |
| `packages/backends` | Backends y composición |
| `packages/workspaces` | Módulos especializados de workspaces |
| `clientes` | Definiciones, plantillas e información empresarial |
| `tests`, `scripts` | Regresiones y utilidades operativas |
| `infra`, `ops`, `.github` | Infraestructura y automatización |
| `vendor` | Artefactos de dependencias fijadas |
| `docs/manual` | Quince documentos técnicos canónicos |
| `docs/resources` | Recursos técnicos y fixtures de referencia |
| `docs/legacy` | Archivo documental con rutas originales |

Para extender el software, localiza primero el contrato y el punto de composición, luego el ejecutor y sus consumidores. No deduzcas que una ruta está activa por su existencia. Los archivos empresariales, las skills consumidas por el runtime y los fixtures no se consideran manuales del repositorio.

Las referencias históricas conservan el SHA y la estructura de origen. El archivo no debe usarse como catálogo de funciones vigentes.

## Navegación para desarrolladores

Empieza por el contrato de dominio y continúa por el punto de entrada, la composición del servicio, el almacenamiento o ejecutor y las pruebas. Las aplicaciones y paquetes contienen código y documentación local que puede tener función operativa. No trasladar automáticamente datos, manifiestos, skills ni archivos consumidos por CI.

## Archivo documental

La reorganización inicial conserva el árbol documental de origen en `docs/legacy/`, incluidos archivos auxiliares de la antigua carpeta docs. Los recursos técnicos se agrupan en `docs/resources/`; los documentos operativos de aplicaciones y empresas conservan sus rutas cuando corresponde. Los enlaces históricos pueden referirse a rutas o commits antiguos; no deben interpretarse como documentación activa ni como garantía de que todos los enlaces relativos históricos sigan navegables.

Véase [Instalación](05-INSTALACION.md) y [Contribuir](../../CONTRIBUTING.md).
