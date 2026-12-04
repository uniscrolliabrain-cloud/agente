# Centro de mando · Filtros y prioridades

Estado: preparación documental; propuesta pendiente de validación.

## Qué hace actualmente
Filtros todo, aprobaciones, running, agentes, equipo; prioridades suma waiting y failed, no orden estratégico.
Fuente: apps/web/src/workspaces/command-center-editorial/ (EditorialFilters.tsx; EditorialKpis.tsx; components/command-center/labels.ts; referencias components/ y api/ relativas a apps/web/src).

## Qué dice ahora
Todo / Solo aprobaciones / En marcha / Agentes / Equipo; Prioridades = waiting + failed.

## Qué proponemos que diga al inicio
Todo / Requiere atención / En marcha / Profesionales / Equipo. Si se conserva Solo aprobaciones debe excluir fallos y espera de datos. Prioridad empresarial: siguiente trabajo elegible y dependencia que desbloquea, no suma de errores.

## Runtime futuro
Separar tres clases: prioridad de planificación, autorización y fallo. Conservar estados técnicos originales, no introducir transición por filtro.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No afirmar ejecución por texto.

## Aceptación
Conservar finalidad, navegación, permisos y accesibilidad; estados y evidencia verificables; no introducir datos demo en tenant real. Wiring y pruebas pendientes.
