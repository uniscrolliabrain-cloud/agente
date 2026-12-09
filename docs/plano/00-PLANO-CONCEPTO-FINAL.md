# Plano de AgntiaPro: el concepto final y cómo llegar

> v1 · 2026-12-09 · Rama `docs/plano-agntiapro` · Estado: acordado en
> conversación con el founder; pendiente de afinar con sus documentos de
> visión (README, whitepaper, roadmap, campañas trans/viva/fractal/agentes).
>
> Puerta de entrada de la carpeta: [README.md](README.md). Hoja de ruta: [02-INDICE-ASPECTOS.md](02-INDICE-ASPECTOS.md).
>
> **Este documento manda.** El inventario (`docs/inventario/`) y el mapa de
> wiring (`docs/agent-context/MAPA-WIRING.md`) son anexos de consulta: dicen
> qué hay hoy, no qué hay que construir. El repo está medio construido; si se
> planifica desde lo construido, se pierden las capacidades que se buscan.

## 1. El concepto en un párrafo

AgntiaPro es **una empresa que se programa hablando**. Se define la empresa
una vez (quién es, qué vende, cómo se organiza, sus personas humanas y
digitales, su ontología, taxonomías, relaciones, eventos, permisos y
procesos) y esa definición se compila en **SOPs deterministas**. Los SOPs
ejecutan **capacidades**: software determinista que el founder programa en
los **repos hijos** y que llega al padre como paquete versionado (también
skills en VM, APIs y conectores tipo Composio). Encima trabajan los
**empleados digitales** (LAIA, Juan, Marcos, Pedro, Antonio, Ana): cada uno
con su cara, su voz, su ropa, su horario y su agenda del día; se habla con
ellos por texto, audio o vídeo, te explican lo que pasa y te sirven la
interfaz que hace falta, y también se puede usar todo como una app normal.
Todo cae en un **bus y grafos multicapa** que entienden la empresa entera.
La empresa **aprende**: lo que se repite y funciona se propone como SOP.

## 2. Principios (no negociables)

1. **Los LLM casi no hacen nada.** Fast comunica. Slow entiende y propone,
   eligiendo entre SOPs y capacidades instaladas. Un paso con LLM solo existe
   donde el SOP lo declara.
2. **Slow propone → Kernel autoriza → Runtime ejecuta → Fast comunica.**
   Observer supervisa. Ninguna superficie (chat, voz, vídeo, botón) tiene
   otro camino de autoridad.
3. **Las capacidades son software determinista** con contrato (entradas,
   salidas, riesgo, efectos, permisos, aprobación) y recibo.
4. **Dos formas de uso, un solo circuito**: un botón en un espacio y una
   frase a LAIA producen la misma propuesta y pasan por la misma puerta.
5. **Nunca perder capacidades**: se protege lo que el sistema sabe hacer, con
   tests; el código se mueve o se borra solo cuando sus capacidades pasan con
   la pieza que lo sustituye.
6. **Multiempresa real**: tres empresas propias (agntia, agntia-iadev,
   agntia-sevende) prueban aislamiento, identidad y políticas.
7. **De las versiones repetidas se queda la mejor iteración**; el founder
   sabe cuál es y la confirma.

## 3. Las capas del sistema objetivo

Para cada capa: qué tiene que hacer · piezas que ya existen y sirven · qué
falta. Las rutas son de `main` `de7378c3`.

### Capa 1 · Definición y compilación de la empresa

**Tiene que**: describir la empresa entera en un artefacto versionado
(identidad, oferta, organización humana y digital, roles, permisos,
ontología, taxonomías, relaciones, eventos, procesos con responsable,
disparador y momento) y compilarlo en un plan revisable que, aprobado,
publica SOPs, reglas evento → SOP, roles, permisos, esquema de negocio,
bundle de capacidades y personas.

**Existe**: esquema de negocio rico (`packages/domain/src/business-schema.ts`);
ontología, léxico y bundle publicados por empresa
(`engine/capabilities/domain-publication.ts`, `scripts/lib/viva-domain-*`);
manifiestos de actor y compiladores de organización (`packages/domain/src/actors/*`);
alta de empresas (`scripts/bootstrap-agency.ts`, `lib/agency-bootstrap.ts`,
`pmv-agentes.ts`); aplicador de builds (`engine/build-applier.ts`);
`clientes/<empresa>/` (tres formatos).

**Falta**: el **modelo de procesos** (no existe); un único formato de
definición; el compilador dentro del producto (hoy son scripts manuales);
LAIA editando la definición por conversación (vía propuestas).

### Capa 2 · Capacidades (cuatro orígenes, un contrato)

**Tiene que**: registrar capacidades deterministas de cuatro orígenes —
**repos hijos** (paquetes versionados), **skills en VM/uso de ordenador**
(facturas, artefactos), **APIs y conectores** (Composio y similares) e
**integraciones nativas** — con el mismo contrato; cada empresa activa las
suyas; se ejecutan por el mismo circuito gobernado.

