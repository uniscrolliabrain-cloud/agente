<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Capacidades y ejecución

Lo que se puede hacer, con qué permiso y con qué justificante; paquetes de los repositorios hijos. 64 archivos, 7233 líneas. [Volver al mapa](../CODIGO.md).

## apps/server/src/engine/capabilities

Capacidades: lo que los agentes saben hacer, y los paquetes de los repositorios hijos.

- [bootstrap.ts](../../../apps/server/src/engine/capabilities/bootstrap.ts) · 211 líneas · lo usan 3 · 7 pruebas — Registra al arrancar las capacidades del sistema. Dentro: `bootstrapCapabilities`.
- [branding-package.ts](../../../apps/server/src/engine/capabilities/branding-package.ts) · 60 líneas · lo usan 3 · 2 pruebas — Paquete de marca: genera piezas con la marca de la empresa. Dentro: `BRANDING_TOKEN_CAPABILITY`, `createBrandingCapabilityPackage`, `installBrandingPackage`, `BrandingTokenRequest`, `BrandingCompilerPort`.
- [branding-source.ts](../../../apps/server/src/engine/capabilities/branding-source.ts) · 36 líneas · ningún archivo lo importa — Lee la marca publicada de la empresa para el paquete de marca. Dentro: `createPublishedBrandPort`, `PublishedBrandReader`.
- [branding-vertical.ts](../../../apps/server/src/engine/capabilities/branding-vertical.ts) · 66 líneas · solo lo usan pruebas · 1 prueba — Recorrido completo de una pieza de marca, de la fuente al archivo. Dentro: `executeBrandingVertical`.
- [child-bindings.ts](../../../apps/server/src/engine/capabilities/child-bindings.ts) · 30 líneas · ningún archivo lo importa — Compara las capacidades de los repositorios hijos con las registradas. Dentro: `reconcileChildBindings`.
- [clientes-package.ts](../../../apps/server/src/engine/capabilities/clientes-package.ts) · 81 líneas · lo usa capability-installations.ts · 1 prueba — Paquete de clientes: leer y abrir casos. Dentro: `CLIENTES_CASE_READ`, `CLIENTES_CASE_OPEN`, `createClientesCapabilityPackage`, `ClientesOpeningPort`, `ClientesReadPort`.
- [cyber-package.ts](../../../apps/server/src/engine/capabilities/cyber-package.ts) · 64 líneas · lo usa capability-installations.ts · 1 prueba — Paquete de seguridad informática. Dentro: `createCyberCapabilityPackage`, `installCyberCapabilityPackage`.
- [damask-package.ts](../../../apps/server/src/engine/capabilities/damask-package.ts) · 480 líneas · lo usan 4 · 1 prueba — Paquete C8 nativo de Agntia Damask: 4 capacidades de lectura y 2 de escritura de versiones sobre el gestor de archivos privado Damask. Dentro: `DAMASK_PACKAGE`, `DAMASK_PACKAGE_NAME`, `resolveDamaskHostPortsFromEnv`, `createDamaskCapabilityPackage`, `installDamaskCapabilityPackage`.
- [domain-publication.ts](../../../apps/server/src/engine/capabilities/domain-publication.ts) · 82 líneas · lo usan 4 · 1 prueba — Lee y comprueba el dominio publicado de una empresa y sus capacidades. Dentro: `validateDomainPublication`, `readPublishedDomain`, `resolvePublishedDomainCapabilities`.
- [final-child-packages.ts](../../../apps/server/src/engine/capabilities/final-child-packages.ts) · 129 líneas · lo usan 2 · 2 pruebas — Instala los paquetes definitivos de los repositorios hijos. Dentro: `childReleaseArchives`, `createFinalChildPackage`, `installFinalChildPackage`, `ClientesPgPorts`, `FinalChildHostPorts`.
- [formacion-catalog.generated.ts](../../../apps/server/src/engine/capabilities/formacion-catalog.generated.ts) · 5 líneas · lo usa formacion-package.ts · 1 prueba — Generado por scripts/export_capacidades_c8.mjs. No editar a mano. Dentro: `FORMACION_CATALOG_VERSION`, `FORMACION_CATALOG_DIGEST`, `FORMACION_FICHAS`.
- [formacion-core.ts](../../../apps/server/src/engine/capabilities/formacion-core.ts) · 900 líneas · lo usa formacion-package.ts · 2 pruebas — Paquete C8 agntia-formacion: 11 capacidades deterministas de lectura y propuesta para el curso de reels (fichas, guion, aprendizaje, derechos y editor). Dentro: `FORM_PACKAGE`, `FORM_MAX_INPUT_BYTES`, `FORM_CAPABILITY_IDS`, `FORM_CONTRACTS`, `createFormacionPackage`.
- [formacion-package.ts](../../../apps/server/src/engine/capabilities/formacion-package.ts) · 50 líneas · lo usan 2 · 2 pruebas — Paquete C8 nativo de Agntia Formacion: 11 capacidades deterministas de lectura y propuesta para el curso de reels (fichas, guion, aprendizaje, derechos y editor). Dentro: `FORMACION_PACKAGE_NAME`, `createFormacionCapabilityPackage`, `installFormacionCapabilityPackage`.
- [gestoria-catalog.generated.ts](../../../apps/server/src/engine/capabilities/gestoria-catalog.generated.ts) · 6 líneas · lo usa gestoria-package.ts · 3 pruebas — Generado desde agntia-gestoria/integration/capability-export-c8/catalog.manifest.json (scripts/export_capabilities_c8.py). Dentro: `GESTORIA_PACKAGE`, `GESTORIA_CATALOG_DIGEST`, `GESTORIA_CAPABILITIES`.
- [gestoria-package.ts](../../../apps/server/src/engine/capabilities/gestoria-package.ts) · 165 líneas · lo usan 3 · 2 pruebas — Paquete C8 nativo de Agntia Gestoria: 167 capacidades de lectura y calculo. El host resuelve el vinculo por tenant (empresa + credencial viewer de una sola empresa). Dentro: `GESTORIA_PACKAGE_NAME`, `resolveGestoriaHostPortsFromEnv`, `createGestoriaCapabilityPackage`, `installGestoriaCapabilityPackage`, `GestoriaFetch`.
- [google-read-authorization.ts](../../../apps/server/src/engine/capabilities/google-read-authorization.ts) · 66 líneas · lo usa capability-installations.ts · 1 prueba — Comprueba que se puede leer una cuenta de Google. Dentro: `createGoogleReadAuthorization`.
- [google-read-install.ts](../../../apps/server/src/engine/capabilities/google-read-install.ts) · 30 líneas · lo usa capability-installations.ts · 1 prueba — Instala el paquete de lectura de Google. Dentro: `installGoogleReadPackage`.
- [google-read-package.ts](../../../apps/server/src/engine/capabilities/google-read-package.ts) · 116 líneas · lo usan 3 · 3 pruebas — Paquete para leer correo y calendario de Google. Dentro: `createGoogleReadPackage`, `GoogleReadConnection`, `GoogleReadAuthorization`.
- [iamotion-package.ts](../../../apps/server/src/engine/capabilities/iamotion-package.ts) · 82 líneas · lo usa install.ts · 2 pruebas — Paquete de animaciones (IAMotion). Dentro: `IAMOTION_CAPABILITY`, `IAMOTION_VERSION`, `createIAMotionCapabilityPackage`, `installIamotionCapabilityPackage`, `MotionAsset`.
- [marketing-package.ts](../../../apps/server/src/engine/capabilities/marketing-package.ts) · 66 líneas · lo usa capability-installations.ts · 2 pruebas — Paquete de marketing. Dentro: `createMarketingCapabilityPackage`, `installMarketingCapabilityPackage`, `installMarketingFromHost`, `MarketingInstallationPorts`.
- [package-loader.ts](../../../apps/server/src/engine/capabilities/package-loader.ts) · 69 líneas · lo usan 17 · 3 pruebas — Carga solo paquetes conocidos y con la versión fijada. Dentro: `stageCapabilityPackages`, `loadCapabilityPackages`, `CapabilityPackagePin`, `PackageArtifactVerifier`.
- [package-tools.ts](../../../apps/server/src/engine/capabilities/package-tools.ts) · 52 líneas · lo usan 15 · 8 pruebas — Convierte cualquier paquete de capacidades en herramientas para los agentes. Dentro: `packageExecutorTool`, `installCapabilityPackages`.
- [professional-assignments.ts](../../../apps/server/src/engine/capabilities/professional-assignments.ts) · 39 líneas · lo usan 2 · 1 prueba — Qué capacidades corresponden a cada puesto. Dentro: `compileProfessionalAssignments`.
- [professional-inventory.ts](../../../apps/server/src/engine/capabilities/professional-inventory.ts) · 88 líneas · lo usan 2 · 4 pruebas — Compara lo que un profesional necesita con lo que hay instalado. Dentro: `reconcileCapabilityInventory`, `ProfessionalCapabilityRequirements`.
- [professional-projection.ts](../../../apps/server/src/engine/capabilities/professional-projection.ts) · 105 líneas · lo usan 2 · 4 pruebas — Resume qué puede hacer hoy un profesional, con su prueba. Dentro: `prepareProfessionalProjection`, `ProfessionalInstallationEvidence`, `ProfessionalProjectionSubject`, `ProfessionalProjectionPorts`, `ProfessionalProjectionSource`.
- [professional-sops.ts](../../../apps/server/src/engine/capabilities/professional-sops.ts) · 49 líneas · solo lo usan pruebas · 1 prueba — Une procedimientos revisados con puestos. Dentro: `compileProfessionalSopBindings`.
- [professional-templates.ts](../../../apps/server/src/engine/capabilities/professional-templates.ts) · 33 líneas · solo lo usan pruebas · 1 prueba — Plantilla reutilizable de un puesto. Dentro: `compileProfessionalTemplate`.
- [redes-package.ts](../../../apps/server/src/engine/capabilities/redes-package.ts) · 168 líneas · lo usa capability-installations.ts · 2 pruebas — Paquete de redes sociales: preparar publicaciones y ver el estado de la cuenta. Dentro: `createRedesCapabilityPackage`, `createRedesPreparationPackage`, `createRedesPreparationAuthorization`, `installRedesCapabilityPackage`, `installRedesFromHost`.
- [registry.ts](../../../apps/server/src/engine/capabilities/registry.ts) · 140 líneas · lo usan 23 · 32 pruebas — Registro de capacidades del sistema. Dentro: `capabilityScopeMode`, `dispatchCapabilityProvider`, `capabilityRunnerProfile`, `CapabilityRegistry`, `TenantScopedCapabilityRegistry`.
- [sales-bootstrap.ts](../../../apps/server/src/engine/capabilities/sales-bootstrap.ts) · 67 líneas · lo usa capability-installations.ts · 1 prueba — Prepara el paquete de ventas con los datos del responsable. Dentro: `createConfiguredSalesHost`, `measureSalesArtifact`, `installConfiguredSales`.
- [sales-package.ts](../../../apps/server/src/engine/capabilities/sales-package.ts) · 76 líneas · lo usan 2 · 1 prueba — Paquete de ventas: calcular un presupuesto. Dentro: `SALES_QUOTE_ID`, `createSalesCapabilityPackage`, `installSalesCapabilityPackage`, `SalesQuoteHostPort`, `SalesQuoteSdk`.
- [vendored-release.ts](../../../apps/server/src/engine/capabilities/vendored-release.ts) · 50 líneas · lo usan 4 — Comprueba que un paquete de `vendor` es exactamente el aprobado. Dentro: `verifyVendoredRelease`.
- [video-package.ts](../../../apps/server/src/engine/capabilities/video-package.ts) · 51 líneas · lo usan 2 · 1 prueba — Paquete de vídeo: pedir una vista previa. Dentro: `VIDEO_PREVIEW`, `createVideoCapabilityPackage`, `installVideoCapabilityPackage`.
- [video-render-result.ts](../../../apps/server/src/engine/capabilities/video-render-result.ts) · 22 líneas · lo usa sdk-adapter.ts · 1 prueba — Traduce el resultado del motor de vídeo. Dentro: `projectVideoRender`.
- [vm-skill-package.ts](../../../apps/server/src/engine/capabilities/vm-skill-package.ts) · 93 líneas · solo lo usan pruebas · 1 prueba — Ejecutar una skill en una máquina aislada. Dentro: `createVmSkillPackage`, `VerifiedSkillSandbox`.
- [webstudio-installation.ts](../../../apps/server/src/engine/capabilities/webstudio-installation.ts) · 29 líneas · lo usan 2 · 3 pruebas — Comprueba e instala la versión fijada de WebStudio. Dentro: `WEBSTUDIO_RELEASE_SHA256`, `WEBSTUDIO_PACKAGE_NAME`, `verifyWebstudioRelease`, `installWebstudioInspection`.
- [webstudio-package.ts](../../../apps/server/src/engine/capabilities/webstudio-package.ts) · 54 líneas · lo usan 3 · 3 pruebas — Paquete WebStudio: revisa la web de una empresa. Dentro: `webstudioPackage`, `bindWebstudioCompanySource`, `installWebstudioPackage`, `createWebstudioInspectionPackage`.

