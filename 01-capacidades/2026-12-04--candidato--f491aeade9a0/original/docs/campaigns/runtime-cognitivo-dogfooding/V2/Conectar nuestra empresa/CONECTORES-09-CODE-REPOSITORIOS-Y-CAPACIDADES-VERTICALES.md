# 09 — CODE, repositorios hijos y propagación de capacidades verticales
Fecha 2026-12-02. Fuentes: campaign/code-implementation @ 7fcdbabef180cc2c8082716cd939e2566333bcb0 y integration/viva-codex @ a56c04648612ffa7f64f6165dd1c63ffb0eef338. Análisis del código padre, no auditoría de repositorios hijos. Todas las UX son demos intencionadas: no se consideran deuda por no estar conectadas todavía.

## Primitivas observadas
- apps/server/src/engine/execution/code-repository-inventory.ts (dd5202fc): reconcileRepositoryInventory cruza discovery y grants por repositoryId, exige tenant y devuelve archived/eligible_for_onboarding/authorization_required, con connectionId/generation solo si grant habilitado. Descubrir un repo no autoriza instalarlo.
- code-composite-setup.ts (05a95108): compileCompositeSetup recibe inventario completo o parcial fijado a revision de 40 hex, digests de archivos, manifests Node, workspaceMembership y declaración de entorno. Calcula inventoryDigest, verifica binding de manifests y workspace lock, deduce unidades por toolchain/lockfile, dependencias, ciclos y bloqueos, requirementsCoverage y planDigest. No ejecuta comandos; requiere revisión.
- code-setup-manifest.ts (875761e8): inspecciona manifest por digest, package manager/version, engines, scripts, dependencias y perfiles build/test/typecheck. Scripts implican revisión; no ejecutar contenido solo porque está en package.json.
- code-onboarding-admission.ts (307d4ec9): request vincula repositoryId numérico, revision, connectionId, connectionGeneration y planDigest. Comprueba scope, resuelve plan y deriva work key. El formato numérico no debe extrapolarse a todos los proveedores: un adaptador GitLab necesitará mapping compatible revisado.
- code-sandbox-admission.ts (0b395a93): plan candidato, tenant, repositorio, revision, planDigest y sesión; rechaza inspección incompleta y unidades python. bindCodeDependencyReceipts exige recibos confirmados, productionSecrets:false, correspondencia de unidad/lock/revisión/imagen y sin duplicados. No afirmar soporte de todos los repositorios.
- code-onboarding-executor.ts (1c22dc1, evidencia informe 03): reserva etapas, revalida guard/plan revisado, verifica instalación/build/test y evidencia por digest, no reejecuta etapas confirmadas.
- apps/server/src/engine/views/code-inventory-projection.ts (02ad1560): readiness exige recibos confirmados de etapas y binding de conexión/generación/revisión; inventario stale no se convierte en listo. Esta primitiva backend puede alimentar la futura UX, sin modificarla ahora.
- apps/server/src/engine/code-metered-transport.ts (5c576252): restringe OpenRouter POST chat/completions, modelo, bloquea fallback y fija max_price cero para clase free; registra uso. Patrón de política de coste/egress, no un gateway universal de proveedores ni prueba de gratuidad de todas las llamadas.

## Dos vías que no se deben confundir
A. Proveedor externo: SDK/API/MCP/Composio implementa operación de dominio (por ejemplo leer issue o crear PR) mediante contrato y ejecutor.
B. Repositorio hijo: contiene código que desarrolla capacidades verticales propias (por ejemplo IAMOTION, ciberseguridad, gestoría, banca, webdesign). La forma de instalación real puede ser paquete, servicio, artefacto vendor o proceso aislado; decidir a partir de manifests y código de cada repo, no imponer MCP a todos. CODE prepara y certifica el código; publicar capacidad en el padre requiere registro, contrato, configuración y revisión separadas.

