# UX-50 — Entrada escénica de workspaces

**Rama:** campaign/code-ux-redesign · **Estado:** auditoría rápida estática; diseño/campaña propuesta, NO implementación. **Fecha:** 2026-12-03.

## Evidencia y diagnóstico inicial
Chat UX V2 ya anima transición FLIP y usa reduced motion; shell y boundary de carga existen. No se ha verificado secuencia workspace primero y barras después.

**Código de partida a inspeccionar:**
- `apps/web/src/App.tsx`
- `apps/web/src/components/AppShell.tsx`
- `apps/web/src/components/WorkspaceLoadBoundary.tsx`
- `apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx`
- `docs/09-interfaz/UI_ANIMATIONS.md`

## Diseño que falta
Diseñar transición de apertura full-screen, nav inicialmente cerrada, entrada diferida de controles, cancelación al navegar rápido, sin layout jump ni pérdida de estado.

## Campaña propuesta (no ejecutada)
- **Oleada 0 · Baseline:** comparar esta rama con main y otras ramas UX, detectar propietarios del estado, dependencias, tests y funcionalidad ya existente. Salida: matriz REUSE/EXTEND/NEW/NO-TOUCH.
- **Oleada 1 · Contrato y simulación:** prototipo conceptual de eventos, estados, datos y accesibilidad; simular happy path, cancelación, errores, móvil y desktop. Salida: diagrama y propuesta revisable, sin código.
- **Oleada 2 · Patchsets mínimos:** PS-50-A (contratos/hooks), PS-50-B (componente y conexión), PS-50-C (estilos/animación y alternativas accesibles). Hunks por función y archivo real; prohibido inventar rutas.
- **Oleada 3 · Validación:** PS-50-D (tests de interacción, regresión, typecheck, smoke y métricas); separar demos de producción, conservar kernel/tenancy/autorizaciones.

## Prompt listo para Codex — diagnóstico y propuesta, sin escribir código
> Trabaja en `uniscrolliabrain-cloud/agente`, rama `campaign/code-ux-redesign`. Investiga UX-50 (Entrada escénica de workspaces). Lee primero los archivos listados en este documento y rastrea imports, consumidores, tests, hooks, estilos y contratos de backend; contrasta con `main` y ramas UX relacionadas. Inspeccionar mounts y lazy loading de workspace, límites de suspense y estilos; reutilizar patrones FLIP y reduced motion, sin duplicar animadores. Objetivo exacto: Diseñar transición de apertura full-screen, nav inicialmente cerrada, entrada diferida de controles, cancelación al navegar rápido, sin layout jump ni pérdida de estado. **No implementes ni crees componentes todavía.** Entrega: (1) inventario verificado de reutilización, duplicados y diferencias entre demos y app real; (2) diagnóstico de viabilidad, riesgos y conflictos de gestos; (3) propuesta de diseño con simulación paso a paso de estados normal, error, cancelación y accesibilidad; (4) campaña de oleadas 0–3, fases, dependencias y patchsets PS-50-A/B/C/D; (5) tabla de hunks previstos con rutas, funciones y efecto esperado, marcando lo que no se pudo verificar; (6) tests y criterios de aceptación. No inventes resultados de pruebas ni declares completado nada. Espera aprobación antes de modificar código.

## Criterios de aceptación de la propuesta
- Cada cambio se vincula a una función y archivo existente o justifica archivo nuevo.
- Sin duplicar componentes, estados, lógica de subida, autorización ni navegación.
- Simulación incluye móvil, desktop, teclado, lector de pantalla, errores, cancelación y movimiento reducido cuando aplique.
- Diagnóstico separa código encontrado, hipótesis y trabajo pendiente.
