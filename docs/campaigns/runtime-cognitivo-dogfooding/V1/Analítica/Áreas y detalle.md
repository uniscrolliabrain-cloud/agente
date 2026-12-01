# Analítica · Áreas y detalle

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Selector de áreas, métricas y explicación de cálculo.

Fuente inspeccionada: apps/web/src/workspaces/analytics-v1/AnalyticsWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Finanzas, Comercial, Marketing, Operaciones, Equipo, Dirección; Leads · 620; Oportunidades · 148.

## 3. Qué mostrará al iniciar AgntiaPro

**Indicador seleccionado: coste de auditoría útil**

Qué queremos conocer: cuánto cuesta producir una auditoría que supera nuestra revisión.

Componentes: consultas de fuentes, tokens, generación de activos, tiempo humano, revisión y publicación.

Fórmula candidata: coste total atribuible al piloto / auditorías revisadas y aceptadas.

Unidad: euros por auditoría útil.
Periodo: primera muestra.
Valor: pendiente de medir.

Relacionados: criterio de calidad, plantilla, prospección y precio de intervención.

## 4. Cómo evolucionará

La ficha de cada indicador irá incorporando su definición acordada, datos, comparaciones y explicaciones. Se podrá revisar qué se está midiendo antes de extraer conclusiones.

---

Referencia técnica anterior (fuera de la fase estática):


Medir desde eventos y registros, fórmula versionada, drill-down a evidencias; excluir fixtures.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
