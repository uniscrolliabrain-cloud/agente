# Apps · Cajón y búsqueda

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Busca catálogo por nombre e intención; muestra resultados y permite fijar acceso.
Fuente: apps/web/src/workspaces/apps-launcher/ (AppDrawer.tsx; launcher-search.ts; launcher-catalog.ts). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Ver las 35 aplicaciones / Busca por app o por lo que quieres hacer / Facturas por cobrar / Cuánto stock queda.

## 3. Qué mostrará al iniciar AgntiaPro

**Aplicaciones**

Buscar por aplicación o por trabajo: leer correo, organizar documentos, preparar auditoría, gestionar cobros.

| Acceso | Situación conocida |
|---|---|
| Gmail | API probada; lectura empresarial pendiente |
| WhatsApp | Recepción de prueba comprobada |
| Drive | API probada; incorporación documental pendiente |
| Calendar y Meet | APIs probadas; recorrido empresarial pendiente |
| Stripe, Composio, Airtable, Buffer, Slack y Notion | Cuentas, modalidades gratuitas y conexiones por evaluar |

El resto del catálogo conserva su carácter de referencia funcional.

## 4. Cómo evolucionará

El cajón irá diferenciando las aplicaciones disponibles, las conectadas y las que realmente utilizamos. Podremos seleccionar nuevos accesos cuando los necesitemos.

---

Referencia técnica anterior (fuera de la fase estática):


Resolver catálogo y capacidades del tenant; no equiparar app de referencia a integración real; navegación a destino autorizado.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
