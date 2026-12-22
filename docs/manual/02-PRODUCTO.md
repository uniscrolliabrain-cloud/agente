# Producto y experiencia de usuario

AgntiaPro está orientado a propietarios, equipos y colaboradores de empresas. Su interfaz combina conversación, información empresarial editable y superficies de trabajo que muestran los estados reales de operaciones y conocimiento.

## Superficies

| Área | Función |
|---|---|
| Conversación y LAIA | Interpretar solicitudes y comunicar resultados o incertidumbre |
| Mi Empresa | Definir y editar información, identidad y organización |
| Equipo | Representar profesionales, roles y asignaciones |
| Tareas y programación | Consultar trabajo, plazos, estados y resultados |
| Documentos y conocimiento | Leer fuentes autorizadas y recuperar referencias |
| Revisiones | Inspeccionar propuestas que requieren intervención humana |
| Agntia Code | Desarrollo asistido y continuidad de sesiones de Computer |
| Workspaces | Interacción con dominios y herramientas empresariales |

La lista describe áreas del producto, no la disponibilidad de todas sus acciones. Las vistas demo deben identificarse como tales. Las vistas reales nunca deben inventar resultados, permisos, personas ni estados de una operación.

## Interacción

Texto, formularios, dictado, voz y representaciones visuales son modalidades de acceso a la misma información gobernada. Una interfaz debe reflejar permisos vigentes y distinguir borrador, ejecución, resultado y evidencia. Los errores y las operaciones inciertas deben ser visibles y reconciliables.

Código de referencia: `apps/web/src`, `apps/server/src/company-routes.ts`, `apps/server/src/document-read-routes.ts` y `apps/server/src/engine/views`. El laboratorio `apps/ui-lab` no acredita el montaje de una función en la aplicación principal.

## Composición de la experiencia

La [aplicación web](../../apps/web/src/App.tsx) combina navegación, panel contextual, chat, selección de empresa, revisiones y resolución de vistas. El [registro de espacios conectados](../../apps/web/src/lib/connected-spaces.ts) distingue superficies habilitadas para sesiones reales, demostraciones y pilotos explícitos. Una superficie sin conexión debe comunicar esa condición en lugar de mostrar fixtures como datos empresariales. El registro es una declaración de composición, no una certificación independiente de cada escritura.

El [contrato RuntimeViewSpec](../../packages/domain/src/views.ts) define estructuras de presentación; [ViewEnvelope](../../packages/domain/src/view-envelope.ts) incorpora identidad del tenant, procedencia, frescura, fuente y permisos. Una vista sin permiso de lectura no puede declarar acciones habilitadas; una vista legible requiere procedencia. Las acciones necesitan validación en su frontera operativa, aunque aparezcan en una vista.

## Recorridos de usuario

Un propietario puede definir la empresa y consultar su actividad; un colaborador puede acceder a trabajo y conocimiento según su rol; una persona autorizada puede revisar una operación que requiere decisión. El sistema debe comunicar qué está disponible, qué está bloqueado y qué evidencia existe, sin atribuir logros no confirmados.

Un recorrido de trabajo típico parte de una necesidad, recupera contexto autorizado, presenta una propuesta o respuesta y, cuando procede, registra la operación gobernada. El resultado se refleja en las superficies pertinentes. Si la ejecución se interrumpe, la interfaz conserva la incertidumbre en lugar de simular un éxito.

Los estados vacíos, la caducidad de información y la pérdida de conexión forman parte del contrato de experiencia. Consulta [Empresa](10-EMPRESA.md) y [API](13-API.md).

## Representación servida

LAIA y las superficies profesionales presentan una misma realidad empresarial desde perspectivas diferentes. El objetivo es que una intención conversacional pueda resolver un hilo persistente, una consulta o un workspace autorizado y presentar su resultado mediante una vista tipada. Navegar, leer y ejecutar son operaciones distintas. La representación no concede autoridad ni reejecuta operaciones históricas. Web, móvil y escritorio son superficies de presentación; la disponibilidad de cada modalidad depende de su implementación y de los mecanismos permitidos por el dispositivo.

Los contratos de referencia distinguen RuntimeViewSpec (render), ViewEnvelope (vista servida, procedencia y permisos) y WorkspaceViewDeclaration (declaración de consulta y acciones). No confundirlos con las especificaciones de diseño de workspaces. Consultar `packages/domain/src/views.ts`, `view-envelope.ts` y `apps/server/src/engine/views/`.

**Vistas vivas.** El módulo `packages/workspaces/cartera` sirve oportunidades y proyectos con el motor común; `ServedView` pinta la misma vista en Cartera, en Apps y junto al chat. Las acciones salen de la lista cerrada `packages/domain/src/view-actions.ts` y solo navegan: dejan un mensaje escrito para que lo envíe la persona. En el chat, `viewAsk` abre una vista únicamente ante una petición clara («enséñame las oportunidades de…»). Solo el despachador puede fechar una lectura como actual; un módulo no.
