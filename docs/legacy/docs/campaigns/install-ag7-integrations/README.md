# AG7 — Integraciones externas (MT01–MT03)
Estado: implementación candidata, no certificada. Rama campaign/install-ag7-integrations desde biopsia-33-convergencia. No merge, despliegue, modificación de secretos ni llamada real a Google.

## Decisión
El padre conserva infraestructura y autoridad. C8 package-loader/package-tools, CapabilityRegistry, TenantScopedCapabilityRegistry, CapabilityRunner y OperationExecutor son los componentes reutilizados. Google API directa utiliza GoogleAuth y GoogleClient existentes. No se crea repositorio hijo, orquestador, almacén de credenciales ni integración Composio duplicada. Inventario de repos instalados consultado; no se acredita un barrido exhaustivo de todas las ramas ni todos los commits de tres días.

## Evidencia
- MT01: c568e945, 84738d8e, 5c2f752e, c22d9675, 3ed79abb, 021eeb65, 624812a1, a860de5d, 410353cd, d94ca229, 1d50631f. Generación canónica, puerto OAuth self-read, instalación C8 explícita antes de bundles, owner del runner.
- MT02: 04b8ab1f, d5839a94, 350813f9. Contrato v2.0.0, salida tipada, procedencia, máximo 50 elementos y 512 KiB, rechazo de duplicados e identidad incorrecta, cobertura single-page. No afirmar exhaustividad de resultados.
- MT03: ccb42a2c. Test de instalación con pin correcto/incorrecto, registro tenant, runner gobernado, OperationExecutor, checkpoint y evento de resultado. Dobles para proveedor, PDP y almacenamiento. No es prueba de PostgreSQL, OAuth real ni admisión HTTP completa.

## Activación y reversión
GOOGLE_READ_MANIFEST_DIGEST debe contener digest del manifiesto normalizado de la versión 2.0.0, calculado con digest de cognition/v2/storage.ts y createGoogleReadPackage (puerto no invocado al construir manifiesto), fijado por despliegue confiable. No tomar digest del tenant ni calcularlo automáticamente como aprobación en arranque. Ausente = no instala. Solo modo live y capabilityMode tenant/published. El bundle publicado y rol autorizado son requisitos independientes. No se ha generado ni instalado un pin de producción. El manifiesto no certifica bytes del artefacto. Para revertir, retirar capacidad de publicaciones/bundles mediante procedimiento autorizado, drenar operaciones y retirar pin; nunca retirar pin dejando un bundle que lo requiere.

## Gates pendientes
Ejecutar en checkout del SHA exacto:
- npx tsc --noEmit -p .
- npx tsx --import ./tests/setup.ts --test --test-timeout=120000 --test-force-exit tests/capacidades/google-read-package.test.ts tests/capacidades/google-read-authorization.test.ts tests/capacidades/google-read-vertical.test.ts tests/capacidades/google-read-cancellation.test.ts
- suite y gates de BIOPSIA-33.
No ejecutados: acceso por API GitHub, no checkout con dependencias ni credencial sandbox verificada.

## Residuales de seguridad y convergencia
- Probar lectura real con cuenta de prueba autorizada, dos tenants, revocación y cancelación. El scope OAuth de Drive concede acceso a los archivos visibles a esa cuenta; no se certifica una ACL empresarial más estrecha. Self-read únicamente; sin delegación.
- El runtime de lectura no genera claim de efecto; devuelve valor y digest, persiste en checkpoint y proyecta evidencia/evento. No confundir con receipt de escritura. Falta certificar revocación al reanudar checkpoint y al consultar evidencia histórica; no exponer resultados antiguos por defecto. Revisar minimización de contenido en evidencia y logs, y retención.
- Cancelación HTTP implementada en 722e45e8 y 0b001a2f; regresión 34cb98dd. Combina la señal del runtime y timeout de 30 segundos; no certificada. La renovación OAuth interna conserva su timeout propio.
- Gate de admisión, persistencia real, publicación de bundles, pins de artefacto y rutas compartidas siguen sujetos a certificación de convergencia. No autoactivar ni ampliar scopes.
- Composio/MCP: no se acredita cierre de registro universal ni adaptador live; mantener como trabajo posterior sobre C8 sin autoexposición al LLM.
