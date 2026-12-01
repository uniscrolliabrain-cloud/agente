# Analítica · Áreas y catálogo

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Ocho áreas con indicadores y valores demo/ausentes.
Fuente: apps/web/src/workspaces/analytics-v1/ (AnalyticsWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Finanzas / Comercial / Marketing / Clientes / Operaciones / Equipo / Agentes IA / Dirección; Sin dato demo validado.

## 3. Qué mostrará al iniciar AgntiaPro

| Área | Indicadores que interesa observar |
|---|---|
| Finanzas | Gasto comprometido, gasto real, cobros, margen por servicio, recurrencia |
| Comercial | Empresas examinadas, cualificadas, auditorías, respuesta, reuniones, cierres |
| Marketing | Activos producidos, publicaciones, alcance, visitas, consultas |
| Clientes | Entregables aceptados, incidencias, continuidad, renovación |
| Operaciones | Tiempo por recorrido, calidad, retrabajo, bloqueos y coste por entrega |
| Equipo | Carga por función, trabajo preparado, asignado y completado |
| Agentes IA | Coste IA, latencia, revisiones y escalaciones |
| Dirección | Objetivos, decisiones pendientes, dependencias y riesgos |

Valores pendientes de incorporar; catálogo inicial de medición.

## 4. Cómo evolucionará

Cada área desarrollará métricas propias conforme se utilicen sus procesos. El usuario podrá seleccionar indicadores, definir periodos y dejar de mostrar los que no aporten decisiones.

---

Referencia técnica anterior (fuera de la fase estática):


Mantener catálogo; mapear indicadores a fuentes reales, definir unidades y permisos; no rellenar todos por obligación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
