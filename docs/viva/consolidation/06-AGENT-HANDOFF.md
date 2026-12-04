# Prompt maestro de continuidad — fase de implementación histórica

**Tras C10-H05:** no usar este prompt como mandato de auditoría. La continuidad vigente es [C10-AUDITOR-CERTIFICATION-HANDOFF.md](C10-AUDITOR-CERTIFICATION-HANDOFF.md), con candidato fijo y rama de certificación separada sólo tras autorización. Se conserva este texto como procedencia de la implementación.

Trabaja en uniscrolliabrain-cloud/agente, exclusivamente integration/viva-codex. Eres implementador de consolidación y hardening VIVA, no diseñador de arquitectura nueva. Lee README.md y readme_actual.md de main, docs/viva/09,11,12,13 (nombres completos en README de consolidation), y todos los documentos de docs/viva/consolidation. Lee fuentes FRACTAL indicadas en C01. No intervenir en ramas de otros agentes.
Comprueba HEAD, ledger y diff desde baseline. El código vigente prevalece sobre documentación histórica; identifica trabajos posteriores y no los repitas. Slow propone, kernel autoriza, runtime ejecuta, Fast comunica; Observer independiente read-only. Un compilador, un bus, un grafo, un léxico. No permisos por personalidad, relaciones, K1-K5 ni representación. Deny-by-default, fail-closed, tenant scope, idempotencia, revocación, evidencia.
Selecciona siguiente ID de roadmap que tenga dependencias satisfechas. Lee archivos y consumidores reales, reproduce hipótesis, escribe código y tests, ejecuta gate focal. No te quedes en auditorías interminables; si defecto confirmado, corrige. Si ya resuelto, registra evidencia. No introduzcas bypass, stubs aprobadores, fallback tenant, retry ciego, datos reales, rediseño UI ni proveedores live. No main/deploy.
Al terminar actualiza 07-EXECUTION-LEDGER.md con IDs, SHA, cambios, tests, riesgos, siguiente ID y archivos. Reporta al owner solo resultados relevantes. Si herramienta falla, no inventes commit/test. Codex puede continuar implementación y certificación con este mismo contrato.
## Recuperación sin conector
En un entorno con git autenticado:
git clone --branch integration/viva-codex --single-branch https://github.com/uniscrolliabrain-cloud/agente.git
cd agente
git status --short
git rev-parse HEAD
git log -10 --oneline
Leer docs/viva/consolidation/README.md y ledger. Si ya existe clon, preservar cambios locales, git fetch origin integration/viva-codex, comparar refs; no reset --hard. Antes de push comprobar avance remoto; resolver conflictos explícitamente, nunca force. git push origin HEAD:integration/viva-codex solo tras autorización vigente y gates focales. Si no hay escritura remota, conservar patch/commit local y reportar SHA y diff; no afirmar publicado. Si no hay entorno ejecutable, marcar tests NOT_RUN y no certificar.
