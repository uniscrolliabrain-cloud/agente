# Comunicaciones · Canales y modos

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Selecciona WhatsApp, teléfono o Slack; separa bandeja real permitida de simulación.
Fuente: apps/web/src/workspaces/comunicaciones/ (ComunicacionesWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
WhatsApp real · solo lectura / Simulación · sin conexiones externas / Slack · Esta pestaña está reservada. No hay integración activa.

## 3. Qué mostrará al iniciar AgntiaPro

| Canal | Situación de partida | Siguiente paso |
|---|---|---|
| WhatsApp | Recepción de prueba comprobada | Preparar salida supervisada |
| Llamadas | Sin conexión verificada | Elegir modalidad y proveedor |
| SMS | Sin conexión verificada | Evaluar utilidad comercial |
| Slack | Sin conexión verificada | Evaluar cuenta e integración |

Correo: disponible como área de trabajo en Apps; lectura empresarial pendiente.

## 4. Cómo evolucionará

Cada canal incorporará sus propios contactos, historial, procedimientos y preferencias. Se mantendrá una vista coherente de la relación con cada empresa.

---

Referencia técnica anterior (fuera de la fase estática):


Resolver disponibilidad por cuenta, tenant y capacidad; impedir mezcla demo/real; no activar canales por su presencia visual.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
