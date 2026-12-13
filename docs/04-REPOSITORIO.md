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
| `docs` | Manual canónico y datos auxiliares requeridos |
| `legacy` | Archivo documental con rutas originales |

Para extender el software, localiza primero el contrato y el punto de composición, luego el ejecutor y sus consumidores. No deduzcas que una ruta está activa por su existencia. Los archivos empresariales, las skills consumidas por el runtime y los fixtures no se consideran manuales del repositorio.

Las referencias históricas conservan el SHA y la estructura de origen. El archivo no debe usarse como catálogo de funciones vigentes.
