# AG02 IAMotion — estado de instalación
Fecha: 2026-12-13. NO DONE.
## Evidencias
- SDK fase 1 @agntia/motion 0.0.1-alpha.0, origen ac22f7a041f8bcb0e65f424794497de623f87f0e.
- CI hijo/instalación padre: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49114456640 y https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49115262675, satisfactorios.
- Checkout limpio: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49115623131; integridad, frozen lockfile y ejecución SDK real PASS; build falló por TS18046 en test, corregido en 55adb64 (no certificado posteriormente).
- SHA256 tarball: fe5814cf62ae64e03f18042eb5d55617d545d04f2abf017b6dd7202e9420e764.
## Realineación
Rama campaign/install-ag2-iamotion-main: 7d85db0 trasplanta SDK, lock y pruebas a tests/capacidades desde main 253b17a7; 534cefc añade instalador C8; 50bdfef prueba pins y registro. No se toca app.ts, service.ts, index.ts ni contratos compartidos.
Histórico completo: https://github.com/uniscrolliabrain-cloud/agntia-iamotion/blob/campaign/install-ag2-iamotion/docs/install-ag2/STATUS.md
## Bloqueos
Main cc57ad8: 14 commits por delante de la base de AG2. capability-installations.ts aún ausente en main. Dependencia AG1/AG7 según patrón común. Pendientes puente fino con identidad y activo autorizado, entrada única en montaje común, actualización sobre main, CI y PR a main, bundle dogfooding y recibo nativo. No inventar efectos para capacidad pura.

## Montaje común desbloqueado
PR #79 integrado en main dab28981. Rama vigente campaign/install-ag2-iamotion-integrate: f650045 SDK trasplantado sobre main; cd6c727 puente; 155c9d3 catálogo explícito IAMOTION_ASSET_GRANTS ligado a tenant/actor; 78439b7 instalador comprueba SHA256 del tarball; dd66c33 entrada única en mapa común. Falta CI, prueba de circuito nativo, vinculación del catálogo con activos empresariales reales y disponibilidad del tarball en imagen de producción (Dockerfile actual no copia vendor). No declarar verificación de bytes instalados independiente de frozen lockfile. NO DONE.

## Entrega a integración — PR #82
https://github.com/uniscrolliabrain-cloud/agente/pull/82 (abierto, no merge). 6ff85ff conserva tarball en imagen API; eb54c4f añade test de arranque común y circuito real HTTP/Kernel/worker con empresa sintética. CI aún no acreditado. Capacidad para otros agentes: motion.behavior.compile, input {assetId,specification}; devuelve timeline declarativa, sin render ni persistencia propia. Activación: pin CAPABILITY_PACKAGE_PINS con manifestDigest calculado del manifest validado y artifactDigest arriba; IAMOTION_ASSET_GRANTS JSON de [{identity:{tenantId,actorId},asset:{tenantId,visualId,partIds,properties,maxDurationMs}}] gestionado por despliegue confiable; publicar bundle y allowedTools del rol; invocar /api/operations o SOP nativo. No introducir grants desde modelo. Catálogo de despliegue no equivale a integración con activos de empresa compilada; falta vincularlo y comprobar worker imagen, CI, recibo y merge. NO DONE.