**Existe**: contrato completo (`packages/domain/src/capability.ts`); registro
y registro por empresa con digest de publicación
(`engine/capabilities/registry.ts`); runner gobernado con principal, PDP,
aprobación ligada a contenido, idempotencia y recibo
(`engine/execution/capability-runner.ts`); inventario de 16 repos hijos,
selección por empresa y reconciliador de bindings
(`packages/domain/src/child-*.ts`, `engine/capabilities/child-bindings.ts`);
**un repo hijo ya instalado** como tarball versionado:
`@agntia/ciberseguridad` (`vendor/`, `engine/security-v2/*`); VM y 8 skills
Python (`computer.ts`, `apps/computer/workspace-template/skills/*`);
integraciones Google, Meta WhatsApp, Vapi, Resend, Maps, PDF
(`packages/integrations/src`).

**Falta**: instalación de capacidades desde paquete (contrato + ejecutor →
registro → bundle de la empresa → publicación), siguiendo el patrón de
ciberseguridad; adaptadores gobernados para VM y conectores; Composio no
existe en el código.

### Capa 3 · Gobierno: Slow → Kernel → Runtime

**Tiene que**: Slow produce **propuestas operativas tipadas** que solo pueden
apuntar a un SOP publicado, una capacidad del bundle o una acción con
aprobación; una **puerta única de autoridad** decide (permisos, aprobación
humana cuando toca); el runtime ejecuta SOPs durables y deja recibos.

**Existe**: cola durable de Slow con evidencia y ontología
(`engine/cognition/v2/slow.ts`); PEP/PDP/FieldFilter (`engine/authz/*`);
`ActionService` (aprobación con hash de revisión, hoy solo Google,
`actions.ts`); circuito de WhatsApp (`engine/whatsapp-outbound.ts`); runner
gobernado; ejecutor de SOPs con vallas (`engine/sop-executor.ts`,
`execution/sop-fence.ts`); disparadores cron/email (`engine/sop-triggers.ts`);
reacciones evento → SOP (`engine/reactions/*`); worker durable
(`engine/worker.ts`).

**Falta**: contrato de propuesta operativa de Slow; fachada
`Kernel.authorize` que delegue en lo existente; paso de SOP = capacidad del
bundle (hoy 17 herramientas fijas y en modo gobernado solo 9 permitidas);
`ActionService` genérico; retirar los atajos donde un LLM ejecuta (chat V1,
orquestador LLM, tareas `agent`).

### Capa 4 · Consciencia: bus, grafos multicapa, cards, memorias, atención, aprendizaje

**Tiene que**: todo lo que pasa (conversaciones, recibos, eventos de negocio)
alimenta grafos de varias capas; Slow lo observa y produce cards; las cinco
memorias guardan lo verificado; la atención prepara el contexto; la empresa
**aprende** (patrones verificados → borrador de SOP → aprobación →
publicación); hay conocimiento de empresa compartido con política.

**Existe**: bus tipado (182 eventos) y sink durable (`engine/events/*`);
grafo cognitivo V2, cards con ontología de polos, proyector, cinco memorias,
atención, memoria longitudinal (`engine/cognition/v2/*`,
`engine/cognition/chromatic/*`); grafo de negocio con estados y verdad por
campo (`engine/business/*`); `LearningObserver`, `PatternCompiler`,
`PatternCatalog`, borradores y publicación de patrones
(`engine/learning/*`, `engine/execution/pattern-*`).

**Falta**: **encender Slow** (`SlowObservationBridge` sin instanciar); llevar
recibos del runtime a memoria (`memories.fromEvent`); conectar
borradores/publicación de patrones; conocimiento de empresa compartido (hoy
privado por actor); unir los grafos (kernel V1, cognitivo V2, negocio);
encender memoria longitudinal y JEV.

### Capa 5 · Experiencia humanizada

**Tiene que**: LAIA y los empleados digitales con persona (cara, voz, ropa,
horario), agenda diaria de cada uno, conversación por texto, audio y vídeo
desde cualquier sitio, interfaces servidas por la conversación y uso
normal como app, centro de mando como punto de partida.

**Existe**: personas gobernadas y publicadas, perfil y contexto profesional
(`engine/agents/personas/*`); chat V2 gobernado (`engine/cognition/v2/runtime.ts`);
voz V2 con consentimiento, transcripción, interrupción y puerto de avatar
(`engine/voice-v2/*`, sin montar); llamadas Vapi (`voice-routes.ts`);
resolver de vistas y plantillas (`engine/views/*`, `/api/views/resolve`,
`apps/web/src/hooks/useViewResolver.ts`, `templates/*`, `smart-ux`); diez
espacios conectados en lectura.

**Falta**: montar voz V2 y proveedores de voz y avatar (por confirmar:
ElevenLabs y proveedor de vídeo); agenda y horario de los empleados digitales
(disparadores + personas); que la vista la elija Slow por intención (hoy
patrones de texto); escrituras de los espacios por el circuito; Equipo
conectado; todo el chat por V2.

### Capa 6 · Canales y talleres

**Tiene que**: WhatsApp, voz y vídeo como canales de la misma empresa;
Agntia Code como taller donde se construyen capacidades; Observer
supervisando todo con consentimiento.

