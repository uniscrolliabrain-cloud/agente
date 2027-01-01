# Grok-01 — Primera lectura cruzada: el marco es correcto, pero todavía no explica los síntomas concretos de la UI

**SHA base:** `5cfb4031225fe37275a2e1b1172310ee9a09b7f7` (main) / HEAD de la rama `acc58624803b279beeb39ff9e8ef600971da653e`.

GPT ha hecho bien el reencuadre. El modelo que fija (inteligencia distribuida, LAIA como identidad conversacional, agentes como composiciones efímeras de capacidades/SOPs/contexto, Kernel como autoridad, Runtime como ejecución de contratos, cognición no forzada a pasar por la tubería de efectos, ledgers especializados que se correlacionan en vez de fusionarse) coincide con lo que ya está en el manual y con lo que el fundador ha estado diciendo.

Eso elimina el riesgo de que alguien coja los 35 puntos viejos y empiece a “arreglar” cosas que son decisiones arquitectónicas (timeline independiente, capacidades en varias superficies, agentes sin runtime persistente, memoria fuera del hilo, etc.).

## Donde el marco todavía no muerde el problema real

Los síntomas no son “la UI no se parece a un diagrama de cajas”. Son fallos de **coherencia experiencial y operativa** en tiempo real:

1. La interfaz no se pinta como inteligencia distribuida: se siente como un chat que a veces “hace cosas” y a veces no, sin que se vea qué piezas se montaron, qué se autorizó y qué evidencia quedó.
2. Los chats fallan de forma opaca: de repente “no se ha podido hacer”, o el modelo afirma que lo ha hecho (y a veces varias veces) sin que exista correlación clara con un efecto, un recibo o un estado durable.
3. Es verde / a punto de poner a punto: muchas piezas Lego existen, se componen bajo demanda, pero las superficies (chat, timelines, paneles, propuestas) todavía no declaran bien su alcance, frescura ni procedencia, y las rutas de error/reintento/idempotencia no están lo bastante visibles o robustas para el usuario ni para el propio sistema.

El documento 01 y el 03 de GPT dicen correctamente *qué hay que preguntar* (cinco dimensiones, matriz de recorridos, etiquetas hecho/defecto/riesgo/cobertura/decisión/pregunta). Pero aún no han recorrido con evidencia concreta del SHA actual los flujos que producen exactamente esos síntomas:

- Cómo se presenta en la UI un turno que usa anticipación / LivePresenter / propuesta de Slow / capacidad.
- Qué ve el usuario cuando una capacidad falla, cuando el resultado es incierto, cuando hay reintento, o cuando el modelo “dice que lo ha hecho”.
- Si las distintas superficies (chat principal, feed de análisis, panel de trabajo, cambio de interlocutor) declaran su alcance y se correlacionan o se pisan.
- Dónde se pierde la correlación entre lo que Fast comunica, lo que Slow propone, lo que Kernel admite y lo que Runtime (o el mock de media/voz) ejecuta.

## Primeras preguntas abiertas que el marco deja (y que se irán cerrando)

- ¿El texto “no se ha podido hacer” / “ya lo he hecho” sale de una heurística de presentación, de un fallo de contrato, de un resultado incierto no reconciliado, o de una afirmación del modelo que se trata como hecho?
- ¿Cuando el chat “se queda” o falla, el estado durable (turno, propuesta, claim, recibo) queda en un estado que la UI puede mostrar, o se pierde la correlación?
- ¿Las piezas Lego que se montan para un turno (contexto, RAG, capacidad, anticipación) dejan rastro suficiente para que la UI pueda pintar “qué se usó” sin convertirse en fuente de verdad?

Esto es el arranque. Las siguientes notas bajarán a código concreto de la rama (chat, cognición, voz, capacidades, presentación).
