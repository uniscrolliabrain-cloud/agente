# 05 · Orden, pruebas y decisiones

Cada corte deja algo que se puede usar. Ninguno se da por terminado con datos de ejemplo.

| Corte | Entrega | Sirve para |
|---|---|---|
| **0 · Preparar** | Inventario de lo que hay de verdad en el teléfono; decidir la fuente única; copia comprobada | No construir sobre suposiciones |
| **1 · Expediente** | Entidad, pasos, prueba obligatoria, lectura única y pantalla del expediente | Tener dónde poner el trabajo |
| **2 · Marcos, ventanas 1–4** | Buscar, aceptar, cualificar y diagnosticar | Cartera real |
| **3 · Marcos, ventanas 5–8** | Oferta, permiso, borradores, parte del día | Empezar a hablar con clientes |
| **4 · Venta completa** | Propuesta, aceptación, anticipo (Antonio), encargo y entrega (Pedro), saldo | Cobrar |
| **5 · Memoria viva** | Eventos a tarjetas, Attention con urgencia, propuestas de Slow, bitácora | Que el equipo se adelante |
| **6 · Juan completo** | Captura, revisión, permisos, procedimientos | No perder conocimiento |
| **7 · Ana y Carla** | Campañas y comunidad alimentadas por diagnósticos reales | Traer más clientes |

Los cortes 2 y 3 ya necesitan que el chat y la agenda conozcan el expediente; no se deja para el final.

## Dependencias con ramas ajenas

- `feature/captura-conocimiento` (corte 6): su botón de cámara va en la barra superior, que en móvil ya es flotante y no recibe toques fuera del menú y la tuerca. Al integrarla hay que darle el mismo tratamiento. No se modifica su rama.
- `audit/chat-issues-2026-12-22`: un borrador o adjunto puede enviarse a otra conversación al cambiar de hilo (DEEP-001). Está **sin comprobar aquí**, pero debe quedar resuelto antes del corte 3: con clientes reales sería grave.
- `campaign/task-planner-20261222`: sus fichas de sprint son la entrada de los cortes 2 a 7.

## Pruebas por corte

- Repetir la misma acción no duplica.
- Dos cambios a la vez: gana uno y el otro se entera.
- Prueba inexistente o de otro expediente: rechazado.
- Aprobación de una versión no sirve para otra.
- Corte de red tras enviar: queda sin confirmar, no se reenvía.
- Reinicio a mitad de lote: continúa, sin repetir lo hecho.
- Dos empresas: ninguna ve ni deduce la otra.
- Oposición: cancela seguimientos y bloquea borradores.
- Dinero: exacto, con moneda; previsto y cobrado nunca se suman.
- Pantalla vacía, cargando, con fallo, claro, oscuro y móvil.
- Recorrido real en el teléfono con reinicio de la app.

Las de almacenamiento se ejecutan contra PostgreSQL, no solo contra la base embebida.

## Riesgos

| Riesgo | Respuesta |
|---|---|
| Crear una cuarta fuente de verdad | Corte 0 decide la fuente; el expediente solo enlaza |
| Pantallas bonitas sin trabajo detrás | Criterio de terminado con caso real y reinicio |
| Demasiadas aprobaciones | Agruparlas por lote cuando el efecto es igual; una a una para mensajes y dinero |
| Contactar a quien no quiere | Permiso como paso y oposición comprobada en cada envío |
| Coste de búsquedas y modelos | Tope visible antes de lanzar |
| Teléfono con poca capacidad | Lotes pequeños; medir antes de prometer tiempos |
| Tomar el plan de 14 días por hechos | Los sprints entran como intención; nunca como actividad |

## Decisiones que necesito

1. **Fuente única de la empresa.** Propuesta: `leads`, con `business-records` como lectura heredada.
2. **Pasos y nombres** del expediente: corregir lo que no encaje con tu forma de vender.
3. **Aprobaciones:** qué se aprueba por lote y qué uno a uno.
4. **Primer segmento y zona** para el caso real.
5. **Tope de gasto** en búsquedas.
6. **Quién confirma el anticipo** mientras no haya conexión con el banco. Propuesta: tú, adjuntando el justificante.
7. **Permiso para los contratos compartidos** del corte 1 (estado, autoridad y persistencia). AGENTS.md pide revisión del responsable.
