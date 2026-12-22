# 02 · Las piezas y cómo se combinan

## Tres niveles

```text
PASO         una operación pequeña           leer una web · calcular · redactar · guardar
PIEZA        pasos con entrada y salida       web → evidencias → WebEvidence
             tipadas; se reutiliza
SPRINT       varias piezas de una o más       señales + demo de Pedro + marca de Juan
             personas, con objetivo           → guion revisado
```

Los catálogos ya definen lo difícil: **65 formas de resultado** (8 Marcos, 6 Pedro, 8 Ana, 9 Carla, 9 Antonio, 8 Juan, 9 LAIA, 8 Dirección) y **42 circuitos** (4, 4, 5, 5, 6, 7, 6 y 5). Son diseños, no contratos instalados.

## La pieza se define por lo que produce

| Forma | Resultados del catálogo |
|---|---|
| Situarse | `SharedHorizon` `SourceInventory` `EconomicSnapshot` `CandidateBatch` `CommunityMap` |
| Explorar | `MarketSignal` `PublicSignal` `TerritoryEvidence` `KnowledgeNeed` `SegmentPlan` |
| Contrastar | `WebEvidence` `ProfileAudit` `FeasibilityNote` `OpportunityHypothesis` `DependencyMap` `ExpenseRisk` |
| Medir | `EffortEstimate` `PriceScenario` `MarketingMetricSnapshot` `LedgerReconciliation` `AcquisitionScenario` |
| Crear | `DemoSpec` `CampaignBrief` `CreativeAsset` `LandingSpec` `ClipSpec` `ContentFamily` `OfferDraft` `ContactDraft` |
| Colaborar | `CollaborationOpportunity` `DistributionResource` `DeliveryPack` `CommercialDossier` |
| Decidir | `DirectionBrief` `DecisionOption` `HighImpactBrief` `OfferReview` `ScopeLimit` `CommercialTerms` |
| Actuar | `PublishRequest` `CommunityReceipt` `AcceptanceRecord` `Commitment` |
| Aprender | `LearningProposal` `KnowledgePriority` `ProcedureReference` `DailySalesReport` `LogCut` |

Hay **un tronco común** en casi todas: referencia, versión, fuentes, desconocidos, responsable y fecha. Definirlo una vez (`Resultado`) y que cada forma añada lo suyo evita 65 contratos sin relación. También hay solapes por resolver: `HighImpactBrief`, `DirectionBrief` y `DecisionOption`; `PublicSignal` y `MarketSignal`; `EconomicEstimate` y `EffortEstimate`; `PaymentTerms` y `CommercialTerms`.

## Tres sprints hechos con las mismas piezas

| Sprint | Combinación |
|---|---|
| Demos de Pedro a guiones (A-01-4) | leer `DemoEvidence` → contrastar derechos y afirmaciones → crear `CreativeAsset` → pedir revisión |
| Cobro del anticipo (ANT-03-4) | leer `AcceptanceRecord` → leer movimiento → medir `LedgerReconciliation` → avisar a Pedro |
| Práctica repetible (J-04-7) | leer `DeliveryPack` → separar datos privados → crear `ProcedureReference` → decidir |

«Pedir revisión», «separar datos privados» o «comprobar vigencia» aparecen en muchas líneas. Se construyen una vez.

## Lo que el motor ya hace

En `apps/server/src/engine/execution` existe una **fábrica de patrones**, y es el sitio de los boilerplates:

| Parte | Qué hace |
|---|---|
| `pattern-catalog.ts` | Lista lo disponible y si puede ejecutarse |
| `pattern-compiler.ts` | Une patrones **dentro de patrones**, con versión, y produce un procedimiento inactivo |
| `pattern-drafts.ts` | Guarda el borrador; admite partir de un aprendizaje propuesto |
| `pattern-publication.ts` | Publicar y activar, con dos aprobaciones distintas |

### Dónde se corta hoy

1. **Se compila y no se llega a publicar.** Solo hay una ruta de compilación (`POST …/patterns/compile`). No he encontrado en el servidor quién llame a guardar borrador, publicar o activar.
2. **Una pieza no puede usarse dos veces** en la misma combinación (`PATTERN_REUSED_DEFINITION`). Con piezas comunes, ese caso llegará pronto.
3. **La pieza no declara qué recibe ni qué entrega.** Se comprueba que las referencias a pasos existan, no que el contenido encaje. Es lo que falta para combinar con seguridad.
4. **Solo entran las 17 herramientas de los SOP.** Presupuesto, marca, vídeo, marketing, redes o WebStudio no pueden ser hoy un paso de estas combinaciones.
5. **Todo va en fila,** hasta 50 pasos. El trabajo en paralelo se hace con tareas independientes.
6. **No hay nada por encima del procedimiento** que diga «este sprint son estas tres piezas de estas dos personas». Es el nivel que falta.

## Lo que propongo añadir

- **Contrato de pieza:** forma, qué recibe, qué entrega, quién responde, qué autoridad pide y cómo se muestra. Amplía el patrón actual; no lo sustituye.
- **Receta de sprint:** objetivo, piezas, dependencias entre ellas y qué se acepta como terminado. **Es un dato, no un programa.** Sus piezas se lanzan como tareas del motor existente, relacionadas por la tarea madre (`parentTaskId`, que ya existe).
- **Entrega entre profesionales:** cuando aparece un resultado del tipo que otro espera, se le ofrece. Con el sistema de eventos y reacciones que ya hay, tras comprobar que su autoridad pasa por el kernel.
- **Capacidades de los paquetes como pasos:** por la vía de Procedure v2, que ya admite cualquier `capabilityId`, en lugar de alargar la lista cerrada de los SOP. Hay que decidir cuál de los dos caminos es el definitivo; mantener ambos duplicaría las piezas.

## Reglas de combinación

- Cálculos, filtros, duplicados y estados los hace el código. El modelo interpreta y redacta.
- Un resultado con partes desconocidas es válido si lo dice.
- Preparar, decidir y ejecutar son piezas separadas. Ninguna combinación se salta la decisión.
- Una combinación creada con IA empieza como borrador. Pasa a pieza cuando se ha repetido con buen resultado y dirección la aprueba.
