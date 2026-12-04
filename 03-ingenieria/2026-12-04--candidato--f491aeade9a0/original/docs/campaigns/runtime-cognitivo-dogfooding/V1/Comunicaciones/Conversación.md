# Comunicaciones · Conversación

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Historial de mensajes y contexto; la variante real no inventa resumen ni recibos.

Fuente inspeccionada: apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx + RealWhatsAppInbox.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
HOY · DATOS SINTÉTICOS; EVENTO DEL RUNTIME · SIMULADO; Conversación bajo supervisión humana.

## 3. Qué mostrará al iniciar AgntiaPro

**WhatsApp Business — recepción de prueba**

Selecciona un mensaje recibido para consultar su contenido, remitente y fecha.

No se reproduce aquí el contenido de mensajes que no han sido importados.

Contacto empresarial: pendiente de identificar.

Respuesta: no disponible todavía.

## 4. Cómo evolucionará

Al empezar a conversar con empresas, cada hilo incorporará contexto comercial, compromisos, documentos y próximas acciones. La conversación podrá relacionarse con su expediente.

---

Referencia técnica anterior (fuera de la fase estática):


Relacionar mensajes, contacto y expediente mediante IDs verificados.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
