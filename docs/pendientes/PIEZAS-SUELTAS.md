# Mapa de lo que no está cerrado

Actualizado el 26-12-2026. Todo lo que sigue abierto lo está a propósito: aquí consta por qué y qué haría falta para cerrarlo. Lo que no aparece en esta lista y se descubra suelto es un fallo del mapa.

## Aparcado por decisión del fundador

| Qué | Cómo queda | Para retomarlo |
|---|---|---|
| Voz, teléfono y vídeo | En pausa, tal como están, con la respuesta adelantada encendida. En la primera prueba tardó muchos segundos y falta estudiarlo | Seguir desde ahí cuando el fundador lo pida. No apagar ni revertir |
| Maitreya | Retirada. Copia completa y pasos en [agntia-clientes](https://github.com/uniscrolliabrain-cloud/agntia-clientes/tree/main/empresas-agente) | Seguir ese README |
| Ideas sin empezar | [Lista del fundador](IDEAS.md) | No se abre ninguna hasta terminar de cerrar |

## Falta un paso del responsable

| Qué | Paso |
|---|---|
| Recetas de los profesionales | Cargarlas en la empresa real. Sin ellas, `procedures` está vacío y Slow no puede proponer procedimientos |
| Slow sin nadie conectado | Decidir el cupo: `COGNITION_V2_SLOW_ALONE_PER_DAY` está en 0 |
| Captura de vídeo | `KNOWLEDGE_RECORDING_LLM_MODEL` y el trabajador de tareas. Sin eso, solo guarda |
| Editor de vídeo | Instalar el motor nuevo (`agntia-video`, rama `feat/video-guapo-cierre`) |
| `fly.toml` | Aún nombra `maitreya`, `agntia-iadev` y `agntia-sevende` en `COGNITION_V2_PERSONA_TENANTS`. No se ha tocado por ser configuración de producción |
| Ramas | 540 archivadas en la rama `archivo` (PR #243). Falta borrarlas, y decidir las que no están ni ahí ni en `antesala`; una es `campaign/welabs`, con trabajo propio |

## Automatizaciones de GitHub que ya no trabajan

Última ejecución hace una semana o más, o ninguna. No se ha retirado ninguna: varias tocan despliegue o producción.

- **De una campaña ya pasada:** `agrocircle-atlas-parallel`, `code-pmv-openrouter`, `generate-editorial-images`, `mi-empresa-check`, `ui-lab-chat-ux-v2-qa` (nunca se ejecutó), `ux01-visual-gate`, `webstudio-focal`, `welabs-inventory`, `welabs-preserve-v00`, `welabs-build`.
- **De producción, a revisar con el responsable:** `configure-prod-db`, `deploy-api-certified`, `deploy`, `fly-diagnostics`, `resend-readiness`.
- **En rojo:** `observatorio`. Falla por el repaso de estilo (`pnpm lint`): 1.929 avisos en todo el repositorio. No bloquea la CI; hay que corregirlos o decidir qué reglas se quieren.

# Piezas sueltas del servidor

La revisión encontró 39 archivos de `apps/server/src` que ningún otro importa. Se han retirado 14 que ya tenían sustituta o estaban vacíos, con las pruebas que solo los probaban a ellos, y `company-schedule`, que solo usaba la agenda antigua.

## 1. Tienen sustituta, pero se quedan

| Pieza | Por qué |
|---|---|
| `cognition/v2/business-read` | Está en la lista protegida de `tests/arquitectura/reglas.test.ts` |
| `events/operational-facts` | La usa `tests/laia-automation-chat.test.ts` para comprobar la conversación. Antes hay que pasar esa prueba a `fichas-contexto` |

## 2. A medias y con valor: terminar

| Pieza | Para qué serviría |
|---|---|
| `execution/pattern-drafts`, `execution/pattern-publication` | Lo que se repite se convierte en un procedimiento propuesto. `learning/observer` ya lo apunta; nadie lo enseña |
| `execution/response-edit` y sus tres acompañantes | Señalar un trozo de una respuesta y pedir que lo cambie |
| `transversal/briefing/round-plan` | Una ronda con varios profesionales en un mismo turno |
| `cognition/v2/longitudinal/narrative-extraction` | Sacar la historia de una persona o empresa de sus documentos |

## 3. De los paquetes y repositorios hijos: decidir con ellos

`capabilities/{branding-source,branding-vertical,child-bindings,professional-sops,professional-templates,vm-skill-package}`, `skills/professional-skills`, `agents/personas/organization-instances`, `security-v2/{cognition-adapter,event-relay}`, `voice-v2/{fast-adapter,media-lifecycle}`, `reality/reader`, `audit-trail/service`, `whatsapp-pilot-provision`.

## Datos que se leían y nadie escribía

| Dato | Estado |
|---|---|
| `agent-roles`, `authority-rules`, `triggers` | Ya los escribe el propietario al encender la captura de conocimiento (PR #239) |
| `reaction-rules`, `ontology-approval-revocations`, `domain-publications` | Vacío es correcto: valen las reglas de fábrica, no hay nada revocado y solo se usa en modo gobernado |
| `procedures` | Falta. Lo necesita Slow para proponer un procedimiento. Depende de cargar las recetas en producción |
| `runtime-checkpoints` | Al revés: se escribe y nadie lo lee |

## Resultado del bloque 2b

Se cruzaron las marcas «ningún archivo lo importa» y «solo lo usan pruebas»
del [mapa de código](../mapa/CODIGO.md) con los consumidores, la lista protegida
y el léxico de `campaign/maduracion-25`. Estas piezas se quedan por una razón
concreta.

| Piezas | Motivo |
|---|---|
| Editor de respuesta, borradores y publicación de recetas, corpus y skills profesionales | Las necesita el bloque 6 o sus contratos de lectura. |
| Lectura de negocio, extracción narrativa, relé de seguridad y sus adaptadores | Están protegidos, sirven a la memoria o tienen contratos con los hijos. |
| Puentes de branding, instalación, identidades, hechos empresariales y tarjetas | El código y las pruebas conservan contratos de composición. Los hijos deben participar antes de retirarlos. |
| Entrada de demostración y listas de suscriptores | Puntos de arranque o exportación. Se conservan con el navegador y el Kernel. |
| Visor de adjuntos antiguo | El catálogo histórico del laboratorio referencia su ruta exacta. Se conserva mientras siga ese catálogo. |
| Controladores y contratos de lectura, edición, métricas y decisiones de la web | Tienen pruebas propias de aislamiento, estados inciertos o concurrencia. Hace falta identificar la sustitución antes de retirarlos. |
| Voz, icono y piloto de WhatsApp, y pantalla antigua de comunicaciones | Se conservan dentro del ámbito de voz y comunicaciones reservado por el cierre. |
| OpenBot, maquetas de Google Business y redes | Integraciones o proyectos fuera de esta campaña. |
