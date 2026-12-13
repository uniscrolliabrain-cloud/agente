# Mandato de validación UX — Agntia Code
Trabajar sobre campaign/code-ux-redesign. Registrar HEAD exacto y estado inicial. Exclusivamente apps/web/src/workspaces/code-v1. No modificar código, configuración, dependencias declaradas, main ni otras metaapps. No desplegar ni ejecutar operaciones reales de infraestructura. Usar clon aislado.
## Ejecución
- Leer audits/01-inventario.md, 02-simplificacion.md, 10-cierre-integracion.md y UX-HANDOFF.md.
- pnpm install --frozen-lockfile; pnpm --filter ./apps/web exec tsc --noEmit; pnpm --filter ./apps/web build. Registrar exit codes, errores completos y distinguir baseline si es posible.
- Arrancar aplicación local siguiendo scripts existentes. Acceder a Agntia Code mediante navegación real. No conectar Computer ni introducir secretos.
- Recorrer las 18 vistas: estudio, proyectos, chats, agente, editor, terminal, repositorios, ramas, revisiones, despliegues, infraestructura, dominios, datos, entornos, pruebas, observabilidad, academia, bitacora.
- Capturar cada vista a 390x844, 768x1024 y 1440x900: 54 capturas. Registrar fallos de acceso, consola, desbordamientos, scroll, contraste, densidad, jerarquía, consistencia tipográfica, espacios y coherencia de marca.
- Probar grupos desplegables, retorno, selección, filtros, detalles, historial local, cambio de modelo/motor, permisos desconectados, teclado, Escape y foco. Comprobar ausencia de llamadas remotas de ejecución y cambios de permisos.
- Comparar con referencias aprobadas si están disponibles; si no, declarar limitación. No inventar aprobación visual.
## Entrega
Informe fuera del árbol de código con SHA, entorno, comandos, resultados, matriz de 18x3, capturas, errores reproducibles, rutas y líneas, severidad P0-P3, propuesta de fixes sin aplicarlos. Separar hechos de recomendaciones. GO únicamente para revisión UX si los gates pasan; no implica autorización de despliegue. NO_GO ante errores nuevos de compilación, rutas inaccesibles, acciones reales inesperadas o fallos críticos. Si no puede ejecutar, estado BLOQUEADO, no PASS. No hacer commits ni push; devolver informe al responsable.
