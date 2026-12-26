# Convergencia P03 final — protocolo de integración

Base main: c80ec7f23141e13dc2391158fa5b9933b86e966b.
Rama única de integración: `plano/convergencia-p03-final`. AG1 es el único escritor de esta rama. AG2–5 conservan sus ramas; ningún agente integra directamente en main.

## Inventario inicial (no congelación definitiva)
| Agente | Rama | SHA observado |
|---|---|---|
| AG1 | plano/p03-ag1-kernel-runtime | fb89f6ba5d8e3461b225cb1cc5dfa6d4f0e942b1 |
| AG2 | plano/p03-ag2-cognicion | d99e4b9f7cb8372599ae063919847258fff7b97c |
| AG3 | plano/p03-ag3-empresa | 7a8ac0d233c676aa40832daf42a7a59259f49ae1 |
| AG4 | plano/p03-ag4-canales-code | 3c1ab2f5a37cc4b7b20fb7b98aef5d349a3921dc |
| AG5 | plano/p03-ag5-superficies | 585076fd5d3ce94b077d8a60fa843d17a9410e86 |

## Gate de incorporación
1. Cada agente termina última ronda en su rama, registra SHA, pruebas ejecutadas, residuales, D* entregados y flags. No rebase ni force push durante integración.
2. AG1 congela SHAs finales, calcula ancestros y diffs completos. No confundir trabajo acumulado P01/P02 con P03. El compare API puede limitar archivos.
3. Orden inicial AG1, AG2, AG3, AG4, AG5. Si un consumidor requiere un proveedor posterior, adelantar su contrato o mantener consumidor desactivado; documentar decisión.
4. Integrar por commits coherentes o merge controlado tras inspección. No resolver conflictos mediante ours/theirs global. Validar contrato, consumidor, tenant, autoridad, idempotencia, tests. Preservar historia en ramas originales.
5. Cada incorporación: typecheck, regresiones focales, CI. Registrar SHA, run, resultado y rollback. Si falla, corregir o excluir unidad completa. Nunca ocultar fallos mediante skips/TODO.
6. Candidato final: pnpm typecheck; pnpm test; pnpm test:capacidades; pnpm test:arquitectura; audits; smoke; pnpm verify:server-dist; PG17/RLS fixture sin proveedores reales. La CI existente activa integración y release solo en main: preparar gates equivalentes seguros en candidato antes del PR.
7. PR a main únicamente con evidencia exacta y revisión del founder. No activar VM D05, F2/F10 ni otros efectos pendientes por integración. No deploy manual ni proveedores reales.
8. Registrar residual por responsable y preservar ramas hasta validación de main. Jardinería es campaña posterior, no mezclar con convergencia.

Estado: rama inicial, ninguna incorporación aún. Inventario inicial no equivale a aprobación de merge.
