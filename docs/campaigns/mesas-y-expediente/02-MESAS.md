# 02 · Las mesas

Cada mesa responde a tres preguntas, en este orden:

1. **¿Qué tengo que mover hoy?** Lo que está listo para avanzar.
2. **¿Qué me bloquea y de quién depende?** Un dato, un compañero o tu decisión.
3. **¿Qué ha cambiado desde que miré?** Hechos, no actividad.

Se abren desde el profesional, desde el expediente o desde el chat. Es la misma vista.

## Qué ve cada uno

| Mesa | Lo principal | Acciones propias | Se apoya hoy en |
|---|---|---|---|
| **Marcos** | Expedientes por paso; respuestas por atender | Buscar y aceptar empresas, diagnosticar, preparar contacto, propuesta y cita | `leads`, SOP de ventas, correo, agenda |
| **Pedro** | Demos pedidas, encargos con anticipo, pruebas | Preparar demo, abrir intervención, registrar pruebas, entregar | `projects`, tareas, artefactos |
| **Antonio** | Anticipos y saldos pendientes; caja acreditada y previsión, separadas | Preparar documento, conciliar, avisar de discrepancia | SOP de cobro, documentos |
| **Juan** | Expedientes incompletos, permisos, archivos por revisar | Verificar contacto, vincular prueba, capturar, proponer procedimiento | archivos, mediateca, RAG |
| **Ana** | Problemas repetidos del mercado, campañas, piezas, gasto | Preparar pieza y página, pedir presupuesto | mediateca, artefactos |
| **Carla** | Conversaciones, comunidades, cola de publicación | Preparar respuesta o publicación, derivar interés a Marcos | bandeja, mediateca |
| **LAIA** | Bloqueos entre profesionales, bitácora | Relacionar, proponer prioridad, pedir decisión | tareas, eventos, aprobaciones |
| **Dirección** | Decisiones pendientes, caja, cartera, riesgos | Aprobar, rechazar, cambiar prioridad | aprobaciones, todo lo anterior |

Ana y Carla no tienen hoy procedimientos asignados en `clientes/agntia/team.json` (Carla ni aparece). Sus mesas serían de lectura y borradores hasta que existan.

## La pantalla del expediente

Una sola, igual para todos, con el orden cambiado según quién la abre.

```text
┌───────────────────────────────────────────┐
│ Nombre del negocio · zona                 │
│ Propuesta enviada · hace 2 días           │
│ [ Preparar seguimiento ]                  │  ← una acción principal
├───────────────────────────────────────────┤
│ Falta: precio aprobado (Antonio)          │  ← bloqueos con nombre
├───────────────────────────────────────────┤
│ Recorrido: ● ● ● ● ● ○ ○ ○                │  ← cada punto abre su prueba
├───────────────────────────────────────────┤
│ Lo que sabemos    hechos con su fuente    │
│ Lo que creemos    hipótesis               │
│ Lo que no sabemos preguntas abiertas      │
├───────────────────────────────────────────┤
│ Conversación · Archivos · Dinero · Tareas │
└───────────────────────────────────────────┘
```

El reparto «sabemos / creemos / no sabemos» no es decoración: corresponde a los tipos de tarjeta y al tipo de hecho que el núcleo ya distingue (`observed`, `planned`, `forecast`…).

## Lenguaje

En pantalla no aparece ningún término interno.

| Dentro | En pantalla |
|---|---|
| pendiente de aprobación | Necesita tu OK |
| en cola o ejecutándose | En marcha |
| esperando entrada | Falta un dato |
| resultado incierto | Sin confirmar, lo estamos comprobando |
| confirmado con recibo | Hecho y comprobado |
| sin datos o fuente caída | Aún no lo sabemos (y por qué) |

## Estética

La aprobada: Manrope, claro lila y blanco, oscuro gris, cascada al entrar, sin movimiento infinito, menú y tuerca flotantes. En móvil, las columnas de pasos no caben: se usa **una lista por paso con contador**, no un tablero horizontal encogido.

## Relación con lo que ya hay

- **Agenda:** la ventana enseña los expedientes y tareas que la cumplen. Marcar la ventana como hecha no hace avanzar nada.
- **Tareas:** muestra el expediente al que pertenece cada tarea.
- **Cartera:** pasa a ser la vista de expedientes desde «Anticipo cobrado».
- **Chat:** «Marcos, ¿cómo va la peluquería?» responde con hechos del expediente y puede abrirlo.
- **Pantallas de WhatsApp y Atención al cliente** guardadas en `apps/ui-lab/legacy/web`: revisar para la bandeja antes de diseñar otra.
