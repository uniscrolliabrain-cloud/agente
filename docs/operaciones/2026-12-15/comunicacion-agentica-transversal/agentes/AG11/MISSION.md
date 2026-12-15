# AG11 — Capacidades y conectores
Estado NO_INICIADO; 5 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Reconciliar C8 CORE12 AG01/02 y DOGFOODING, pins, ejecutores y arranque.
- MT02: Completar disponibilidad real, inventario y competencias con AG01.
- MT03: Completar Drive briefing/binarios, generación con referencias y entrega de artefacto reutilizando pipeline.
- MT04: Reconciliar redes hijo, KPIs reales y programación; evitar handlers locales como prueba externa.
- MT05: Completar correo y resultados externos, con cuenta exacta, autorización y recibo.

## Ámbito de escritura candidato
- `apps/server/src/capability-installations.ts`
- `apps/server/src/engine/capabilities/`
- `packages/integrations/`
- `apps/server/src/workspace.ts`
- `apps/server/src/social-routes.ts`
- `tools/image-pipeline/`
- `.github/workflows/generate-editorial-images.yml`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT08/09/12; CORE12 AG01/02; repos agntia-redes, branding, marketing, iamotion, video y restantes hijos; verificar commits y artefactos. No asumir instalados.

## Aceptación y límites
E05,E08,E09,E11,E12. Bloqueos de proveedor explícitos; no tocar contratos de autoridad ajenos.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.
