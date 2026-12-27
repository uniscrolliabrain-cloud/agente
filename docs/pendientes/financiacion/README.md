# Observatorio permanente de financiación — diseño para Juan
Fecha: 2026-12-27. Rama de estudio: financiacion. **Propuesta documental; no activa nada.** Encargo del fundador: rastrear continuamente fuentes de financiación europeas y de otros mercados desde AgntiaPro, con un profesional digital nuevo que trabaje para Juan Finanzas. No abrir una segunda aplicación ni otro runtime.
 
## Decisión
Un observatorio persistente de oportunidades, no un chatbot que navega en bucle. Ingesta determinista de fuentes, extracción y normalización por adaptadores, deduplicación, contraste de bases, evaluación de elegibilidad, notificación interna a Juan y dossier bajo demanda. El catálogo inicial de [Agntia Clientes](https://github.com/uniscrolliabrain-cloud/agntia-clientes/tree/d1aa2f835b39923ff3d3eb245eb52dad96dd59b0/financiacion) proporciona semillas (402 filas cotejadas y 31 referencias suplementarias en 26 documentos; no 433 convocatorias únicas certificadas); su historia no es el estado operativo. Las oportunidades vivas pertenecen al Store de la empresa; Git conserva únicamente documentación pública, ejemplos anonimizados y versiones de adaptadores/semillas.

## Lectura en orden
- [01 Auditoría de lo existente](01-AUDITORIA.md): reutilización, código exacto, riesgos.
- [02 Organización y autoridad](02-AGENTE-JUAN.md): identidad, permisos y supervisión; conflicto de identidad actual.
- [03 Universo de fuentes UE](03-FUENTES-UE.md): cobertura de los 27 países, europea y transfronteriza.
- [04 España y resto del mundo](04-FUENTES-ES-GLOBAL.md): fuentes nacionales, regionales, privadas y globales.
- [05 Arquitectura de crawling](05-CRAWLING.md): API/feed/HTML/PDF, ampliación de fuentes, calendario.
- [06 Contrato y persistencia](06-DATOS.md): identidad, revisión, cambios, deduplicación, pruebas.
- [07 Elegibilidad y estrategia](07-ELEGIBILIDAD.md): filtro, prioridad 1–10 y expediente.
- [08 SOPs y experiencia de Juan](08-SOPS-Y-UX.md): flujo operativo diario y comunicación.
- [09 Operación, seguridad y costes](09-OPERACION.md): límites, observabilidad, recuperación y controles.
- [10 Campaña futura](10-IMPLEMENTACION.md): macroturnos, gates y aceptación.

## Segunda pasada: especificación de fuentes e importación
- [11 Censo de migración](11-CENSO-MIGRACION.md): las 433 referencias históricas con procedencia.
- [12 Adaptadores API](12-ADAPTADORES-API.md): diez fichas P0 y verificación de contratos oficiales.
- [13 Descubrimiento datos abiertos](13-DESCUBRIMIENTO-DATOS-ABIERTOS.md): 27 jurisdicciones y expansión por regiones.
- [14 Grafo de cobertura](14-COVERAGE-GRAPH.md): descubrimiento permanente y censos.
- [15 Planificación y recibos](15-PLANIFICACION-Y-RECEIPTS.md): slots durables, presupuesto y recuperación.
- [16 Tarjeta y handoff](16-PROMPT-Y-HANDOFF-JUAN.md): conducta editorial y relevo.

## Restricciones
Auditoría estática de main d6e0cfc801bcdd9511693c7ab248afa7f9ecb663 y antesala 145466db12079bc91e87c61928a3284ffb2363a9 (mismo árbol f438f6788ba6a02fbc34d0166a0fedfa68c0e4aa al consultar). Rama documental basada en antesala según AGENTS.md. La campaña de cierre continúa intacta. No ejecutar crawling, crear roles, gastar, activar crons ni abrir PR mientras no se autorice implementación. La política actual prohíbe agentes trabajando/gastando sin conversación; el fundador pide diseñar una excepción estrecha a esa política, no modificarla todavía. Toda fuente/convocatoria y toda cuantía futura se verifican en sus bases. A fecha de este dossier no se ejecutaron pruebas ni peticiones de los adaptadores: NOT_RUN.
