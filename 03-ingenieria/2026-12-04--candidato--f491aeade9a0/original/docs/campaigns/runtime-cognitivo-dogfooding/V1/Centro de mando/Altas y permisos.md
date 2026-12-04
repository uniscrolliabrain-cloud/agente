# Centro de mando · Altas y permisos

Estado: preparación documental; propuesta pendiente de validación.

## Qué hace actualmente
Alta con modales, recarga tras respuesta; member POST /api/company/members.
Fuente: apps/web/src/workspaces/command-center-editorial/ (EditorialHero.tsx; EditorialPanels.tsx; CommandCenterEditorial.tsx; api/company.ts; referencias components/ y api/ relativas a apps/web/src).

## Qué dice ahora
Añadir persona / Añadir agente / Crear el primero; avisos de alta según respuesta del servidor.

## Qué proponemos que diga al inicio
Mostrar titular y roles profesionales planificados sin dar altas duplicadas. Crear asignaciones de LAIA, Marcos, Pedro, Antonio y Juan únicamente tras verificar modelo de identidad y permisos.

## Runtime futuro
Reutilizar alta y políticas existentes; distinguir cuenta, persona, rol, asignación, perfil y tenant. No sembrar credenciales ni modificar datos reales desde documentación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No afirmar ejecución por texto.

## Aceptación
Conservar finalidad, navegación, permisos y accesibilidad; estados y evidencia verificables; no introducir datos demo en tenant real. Wiring y pruebas pendientes.
