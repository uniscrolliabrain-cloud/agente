# Comunicaciones · Respuesta supervisada

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Compositor local y aprobación simulada, sin envío.

Fuente inspeccionada: apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
RESPUESTA SUPERVISADA · Solo demo; Aprobación registrada en la demo; no se ha enviado ninguna propuesta.

## 3. Qué mostrará al iniciar AgntiaPro

**Preparar respuesta**

Salida de WhatsApp pendiente de habilitación.

Procedimiento previsto: leer consulta → comprobar contexto → redactar → revisar → enviar.

Primeros tipos de respuesta por preparar: consulta sobre servicios; envío de enlace de auditoría; solicitud de información; seguimiento de una propuesta.

## 4. Cómo evolucionará

El titular podrá editar los borradores y decidir qué enviar. Con el uso se añadirán modelos de respuesta, excepciones y criterios de supervisión.

---

Referencia técnica anterior (fuera de la fase estática):


Slow propone texto; kernel valida destinatario, consentimiento y permiso; runtime envía y registra recibo.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
