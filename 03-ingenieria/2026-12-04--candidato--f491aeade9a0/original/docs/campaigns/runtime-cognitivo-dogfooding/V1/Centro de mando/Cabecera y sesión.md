# Centro de mando · Cabecera y sesión

Estado: preparación documental; propuesta pendiente de validación.

## Qué hace actualmente
Identidad del tenant y rol, actualización, alta de personas/agentes según canManageMembers.
Fuente: apps/web/src/workspaces/command-center-editorial/ (EditorialHero.tsx; referencias components/ y api/ relativas a apps/web/src).

## Qué dice ahora
Empresa · [tenant] / Centro de mando / Owner / Buenos días / Esto necesita tu atención / Actualizado hace… / Añadir agente / Añadir persona.

## Qué proponemos que diga al inicio
AgntiaPro · Dirección (rol profesional según asignación real). Saludo discreto; contexto de jornada y actualización real. Mantener altas solo cuando autorizadas; no confundir rol comercial Founder/Vendedor/Gestor con role owner/admin/member.

## Runtime futuro
Resolver tenant y rol de autorización desde sesión; perfil profesional por asignación separada; no derivar permisos del texto.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No afirmar ejecución por texto.

## Aceptación
Conservar finalidad, navegación, permisos y accesibilidad; estados y evidencia verificables; no introducir datos demo en tenant real. Wiring y pruebas pendientes.
