# Comunicaciones · SMS contactos y marcador

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
SMS, agenda sintética y marcador que simula llamada.
Fuente: apps/web/src/workspaces/comunicaciones/ (telefono/TelefonoWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
SMS de empresa / AGENDA SINTÉTICA / Simular llamada / Llamada ficticia iniciada. Sin telefonía ni audio real.

## 3. Qué mostrará al iniciar AgntiaPro

**Contactos**

Agenda empresarial pendiente de incorporar.

SMS de empresa: sin mensajes incorporados.

Marcador: canal sin conectar.

## 4. Cómo evolucionará

Se podrán consultar contactos de empresa, iniciar comunicaciones cuando proceda y mantener el historial relacionado con cada expediente.

---

Referencia técnica anterior (fuera de la fase estática):


Identidad de contacto, canal, consentimiento y autorización; llamadas/SMS con recibo del proveedor, costes y estado.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
