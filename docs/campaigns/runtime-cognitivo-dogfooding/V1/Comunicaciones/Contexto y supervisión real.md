# Comunicaciones · Contexto y supervisión real

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Panel de canal, mensaje seleccionado y control humano; no genera resumen, asignaciones ni aprobaciones.
Fuente: apps/web/src/workspaces/comunicaciones/ (RealWhatsAppInbox.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
CANAL / WhatsApp Business / MENSAJE DE ENTRADA / CONTROL HUMANO / Envío deshabilitado en esta vista.

## 3. Qué mostrará al iniciar AgntiaPro

**Contexto**

Canal: WhatsApp Business.

Fase: pruebas de recepción.

Contacto: sin selección.

Expediente comercial: sin vincular.

Siguiente acción prevista: completar requisitos de respuesta supervisada.

## 4. Cómo evolucionará

El contexto incluirá contacto, empresa, intención, oferta relevante, documentos y seguimiento. Se editará y completará conforme se conozca al interlocutor.

---

Referencia técnica anterior (fuera de la fase estática):


Vincular contacto por identidad autorizada, conservar evidencia de entrada; mantener restricciones actuales hasta gates.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
