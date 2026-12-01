# Apps · Widget de equipo

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Lista de personajes y estados fijos.
Fuente: apps/web/src/workspaces/apps-launcher/ (LauncherWidgets.tsx; launcher-catalog.ts). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Marta · Conciliando cobros de octubre / Bruno · Preparando el informe de margen / Nora · Clasificando el correo de entrada.

## Qué proponemos que diga al inicio
LAIA, Marcos, Pedro, Antonio y Juan: mostrar perfiles y actividad real cuando estén asignados. Si no: Sin trabajo asignado confirmado.

## Runtime futuro
Resolver actor/asignación y estado de trabajo real; no reutilizar fixture ni indicador vivo ficticio.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
