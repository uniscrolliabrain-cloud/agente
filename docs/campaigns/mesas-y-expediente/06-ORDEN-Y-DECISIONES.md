# 06 · Orden, pruebas y decisiones

## El orden cambia

Antes: Marcos entero, luego los demás y Ana y Carla al final. Eso construye una herramienta de ventas a la que se añade una empresa. Ahora se avanza **a lo ancho**: pocas piezas, todas las personas y un hilo real que las cruza.

| Corte | Entrega | Se demuestra con |
|---|---|---|
| **0 · Contrastar** | Inventario real del teléfono; tronco común de resultados; solapes entre las 65 formas resueltos | Lista de piezas acordada con las fichas de sprint |
| **1 · La pieza** | Contrato de pieza, borrador, publicación y activación conectados | Una pieza compuesta de otras dos, aprobada y ejecutada |
| **2 · El hilo** | Un problema real cruza las siete personas y dirección | El hilo de reservas del día 1, de principio a fin |
| **3 · Las mesas** | Los nueve modos de mostrar y las ocho mesas con esas piezas | El mismo resultado visto por persona, asunto y momento |
| **4 · El día 1** | Las 56 ventanas como recetas, ordenadas por dependencia | Un día completo repetible sin duplicados |
| **5 · La red despierta** | Avisos entre líneas, urgencia, propuestas de Slow y bitácora | Un cruce útil que nadie pidió |
| **6 · El dinero** | Propuesta, aceptación, anticipo, entrega y saldo | Un cobro real acreditado |
| **7 · Días 2–14** | Recetas nuevas, casi todas con piezas ya hechas | Cuántas piezas nuevas hizo falta crear |

Si aparece una venta antes, el corte 6 se adelanta. La medida de que el enfoque funciona es que **cada día necesite menos piezas nuevas que el anterior**.

## Relación con la campaña de planificación

`campaign/task-planner-20261222` prepara una ficha por sprint con sus pasos, fuentes y resultados. Esas fichas **son** el origen de las recetas: este diseño no las repite. Le pide tres cosas: usar una sola forma de resultado cuando hay solapes, declarar qué recibe y qué entrega cada ficha, y marcar las dependencias que contradicen el horario.

Otras ramas: `feature/captura-conocimiento` aporta la entrada de Juan (su botón necesita el tratamiento flotante en móvil). `audit/chat-issues-2026-12-22` señala que un borrador podría acabar en otra conversación (DEEP-001); sin comprobar aquí, pero debe resolverse antes de conectar envíos.

## Pruebas

- Una pieza no acepta una entrada de otra forma o de otra empresa.
- Falta una entrada: resultado parcial que lo dice, sin inventar.
- Cambia un resultado: quien lo usó queda por revisar.
- Repetir una receta no duplica; reiniciar continúa donde estaba.
- Falla una pieza: las independientes siguen.
- Ninguna combinación se salta una decisión, tampoco anidada.
- Una aprobación vale para una versión exacta.
- Efecto sin respuesta clara: queda sin confirmar y no se repite.
- Dinero exacto y con moneda; previsto y cobrado nunca se suman.
- Dos empresas no se ven. PostgreSQL real, no solo base embebida.
- Pantallas con vacío, carga, fallo, claro, oscuro y móvil, en el teléfono.

## Riesgos

| Riesgo | Respuesta |
|---|---|
| Diseñar piezas que nadie combina | Una pieza se crea cuando un sprint la usa |
| 65 contratos sin relación | Tronco común y solapes resueltos en el corte 0 |
| Dos caminos de ejecución (SOP y Procedure v2) | Decidir uno antes del corte 1 |
| Demasiadas aprobaciones | Agrupar las equivalentes; mensajes, publicación y dinero, una a una |
| Avalancha de avisos entre líneas | Solo lo que cambia el trabajo de alguien |
| Teléfono con poca capacidad | Lotes pequeños y medir |
| Tomar el plan por hechos | Las recetas son intención; solo los resultados cuentan |

## Decisiones

1. **¿Es este el sentido de boilerplate?** Pieza con entrada y salida definidas, combinable dentro de otra, y el sprint como receta.
2. **¿Qué hilo se usa primero?** Propuesta: reservas difíciles desde el móvil.
3. **¿Se leen las historias de `agntiapro-tenant`?** Contienen cómo vive cada profesional su trabajo y hoy faltan en este diseño.
4. **Contratos compartidos:** publicación de piezas, autoridad y persistencia requieren revisión del responsable (AGENTS.md).
5. Quedan abiertas las del circuito comercial: fuente única de la empresa, tope de búsquedas y quién confirma los cobros.
