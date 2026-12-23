# Campaña: pantallas servidas en el chat

Encargo del fundador, 23 de diciembre de 2026. Rama de partida: `claude/guardar-sprints`. Rama de trabajo: `campaign/vistas-chat`. Documento de trabajo, no canónico. Puede hacerse a la vez que `campaign/sops-empresa` y `campaign/informes-sprints`, que son de otro equipo: no tocar sus archivos (`sop.ts`, `sop-executor.ts`, `clientes/agntia/`, la receta de sprints).

## Resultado que se busca

1. El fundador pide algo en el chat («enséñame los clientes parados») y el profesional se lo enseña con los componentes y los efectos de la propia app, y con datos reales.
2. Mientras el agente piensa, si la espera se nota, aparece una sola cosa útil que ya estaba preparada.

El agente **elige qué enseñar**. El servidor **trae los datos**. La app **lo pinta**. El modelo no escribe cifras, ni HTML, ni componentes.

## El listón de diseño

Al fundador le convencen **el chat, el centro de control y los popups** (las hojas que se abren encima, como `AgendaSheet.tsx` y `ProfessionalSheet.tsx`, y su forma de entrar y salir). El resto de pantallas está por debajo: no tomarlas de modelo. Los efectos actuales funcionan perfectamente: **se usan tal cual, no se cambian**.

- Antes de pintar nada, abrir chat, centro de control y popups en claro y oscuro, móvil y ordenador, y hacerles capturas. Son la referencia de tipografía, aire, color, radios y sombras.
- Localizar en el código qué componentes dibujan hoy el centro de control que ve el fundador. Hay varias versiones con nombre parecido (`command-center-editorial`, `command-center-spatial`, `components/command-center-editorial-legacy`): comprobar la que se monta de verdad.
- Reutilizar sus piezas. Si una está encerrada en su pantalla, sacarla a un archivo común y usarla en los dos sitios, como `agenda-v1/Task.tsx`. No hacer copias parecidas.
- Las siete plantillas (`apps/web/src/templates`) son correctas en datos, pero sencillas en aspecto. Se suben al nivel de la referencia; no se crean otras.
- Nada de texto técnico en pantalla.

## Lo que ya existe y se reutiliza

| Pieza | Dónde |
|---|---|
| Siete plantillas y quien las elige | `apps/web/src/view/ViewRenderer.tsx`, `apps/web/src/templates/` |
| Contrato de una vista y su sobre (empresa, origen, frescura, permisos) | `packages/domain/src/views.ts`, `view-envelope.ts` |
| Pintar un sobre comprobando la sesión | `apps/web/src/product/composition/ServedView.tsx` |
| Resolver una vista de un workspace con permisos | `apps/server/src/routes/views.ts`, `engine/views/authorized-reference.ts`, `workspace-adapter.ts` |
| Herramientas de chat para todos los profesionales y LAIA | `chatTools` en `app.ts`; LAIA, en `engine/conversation.ts` |
| Ejemplo completo: herramienta → registro → tarjeta → botón de la persona | `sprint-proposals.ts` (servidor) y `agenda-v1/SprintProposals.tsx` |
| Sitio de la tarjeta en la conversación | `afterMessage` y `afterMessages` en `MessageListUX.tsx` |
| Efectos: escena, cascadas, entradas y salidas | `design-system/motion-director.ts`, `motion-v1.css`, `chat-flow/` |
| Worker que prepara conocimiento de antemano | `engine/cognition/v2/knowledge.ts` |
| Espera actual | `components/chat/ThinkingSpiral.tsx` |

No crear otro renderizador, otro contrato, otro motor de animación ni otra cola. No añadir librerías. No instalar IAMotion.

## Decisiones tomadas

1. **Catálogo cerrado.** El agente elige una vista de una lista y rellena filtros validados. Nunca manda datos, columnas ni código.
2. **Se guarda la petición, no los datos.** Un registro `chat-views` (ámbito `actor`, en `tenant-records.ts`) con conversación, mensaje, vista y filtros. Al abrir el chat, los datos se vuelven a leer con los permisos de ese momento.
3. **El agente recibe un resumen corto** de lo que se ha mostrado, para comentarlo sin repetirlo entero ni inventar.
4. **Los botones que cambian algo** siguen el camino de aprobación que ya existe. Una vista no concede permisos.
5. **Los módulos `acme-*` son de ejemplo.** Las vistas de la empresa salen de sus registros reales: tareas, agenda, plan de sprints, leads y clientes. Comprobar cuáles tienen datos; si uno no existe, la vista no se ofrece.
6. **La espera no gasta.** Lo que se enseña mientras se piensa ya estaba preparado: ni una llamada a un modelo durante la espera.

