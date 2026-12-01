# Apps · Cajón y búsqueda

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Busca catálogo por nombre e intención; muestra resultados y permite fijar acceso.
Fuente: apps/web/src/workspaces/apps-launcher/ (AppDrawer.tsx; launcher-search.ts; launcher-catalog.ts). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Ver las 35 aplicaciones / Busca por app o por lo que quieres hacer / Facturas por cobrar / Cuánto stock queda.

## Qué proponemos que diga al inicio
Buscar correo, documentos, auditoría o cobros. Mostrar referencia funcional, conexión y disponibilidad por separado; si no está operativa, indicar diseño o pendiente.

## Runtime futuro
Resolver catálogo y capacidades del tenant; no equiparar app de referencia a integración real; navegación a destino autorizado.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
