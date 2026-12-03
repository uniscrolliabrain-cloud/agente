# Centro de mando · Carga error y datos de muestra

Estado: preparación documental; propuesta pendiente de validación.

## Qué hace actualmente
Carga inicial, polling 30s, actualización manual, retiene último overview si falla; ejemplo histórico opt-in cuando demo o sin tareas.
Fuente: apps/web/src/workspaces/command-center-editorial/ (EditorialStates.tsx; CommandCenterEditorialView.tsx; referencias components/ y api/ relativas a apps/web/src).

## Qué dice ahora
Cargando la empresa… / Se muestran los últimos datos disponibles; no se han podido actualizar. / Ver ejemplo legacy / Ver datos reales.

## Qué proponemos que diga al inicio
Preparación inicial: aún no hay trabajo registrado. [Consultar plan inicial] solo si existe documento autorizado. Si falla: Última actualización correcta [fecha]; no se pudo actualizar. Mantener muestra exclusivamente identificada y separada.

## Runtime futuro
No sustituir datos ausentes con fixtures; conservar antigüedad y errores, invalidar al cambiar tenant; ninguna afirmación de ejecución en vacío.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No afirmar ejecución por texto.

## Aceptación
Conservar finalidad, navegación, permisos y accesibilidad; estados y evidencia verificables; no introducir datos demo en tenant real. Wiring y pruebas pendientes.
