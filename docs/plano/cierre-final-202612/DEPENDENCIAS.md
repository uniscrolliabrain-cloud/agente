# Contratos y dependencias P02
| ID | Entrega concreta | Productor / MT | Consumidor |
|---|---|---|---|
| D01 | C5 corregido, cuatro TODO verdes, revisión/rol/replay y recuperación | AG1/01 | Todos |
| D02 | GET paginado de revisiones autorizado con DTO exacto; ruta se fija en implementación, no inventar | AG1/02 | AG5/05, AG4/03 |
| D03 | Lectura tipada recibo terminal derivado de claim/task (tenant,owner,task,step,digest,status/outcome,evidence) | AG1/02 | AG2/02, AG3/01, AG4/05, AG5/04 |
| D04 | Revisión nativa exacta consumida en transacción, CAS, replay | AG1/02 | AG3/04, AG1/06 |
| D05 | Sandbox Computer scoped, bytes inmutables, cancelación/lease, recibo | AG4/01 | AG1/03 |
| D06 | Catálogo/bundle efectivo autorizado, pins/roles y C8 atómico | AG1/03 | AG2/06, AG3/03, AG5/05 |
| D07 | Equivalencia de 35 SOP, 24 residuales, 20 V1 con matriz | AG1/04 + AG4/03 | AG3/03, AG4/03, AG5/05 |
| D08 | Worker durable y seam C4 system; F2 sin decidir deny | AG1/05 | AG3/02 |
| D09 | Pattern Factory publicación/ejecución revisada | AG1/06 | AG2/03, AG3/06 |
| D10 | C9 publicación y perfil/mapping exacto, revocación | AG3/04–05 | AG2/05, AG4/04, AG5/03 |
| D11 | C10 conocimiento autorizado, grafo/memoria rol/empresa | AG2/05 | AG4/06, AG5/01/06 |
| D12 | Representación backend con origen durable, PDP y binding nativo | AG2/06 | AG5/02 |
| D13 | Objetivos/agenda con proyecciones y recibo terminal | AG3/01–02 | AG5/04 |
| D14 | Tres empresas fixture materializadas y cinco LAIA escenarios | AG3/06 | AG5/06, todos/07 |
| D15 | Chat universal gobernado | AG4/03 | AG5/06 |
| D16 | Observer autorizado, correlación causal | AG4/05 | AG5/06 |
| D17 | B11 conjunto con SHA exacto y riesgos | AG1/07 coordina todos | Founder |

No existe dependencia circular como condición de arrancar: productor publica interfaz y fixture tipado primero, implementa después; consumidor puede trabajar en validación pura/fixture explícito, pero no montar ni certificar hasta entrega real. D07 requiere cooperación AG1/AG4: AG1 publica capacidades/tabla y AG4 prueba consumidor Chat; no esperar cierre mutuo para empezar. D10 usa D04/D06; mientras AG3 termina objetivos/agenda, define contrato y perfiles sin publicar. Releer bitácora antes de cada MT, recoger D* por SHA exacto, registrar REQUEST/DELIVERED/CONSUMED/FAILED con evidencia. AG1 incorpora dependencias concretas mediante cherry-pick/merge revisado; nada de merge ciego de ramas completas. No solicitar al founder una decisión ya resuelta; F pendientes se registran y circuitos independientes continúan.
