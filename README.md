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

## Ramas importantes

Trabajo reciente que **no está entero en `main`** y no debe perderse. Revisado el 23 de diciembre de 2026.

- **No borrar ninguna de estas ramas**, ni fusionarlas enteras sin revisar: varias son antiguas y `main` ha avanzado.
- Son ideas, planes o código por integrar. No son instrucciones activas ni prueba de que algo funcione.
- Al crear una rama importante, añadirla aquí. Al integrarla, quitarla.
- Las ramas retiradas están en la rama [`archivo`](https://github.com/uniscrolliabrain-cloud/agente/blob/archivo/INDICE.md): un índice con el enlace a cada una, tal como estaba, y cómo recuperarla. No se borra ni se une a `main`.

### Dirección y visión

| Rama | Qué guarda |
|---|---|
| [`ideas/app-ventana-y-agentes`](https://github.com/uniscrolliabrain-cloud/agente/tree/ideas/app-ventana-y-agentes/docs/ideas) | Lo que se quiere construir: agentes, apps externas con la propia como ventana, muchos chats a la vez, gestos, llamadas y estética. |
| [`campaign/maduracion-25`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/maduracion-25/docs/campaigns/maduracion-25) | **Léxico del repositorio:** 1.417 entradas en 25 categorías, con su archivo, sobre kernel, bus, cromos, JEV, atención, grafos, memorias, RAG, Slow y más. Incluye la estrategia de cognición longitudinal. Consultar antes de borrar código que parezca apagado. |

### Empresa, profesionales y sprints

| Rama | Qué guarda |
|---|---|
| [`campaign/task-planner-20261222`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/task-planner-20261222/docs/campaigns/task-planner-20261222) | Los 784 sprints de los profesionales (14 jornadas) descompuestos en composiciones técnicas de SOPs. |
| [`campaign/agntia-convergencia-operativa`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/agntia-convergencia-operativa/docs/campaigns/agntia-convergencia-operativa) | Diseño de las jornadas de cada profesional, 112 sprints por persona, y plan de convergencia. |
| [`campaign/mesas-y-expediente`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/mesas-y-expediente/docs/campaigns/mesas-y-expediente) | Propuesta de mesas de trabajo y de la empresa como piezas combinables. |
| [`campaign/consolidacion-agntia-mt03`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/consolidacion-agntia-mt03/clientes) | Profesionales y contenido de los proyectos propios, reunidos en una sola empresa. |

### Pantallas, chat y voz

| Rama | Qué guarda |
|---|---|
| [`campaign/convergencia-ux-inteligencia-20261222`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/convergencia-ux-inteligencia-20261222/docs/campaigns/convergencia-ux-inteligencia-20261222) | Cómo conectar las pantallas con la inteligencia de la empresa: patrimonio UX, matriz de conexiones y campañas por fichas. El documento 14 (`14-CAMPANA-COMPLETA.md`) está descartado. |
| [`interfaz-ux`](https://github.com/uniscrolliabrain-cloud/agente/tree/interfaz-ux) | **Código sin integrar:** llamadas con voz (ElevenLabs) y cara (Anam), con cambio de profesional en plena llamada. Compararlas con `engine/voice-v2` antes de integrar. |
| [`feature/captura-conocimiento`](https://github.com/uniscrolliabrain-cloud/agente/tree/feature/captura-conocimiento) | **Código sin integrar:** grabar vídeo desde la app y extraer de él conocimiento. |
| [`chat-editable`](https://github.com/uniscrolliabrain-cloud/agente/tree/chat-editable) | **Código sin integrar del todo:** respuestas del chat editables. Una parte ya está en `main`. |
| [`audit/chat-issues-2026-12-22`](https://github.com/uniscrolliabrain-cloud/agente/tree/audit/chat-issues-2026-12-22/docs/audits/2026-12-22-chat-audit) | Auditoría de fallos del chat. Parte ya corregida en `main`. |
| [`docs/chat-proyecto-2026-12-17`](https://github.com/uniscrolliabrain-cloud/agente/tree/docs/chat-proyecto-2026-12-17/docs/operaciones/2026-12-17/chat-proyecto) | Diseño del chat por unidades de conversación, voz y latencia. |
| [`ux/nuevo-estilo`](https://github.com/uniscrolliabrain-cloud/agente/tree/ux/nuevo-estilo/docs/ux-estilo) | Imágenes de referencia de la estética. |
| [`claude/trusting-cray-14grdf`](https://github.com/uniscrolliabrain-cloud/agente/tree/claude/trusting-cray-14grdf) | Borrador de conexión de pantallas retirado de `main`. Solo referencia; no integrar entero. |

### Cognición y comunicación entre agentes

| Rama | Qué guarda |
|---|---|
| [`docs/cognition-realtime-2026-12-17`](https://github.com/uniscrolliabrain-cloud/agente/tree/docs/cognition-realtime-2026-12-17/docs/operaciones/2026-12-17/cognition-realtime) | Antecedentes de la cognición en tiempo real. |
| [`comunicacion-agentica-transversal`](https://github.com/uniscrolliabrain-cloud/agente/tree/comunicacion-agentica-transversal/docs/operaciones/2026-12-15/comunicacion-agentica-transversal) | Diseño de la comunicación transversal entre profesionales. |
| [`campaign/rescate/core12`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/rescate/core12) | **Código sin integrar:** rescate del núcleo, con muchos commits propios. Comparar por contenido con `main`. |

### Base de datos y persistencia

| Rama | Qué guarda |
|---|---|
| [`campaign/persistencia-agente/certificacion-mc003-4f52c6e8`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-agente/certificacion-mc003-4f52c6e8/docs/campaigns) | **Código sin integrar:** el corte más avanzado, con los hallazgos pendientes C01–C09. Contiene `persistencia-termux` y `persistencia-agente/secuencial`. |
| [`fix/persistencia-reconciliacion`](https://github.com/uniscrolliabrain-cloud/agente/tree/fix/persistencia-reconciliacion) | **Código sin integrar:** copias de seguridad, restauración y comprobación de identidad de los datos. |
| [`audit/persistencia-agente`](https://github.com/uniscrolliabrain-cloud/agente/tree/audit/persistencia-agente/docs/audits/persistencia-agente) | Plan de persistencia y certificación. |
| [`docs/biopsia-minimalismo`](https://github.com/uniscrolliabrain-cloud/agente/tree/docs/biopsia-minimalismo/docs/biopsia-minimalismo) | Disciplina de minimalismo y los 103 hallazgos de persistencia. |

### Limpieza, observación y recuperación

| Rama | Qué guarda |
|---|---|
| [`jardineria`](https://github.com/uniscrolliabrain-cloud/agente/tree/jardineria/docs/jardineria) | Inventario y prioridades de limpieza. |
| [`observatorio`](https://github.com/uniscrolliabrain-cloud/agente/tree/observatorio/informes) | Informe automático diario del estado del repositorio. |
| [`campaign/observabilidad-v2`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/observabilidad-v2/docs/campaigns/observabilidad-v2) | Segunda versión de la observabilidad, recién empezada. |
| [`audit/recuperacion-patrimonial-dogfooding`](https://github.com/uniscrolliabrain-cloud/agente/tree/audit/recuperacion-patrimonial-dogfooding/docs/audit/recuperacion-patrimonial) | Censo de todas las ramas con trabajo no incorporado. |
| [`docs/legacy-curation-20261216`](https://github.com/uniscrolliabrain-cloud/agente/tree/docs/legacy-curation-20261216/docs/legacy/curation) | Selección del archivo histórico, con índices. |

### Agntia Code, Android y herramientas

| Rama | Qué guarda |
|---|---|
| [`plan/agntia-code-manager`](https://github.com/uniscrolliabrain-cloud/agente/tree/plan/agntia-code-manager/docs/operaciones/2026-12-18/agntia-code-manager) | Plan del gestor de campañas de código, terminal y varios agentes. |
| [`closure/agntia-code-repositories-v2`](https://github.com/uniscrolliabrain-cloud/agente/tree/closure/agntia-code-repositories-v2) | **Código sin integrar:** repositorios gobernados en Agntia Code. |
| [`android`](https://github.com/uniscrolliabrain-cloud/agente/tree/android/apps/android) | **Código sin integrar:** aplicación Android. |
| [`tools/llm-router`](https://github.com/uniscrolliabrain-cloud/agente/tree/tools/llm-router/tools/llm-router) | Router de modelos para los agentes de desarrollo. |

## Documentación

| Documento | Propósito |
|---|---|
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

El manual reside en `docs/manual/`, los recursos técnicos en `docs/resources/` y los originales históricos en `docs/legacy/`. Las skills y el contenido empresarial con función operativa mantienen sus rutas en las aplicaciones y empresas correspondientes. No usar informes históricos como mandato vigente.