## Recorrido conceptual de instalación de un hijo
1. Descubrir repo y revisar grant/connectionGeneration. Fijar SHA, no rama mutable.
2. Inventariar manifests, locks, módulos, dependencias, variables requeridas (nombres sin secretos) y toolchain. Clasificar sin ejecutar; si falta evidencia, blocked.
3. Compilar plan de instalación y revisar dependencias/scripts/entorno, egress, presupuesto. Aprobación ligada a planDigest y revision.
4. Preparar sandbox aislado con credenciales mínimas; no introducir secretos productivos.
5. Instalar, build, typecheck/test según plan y recoger receipts; comprobar digests, lock, unidad y resultado. No confundir build correcto con capacidad empresarial autorizada.
6. Inspeccionar interfaz del hijo: contratos de entrada/salida, eventos, versiones, clases de efecto, errores, readiness, permisos y coste; mapear a CapabilityContract y vocabulario del padre. Reusar contrato existente si equivalencia exacta. Documentar dependencias y operaciones aún ausentes.
7. Integrar mediante adapter de ejecución o servicio, nunca mediante avatar autónomo. Toda llamada con efecto usa autoridad vigente; si es servicio remoto, validar identidad del servicio, tenancy, idempotencia y evidencia.
8. Publicar bundle de dominio/lexicon y bindings por tenant; una capacidad disponible técnicamente puede quedar inactiva para empresas que no la necesitan.
9. Runtime compone SOP y ejecuta; normaliza outcome y eventos de negocio. Proyectores y queries reutilizan entidad/artefacto canónico, no importan la API del hijo directamente a UX.
10. Actualizar versión por plan/revisión, pruebas de compatibilidad y migración; mantener rollback/reconciliación según efecto. Retirar grant o conexión invalida nuevas ejecuciones, no altera recibos históricos.

## Ejemplos conceptuales, no auditorías de esos repos
IAMOTION: solicitud de activo → runtime padre valida capacidad y parámetros → adaptador del hijo genera artefacto → receipt con ID/digest/versión → dominio de documentos/diseño → campañas y conocimiento autorizado. No usar avatar ni render como prueba de creación.
Ciberseguridad: observación y evidencia de control/riesgo → entidad y procedencia → propuestas de remediación; ejecución gobernada, no atribuir un escaneo a un profesional sin recibo.
Gestoría/banca: documentos, cuentas, facturas, movimientos y conciliación con autoridad de fuente y controles específicos; no asumir que Stripe sustituye una conexión bancaria.
Webdesign: requerimiento de web → plan de CODE → repo/revisión/build/deploy comprobados → referencia de sitio y release → Mi Empresa y operación futura. No confundir preview con producción.
No se inspeccionaron los hijos en este macroturno; no se afirma qué módulos o SDK tienen realmente.

## Contrato de entrega de cada hijo (propuesto)
Inventario de versión y dependencias; comandos de instalación verificables; interfaz pública y esquemas; matriz capability→executor→provider→event→entity→view; requisitos de secretos por nombre/alcance; tenant/identidad y límites de datos; outcome/reconciliación; pruebas contractuales y E2E; evidencias de build y runtime; incompatibilidades y operaciones no soportadas. No crear un segundo kernel en cada repo para repetir autoridad del padre, aunque un servicio tenga sus propios controles de seguridad.

## Gates
Repo descubierto sin grant no se instala; cambio de generation o SHA invalida binding; manifest no inspeccionado bloquea; scripts no revisados no se ejecutan; Python bloqueado en admisión observada no se declara soportado; recibo de otra unidad o tenant rechazado; build PASS no concede capability; cambio de contrato exige republicación; datos de hijo llevan evidencia y scope; replay no recrea artefacto ni repite efecto externo; UX demo no cuenta como prueba.
No se ejecutaron comandos, builds o despliegues. No se cambió código ni se certificó la convergencia. El informe localiza puntos de integración del padre para investigar posteriormente cada hijo de forma independiente.