## apps/server/src/engine/execution

Ejecución de capacidades, con permiso y justificante, y recetas aprendidas.

- [capability-inventory.ts](../../../apps/server/src/engine/execution/capability-inventory.ts) · 102 líneas · lo usan 2 · 1 prueba — Compara un inventario de capacidades con el código. Dentro: `candidateSchema`, `residualSchema`, `candidateInventorySchema`, `reconcileCapabilityInventory`.
- [capability-runner.ts](../../../apps/server/src/engine/execution/capability-runner.ts) · 794 líneas · lo usan 5 · 17 pruebas — Ejecuta una capacidad: permiso, reserva, ejecución y justificante. Pieza central. Dentro: `CapabilityRunner`, `isRetryableClaim`, `CapabilityRunnerProfile`, `CapabilityStepReceipt`, `CapabilityResultOptions`.
- [code-run.ts](../../../apps/server/src/engine/execution/code-run.ts) · 195 líneas · lo usan 4 · 4 pruebas — El agente de código como capacidad con permiso y justificante. Dentro: `codeRunInputSchema`, `parseCodeDecision`, `codeRunNotDispatched`, `codeRunRequestId`, `codeSessionId`.
- [executor.ts](../../../apps/server/src/engine/execution/executor.ts) · 102 líneas · lo usan 2 · 3 pruebas — Ejecuta un plan paso a paso, con reintentos. Dentro: `Executor`, `ExecutionResult`, `StepRunner`.
- [outcome.ts](../../../apps/server/src/engine/execution/outcome.ts) · 153 líneas · lo usan 12 · 16 pruebas — Las formas en que puede acabar una acción, incluido «no se sabe». Dentro: `hasExplicitUncertainty`, `classifyAdapterFailure`, `confirmed`, `accepted`, `classifyAdapterResult`.
- [pattern-catalog.ts](../../../apps/server/src/engine/execution/pattern-catalog.ts) · 65 líneas · lo usan 4 · 5 pruebas — Catálogo de pasos que se pueden usar en una receta. Dentro: `PatternCatalog`.
- [pattern-compiler.ts](../../../apps/server/src/engine/execution/pattern-compiler.ts) · 100 líneas · lo usan 3 · 4 pruebas — Convierte un patrón en un procedimiento. Dentro: `PatternCompiler`.
- [pattern-drafts.ts](../../../apps/server/src/engine/execution/pattern-drafts.ts) · 57 líneas · lo usa learning-review-routes.ts · 1 prueba — Borradores de recetas aprendidas. Falta quien los enseñe: ver el tema 6 del mapa. Dentro: `PatternDraftStore`.
- [pattern-publication.ts](../../../apps/server/src/engine/execution/pattern-publication.ts) · 137 líneas · solo lo usan pruebas · 1 prueba — Publica y activa una receta aprendida, con aprobación. Solo lo usan las pruebas. Dentro: `stageApprovedPattern`, `activateApprovedPattern`, `reconcilePatternActivation`.
- [response-edit.ts](../../../apps/server/src/engine/execution/response-edit.ts) · 81 líneas · ningún archivo lo importa — Aplica el cambio de un trozo de respuesta. Sin unir al chat: ver el tema 9 del mapa. Dentro: `responseEditExecutor`.
- [sop-calculate.ts](../../../apps/server/src/engine/execution/sop-calculate.ts) · 315 líneas · lo usa sop-executor.ts · 1 prueba — Aritmética determinista para pasos `calculate` de un SOP. Dentro: `runCalculate`.
- [sop-fence.ts](../../../apps/server/src/engine/execution/sop-fence.ts) · 67 líneas · lo usan 3 · 2 pruebas — Dice qué pasos de un procedimiento se pueden ejecutar de forma controlada. Dentro: `sopCapabilityFence`, `assertSopFence`, `assertPatternProcedure`, `assertDirectSopStepSupported`, `isGovernedSopAdapter`.
- [tool-executors.ts](../../../apps/server/src/engine/execution/tool-executors.ts) · 210 líneas · lo usan 13 · 10 pruebas — Qué función real ejecuta cada herramienta. Dentro: `classifyComputerReceipt`, `buildToolExecutors`, `ToolExecutor`.

