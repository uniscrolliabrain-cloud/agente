# Tareas · Paleta y lienzo de nodos

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
14 tipos, canvas, zoom/foco, añadir nodo, enlaces y eliminación local.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (AutomationStudio.tsx; model.ts).

## Qué dice ahora
Webhook / Horario / Evento / Agente IA / SOP / Condición / Transformación / API / Registro / Comunicación / Tarea / Aprobación / Espera / Evidencia.

## 3. Qué mostrará al iniciar AgntiaPro

**Flujo seleccionado: Auditoría digital**

Empresa cualificada → consultar información pública → ordenar hallazgos → preparar auditoría → revisar calidad → preparar página individual → revisar entrega.

Si faltan datos: volver a la ficha de oportunidad y completar la información.

Si la auditoría no supera revisión: corregir antes de preparar entrega.

**Paleta:** Evento · Horario · Webhook · SOP · Propuesta IA · Condición · Transformación · API · Registro · Comunicación · Tarea · Aprobación · Espera · Evidencia.

Composición estática, no flujo ejecutable.

## 4. Cómo evolucionará

El usuario podrá ajustar el procedimiento visualmente, añadir pasos y condiciones y revisar el resultado esperado. La conexión funcional vendrá en una fase posterior.

---

Referencia técnica anterior (fuera de la fase estática):


Mapear nodos a primitivas, capabilities y contratos existentes; validar tipos y dependencias, versionar DAG, no inventar ejecutor nuevo.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
