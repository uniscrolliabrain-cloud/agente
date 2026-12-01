# Apps · Recientes y apertura

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Historial de hasta seis apps y transición a superficie demo.
Fuente: apps/web/src/workspaces/apps-launcher/ (RecentApps.tsx; AppsLauncher.tsx; launcher-state.ts). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Recientes / Recupera una aplicación abierta o vuelve al escritorio / No hay aplicaciones abiertas.

## Qué proponemos que diga al inicio
Recientes de uso real; si no se ha abierto ninguna, mantener vacío. Abrir la vista operativa cuando exista; si solo hay maqueta, declararlo.

## Runtime futuro
Registrar apertura y resolver destino autorizado; no introducir demos como registros de trabajo.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
