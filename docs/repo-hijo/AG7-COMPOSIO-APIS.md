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

## Rectificación del mandato — 13 diciembre
AG7 no tiene hijo separado: instalación nativa dentro del padre. Main y biopsia-33-convergencia idénticas en 253b17a728069f338f203e0df7801ca4f4e54772 al comparar; campaña 22 commits por delante y cuatro por detrás. Cambios del núcleo sin solapamiento de paths en esa comparación. PR #75 abierto hacia main, head 5493a0e06dab7e3c188cd873befa2d738027e788; mergeable false en respuesta inicial, no fusionado. Vercel success no acredita CI de servidor; consulta de Actions pull_request sin runs en ese SHA. No declarar DONE.
- 03d8e6df y 5493a0e0: bloqueo conservador de replay de checkpoint Drive, extractos redactados y regresión; no equivale a protección de todas las rutas de histórico.
- Prioridad: resolver CI, verificar montaje real (incluido modo live/pin), autorización y circuito con cuenta sandbox autorizada. No ampliar capacidades. No hay prueba real ni arranque certificado. El OAuth externo es una dependencia esencial de esta capacidad, no sustituir por mock para declarar finalización.

### CI PR #75 — primera ejecución
Run 49115434107: frozen install, web y worker PASS; unit falla en pnpm typecheck por TS2305/TS2724 importando AgentRole y AgentTask desde index.ts en google-read-vertical.test.ts. Corregido en e4b6e5063884ffc8c82f13cedcb254db829b5a00 mediante importación directa agent.ts. Suite y smoke no ejecutados en ese run. No merge ni certificación; nuevo CI pendiente.

### CI #1485 — segundo intento
SHA e4b6e5063884ffc8c82f13cedcb254db829b5a00, run 49115673559: frozen install, typecheck general, web y worker PASS; pnpm test en ejecución al consultar. Smoke, auditorías y suites específicas pendientes. No merge ni ejecución OAuth real acreditada.

## Realineación con supervisor
Leídos README, 00-PATRON-INSTALACION y handoff/AG07-integraciones. AG7 nativo, segundo tras AG1; piezas compartidas separadas de montaje, una entrada en capability-installations.ts, no app.ts/service.ts/index.ts propios. CI 1485 y CODE PMV 156 del SHA e4b6e506 completados success (no equivale a OAuth real). Commit 39c77274 elimina montaje privado app.ts; transitoriamente el arranque no instala Google hasta añadir entrada común. En main todavía no existe capability-installations.ts; en rama AG1 existe solo la interfaz CapabilityInstallation, aún sin fábrica de pins ni dependencias Google. Dependencia concreta: montaje común AG1, provisión de GoogleAuth y política self-read confiables al punto de composición, pin nativo con verificador acordado (sin tarball artificial). PR #75 queda pendiente de realinear y nuevo CI; no fusionar antes de AG1. Composio/MCP después de Google.

## Montaje común #79 incorporado
Main dab28981 integrado sin force-push en 59c65d18. Cambio compartido separado 9e8e68bc: interfaz de contexto opcional del instalador y suministro en el bucle genérico existente de app.ts (sin condición por vertical), necesario porque GoogleAuth y authorizeWorkspaceRead nacen dentro de createApp; no duplicar auth ni tocar index/worker. 959be370 registra Google nativo en la lista CAPABILITY_PACKAGE_PINS y valida pin completo C8; prueba de montaje sin credenciales. API y worker usan la misma fábrica. El pin native no requiere tarball. El CI de la nueva cabeza y ejecución real están pendientes. No se afirma instalación productiva ni activación de bundle.

## Cierre de integración
CI #1530 (49135679923) y CODE PMV #162 verdes para 959be370. Main avanzó a 2fa1748a; se preservaron los cambios concurrentes de app.ts y authority/operations.ts (incluida autoridad Slow) en merge 04cd4576 sin force-push. 1e8f045e añade Google nativo al generador común: pnpm capability:pins @agntia/google-drive-read (solo este pin; no activar ciberseguridad por accidente). La salida JSON se configura mediante CAPABILITY_PACKAGE_PINS en API y worker, en modo gobernado live; luego publicar bundle y autorizar rol. Nuevo CI requerido para SHA exacto. No se ha hecho merge ni prueba OAuth real. No modificar secretos ni afirmar dogfooding completado.
