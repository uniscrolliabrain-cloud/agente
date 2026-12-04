# 05 — Campaña futura y aceptación
Propuesta de fases (no implementación):
N00 inventario de apertura, estados de trabajo, Presenter, branding, tareas y calendario.
N01 prototipos UI Lab con fixtures: inicio de 3–4 s, navegación por bloque, reel durante espera.
N02 contratos de plantillas y catálogo; activo estático, motion, vídeo y fallback.
N03 SOP editorial con to-do, calendario, entregables, revisión, publicación y caducidad; verificar motores hijos.
N04 selección y personalización ligera; preferencias, entrenamiento y temas de ORACLE/NEWS opcionales.
N05 wiring de estados reales, render foto/vídeo, generación de pantallas; no bloquear resultado.
N06 accesibilidad, permisos, carga, recuperación y evaluación; piloto autorizado.

Gates: (1) inicio sin interacción entra a app según mandato; (2) tap navega con destino autorizado; (3) trabajo rápido no se retrasa; (4) trabajo largo con fases desconocidas no muestra porcentajes falsos; (5) final, fallo y cancelación liberan espera; (6) reduced-motion y teclado funcionan; (7) caché no filtra otro tenant; (8) contenido caducado no aparece; (9) render secundario no degrada significativamente trabajo principal según baseline; (10) aprobación editorial, licencia, fuentes y entrega verificables; (11) desconexión/fallo de motor usa fallback; (12) prioridad de notificaciones reales y control de publicidad interna; (13) cambios de preferencias se reflejan y revocan; (14) calendario y tareas conservan receipts, replay e idempotencia. Medir sin inventar umbrales.

Primer slice: un inicio con logo/hora y tres bloques sintéticos, una espera de render simulada, una microlección y una novedad, una plantilla predefinida, un calendario con tres entregables; demostrar fin real y salto. No desplegar ni usar datos reales. Futuros patchsets: SHA base, archivos/símbolos reales, contratos/consumidores, pruebas positivas/negativas/recovery, rollback y evidencia. Decisiones abiertas: composición definitiva, dispositivos, destinos, frecuencia, proveedores, formatos, preferencias, métricas y alcance de campaña. Fundador aprueba antes de código.
