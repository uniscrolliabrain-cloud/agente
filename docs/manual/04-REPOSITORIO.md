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
| `docs/manual` | Manual canónico |
| `docs/mapa/CODIGO.md`, `docs/mapa/codigo` | Qué hace cada carpeta y cada archivo del código; se rehace con `scripts/mapa-codigo.ts` |
| `docs/mapa/MAPA.md`, `docs/mapa` | Estado de cada tema e inventario por zonas |
| `docs/pendientes` | Plan de cierre, tareas, ideas y ramas |
| `docs/manual/resources` | Recursos técnicos y fixtures de referencia |
| `docs/legacy` | Archivo documental con rutas originales |

Para extender el software, localiza primero el contrato y el punto de composición, luego el ejecutor y sus consumidores. No deduzcas que una ruta está activa por su existencia. Los archivos empresariales, las skills consumidas por el runtime y los fixtures no se consideran manuales del repositorio.

Las referencias históricas conservan el SHA y la estructura de origen. El archivo no debe usarse como catálogo de funciones vigentes.

## Navegación para desarrolladores

Empieza por el contrato de dominio y continúa por el punto de entrada, la composición del servicio, el almacenamiento o ejecutor y las pruebas. Las aplicaciones y paquetes contienen código y documentación local que puede tener función operativa. No trasladar automáticamente datos, manifiestos, skills ni archivos consumidos por CI.

## Entradas ejecutables y dependencias

| Entrada | Comando declarado en el manifiesto |
|---|---|
| API | pnpm dev |
| API y web | pnpm dev:all |
| Worker de tareas | pnpm dev:worker |
| Worker cognitivo | pnpm dev:cognition-worker |
| Navegador | pnpm dev:browser |
| Compilación del servidor | pnpm build:server |
| Verificación de distribución | pnpm verify:server-dist |

El [manifiesto raíz](../../package.json) declara Node >=22.6.0 y pnpm 11.19.0 en esta revisión; [pnpm-workspace.yaml](../../pnpm-workspace.yaml) define los tres patrones de paquetes. Consultar estos archivos antes de asumir versiones o comandos. El script raíz typecheck incluye el worker de navegador; la comprobación específica de web debe ejecutarse por separado. Los comandos aquí enumerados son entradas declaradas, no resultados de pruebas.

## Archivo documental

La reorganización inicial conserva el árbol documental de origen en `docs/legacy/`, incluidos archivos auxiliares de la antigua carpeta docs. Los recursos técnicos se agrupan en `docs/manual/resources/`; los documentos operativos de aplicaciones y empresas conservan sus rutas cuando corresponde. Los enlaces históricos pueden referirse a rutas o commits antiguos; no deben interpretarse como documentación activa ni como garantía de que todos los enlaces relativos históricos sigan navegables.

Véase [Instalación](05-INSTALACION.md) y [Contribuir](../../CONTRIBUTING.md).
