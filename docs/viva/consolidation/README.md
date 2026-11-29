# VIVA consolidation — manual canónico de continuidad (3/3)
Documentación de continuidad completa; implementación y certificación NO_GO. Base funcional observada 65126eb79b685e7760c1129803879f77d5505e14. Rama exclusiva integration/viva-codex. Contrastar HEAD y ledger antes de trabajar.
## Lectura obligatoria
README.md y readme_actual.md de main; docs/viva/09-ENTREGA-FINAL-CODEX.md, 11-CIERRE-IMPLEMENTACION-REPRESENTACION.md, 12-BRIEFING-CODEX-APPS-REPRESENTACION.md y 13-FRACTAL-CONSOLIDATION.md de integración. Fuentes FRACTAL indicadas en C01.
## Manual
1. [Estado reconciliado](00-CURRENT-STATE.md) — snapshot de fase 1, no HEAD vivo.
2. [C01–C05](C01-C05.md) — 23 patchsets.
3. [C06–C10](C06-C10.md) — 30 patchsets.
4. [Roadmap](03-EXECUTION-ROADMAP.md) — W0–W7, dependencias y ownership.
5. [Hardening](04-HARDENING-MATRIX.md) — riesgos, negativos, aceptación.
6. [Gates](05-TEST-AND-GATES.md) — comandos reales y evidencia.
7. [Handoff](06-AGENT-HANDOFF.md) — prompt y recuperación sin conector.
8. [Ledger](07-EXECUTION-LEDGER.md) — siguiente tarea y registro vivo.
9. [Certificación](08-FINAL-CERTIFICATION.md) — condiciones de salida.
P/V/N son estados preliminares, no defectos confirmados. Código vigente prevalece. No reimplementar lo existente; reproducir hipótesis, corregir y probar. Actualizar ledger tras cada macroturno. No main, deploy, datos reales ni rediseño UI. Ninguna prueba ejecutada en estas entregas documentales. Siguiente W0, luego W1 según ledger. La documentación no garantiza exhaustividad de defectos; cualquier hallazgo nuevo se registra con ID, evidencia y dependencia.