## Nodos

Un commit por nodo, con sus pruebas pasando y capturas de lo visual.

### V1 · Vistas reales

Catálogo en el servidor: identificador, título en español, plantilla, filtros y lectura. Empezar con cinco: clientes o leads (tabla), un cliente (ficha), trabajos por estado (Kanban), agenda de un profesional o del equipo (cola) y el día en cifras (resumen). Cada una devuelve un `ViewEnvelope` válido con su origen y su hora.

Aceptado cuando: otra empresa u otra persona no obtiene nada, un filtro inventado se rechaza y sin datos se dice con naturalidad.

### V2 · La herramienta

`show_view`, para los siete y LAIA, con la misma forma que `sprintToolset`: vista, filtros y nada más. Instrucciones breves: úsala si la persona pide ver algo o si se entiende mejor viéndolo; como mucho una por respuesta. Añadir su nombre para la persona en `tool-names.ts`.

Aceptado cuando reabrir la conversación enseña los datos actuales y un registro borrado o sin permiso no rompe el chat.

### V3 · Las piezas, al nivel de la referencia

Tabla, Kanban y ficha primero; después cola y resumen. En el móvil: la tabla se lee sin desplazar la página de lado, el Kanban se recorre por columnas. Entran con los efectos que ya existen, después del texto de la respuesta, sin saltos ni mover lo que se está leyendo. Al actualizarse conservan la superficie y cambia el contenido. Respetar `prefers-reduced-motion`.

La vista grande se abre desde la tarjeta como popup, con el mismo componente y los mismos efectos que los actuales. La edición de formularios queda fuera.

Aceptado con capturas junto a las de la referencia: 390 y 1440 px, claro y oscuro.

### V4 · Lo que se prepara para la espera

Un registro por persona, `waiting-cards`, que rellena el worker de `knowledge.ts` cuando cambia algo. Primero, candidatas por código, sin modelo: el siguiente sprint, algo pendiente de aprobar, un trabajo recién terminado, quien espera una entrega de otro, un cliente parado. Cada una guarda qué registro la justifica y su versión.

Slow puede ordenarlas dentro del trabajo que ya hace después de cada turno, eligiendo entre los identificadores de esa lista. No escribe textos ni cifras y no se añade una llamada solo para esto; si no elige, vale el orden por código. JEV solo puede ayudar ahí, en segundo plano, nunca durante la espera.

Si existen informes de sprints (`professional-memories`), uno nuevo es también candidata. Si aún no existen, se omite: esta campaña no depende de ellos.

### V5 · Enseñarlo mientras piensa

- La candidata viaja al abrir la conversación y al terminar cada respuesta, no al empezar la espera.
- A los 1,5 segundos sin respuesta aparece **una**, pequeña, que se lee en tres segundos. Antes, o si no hay ninguna buena, queda la espiral de siempre.
- El servidor comprueba justo antes que siga siendo verdad. Si cambió o no contesta a tiempo, no se enseña.
- Prefiere la que trate de lo que se está hablando con ese profesional.
- No se repite una ya vista mientras no cambie.
- Al llegar la respuesta se recoge con suavidad y sin mover el texto. Si la persona la toca, se queda abierta.
- Nada de relleno, consejos ni frases motivadoras.

Aceptado cuando una respuesta rápida no la enseña, una caducada tampoco, y el tiempo hasta la primera palabra es el mismo que antes. Medirlo.

### V6 · Cierre

Unificar con la tarjeta de sprints lo que de verdad sea común. Documentar en `docs/manual/09-COGNICION.md` y `13-API.md`. `pnpm typecheck` y pruebas de los archivos tocados. `SEGUIMIENTO.md` junto a este archivo con PASS, FAIL, SKIP y NOT_RUN. Empujar la rama.

## Fuera de esta campaña

Rediseñar el resto de pantallas, cambiar los efectos actuales, IAMotion, llamadas de voz, formularios editables, Agntia Code (`.agcode-shell`, `workspaces/code-v1`), fusionar a `main` y tocar claves. La generación libre de interfaces por un modelo queda descartada.
