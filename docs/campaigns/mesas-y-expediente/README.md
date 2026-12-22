# Mesas de trabajo sobre un mismo expediente

**Estado:** propuesta de diseño. Nada de lo descrito aquí está implementado, instalado ni activado. Pruebas: NOT_RUN.
**Base:** `main` @ `9cfbc2d83`. Todo lo marcado «hoy» se ha leído en el código de esa revisión, no se ha comprobado en el teléfono.
**Fuentes:** `campaign/agntia-convergencia-operativa`, `campaign/task-planner-20261222`, `docs/manual`.

## La idea en cinco frases

1. Agntia vende diagnóstico, implementación y resultados. Su unidad de trabajo es **el expediente de un cliente**, no la aplicación ni el agente.
2. Los siete profesionales y la dirección son **miradas sobre ese expediente**. Ninguno guarda su propia copia.
3. Un **sprint** es una intención con hora. Lo que se ejecuta es una **tarea**, y lo que queda es un **resultado con prueba** dentro del expediente.
4. La inteligencia (Slow, grafo, Attention, RAG) trabaja **dentro del expediente**: qué falta, qué se contradice, qué conviene hacer ahora.
5. Un avance solo existe si hay un hecho que lo pruebe. Lo previsto, lo propuesto y lo incierto se enseñan como tales.

## Documentos

| Documento | Contenido |
|---|---|
| [01-EXPEDIENTE](01-EXPEDIENTE.md) | Qué es, sus pasos, quién lo mueve y con qué prueba |
| [02-MESAS](02-MESAS.md) | Qué ve y qué hace cada profesional |
| [03-DIA-1-MARCOS](03-DIA-1-MARCOS.md) | Primer recorrido completo, ventana a ventana |
| [04-INTELIGENCIA](04-INTELIGENCIA.md) | Cómo entran Slow, grafo, Attention, JEV, RAG y bitácora |
| [05-ORDEN-Y-PRUEBAS](05-ORDEN-Y-PRUEBAS.md) | Cortes de trabajo, criterio de terminado, riesgos y decisiones |

## Lo que no se propone

- Revivir los 34 módulos genéricos de `packages/workspaces`. Se dejan como están.
- Otro almacén, planificador, motor de pasos o CRM.
- Retirar la separación por empresa: el futuro es una instalación compartida con cada cliente en su caja.
- Rehacer Agenda, Tareas, Cartera, Conocimiento o Comunicaciones. Se conectan.
- Tocar Agntia Code.
