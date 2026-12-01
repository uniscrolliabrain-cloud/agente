# Comunicaciones · Políticas de voz

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Interruptores locales de autonomía y reglas.
Fuente: apps/web/src/workspaces/comunicaciones/ (telefono/TelefonoWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
POLÍTICAS SIMULADAS / Autonomía gradual · Reglas de voz / Estos interruptores no modifican SOPs ni políticas reales.

## Qué proponemos que diga al inicio
Reglas candidatas: no confirmar precios sin oferta aprobada; no prometer plazos sin consultar trabajo; respetar solicitud de intervención humana.

## Runtime futuro
Versionar política y SOP, validar aplicabilidad y permisos; edición no equivale a habilitación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
