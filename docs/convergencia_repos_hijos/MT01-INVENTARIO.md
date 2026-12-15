# MT01 — Inventario de convergencia (parcial, 2026-12-13)
Base main comprobada: 2fa1748a976dd0316747de2b2b95871f785f6cd9.
PR #79 y #81 merged. Mapa común vacío; no confundir artefacto con instalación ni permisos. No activar tenants ni efectos externos.

| AG | Origen candidato (SHA padre) | Capacidad candidata verificada en código/informe | Pendiente |
|---|---|---|---|
|01|de3e2cf1e24d1999b490c7eb96cc6057c9336cda (#81 merged; #73 abierto)|security.assets.read|Puertos identidad/delegación y artefacto alpha.2|
|02|eb54c4f6a8ef9af6c925018ce2ab12f64a94436e (#82)|motion.behavior.compile|Tarball alpha.0, grants explícitos, imagen y CI conjunta|
|03|333f9d091a1022b8ba1425fcb36d2f1cb65888c5 (#74)|webstudio.audit.html / webstudio.artifact.inspect|Tarball 0.2.0 y composición|
|04|e86df26b42e5887491589dce71b3dfb8fe876d4e (relevo de #77)|clientes.case.read|SDK firmado, puerto autorizado, pin e instalación|
|05|934dcc68b7a6e013c63c154d3abae05c8024cb81|branding.compile-design-tokens|Artefacto definitivo, fuente aprobada, registro|
|06|ad6dfeb4eabaa57c55df19b3d75772506f56167e|video_preview|SDK 0.4.0, aprobación, puerto, tarball, pruebas|
|07|1e8f045ebd0460a9e9e91064b2a756f81ce715b1 (#75)|read_drive_file / search_drive_files|Paquete nativo 2.0.0, autorización recurso; revisar cambios compartidos|
|08|defc640587f107e50a0444fab2aa7e5bf92af88d|marketing_segment_audience|SDK 0.1.0, puertos y montaje|
|09|ecaaadb6b33de8ec6b20ee0434ec9f2cae09c8e5 (#76)|social.publication.prepare|SDK 0.1.0, proyección aprobada y verificador; CI histórica 46/46|
|10|519030631f19e6dd5575961e96c7e40bc284a226 (#83)|sales.quote.calculate|Tres tarballs 0.1.0, contexto y CI|

## Estrategia
Recuperar archivos específicos desde SHAs, no sobrescribir package.json, lockfile, Dockerfile o mapa común completos. Reconciliar entradas y dependencias conjuntamente. Verificar los tres entrypoints. Para cada vertical, documentar contrato, versión, digest, permisos, SOP y fixture; conservar bloqueos sin inventar puertos. No modificar núcleo. No merge ni despliegue.

## Evidencia y límites
Inspección estática de adaptadores y PRs, no ejecución. Informes AG02, AG09 y AG10 recuperados en repo-hijo; rutas supuestas de otros informes devuelven 404, localizar rutas reales. Lectura manual iniciada pero salida truncada: completar. No se ha enumerado exhaustivamente el historial diario de hijos. Los SHA candidatos no constituyen certificación. Tests propios NOT_RUN. MT01 parcial.