**Existe**: WhatsApp gobernado completo; Agntia Code (proxy del fundador,
bridge privado, motores pi/opencode/OpenHands, capacidad `code_run`);
Observer (diagnóstico con consentimiento, dossier causal, journey);
telemetría, métricas, alertas.

**Falta**: encender Observer en producción; certificar el aislamiento de
Code (`CODE_EXECUTION_CERTIFIED`); que Slow pueda proponer trabajo de código
y que sus resultados sean memoria; un diagnóstico del fundador con el estado
real de los interruptores de entorno.

### Capa 7 · Multiempresa y plataforma

**Existe**: store por empresa, PEP, permisos por empresa, selector de
empresa, despliegue certificado.

**Falta**: historial de chat por empresa (`/api/threads`, B-00-01); proyectos
antiguos guardados por usuario (decidir migración).

## 4. El ciclo de dogfooding

1. El founder hace un trabajo real con ayuda (LAIA, Codex, Claude…).
2. Lo convierte en **capacidad determinista** en un repo hijo (o skill de VM,
   o conector).
3. La capacidad se **instala** en el padre y la empresa la activa.
4. Un **SOP** la usa; LAIA la ofrece en lugar de improvisar.
5. El sistema **aprende** de las ejecuciones verificadas y propone mejoras.

## 5. Reglas para tocar el código

- **Cuatro estados**: vivo · dormido (construido, sin encender: **no se
  borra**, se enciende) · duplicado (se queda la mejor iteración, confirmada
  por el founder) · muerto (solo esto se borra, con confirmación del founder).
- **Registro de capacidades** con un test por capacidad antes de mover o
  borrar nada.
- Nada a `main` sin el founder; un cambio por patchset con test rojo→verde.

**Corrección al inventario**: varias piezas listadas como "muertas" están
**dormidas** y forman parte del concepto: `slow-observation.ts`,
`voice-v2/coordinator.ts` y `fast-adapter.ts`, `longitudinal/*`,
`capabilities/child-bindings.ts`, `execution/pattern-drafts.ts` y
`pattern-publication.ts`, `security-v2/event-relay.ts`,
`cognition/v2/business-read.ts`, `jev-*`. No se borran.

## 6. Orden de trabajo para estos días

Cada fila está troceada en aspectos con su prompt: [02-INDICE-ASPECTOS.md](02-INDICE-ASPECTOS.md)
(arranque para agentes: [03-PROMPT-ARRANQUE.md](03-PROMPT-ARRANQUE.md); reglas: [01-CONTEXTO-TRANSVERSAL.md](01-CONTEXTO-TRANSVERSAL.md)).

| # | Trabajo | Capa | Por qué en este orden |
| --- | --- | --- | --- |
| 0 | Desplegar `de7378c3`; borrar ramas integradas; etiqueta del tenant (founder) | — | pendiente de ayer |
| 1 | Registro de capacidades con tests (lo que el sistema sabe hacer hoy) | todas | red de seguridad antes de mover nada |
| 2 | Encender Slow (turno con recibo → observación) y recibos del runtime → memoria | 4 | el motor está hecho; sin esto no hay consciencia |
| 3 | Contrato de propuesta operativa de Slow + `Kernel.authorize` | 3 | columna vertebral del concepto |
| 4 | Paso de SOP = capacidad del bundle; adaptadores gobernados (incluido `llm_generate` declarado) | 2–3 | que los SOPs puedan usar cualquier capacidad |
| 5 | Instalación de capacidades desde paquete (patrón ciberseguridad); primer repo hijo propio; skills de VM | 2 | dogfooding: lo que programas llega al padre |
| 6 | Todo el chat por V2; borrar V1 cuando el registro de capacidades pase | 3–5 | sin perder lo que V1 hacía |
| 7 | Definición de empresa compilable (modelo de procesos) + aprendizaje → SOP | 1, 4 | programar la empresa hablando |
| 8 | Experiencia: voz V2 y avatar, agenda de empleados, vistas por intención, escrituras de espacios | 5 | humanización sobre un núcleo que ya funciona |
| 9 | Multiempresa pendiente (hilos), Observer encendido, limpieza de muertos confirmados | 6–7 | |

## 6a. Audits pendientes (grupo B)

Los 20 audits de producto quedan integrados aquí como aspectos B01–B11 (ver
[02-INDICE-ASPECTOS.md](02-INDICE-ASPECTOS.md); copias en [audits/](audits/)).
No hace falta volver a la rama de audits.

## 6b. Después de los 22 aspectos: jardinería

Antes de la fase de capacidades, definiciones de empresa y humanización, una
campaña de refactor, limpieza profunda y documentación nueva:
[jardineria/00-CAMPANA.md](jardineria/00-CAMPANA.md).

## 7. Pendiente de confirmar por el founder

- Proveedor de voz (¿ElevenLabs?) y de avatar en vídeo.
- Versión ganadora de cada pieza duplicada (centro de mando, cognición, grafos).
- Composio: alcance como origen de capacidades.
- Afinar este plano con sus documentos de visión.
