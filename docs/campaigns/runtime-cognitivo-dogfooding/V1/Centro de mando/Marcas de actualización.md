# Centro de mando · Marcas de actualización

Estado: preparación documental; propuesta pendiente de validación.

## Qué hace actualmente
Compara atributos visibles de snapshots del mismo tenant; marca temporal 6 s, no evento de dominio.
Fuente: apps/web/src/workspaces/command-center-editorial/ (PresentationChanges.tsx; presentation-diff.ts; referencias components/ y api/ relativas a apps/web/src).

## Qué dice ahora
(dato actualizado), texto accesible; sin toast periódico.

## Qué proponemos que diga al inicio
Conservar marca discreta cuando cambia un dato comprobado. No mostrar como novedad empresarial una lectura idéntica o un cambio de ventana.

## Runtime futuro
Mantener semántica presentacional y expiración; no alimentar memoria, feed o prioridad desde diff visual.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No afirmar ejecución por texto.

## Aceptación
Conservar finalidad, navegación, permisos y accesibilidad; estados y evidencia verificables; no introducir datos demo en tenant real. Wiring y pruebas pendientes.
