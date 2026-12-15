# Rondas de ejecución R3 (sustituye R2)
Precondición MT00 aprobado; 63 MT implementación provisionales, 6 convergencia, 1 MT00 = 70. Ajustar por equivalencias y circuitos. Candidato común separado de main; único integrador Git: AG-CONVERGENCIA. AG12 dueño de composición, productores y consumidores dueños del circuito.
| Ronda | Obligación | AG12 | Convergencia |
|---|---|---|---|
| 1 | Contratos locales exactos, fixtures y prueba baseline, primer delta integrado donde posible | MT01 arranque y composición mínima | CONV01 integrar primer lote y verificar |
| 2 | Implementación + conexión simultánea, circuitos C01/C05 o bloqueo explícito | MT02 montaje | CONV02 integrar y verificar fronteras |
| 3 | Pruebas desde padre de circuitos C02/C03/C04/C06/C09 | MT03 conexiones reales | CONV03 integración y regresión |
| 4 | Circuitos C07/C08/C10/C13/C15 completos o bloqueo | MT04 cierre composición | CONV04 integración y regresión |
| 5 | C11/C12, corrección de fallos y pendientes asignados | MT05 | Revisión de candidato durante ronda, sin MT adicional |
| 6 | Cierre de misiones, coaceptación y gates | MT06 | Recepción de candidato final |
| Después | Pruebas globales y certificación, ajustes puntuales | Handoff | CONV05–06 |
C14 cada ronda. Cada entrega se integra en candidato durante su MT cuando dependencias disponibles; no esperar cierre de ronda para trabajos independientes. Si falta dependencia, bloquear solo circuito afectado, asignar dueño y resolver antes de su límite. Agentes con menos MT deben coaceptar antes de terminar o MT00 reajusta calendario, no dejar huérfanos. Cierre por evidencia, no por contar MT. No declarar COMPLETO si falla consumidor o prueba. Ver PROTOCOLO-ENTREGA-INTEGRADA.md y MATRIZ-CIRCUITOS.md. No merge a main ni deploy sin autorización.
