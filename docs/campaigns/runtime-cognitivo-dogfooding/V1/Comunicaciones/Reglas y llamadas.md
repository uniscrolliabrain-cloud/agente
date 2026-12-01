# Comunicaciones · Reglas y llamadas

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Pestañas de llamadas/SMS, Slack reservado y reglas ilustrativas.

Fuente inspeccionada: apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Solicitudes de precio / Intervención humana / Consentimiento; Esta pestaña está reservada. No hay integración activa.

## 3. Qué mostrará al iniciar AgntiaPro

**Criterios iniciales de comunicación**

- No confirmar precios que no estén definidos.
- No prometer entregas sin comprobar disponibilidad.
- Respetar solicitudes de atención humana.
- No iniciar campañas sin revisar destinatarios y condiciones de contacto.
- Mantener diferenciadas la atención entrante y la captación comercial.

## 4. Cómo evolucionará

Las reglas evolucionarán con los casos de atención, las decisiones comerciales y los aprendizajes. El titular podrá revisarlas antes de convertirlas en procedimientos.

---

Referencia técnica anterior (fuera de la fase estática):


Políticas y SOP versionados; no activar por editar UI.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
