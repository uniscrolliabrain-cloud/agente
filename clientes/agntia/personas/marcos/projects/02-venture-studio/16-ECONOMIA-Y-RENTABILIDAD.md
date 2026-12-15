# 16-ECONOMIA-Y-RENTABILIDAD

Fuente: [conversación de origen](00-CONVERSACION-INTEGRA.md), 2026-12-15. Propuestas de ideación; no autorización operativa.

Simulador de cartera de micronegocios (controles originales trasladados a texto):

- Submarcas experimentales n: mínimo 5, máximo 100, paso 5; inicial 20.
- Porcentaje que consigue facturar rate: mínimo 5, máximo 100, paso 5; inicial 25%.
- Facturación mensual por marca validada rev: mínimo 50, máximo 3000, paso 50; inicial 300 €.
- Coste mensual por marca experimental cost: mínimo 0, máximo 200, paso 5; inicial 30 €.
- active = Math.round(n*rate/100)
- gross = active*rev
- expense = n*cost
- Marcas que facturan: active de n.
- Facturación mensual: gross.
- Costes mensuales: expense.
- Excedente mensual estimado: gross-expense.
- Ejemplo inicial derivado de las fórmulas: 5 de 20, 1500 €, 600 €, 900 €.

Escenario hipotético, no previsión financiera. Antes de impuestos y costes no incluidos en los parámetros.
