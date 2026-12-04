# Panel contextual

Superficie transversal verificada, no contabilizada como workspace independiente.

## Qué hace actualmente
Renderiza vista resuelta por intención y estados de permiso.
Fuente: apps/web/src/components/ContextualPanel.tsx.

## Qué dice ahora
Escribe en el chat para que el sistema sirva una vista. / No tienes permiso para ver esta vista.

## Propuesta inicial
Al consultar una tarea: ficha con objetivo, dependencia, estado y evidencia. Si no hay vista autorizada, mantener estado vacío o denegado.

## Runtime futuro
Resolver ViewEnvelope autorizado; no elevar permisos por chat.
Pendiente de convergencia y validación.
