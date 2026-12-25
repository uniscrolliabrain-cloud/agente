# Inventario: lo hablado el 24 y 25 de diciembre

Para que nada se quede en un chat. Recoge lo que el fundador ha pedido o imaginado y en qué punto está. No es un encargo ni autoriza cambios.

## La idea que lo une todo

- **Trabajo en equipo sobre lo mismo, y siempre a la vista.** Lo puedes hacer tú, lo puede hacer la IA mientras lo ves, o lo hacéis juntos, a mano, por texto o por voz. Ya pasa en el terminal y se está llevando al vídeo.
- **Solo las 20 cosas que la gente usa**, muy bien hechas. Para lo raro están Excel, Google o CapCut. Se puede partir de código abierto.
- **Herramientas primero, de una en una.** Los espacios donde viven los archivos, después.
- **Dirigir como en una gran cocina:** mucho trabajo, al máximo nivel, con equipos pequeños y en flow.

## Herramientas

| Orden | Qué | Estado |
|---|---|---|
| 1 | **Hoja de cálculo inteligente**: hojas que se vuelven aplicaciones, foto o Excel → hoja, funciones de gestoría, conexión a datos como Airtable, compatible con Excel y Google | [Campaña lista](hoja-inteligente/CAMPANA-FREEBUFF.md), sin lanzar |
| 2 | **Documento inteligente** como Google Docs, no Notion: nace de una conversación, de un dictado largo o escribiendo | Idea |
| 3 | **Presentaciones** como Gamma, no PowerPoint: se ven crearse | Idea |
| 4 | **PDF**, con mejor manejo que Acrobat Reader | Idea |
| 5 | **Cambio de formatos** pidiéndoselo a la IA, en lote, con una interfaz rápida donde se ve | Idea |
| 6 | **Fotos → documentos digitales inteligentes**, con la foto original dentro | Idea; una parte va en la hoja |
| — | **Diseño** como Canva, propio o con su API | Idea |
| — | **Vídeo** hasta un nivel CapCut, hablando con el editor | FreeBuff, en `feat/video-en-directo` |
| — | **Correo propio** como Superhuman: los agentes preparan y no envían sin permiso; las personas tienen buzón que no manejan los agentes | En la antesala; envío y recepción reales sin probar |
| — | **Mundos y juegos** como Roblox Studio | En la antesala |

## Dónde viven los archivos

Documentos, Conocimiento y Cartera (clientes, proyectos y oportunidades) son **tres formas de ordenar la misma información**. No se copian los archivos: se miran desde tres ángulos. Pendiente, después de las herramientas.

## Dirigir agentes

**El metachat es la pieza potente.** Lo demás son funciones pequeñas que, juntas, suman mucho y encajan en él.

Todo en [Metachat](metachat/CONCEPTO.md): un chat hecho de muchos chats, órdenes por voz a 10 o 20 agentes, avisos en el móvil, más de un móvil, joystick de hasta ocho direcciones, interfaces que aparecen arriba según lo que pasa, y una app que aprende cómo trabajas.

**La clave, según el fundador:** el [Presenter de interfaz](presenter-interfaz/CONCEPTO.md). Hablas con un agente y, en paralelo, el runtime entiende a qué te refieres y te abre el chat y la ficha, sin tocar el móvil.

También: abrir por voz un terminal de Agntia Code con Codex y seguir hablándole. Idea propuesta y sin decidir: un botón de «devolver plato» que guarde cada corrección como lección.

## Producción

Recetas (SOP) en pasos atómicos y tipados con Zod y Pydantic, plantillas, runtime al mando y adaptadores LoRA o QLoRA entrenados con los procesos de la empresa. Detalle en [Metachat](metachat/CONCEPTO.md#de-construir-a-producción).

## Lo que duele ahora

**No poder ver la mente de los agentes.** Diagnóstico y propuesta en [Ver la mente](ver-la-mente/CONCEPTO.md). **Primera prioridad.**

Se entrará desde el centro de control, más parecido a una red social: la foto del fundador es un botón que, al deslizar, pasa a los agentes y baja hasta sus recuerdos.

## Pendiente

- **Sprints de los agentes:** la herramienta `pnpm sprints:mover` existe en esta rama para pasarlos del 25 al 26. Google Calendar ya está movido. **No consta que la app lo esté**, ni si `SPRINTS_RUNTIME` está encendido.
- **PR #192** (`antesala` → `main`): lo decide el fundador.
- **Vercel:** apagar `agentiapro-ui-lab`, que publica con cada cambio y cuesta dinero. Comprobar antes que `agntiapro.com` no cuelga de él: esa web **sí** sale de Vercel. Decidir qué se verá ahí.
- **Reglas de la antesala** en cada encargo a un agente: PR hacia `antesala`, CI en verde, y solo el fundador pasa a `main`.
