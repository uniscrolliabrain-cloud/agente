# Comunicaciones · Bandeja

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Bandeja simulada o piloto real read-only, filtros y búsqueda.

Fuente inspeccionada: apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx + RealWhatsAppInbox.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Elena Martín / Taller Bruma; Clara Ruiz / Estudio Caliza; WhatsApp real · solo lectura.

## 3. Qué mostrará al iniciar AgntiaPro

WhatsApp Business · número de prueba

Recepción: comprobada en las pruebas anteriores.

Conversaciones: consultar mensajes de prueba incorporados. No hay cartera de clientes cargada en esta fotografía.

Salida: pendiente.

Canales: WhatsApp · Llamadas y SMS (por conectar) · Slack (por conectar).

## 4. Cómo evolucionará

Se incorporarán conversaciones reales, contactos identificados, asuntos pendientes y seguimiento comercial. El usuario podrá organizar la bandeja y seleccionar qué conversaciones requieren atención.

---

Referencia técnica anterior (fuera de la fase estática):


Ingesta y paginación tenant-scoped; agrupar por proveedor/remitente, no fingir thread ID.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
