# Recap de UX en curso — auditoría estática 2026-12-03

**Fuente:** rama `campaign/code-ux-redesign`, lectura de código y documentación. **No se ejecutaron tests ni se comprobó despliegue.** Los estados significan evidencia en archivos, no funcionalidad terminada ni integración en main.

## 01. Chat UX V2 — implementación parcial
**Evidencia:** `apps/web/src/components/chat-ux-v2/{ChatPanelUX,ChatComposerUX,MessageListUX,MessageBubbleUX,ChatUXFrame}.tsx`.
**Ya diseñado/codificado:** continuidad portada→conversación con animación FLIP; compositor único que preserva borrador/foco; dictado y adjuntos; lectura markdown; preview de streaming sin markdown incompleto; autoscroll condicionado a posición del lector; copia de mensajes.
**Diseño pendiente:** definir y validar modo lectura inmersiva durante respuesta, mini compositor expandible, reaparición de controles, estados de teclado y pulgar, comportamiento de error/interrupción. Selección múltiple discontinua no evidenciada. **Riesgo:** MessageListUX limita el render a 50 mensajes: la selección de conversaciones extensas requiere historial virtualizado o cargado, no solo los últimos 50.
**Pruebas pendientes:** móviles reales, lector de pantalla, teclado/IME, streaming, foco, reduced motion, continuidad de scroll.

## 02. Shell, navegación y menú — implementación parcial
**Evidencia:** `apps/web/src/components/{AppShell,TopBarV2}.tsx`, `apps/web/src/ux/useRailSwipe.ts`; `docs/09-interfaz/UI-REDESIGN.md`.
**Ya codificado:** shell controlado por App; rail colapsable; drawer móvil; gesto horizontal de abrir/cerrar; topbar con menú, búsqueda, notificaciones y nuevo chat.
**Diseño pendiente:** dos franjas superiores jerárquicas tipo acordeón; ocultación por deslizamiento vertical; apertura inicial plegada; contenido primero y navegación después; integración del catálogo real y 108 workspaces (cantidad declarada por usuario, **no verificada en registry**). La documentación UI-REDESIGN de octubre es antigua y no certifica estado actual.
**Pruebas pendientes:** navegación profunda, persistencia de workspace al plegar, gestos sin conflicto con scroll.

## 03. Chat móvil y acciones — implementación parcial
**Evidencia:** `apps/web/src/components/{MobileChatSheet,MobileChatActions}.tsx`.
**Ya codificado:** hoja inferior con snap points 26/45/68/100%, cálculo de viewport/teclado, acciones para adjuntar/cámara, proyecto y SOP.
**Diseño pendiente:** botón de identidades secuenciales por pulsación larga (~2s), reinicio a tuerca al salir; mini compositor específico durante respuesta; captura contextual → acción y preservación de origen; reducir desplazamiento del pulgar.
**Pruebas pendientes:** pulsación prolongada una vez por gesto, accesibilidad, safe areas, teclado móvil y permisos de cámara.

## 04. Disposición y manipulación — implementación parcial
**Evidencia:** `apps/web/src/ux/{SplitPane,OrderGhost,useOrderedList}.tsx`.
**Ya codificado:** panel doble ajustable con puntero/teclado, ordenación con ghost y anuncios accesibles.
**Diseño pendiente:** conectar la manipulación a acciones contextuales del texto/screenshot sin interferir con drag, scroll ni selección; especificar estados vacíos, revertir y transiciones.
**Pruebas pendientes:** touch/desktop, orientación, resize, restauración de estado.

## 05. Vistas por intención y datos — documentación de trabajo previo
**Evidencia:** `docs/09-interfaz/UI-REDESIGN.md`, `docs/campaigns/campana-ux-2026-11-10.md`.
**Registrado:** trabajo previo de tenant sintético y vistas por intención, con pruebas históricas; el documento de rediseño registra vistas mock/pendientes en su fecha.
**Diseño pendiente:** delimitar interfaz real frente a demo, procedencia de acciones y recibos; contrastar documentos antiguos con código vigente antes de abrir tareas.
**Estado:** no afirmar que está incompleto hoy únicamente por documentos históricos.

## 06. Animaciones y motion — parcial
**Evidencia:** `docs/09-interfaz/UI_ANIMATIONS.md` y animación FLIP en `ChatPanelUX.tsx`.
**Ya codificado/documentado:** FLIP portada-chat; typewriter, cascada y contadores descritos históricamente.
**Diseño pendiente:** coreografía de entrada del workspace a pantalla máxima y aparición tardía de controles; reduced motion y evitar saltos de layout.

## Criterio de avance
Cada proyecto requiere: objetivo UX, componente dueño, diseño que falta, dependencia, test, evidencia de uso real, commit de integración y estado (propuesto/en curso/validado). **No confundir existencia de componente con producto terminado.**
