# UX-46 — Botón de identidades por pulsación larga

**Rama:** campaign/code-ux-redesign · **Estado:** auditoría rápida estática; diseño/campaña propuesta, NO implementación. **Fecha:** 2026-12-03.

## Evidencia y diagnóstico inicial
Existen botones y menú de acciones, pero no se observó ciclo de identidades con pulsación larga; useRailSwipe resuelve gesto horizontal diferente.

**Código de partida a inspeccionar:**
- `apps/web/src/components/TopBarV2.tsx`
- `apps/web/src/components/MobileChatActions.tsx`
- `apps/web/src/components/SettingsMenu.tsx`
- `apps/web/src/ux/useRailSwipe.ts`

## Diseño que falta
Diseñar estados icono actual, temporizador ~2s, una transición por pulsación, cancelación si se mueve/suelta, toque corto ejecutar y reset al cambiar zona.

## Campaña propuesta (no ejecutada)
- **Oleada 0 · Baseline:** comparar esta rama con main y otras ramas UX, detectar propietarios del estado, dependencias, tests y funcionalidad ya existente. Salida: matriz REUSE/EXTEND/NEW/NO-TOUCH.
- **Oleada 1 · Contrato y simulación:** prototipo conceptual de eventos, estados, datos y accesibilidad; simular happy path, cancelación, errores, móvil y desktop. Salida: diagrama y propuesta revisable, sin código.
- **Oleada 2 · Patchsets mínimos:** PS-46-A (contratos/hooks), PS-46-B (componente y conexión), PS-46-C (estilos/animación y alternativas accesibles). Hunks por función y archivo real; prohibido inventar rutas.
- **Oleada 3 · Validación:** PS-46-D (tests de interacción, regresión, typecheck, smoke y métricas); separar demos de producción, conservar kernel/tenancy/autorizaciones.

## Prompt listo para Codex — diagnóstico y propuesta, sin escribir código
> Trabaja en `uniscrolliabrain-cloud/agente`, rama `campaign/code-ux-redesign`. Investiga UX-46 (Botón de identidades por pulsación larga). Lee primero los archivos listados en este documento y rastrea imports, consumidores, tests, hooks, estilos y contratos de backend; contrasta con `main` y ramas UX relacionadas. Buscar utilidades de pointer/touch, hotkeys, feedback háptico y accesibilidad; no duplicar menús ni crear otro controlador global. Objetivo exacto: Diseñar estados icono actual, temporizador ~2s, una transición por pulsación, cancelación si se mueve/suelta, toque corto ejecutar y reset al cambiar zona. **No implementes ni crees componentes todavía.** Entrega: (1) inventario verificado de reutilización, duplicados y diferencias entre demos y app real; (2) diagnóstico de viabilidad, riesgos y conflictos de gestos; (3) propuesta de diseño con simulación paso a paso de estados normal, error, cancelación y accesibilidad; (4) campaña de oleadas 0–3, fases, dependencias y patchsets PS-46-A/B/C/D; (5) tabla de hunks previstos con rutas, funciones y efecto esperado, marcando lo que no se pudo verificar; (6) tests y criterios de aceptación. No inventes resultados de pruebas ni declares completado nada. Espera aprobación antes de modificar código.

## Criterios de aceptación de la propuesta
- Cada cambio se vincula a una función y archivo existente o justifica archivo nuevo.
- Sin duplicar componentes, estados, lógica de subida, autorización ni navegación.
- Simulación incluye móvil, desktop, teclado, lector de pantalla, errores, cancelación y movimiento reducido cuando aplique.
- Diagnóstico separa código encontrado, hipótesis y trabajo pendiente.
