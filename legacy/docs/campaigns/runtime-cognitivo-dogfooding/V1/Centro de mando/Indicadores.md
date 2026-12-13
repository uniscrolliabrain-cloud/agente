# Centro de mando · Indicadores

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Cuatro botones que filtran por estado; prioridades = waiting + failed.

Fuente inspeccionada: apps/web/src/workspaces/command-center-editorial/components/EditorialKpis.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Prioridades / En marcha / Agentes / Equipo; subtítulos de conteo.

## 3. Qué mostrará al iniciar AgntiaPro

| Prioridades de arranque | Trabajo en marcha | Profesionales previstos | Equipo humano |
|---|---|---|---|
| Conexiones · oferta · marca | Por organizar | 5 | 1 titular · 3 roles |

## 4. Cómo evolucionará

Las prioridades se ordenarán según el trabajo pendiente y las dependencias; los indicadores de actividad reflejarán el trabajo que realmente se haya iniciado.

---

Referencia técnica anterior (fuera de la fase estática; conservada para después):


Separar prioridad empresarial de fallo/aprobación; conservar filtros y calcular métricas en backend.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
