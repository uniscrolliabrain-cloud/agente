# Centro de mando · Contratos y cobertura

Estado: preparación documental; propuesta pendiente de validación.

## Qué hace actualmente
GET /api/company devuelve tenant, role, canManageMembers, members, agents, task totals y recent. Polling 30s; no fuente de roadmap, conexiones o briefing LLM.
Fuente: apps/web/src/workspaces/command-center-editorial/ (api/company.ts; CommandCenterEditorialView.tsx; CommandCenterEditorial.tsx; referencias components/ y api/ relativas a apps/web/src).

## Qué dice ahora
Briefing actual basado en contadores; títulos y estados proceden de recent.

## Qué proponemos que diga al inicio
Copy candidato de jornada: Gmail — recuperar primer hilo real; Drive — importar documentación; oferta — cerrar intervención de entrada; WhatsApp — salida pendiente de autorización. Cada referencia debe abrir su ficha real. No imprimir si no hay fuente.

## Runtime futuro
Ampliar proyecciones mediante contratos existentes tras convergencia: objetivo, dependencia, estado de planificación, capacidad, evidencia, updatedAt y permiso. No convertir CompanyOverview en segundo grafo ni inventar endpoint. Identificar fuentes antes de implementar.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No afirmar ejecución por texto.

## Aceptación
Conservar finalidad, navegación, permisos y accesibilidad; estados y evidencia verificables; no introducir datos demo en tenant real. Wiring y pruebas pendientes.
