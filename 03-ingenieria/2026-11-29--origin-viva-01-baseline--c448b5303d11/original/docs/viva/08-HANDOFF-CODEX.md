# Handoff Codex — VIVA01
Mandato: integrar y rematar las doce ramas VIVA conservando Trans00–07. Leer README, docs/viva/01-VISION-CONCEPTUAL.md, 02-DISTRIBUCION-CONCEPTUAL.md, 05-CONTRASTE-OBJETIVO-CODIGO.md y 07-LEDGER-EJECUCION.md. No asumir que un commit equivale a funcionalidad.
1. Capturar refs actuales, merge-base, git status y diff por rama. Baseline histórico ffb10b943a9550a483124969f861d2347ffea944. No reset, force push ni eliminar ramas. Crear rama de integración separada solo con autorización; no main.
2. Instalar lockfile congelado, ejecutar baseline typecheck/build/test/gate y registrar fallos preexistentes. Revisar cada handoff 08-HANDOFF-CODEX.md en su rama.
3. Orden: 02 observabilidad, 03 evidencia, 04 observer, 05 Fast, 06 compilador, 07 dominios, 08 propagación, 09 arquitecturas/SOP, 10 integraciones, 11 vistas, 12 dogfooding. 11 puede avanzar visualmente en paralelo. Resolver app.ts, config, lockfile y contratos compartidos por composición, nunca elegir un lado a ciegas.
4. Invariantes: LLM propone, kernel dispone, runtime ejecuta; observer sin autoridad; no duplicar motores, no bypass RLS, preservar owner y configuración histórica, UI Lab original intacto, no fixtures silenciosos en live. No producción ni credenciales.
5. Gates G0 baseline, G1 evidencia, G2 contratos, G3 implementación, G4 integración/aislamiento, G5 certificación/rollback. Ejecutar scripts reales de package.json: typecheck, gate, gate:cognition-v2, infra:readiness, verify:slice y pruebas focales. No declarar verde sin salida real.
6. Entregar matriz por rama con archivos, commits, pruebas, dependencias, regresiones, bloqueos y rollback. No incorporar a main sin aprobación explícita.
Estado: handoffs en construcción durante última macropasada; implementación parcial. No confundir con certificación.

## Índice de entrega final
VIVA01 y VIVA02 conservan docs/viva/08-HANDOFF-CODEX.md en sus ramas; resolver esa colisión documental conservando ambos bajo nombres específicos antes de integrar. VIVA03–12 tienen docs/viva/08-VIVAxx-HANDOFF-CODEX.md en sus respectivas ramas. No sobrescribir un handoff con otro.
Estado al cierre: IMPLEMENTATION_INCOMPLETE. Los handoffs contienen desarrollo pendiente, no solo testing. Comparación remota realizada, sin merge local ni ejecución de pruebas. Se observaron cambios adicionales en ramas durante la revisión; reconciliar refs y autores antes de integrar. No atribuir todos los commits al mismo agente. No modificar main ni producción.
