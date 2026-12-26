# Contratos y formato de recepción
Cada recibo incluye: agente, MT, repositorio, rama, base SHA, HEAD SHA completo, commits y paths, IDs nativos exactos, factory/símbolo, versión, manifestDigest, artifactDigest (solo medidos), artefacto/run, pruebas con resultado y alcance, permisos y puertos, riesgos, dependencias, siguiente paso. Para campos no verificados usar null/NOT_RUN/BLOCKED. No incluir secretos ni texto privado de terceros.

Estados separados: source, packaged, verified, installed, published, authorized, executed, certified. Ningún estado implica el siguiente. Los informes no sustituyen commits o pruebas. FINAL.md resume cuatro recibos y PR, incluye comandos reproducibles, rollback y bloqueos.

Entrega cruzada a AG11: packageName exacto, versión, origen, contrato, export, tarball SHA256, CI por SHA, lock/dependencias, puerto host, efectos y prueba limpia. AG11 devuelve IDs registrados y manifiestos medidos; AG12 no inventa alias ni concede permisos. Para AG12: conservar tenant/actor/turno/operación, estado confirmado/unknown, referencias de evidencia, límites y redacción segura.
