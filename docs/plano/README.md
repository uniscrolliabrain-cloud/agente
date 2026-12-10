# Plano de AgntiaPro — empieza aquí

> Punto de entrada para el founder y para cualquier agente. Todo lo que hay
> que hacer para llevar el repo al concepto final está en esta carpeta.

## Orden de lectura (agentes: obligatorio antes de tu primer cambio)

1. [00-PLANO-CONCEPTO-FINAL.md](00-PLANO-CONCEPTO-FINAL.md) — qué es AgntiaPro, principios, capas, ciclo de dogfooding.
2. [01-CONTEXTO-TRANSVERSAL.md](01-CONTEXTO-TRANSVERSAL.md) — reglas, mapa del código, trampas, prohibiciones, lista protegida.
3. [02-INDICE-ASPECTOS.md](02-INDICE-ASPECTOS.md) — **hoja de ruta**: fases, oleadas, todos los aspectos y su orden.
4. [04-CONTRATOS-COMPARTIDOS.md](04-CONTRATOS-COMPARTIDOS.md) — lo que un aspecto produce y otros consumen.
5. [05-COORDINACION.md](05-COORDINACION.md) — ficheros calientes, bitácora, ramas y definición de hecho.
6. [06-GUIAS-EJECUTOR.md](06-GUIAS-EJECUTOR.md) — revisión más reciente y pautas vigentes.
7. [07-REPARTO-5-AGENTES.md](07-REPARTO-5-AGENTES.md) — reparto vigente de todo lo pendiente (salvo jardinería) entre 5 agentes; prompts en [agentes/](agentes/COMUN.md).
8. Tu aspecto en `aspectos/` (fase 1) o `jardineria/aspectos/` (fase 2).

Arranque rápido para un agente: [03-PROMPT-ARRANQUE.md](03-PROMPT-ARRANQUE.md).

## Estructura

| Ruta | Qué contiene |
| --- | --- |
| `00…05-*.md` | Documentos de gobierno del plano (manda el 00) |
| `aspectos/A01…A22` | Fase 1 · núcleo del concepto |
| `aspectos/B01…B11` | Fase 1 · audits pendientes integrados |
| `jardineria/` | Fase 2 · refactor, limpieza profunda, documentación nueva |
| `audits/` | Copia de los 20 audits de producto y residuales de CORE 01–10 |
| `informes/` | Un informe por aspecto (fase 1), [BITACORA.md](informes/BITACORA.md) y [plantilla](PLANTILLA-INFORME.md) |

Anexos de consulta fuera de esta carpeta (dicen qué hay hoy, no qué construir):
`docs/inventario/` (inventario del código en 8 bloques y `FALLOS.md`) y
`docs/agent-context/MAPA-WIRING.md`.

## Fases

| Fase | Qué | Dónde |
| --- | --- | --- |
| 0 | Pendientes del founder (deploy, ramas, etiqueta, decisiones) | [02 · fase 0](02-INDICE-ASPECTOS.md#fase-0--founder) |
| 1 | Núcleo del concepto: aspectos A y B en 7 oleadas | [02 · fase 1](02-INDICE-ASPECTOS.md#fase-1--núcleo-del-concepto) |
| 2 | Jardinería: J00–J19 | [jardineria/02-INDICE-JARDINERIA.md](jardineria/02-INDICE-JARDINERIA.md) |
| 3 | La chicha: capacidades, definiciones de empresa, humanización | [02 · fase 3](02-INDICE-ASPECTOS.md#fase-3--la-chicha) |

## Reglas de oro (resumen; el detalle está en 01)

1. Los LLM casi no hacen nada: Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica.
2. Nunca perder capacidades: `pnpm test:capacidades` (A01) es la puerta de todo.
3. Lo dormido no se borra; lo muerto solo con confirmación del founder.
4. El plano manda sobre los audits y sobre cualquier documento antiguo.
5. Nada a `main` ni despliegues sin el founder.
