# Comunicaciones · Teléfono y registro de llamadas

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Lista, búsqueda, revisión y selección de llamadas simuladas.
Fuente: apps/web/src/workspaces/comunicaciones/ (telefono/TelefonoWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
REGISTRO DE LLAMADAS / Por supervisar / Elena Martín · Taller Bruma / Datos sintéticos · Sin llamadas reales.

## 3. Qué mostrará al iniciar AgntiaPro

**Teléfono**

Registro de llamadas: sin llamadas incorporadas.

Preparación del canal: definir número, proveedor, costes, atención entrante, horarios y derivación humana.

No contratar telefonía todavía por el mero hecho de disponer de esta pantalla.

## 4. Cómo evolucionará

Se incorporarán llamadas reales y su clasificación, motivos de contacto y compromisos. El registro podrá relacionarse con oportunidades y clientes.

---

Referencia técnica anterior (fuera de la fase estática):


Ingesta de eventos de voz autorizada; registros, consentimiento aplicable y retención; ninguna llamada automática sin política.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
