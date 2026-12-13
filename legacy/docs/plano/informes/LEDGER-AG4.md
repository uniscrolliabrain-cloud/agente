# Ledger AG4 · Empresa y organización

> Prompt: [agentes/AG4.md](../agentes/AG4.md) · Reparto: [07](../07-REPARTO-5-AGENTES.md) · Rama de carril: `plano/ag4-empresa` · Base `main` `761686a8`.

## 1. Macroturnos

| Macroturno | Aspecto | Rama | SHA integrado | CI | Estado |
| --- | --- | --- | --- | --- | --- |
| AG4-1 | A20 PS3 | plano/ag4-empresa | — | NOT_RUN | Cableado canónico A20 PS3 afa1be2d; adopción legacy pendiente |
| AG4-2 | A11 | plano/ag4-empresa | — | NOT_RUN | C9 código cc8b11cc; falta integración/fixtures reales |
| AG4-3 | B03 | plano/ag4-empresa | — | NOT_RUN | CORE12 reaplicado 38a7265c/b5eb3fc7; pruebas recuperadas |
| AG4-4 | B04 | plano/ag4-empresa | — | NOT_RUN | Recuperación parcial CORE13 c7adbf7b |
| AG4-5 | A12 | plano/ag4-empresa | — | NOT_RUN | Preview C9 cdc29bc8; instalación pendiente |
| AG4-6 | A16 | plano/ag4-empresa | — | NOT_RUN | Horario 7114ef20 y agenda 06d5f11f; rutas pendientes |
| AG4-7 | Cableado transversal | plano/ag4-empresa | — | NOT_RUN | Fence c8ae06e4; handoff parcial, no merge |

## 2. Decisiones del founder anotadas

| Fecha | Decisión | Bloquea | Estado |
| --- | --- | --- | --- |

| 2026-12-11 | F8 C9 v1 aprobado por founder | A11 PS2 | APROBADO |
| 2026-12-11 | Certificación conjunta de cinco campañas con main | gates de convergencia | APROBADO; no merge directo |

## 3. Notas para los otros carriles

(dependencias entregadas, enganches pedidos o concedidos)

- MT04: recuperados activity/resolver/routes y tests/core-13/persona-scope.test.ts desde CORE13. No modifica assignments/service.ts: AG1 debe revisar transiciones gobernadas. F26/F34/F35 y organización publicada pendientes; no afirmar cierre de autorización. No gates ejecutados ni merge.

- MT07: BuildApplier exige estado approved y tenant/id coincidentes; todavía no valida aprobación durable ni payload por kind. No conectar publicación C9 hasta ello. MT01 sigue abierto: no migrar legado (F3). F2 cron/email pendiente. F8 aprobada. Todos los gates pendientes. No integración ni despliegue.

- Cierre adicional: A20 PS3 cableado en 8f8af3ff..afa1be2d, prueba dos empresas y dos actores escrita. Certificación diferida a convergencia por decisión founder. F3 adopción legacy, normalización V1/V2, aprobación exacta y fuentes autorizadas pendientes. Ver adenda del handoff. No merge ni deploy.