## apps/server/src/engine/iamotion-v2

Conexión con el motor de animaciones.

- [contracts.ts](../../../apps/server/src/engine/iamotion-v2/contracts.ts) · 17 líneas · lo usa sdk-adapter.ts — Datos que admite el paquete de animaciones. Dentro: `motionIdentitySchema`, `motionAssetSchema`, `MotionIdentity`, `MotionAuthorization`.
- [install.ts](../../../apps/server/src/engine/iamotion-v2/install.ts) · 19 líneas · lo usa capability-installations.ts — Instala el paquete de animaciones con su versión fijada. Dentro: `installConfiguredIamotion`.
- [sdk-adapter.ts](../../../apps/server/src/engine/iamotion-v2/sdk-adapter.ts) · 36 líneas · lo usan 2 — Conecta con el motor de animaciones y sus recursos permitidos. Dentro: `motionCompiler`, `createMotionAssetResolver`, `configuredMotionAuthorization`.

## apps/server/src/engine/marketing-v2

Conexión con el paquete de marketing.

- [contracts.ts](../../../apps/server/src/engine/marketing-v2/contracts.ts) · 28 líneas · lo usa marketing-package.ts — Datos que admite el paquete de marketing. Dentro: `marketingInputSchema`, `MarketingInput`, `MarketingResolvedInput`, `MarketingParentPort`, `MarketingSdkPort`.

