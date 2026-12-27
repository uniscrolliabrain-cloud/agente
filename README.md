# AgntiaPro

Infraestructura de inteligencia empresarial distribuida para compilar, operar y evolucionar empresas mediante lenguaje natural, conocimiento persistente y ejecución gobernada.

AgntiaPro separa la información de cada empresa de la maquinaria que la procesa. Los profesionales digitales representan funciones y contextos; las capacidades son operaciones especializadas; el núcleo común controla su ejecución. No es un conjunto de agentes independientes con permisos propios.

**Estado:** desarrollo activo, versión de paquete `0.2.0-beta.1`. Esta documentación describe el diseño y los componentes presentes, no certifica el despliegue ni promete disponibilidad comercial de cada función.

## Inicio rápido

Requisitos: Node.js >=22.6, pnpm 11.19.0 (según package.json). Desde la raíz:

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm typecheck
pnpm --filter @agente/web typecheck
pnpm dev:all
```

El servidor usa modo sample por defecto (puerto 8787). Consulta [Instalación](docs/manual/05-INSTALACION.md) antes de conectar cuentas, bases o proveedores reales.

## Modelo operativo

Slow propone → Kernel valida y autoriza → Runtime ejecuta → Fast comunica. Los resultados retornan como evidencia y alimentan el conocimiento de la empresa. Una propuesta, aprobación o aceptación no equivale a un efecto confirmado.

## Estado

La campaña de cierre está en marcha. Su estado y las comprobaciones pendientes están en el [handoff](docs/pendientes/campana/HANDOFF.md). Qué queda, qué sale y qué se guarda está en el [plan de cierre](docs/pendientes/CIERRE.md); qué hay y cómo está cada cosa, en el [mapa](docs/mapa/MAPA.md); las ramas con trabajo propio, en [ramas](docs/pendientes/RAMAS.md).

## Documentación

| Documento | Propósito |
|---|---|
| [Mapa del código](docs/mapa/CODIGO.md) | Qué hace cada carpeta y cada archivo |
| [Índice de documentación](docs/README.md) | Qué es vigente y dónde está lo antiguo |
| [Visión](docs/manual/01-VISION.md) | Identidad, propósito y principios |
| [Producto](docs/manual/02-PRODUCTO.md) | Experiencia, usuarios y superficies |
| [Arquitectura](docs/manual/03-ARQUITECTURA.md) | Límites y flujos |
| [Repositorio](docs/manual/04-REPOSITORIO.md) | Mapa del monorepo |
| [Instalación](docs/manual/05-INSTALACION.md) | Entorno local y paquetes |
| [Configuración](docs/manual/06-CONFIGURACION.md) | Entornos y secretos |
| [Kernel](docs/manual/07-KERNEL.md) | Identidad, autoridad y gobierno |
| [Runtime](docs/manual/08-RUNTIME.md) | Tareas, SOP y resultados |
| [Cognición](docs/manual/09-COGNICION.md) | Fast, Slow, conocimiento y aprendizaje |
| [Empresa](docs/manual/10-EMPRESA.md) | Compilación, organización y roles |
| [Capacidades](docs/manual/11-CAPACIDADES.md) | Contratos y extensión |
| [Integraciones](docs/manual/12-INTEGRACIONES.md) | Proveedores y adaptadores |
| [API](docs/manual/13-API.md) | Contratos HTTP |
| [Operaciones](docs/manual/14-OPERACIONES.md) | Observabilidad, pruebas y despliegue |
| [Roadmap](docs/manual/15-ROADMAP.md) | Evolución del producto |

[Contribuir](CONTRIBUTING.md) · [Instrucciones para agentes de código](AGENTS.md) · [Seguridad](SECURITY.md) · [Cambios](CHANGELOG.md) · [Archivo histórico](docs/legacy/docs).

La licencia del repositorio se encuentra en [LICENSE](LICENSE). El archivo histórico no es documentación vigente ni un indicador de funcionalidades activas.

## Alcance del software

El repositorio contiene la API, el runtime de tareas, la arquitectura cognitiva, la aplicación web y los servicios auxiliares de navegador y Computer. Los paquetes especializados amplían el repertorio de capacidades sin sustituir el núcleo. El catálogo instalado, la publicación empresarial y la autorización efectiva son condiciones distintas.

La web del proyecto es [agntiapro.com](https://agntiapro.com). La licencia del código se consulta en LICENSE; el acceso al repositorio y la disponibilidad de servicios se gestionan por separado.

## Cómo leer el manual

Los documentos de arquitectura describen responsabilidades e invariantes; los de instalación y operaciones describen procedimientos de trabajo; los de producto explican las superficies y la dirección funcional. Los borradores no constituyen una certificación. Los contratos y comandos deben contrastarse con el código de la versión utilizada.

El manual reside en `docs/manual/`, los recursos técnicos en `docs/manual/resources/` y los originales históricos en `docs/legacy/`. Las skills y el contenido empresarial con función operativa mantienen sus rutas en las aplicaciones y empresas correspondientes. No usar informes históricos como mandato vigente.
