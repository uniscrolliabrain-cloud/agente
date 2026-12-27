# La empresa entera, hecha de piezas que se combinan

**Estado:** propuesta de diseño, segunda versión. Nada está implementado ni activado. Pruebas: NOT_RUN.
**Código leído:** `main` @ `9cfbc2d83`.
**Plan leído:** los títulos de los 784 sprints y los catálogos, piezas y circuitos de los ocho puestos (`campaign/agntia-convergencia-operativa` y `campaign/task-planner-20261222`). De los cuerpos de sprint solo se ha leído una parte. De las historias privadas de los profesionales se han leído las siete primeras jornadas y una muestra del resto; sus textos no se copian aquí porque este repositorio es público.

## Qué se corrige

La primera versión ponía el expediente de cliente en el centro. Es parcial: describe una venta, no una empresa. Buena parte del trabajo de Ana, Carla, Antonio, Juan y LAIA no pertenece a ningún cliente: mercados, comunidades, campañas, caja, obligaciones, conocimiento, alianzas y prioridades. El expediente queda como **uno** de los circuitos.

## La idea

1. La empresa son **ocho líneas de trabajo a la vez** que se alimentan entre sí.
2. Cada sprint es una **combinación de piezas reutilizables**, no un desarrollo nuevo. Hay 784 sprints, 65 piezas de resultado y 42 circuitos ya descritos en los catálogos.
3. Lo que une a los profesionales es que **el resultado de uno es la entrada de otro**.
4. Una mesa es el lugar donde se ven y se mueven esas piezas. Si la pieza sabe mostrarse, los 784 sprints tienen pantalla sin diseñar 784 pantallas.
5. Slow, grafo, Attention y RAG trabajan sobre toda la red, no dentro de una ficha.

## Las historias

Cada profesional tiene catorce jornadas en primera persona: qué quiere conseguir, por qué y con quién. Son **deseo, no memoria**. En `main` ya existe la carga privada (`pnpm historias:cargar`) y cada agente recibe la jornada que le toca, el recorrido y lo que buscan sus compañeros. La historia da el motivo; la receta del sprint, el cómo; solo los resultados cuentan lo ocurrido.

## Documentos

| Documento | Contenido |
|---|---|
| [01-EMPRESA-EN-MARCHA](01-EMPRESA-EN-MARCHA.md) | Líneas, circuitos y qué entrega cada una |
| [02-PIEZAS](02-PIEZAS.md) | Cómo se combinan y qué permite ya el motor |
| [03-DIA-1-COMPLETO](03-DIA-1-COMPLETO.md) | Las 56 ventanas del primer día y sus dependencias reales |
| [04-MESAS](04-MESAS.md) | Cómo se ve y se maneja |
| [05-INTELIGENCIA](05-INTELIGENCIA.md) | Slow, grafo, Attention, JEV, RAG y bitácora |
| [06-ORDEN-Y-DECISIONES](06-ORDEN-Y-DECISIONES.md) | Orden de construcción, pruebas y decisiones |
| [ANEXO-CIRCUITO-COMERCIAL](ANEXO-CIRCUITO-COMERCIAL.md) | El expediente de cliente, como circuito |
| [ANEXO-DIA-1-VENTAS](ANEXO-DIA-1-VENTAS.md) | Detalle del día 1 de Marcos |

## Lo que no se propone

Otro motor, almacén, planificador o CRM; 784 procedimientos; revivir los 34 módulos genéricos; retirar la separación por empresa; tocar Agntia Code.
