# B06 · Ejecutar el audit 15 (repos hijos y capacidades verticales)

> Grupo B (audits pendientes integrados en el plano) · Depende de: B01, A07 · Rama: `plano/b06-ejecutar-audit-15` · Informe: `docs/plano/informes/B06.md`

## Antes de empezar (obligatorio)

1. Lee entero [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md) y el [plano](../00-PLANO-CONCEPTO-FINAL.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Implementar el orden mínimo del audit 15 junto con A08 (instalación de capacidades).

## Qué leer

- docs/plano/audits/15.md
- aspecto A08
- package.json (@agntia/ciberseguridad), engine/security-v2/*, engine/capabilities/child-bindings.ts

## Patchsets

- PS1: cruzar el orden mínimo del audit 15 con A08; no duplicar.
- PS2: implementar lo que A08 no cubra, un patchset por punto.

## Aceptación

- Gates del audit 15 que apliquen, verdes.

## Prohibido

- Instalar código no declarado.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B06.md` (commits, tests, pendientes, decisiones). Sin merge a `main` ni despliegue.
