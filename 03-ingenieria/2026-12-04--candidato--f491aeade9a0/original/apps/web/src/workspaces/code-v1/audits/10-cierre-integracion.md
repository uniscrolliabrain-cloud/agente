# Cierre de campaña UX · Agntia Code
## Alcance
Rama campaign/code-ux-redesign. Exclusivamente apps/web/src/workspaces/code-v1. No merge, despliegue manual ni cambios backend en esta fase. La rama deriva de CODE PMV: no fusionarla íntegramente en main sin revisar el delta.
## Inventario
| Familia | Rutas | Componente |
|---|---|---|
| Construir | estudio | CodeChatShell + CodeComposer |
| Construir | proyectos, chats, agente | BuildWorkspace |
| Construir | editor, terminal | TechnicalWorkspace |
| Integrar | repositorios, ramas, revisiones | TechnicalWorkspace |
| Publicar | despliegues, infraestructura, dominios, datos | PublishWorkspace |
| Publicar | entornos | QualityWorkspace |
| Aprender | pruebas, observabilidad | QualityWorkspace |
| Aprender | academia, bitacora | LearningWorkspace |
18 rutas, 4 grupos. WorkspacePrimitives contiene 9 primitivas compartidas. code-data.ts es inventario sintético. No confundir estados declarados con hechos de producción.
## Auditoría estática
- Navegación: 18 identificadores presentes, selección local, grupos plegables, retorno a estudio, acceso al legado según onLegacy.
- Contratos: props de primitivas contrastadas con sus consumidores; no equivale a compilación.
- Interacción: filtros, selección, detalles, historial terminal, lectura academia, chat local. El estado de vistas se reinicia al navegar; historial de chat vive en el shell.
- Seguridad: no conexión a Computer; botones de publicación, secretos y ejecución real deshabilitados. Sin valores de secretos. El adaptador no está conectado; no certificar sus envelopes ni autorización.
- Responsive: reglas para <=767, 768–1023 y escritorio; corrección de foco del drawer y cambio de breakpoint. Falta prueba de teclado completa, aislamiento del foco móvil y verificación visual.
- Branding: emblema SVG provisional; sustituir por recurso aprobado. Manrope es preferencia CSS, no fuente instalada verificada.
- Historial: chats de ejemplo y conversaciones locales aún son dos conjuntos distintos. Unificar al conectar historial real. Selección de repositorio por vista, no contexto global persistente.
- Legacy: se conserva como referencia, no se elimina. No se garantiza paridad de smart navigation, split pane, pins, shortcuts o drag.
## Gate de integración
Estado: SIMULACIÓN IMPLEMENTADA / NO CERTIFICADA.
GitHub Actions no devolvió ejecuciones push para 67e92c0973db51cc8fa441c5201810c6aea3c1b8. No se ejecutó compilación ni navegador en esta auditoría.
En clon autorizado:
1. pnpm install --frozen-lockfile
2. pnpm --filter ./apps/web typecheck (confirmar script en package.json; si no existe usar pnpm --filter ./apps/web exec tsc --noEmit)
3. pnpm --filter ./apps/web build
4. Abrir metaapp Code localmente y recorrer las 18 rutas a 390x844, 768x1024 y 1440x900. Verificar scroll, ausencia de desbordamiento, contraste, teclado, foco, drawer, diálogos, búsqueda, selección, historial y retorno.
5. Comprobar que ninguna interacción de simulación realiza llamadas remotas ni cambia secretos o permisos.
6. Comparar contra main y seleccionar exclusivamente los archivos UX, adaptando CodeApp al contrato de destino. No incorporar backend de CODE PMV por arrastre.
7. Conservar audits/01-inventario.md, audits/02-simplificacion.md y UX-HANDOFF.md.
No desplegar hasta autorización expresa. Las previews automáticas del proveedor dependen de su configuración externa.
