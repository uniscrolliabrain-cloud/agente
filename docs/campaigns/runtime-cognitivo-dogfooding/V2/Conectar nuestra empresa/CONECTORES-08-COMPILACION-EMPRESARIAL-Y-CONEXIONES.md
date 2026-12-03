# 08 — Compilación empresarial y ciclo de vida de conexiones
Fecha 2026-12-02. Código inspeccionado: integration/viva-codex @ a56c04648612ffa7f64f6165dd1c63ffb0eef338. Mandato aclarado por el creador: TODAS las UX actuales son demos intencionadas. No se diagnostican como defectos por ser estáticas, ni se solicita cablearlas ahora. Este informe describe el comportamiento conceptual futuro desde el código del backend.

## Evidencia de compilación ya existente
scripts/lib/vertical-slice-bundle.ts (8f584b24) parsea bundle versionado, rechaza secretos, separa operationKey de slug, calcula operaciones ordenadas y divergencias. En líneas 425–433 cada conexión produce action:skip con reason referencia provider/kind; explícitamente no instala conexión. Una automatización con SOP ausente se omite. Por tanto el bundle es una declaración reproducible y no un instalador universal de SaaS.
scripts/lib/agency-bootstrap.ts (c6628f85) crea TenantScopedStore, vincula templateId, bundleVersion, operationKey, registra membresías y business-schemas, instancias de personas y hechos del perfil. Esta es una base para la configuración empresarial, no evidencia de activación de todos los proveedores.
scripts/provision-vertical-slice.ts (ef4e4d82) conserva InstallationRecord en vertical-slice-installations por operationKey, etapas tenant/actors/complete, reanudación, publicación de actores con conjunto exacto de approvals, validación de activation receipts, publicación de dominio en la transacción con coincidencia tenant/version/digest. checkProvision (588–654) comprueba instalación y membresías, pero pendingConsent se deriva de todas las conexiones OAuth declaradas, no de una consulta real a la cuenta externa. El estado complete puede coexistir con consentimientos pendientes. No interpretarlo como empresa lista para operar con todas sus apps.
scripts/lib/viva-domain-plan.ts (e658506a) compila ontología, entidades/relaciones, capabilityIds, versiones y digests de contratos y léxico semántico. Rechaza duplicados y capacidades fuera de vocabulario, devuelve authority:none. El dominio publicado expresa las capacidades de una empresa, no su permiso efectivo ni disponibilidad externa.
packages/integrations/src/vault.ts (8c3ac3c9) cifra AES-256-GCM con nonce aleatorio de 12 bytes, etiqueta autenticada y AAD constante agente:credential:v1. Es una primitiva criptográfica, no prueba de custodia aislada por cuenta: el AAD mostrado no incluye tenant/connection. Revisar binding del registro, acceso al secreto, rotación y revocación en las capas que lo usan.

## Propuesta de propagación (sin crear arquitectura paralela)
1. Mi Empresa, cuando deje de ser demo, produce especificación empresarial: objetivos, oferta, roles, verticales, SOP y requisitos de conexión. El plan puede generarse desde cualquiera de sus futuras superficies, no desde datos ficticios de la UX.
2. El compilador resuelve las capacidades requeridas contra registro y dominio. Distingue referencias disponibles, ausentes, incompatibles o no autorizadas. No crea cuentas externas al compilar.
3. El instalador existente prepara tenant, miembros, perfiles, dominio y referencias; conserva operationKey. Un nuevo requisito de proveedor puede originar plan de aprovisionamiento independiente, con efecto y aprobación, sin redefinir el tenant.
4. Metadministrador: cuenta de plataforma, SDK/API/MCP/Composio, infraestructura y delegación. Cliente: Composio first cuando cubra, native cuando falte. No confundir un grant de plataforma con una conexión de cliente.
5. Consentimiento delegado vinculado a tenant, actor humano, proveedor, cuenta externa, scopes y generation. No transferir secretos al bundle. Si no hay API de creación de cuenta, intervención humana; no fingir que conectar equivale a aprovisionar.
6. Confirmar identidad de la cuenta y disponibilidad de capacidades por lectura mínima. Publicar contratos y binding de operaciones con revisión; la conexión no concede permisos profesionales.
7. Runtime ejecuta SOP/capacidades solo con autorización vigente, cuenta y generación vinculadas. Revalidar en ejecución, no confiar únicamente en el resultado del compilador.
8. Eventos y receipts alimentan el grafo, proyecciones y contexto. La futura UX presenta estado real cuando se decida cablearla; mientras tanto conservar demo y fuentes reales separadas.
9. Revocación o rotación invalida bindings, sesiones y caché pertinentes, reconciliando operaciones pendientes; no borrar automáticamente historial de efectos confirmados.
10. Nueva revisión de bundle puede cambiar requisitos y configuración sin repetir instalaciones o consentimientos ya válidos, ni copiar conexiones entre empresas.

## Tres estados independientes
- Instalación empresarial: estado de plan/tenant/actors/domain. Existe record complete; no equivale a integración activa.
- Conexión: referencia requerida, pendiente de consentimiento, autorizada, verificada, expirada, revocada, error. Estados propuestos para reconciliar con contratos existentes, no enum implementado.
- Capacidad operativa: declarada/publicada, binding disponible, autorizada para el principal y contexto, ejecución y outcome. No sumar permisos de distintas cuentas para obtener uno que ninguna tiene.

Ejemplo: una empresa ya compilada declara Google Drive, CRM y Stripe. Si solo Google está autorizado, puede operar documentos con permisos efectivos; CRM y Stripe quedan pendientes. Una factura no puede afirmarse cobrada ni disparar el SOP de entrega por existir un perfil financiero. Instalar una revisión de dominio no exige repetir OAuth salvo cambio de scopes o vínculo. Dos empresas compiladas de una plantilla tienen operationKeys, miembros, cuenta y evidencia independientes.

## Criterios de aceptación para futura implementación
- plan sin escrituras ni credenciales; replay del instalador no duplica tenant.
- estado complete no oculta conexiones requeridas pendientes.
- conexión revocada durante aprobación bloquea despacho; si ya despachado se concilia sin repetir.
- token de una empresa no puede resolverse bajo otra, incluso mismo proveedor e ID externo.
- actualización de dominio y versión de contratos detecta drift; no concede autoridad.
- prueba de lectura y prueba de escritura separadas; sandbox y producción separados.
- todas las demos conservan su carácter editorial y no se usan como prueba de funcionamiento.
No se ejecutaron scripts ni se modificaron instalaciones o cuentas. Falta auditoría de las rutas completas de OAuth/custodia y contratos verticales de repositorios hijos; no se ha certificado un instalador universal.