## apps/server/src/engine/reality

Planes y conocimiento del repositorio privado de la empresa.

- [pin.ts](../../../apps/server/src/engine/reality/pin.ts) · 404 líneas · lo usa reader.ts — Versión revisada del paquete de planes y conocimiento. Dentro: `REALITY_PIN`, `reviewedInventory`.
- [reader.ts](../../../apps/server/src/engine/reality/reader.ts) · 63 líneas · solo lo usan pruebas · 1 prueba — Lee planes y conocimiento de ese paquete. Dentro: `createRealityReader`, `RealityPackage`, `RealityReadPorts`.

## apps/server/src/engine/security-v2

Conexión con el servicio de seguridad informática.

- [capabilities.ts](../../../apps/server/src/engine/security-v2/capabilities.ts) · 19 líneas · lo usa cyber-package.ts · 1 prueba — Capacidades de lectura del servicio de seguridad. Dentro: `SECURITY_READ_CAPABILITIES`, `governedSecurityTools`.
- [cognition-adapter.ts](../../../apps/server/src/engine/security-v2/cognition-adapter.ts) · 29 líneas · solo lo usan pruebas · 1 prueba — Lleva a la memoria un resumen de lo que dice el servicio de seguridad. Dentro: `cognitiveSecurityProjector`.
- [contracts.ts](../../../apps/server/src/engine/security-v2/contracts.ts) · 44 líneas · lo usan 6 · 2 pruebas — Datos que cruzan con el servicio de seguridad. Dentro: `securityIdentitySchema`, `securityReadSchema`, `securityJobStateSchema`, `childEventEnvelopeSchema`, `childOutboxSchema`.
- [event-relay.ts](../../../apps/server/src/engine/security-v2/event-relay.ts) · 100 líneas · solo lo usan pruebas · 3 pruebas — Pasa al bus los avisos del servicio de seguridad. Dentro: `installSecurityBridgeV2`, `CyberEventRelay`, `CyberRelayAuthorization`, `ChildAckPort`.
- [sdk-adapter.ts](../../../apps/server/src/engine/security-v2/sdk-adapter.ts) · 65 líneas · lo usan 2 · 1 prueba — Conecta con el servicio de seguridad por su librería fijada. Dentro: `CyberSdkBridge`, `createScopedCyberClient`, `GovernedReadGrant`, `SecurityAuthorization`.

## apps/server/src/engine/skills

Catálogo de skills.

- [marketplace.ts](../../../apps/server/src/engine/skills/marketplace.ts) · 39 líneas · lo usan 3 — Catálogo local de paquetes de skills. Dentro: `skillPackageSchema`, `SkillMarketplace`, `SkillPackage`.

## apps/server/src/engine/video-v2

Conexión con el motor de vídeo.

- [contracts.ts](../../../apps/server/src/engine/video-v2/contracts.ts) · 22 líneas · lo usan 2 — Datos que admite el paquete de vídeo. Dentro: `videoIdentitySchema`, `previewInputSchema`, `previewJobSchema`, `VideoIdentity`, `PreviewInput`.
- [sdk-adapter.ts](../../../apps/server/src/engine/video-v2/sdk-adapter.ts) · 60 líneas · lo usa video-package.ts · 1 prueba — Pide vistas previas al motor de vídeo y consulta su estado. Dentro: `VideoSdkBridge`, `VideoSdkPort`, `ResolveVideoProject`.
