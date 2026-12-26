# UX-45 — Captura contextual accionable

**Rama:** campaign/code-ux-redesign · **Estado:** auditoría rápida estática; diseño/campaña propuesta, NO implementación. **Fecha:** 2026-12-03.

## Evidencia y diagnóstico inicial
Ya existen cámara/adjuntos, subida de archivos y acciones de proyecto/SOP; no se ha verificado una selección de región de pantalla ni un contrato de procedencia para captura interna.

**Código de partida a inspeccionar:**
- `apps/web/src/components/MobileChatActions.tsx`
- `apps/web/src/components/ChatInput.tsx`
- `apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx`
- `apps/web/src/api/files.ts`

## Diseño que falta
Diseñar captura interna/externa, recorte opcional, selección de fuente, adjuntar al prompt por voz/texto, destinos y confirmación. No confundir cámara con captura de pantalla.

## Campaña propuesta (no ejecutada)
- **Oleada 0 · Baseline:** comparar esta rama con main y otras ramas UX, detectar propietarios del estado, dependencias, tests y funcionalidad ya existente. Salida: matriz REUSE/EXTEND/NEW/NO-TOUCH.
- **Oleada 1 · Contrato y simulación:** prototipo conceptual de eventos, estados, datos y accesibilidad; simular happy path, cancelación, errores, móvil y desktop. Salida: diagrama y propuesta revisable, sin código.
- **Oleada 2 · Patchsets mínimos:** PS-45-A (contratos/hooks), PS-45-B (componente y conexión), PS-45-C (estilos/animación y alternativas accesibles). Hunks por función y archivo real; prohibido inventar rutas.
- **Oleada 3 · Validación:** PS-45-D (tests de interacción, regresión, typecheck, smoke y métricas); separar demos de producción, conservar kernel/tenancy/autorizaciones.

## Prompt listo para Codex — diagnóstico y propuesta, sin escribir código
> Trabaja en `uniscrolliabrain-cloud/agente`, rama `campaign/code-ux-redesign`. Investiga UX-45 (Captura contextual accionable). Lee primero los archivos listados en este documento y rastrea imports, consumidores, tests, hooks, estilos y contratos de backend; contrasta con `main` y ramas UX relacionadas. Inventariar APIs de adjuntos, permisos, metadatos y vínculos de mensaje; proponer reutilización del upload y acciones existentes. Objetivo exacto: Diseñar captura interna/externa, recorte opcional, selección de fuente, adjuntar al prompt por voz/texto, destinos y confirmación. No confundir cámara con captura de pantalla. **No implementes ni crees componentes todavía.** Entrega: (1) inventario verificado de reutilización, duplicados y diferencias entre demos y app real; (2) diagnóstico de viabilidad, riesgos y conflictos de gestos; (3) propuesta de diseño con simulación paso a paso de estados normal, error, cancelación y accesibilidad; (4) campaña de oleadas 0–3, fases, dependencias y patchsets PS-45-A/B/C/D; (5) tabla de hunks previstos con rutas, funciones y efecto esperado, marcando lo que no se pudo verificar; (6) tests y criterios de aceptación. No inventes resultados de pruebas ni declares completado nada. Espera aprobación antes de modificar código.

## Criterios de aceptación de la propuesta
- Cada cambio se vincula a una función y archivo existente o justifica archivo nuevo.
- Sin duplicar componentes, estados, lógica de subida, autorización ni navegación.
- Simulación incluye móvil, desktop, teclado, lector de pantalla, errores, cancelación y movimiento reducido cuando aplique.
- Diagnóstico separa código encontrado, hipótesis y trabajo pendiente.
