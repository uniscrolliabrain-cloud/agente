# B08 · Auditar y ejecutar el 16 (integraciones, canales, proveedores)

> Grupo B (audits pendientes integrados en el plano) · Depende de: — · Rama: `plano/b08-auditar-16` · Informe: `docs/plano/informes/B08.md`

## Antes de empezar (obligatorio)

1. Lee entero [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md) y el [plano](../00-PLANO-CONCEPTO-FINAL.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Hacer la auditoría 16 (está sin ejecutar) y luego sus patchsets. Incluye WhatsApp, Google, Vapi, Anam, Composio, OAuth y conexiones por empresa.

## Qué leer

- docs/plano/audits/16.md (prompt y contrato de auditoría)
- docs/plano/audits/00-INDICE-Y-PROMPTS.md
- docs/inventario/04 (§3 voz, §6 WhatsApp) y 05 (§3 integraciones)

## Patchsets

- PS1: ejecutar el prompt del audit 16 y escribir el informe en docs/plano/audits/16.md (sección Informe).
- PS2: patchsets del informe alineados con el plano (las integraciones son capacidades con contrato y recibo).

## Aceptación

- Informe 16 completo; patchsets con tests.

## Prohibido

- Credenciales en el repo o en el navegador.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B08.md` (commits, tests, pendientes, decisiones). Sin merge a `main` ni despliegue.
