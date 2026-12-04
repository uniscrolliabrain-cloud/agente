# Centro de mando · Tarjetas de decisión

Estado: preparación documental; propuesta pendiente de validación.

## Qué hace actualmente
Muestra título, estado, tiempo, clase, responsable; botón de revisión solo waiting_approval.
Fuente: apps/web/src/workspaces/command-center-editorial/ (EditorialAttention.tsx; labels.ts; referencias components/ y api/ relativas a apps/web/src).

## Qué dice ahora
Tu OK / Falta dato / Error / Revisar y aprobar / Ver contexto / revisa el error antes de relanzar.

## Qué proponemos que diga al inicio
Ejemplos candidatos: Oferta de entrada — concretar entregable y precio antes de prospectar [Abrir ficha]. WhatsApp — salida pendiente de circuito de autorización [Ver requisito]. Aprobación formal solo cuando exista expediente pendiente; fallo solo con evidencia.

## Runtime futuro
Propuestas empresariales y aprobaciones runtime tienen IDs y tipos distintos. Recuperar contexto, impacto, alternativas y acción permitida; abrir ApprovalInbox existente si corresponde.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No afirmar ejecución por texto.

## Aceptación
Conservar finalidad, navegación, permisos y accesibilidad; estados y evidencia verificables; no introducir datos demo en tenant real. Wiring y pruebas pendientes.
