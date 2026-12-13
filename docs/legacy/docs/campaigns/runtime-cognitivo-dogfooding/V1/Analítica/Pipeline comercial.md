# Analítica · Pipeline comercial

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Embudo fijo y detalle.
Fuente: apps/web/src/workspaces/analytics-v1/ (AnalyticsWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Leads 620 / Oportunidades 148 / Propuestas 48 / Cierres 21.

## 3. Qué mostrará al iniciar AgntiaPro

**Ventas · Primera muestra**

| Etapa | Situación inicial |
|---|---|
| Empresas examinadas | Piloto por preparar |
| Empresas cualificadas | Criterios por cerrar |
| Auditorías preparadas | Plantilla por desarrollar |
| Auditorías revisadas | Sin registros |
| Contactos autorizados | Sin registros |
| Respuestas y reuniones | Sin registros |
| Intervenciones vendidas | Sin registros |
| Implantaciones AgntiaPro | Sin registros |

Medir coste por empresa examinada, coste por auditoría útil, respuesta y conversión. No comenzar con una cuota de volumen artificial.

## 4. Cómo evolucionará

Se incorporarán empresas y transiciones del piloto; podremos comparar nichos, señales de oportunidad y calidad del contacto. Cada etapa se revisará antes de aumentar volumen.

---

Referencia técnica anterior (fuera de la fase estática):


Cohortes con IDs deduplicados y eventos; conversiones por etapa/periodo, coste por lead y auditoría; denominador cero no calculable.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
