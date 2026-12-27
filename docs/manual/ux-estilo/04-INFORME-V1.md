# 04. Informe: V1 del nuevo branding aplicada a toda la web

**Qué es:** una sola capa `apps/web/src/design-system/brand-v4.css`, importada la última en `App.tsx`. No cambia estructura, datos ni lógica. Para desactivarla basta con quitar la línea del import.
**Fuera de alcance:** Agntia Code (`.ac-root`) y los workspaces de ejemplo numerados (01–35).

## Qué cambia
- **Una sola marca** (ciruela, morado y oro) para cualquier acento elegido en Ajustes; antes el acento «Amarillo» y otros cambiaban la paleta.
- **Tipografía sans en toda la app (Manrope).** Desaparecen los títulos serif e itálicos editoriales (Cartera, Formación…), como prefiere el responsable.
- Fondo blanco con la onda lavanda suave arriba.
- Cabecera de cristal, con iconos sueltos y el «+» neutro.
- **Botón principal dorado** en todos los puestos operativos: Inicio («Revisar y decidir»), Tareas (Aprobar y + Nueva tarea), Estudio (Nueva actividad), Documentos (Nuevo), Conocimiento (Nueva página), Equipo (+ Añadir miembro) y aprobaciones. Secundarios en lavanda.
- **Filtros activos en dorado:** Estudio, WhatsApp, Cartera y Tareas.
- Compositor en píldora con el botón Enviar en degradado de marca; barra inferior sin anillo dorado en LAIA; menú lateral con el activo en lavanda.

## Verificación
- Capturas móviles (Pixel 7, espacio de ejemplo) en `capturas-v1/`: Inicio, Apps, Mensajes, Tareas, menú, Estudio, Formación, WhatsApp, Documentos, Conocimiento y Cartera.
- Un script comprobó que en esos puestos ya no queda ningún botón principal negro ni morado (salvo un filtro de Analítica sin clase propia).
- `pnpm typecheck`: ver el commit.

## Pendiente para V2 (ajustes con el responsable)
- Pantallas nuevas de las referencias (permiso, briefing, equipo con estados, chats paralelos en el menú…): requieren componentes, no solo estilo.
- Contraste del texto sobre la imagen destacada de Cartera.
- Analítica: el filtro activo.
- Escritorio: sin referencias todavía.
