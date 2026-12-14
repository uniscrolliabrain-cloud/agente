# MT05 — Compilador determinista de contratos y adaptadores
Estado: propuesta de diseño, authority:none. Base de código 4b6554ac1f70afbdc3b69dc72490065337731714. Complementa [arquitectura](README.md), [fábrica](02-FABRICA-COGNITIVA-Y-COMPOSICION.md), [transportes](03-TRANSPORTES-Y-CONEXIONES.md) y [catálogo](04-CATALOGO-SEMANTICO-Y-PIPELINES.md). No es implementación ni autorización de uso de proveedores.

## 1. Frontera exacta
El compilador transforma una definición de integración revisada en un paquete C8 candidato, no en una operación empresarial. Es una transformación determinista de datos autorizados. No instala, no concede scopes, no abre conexiones, no despacha, no llama a modelos ni evalúa código generado.

Fuentes vivas contrastadas de nuevo: packages/domain/src/capability.ts; apps/server/src/engine/capabilities/google-read-package.ts y package-tools.ts; apps/server/src/engine/execution/outcome.ts; packages/integrations/src/meta-whatsapp.ts. El contrato C8 acepta inputs/outputs como records, no impone por sí mismo un validador cerrado de datos de negocio. El paquete Google v1 usa Zod strict en entrada, outputs vacío, dos lecturas y un puerto de autorización. packageExecutorTool extrae data cuando requiresApproval, exige claim para efectos y adapta resultados al runner. Su contexto en este snapshot contiene tenantId, actorId, idempotencyKey y signal, no owner/role/connection generation. El cliente Meta devuelve accepted:true, no confirmación de entrega; su timeout interno no recibe cancelación externa en sendText. Estas son observaciones estáticas, no certificación. Reconciliar AG7 y main al implementar.

## 2. Entrada del compilador
Propuesta de gramática, no un nuevo contrato aprobado. Una revisión exacta contiene:
- schemaVersion, compilerVersion, normalizerVersion, sourceDigest, sourceActionRef, designRevisionDigest.
- semanticIdentity (family capability), capabilityId nativo explícito, capabilityVersion, nombre y descripción.
- inputSchema y outputSchema cerrados, schema de argumentos del proveedor y respuesta normalizada, sourceRefs por campo.
- transportProfileId y binding a una operación exacta; nunca URL/slug libre en input.
- inputMapping y outputMapping declarativos, límites, scopes requeridos, recurso y restricciones.
- sideEffects, permissions, risk, requiresApproval, idempotency, retryable, compensatable, confirmationSpec, reconciliationSpec.
- evidencia de revisión, informe de validación y lista de pruebas requeridas.
Toda incertidumbre crítica bloquea la compilación. No usar defaults low/idempotent de capabilityContractSchema como decisiones. El servidor resuelve identidades, revisiones y digests; ningún LLM puede autoasignar un estado aprobado.

## 3. Gramática mínima de schemas y mapeos
Subconjunto inicial: object cerrado, campos requeridos explícitos, string con límites y enum, integer/number con límites finitos, boolean, null explícito, array con maxItems y schema de elemento. Defaults explícitos, normalización acotada documentada; distinguir missing/null/empty. Rechazar keywords desconocidas, refs remotas, regex sin presupuesto y recursión no acotada; refs locales resueltas en adquisición, no en ejecución. Tipos y cardinalidad se comprueban antes de compilar. Presupuestos candidatos para piloto: profundidad 8, 100 campos, 50 elementos por array salvo excepción revisada, tamaño de payload/salida definido por acción. No convertir estas cifras en configuración sin aprobación.
 
DSL de mapeos declarativos propuesto:
| Operador | Semántica |
|---|---|
| copy | campo de origen a campo destino, tipos compatibles |
| constant | valor literal tipado y aprobado |
| enumMap | tabla total sobre enum declarado, sin default ambiguo |
| trim | normalización de string cuando contrato lo permite |
| object | composición de campos declarados |
| arrayMap | transformación acotada por schema y cardinalidad |
| omitOptional | omisión explícita solo de campo opcional ausente |
No eval, templates arbitrarios, shell, SQL interpolado, acceso a prototipos, redes, fecha actual, azar, regex de usuario, selección de cuenta o secretos. No coerción implícita string/número. Para convertir unidades, fechas, MIME o normalizar campos complejos, utilizar función nativa registrada y revisada, no código de LLM. Si un operador no puede expresar una acción, marcar needs_handwritten_adapter, no ampliar automáticamente la DSL.

Ejemplo abstracto: input.query -> provider.query, input.pageSize -> provider.pageSize. La ruta de proveedor es un nombre de campo de schema, no una URL. El mapping debe garantizar que todo required destino tenga origen válido, que no existan destinos duplicados, que las restricciones del origen impliquen las del destino o haya una validación adicional, y que los campos sensibles no entren en salida o eventos. El mapping de output es independiente del input.

## 4. Fases de compilación y salidas
1. Resolver snapshot y revisión por digest, comprobar autorización de diseño y validez de evidencia. Normalizar serialización y ordenar conjuntos semánticamente no ordenados; conservar orden de arrays/pasos cuando sea significativo.
2. Validar schemas y mappings, verificar cobertura, tipos, cardinalidad, límites, clasificación de efecto, scopes y contrato de reconciliación. Comparar ID con registry/inventario para detectar colisiones; no registrar durante compilación.
3. Producir CapabilityContract válido usando schema existente, con inputs/outputs como referencias o schemas serializados conformes a consumidores actuales (verificar antes de elegir formato definitivo). Crear validadores reales de runtime, no solo documentación JSON. El binding privado liga capabilityId, contractDigest, provider action y versión, mappingDigest y sourceDigest.
4. Vincular un ejecutor a un adapter factory estático confiable: una función por id, sin otros ejecutores. El factory interpreta únicamente DSL aprobada y usa puertos registrados; no eval/import dinámico. Si no basta, salida de diseño para PR de adaptador manual.
5. Construir manifiesto C8, validar con validateCapabilityPackage, preparar pin; para externo, artefacto immutable y verificación de bytes por puerto de confianza. Para nativo, digest de manifest más identidad de build verificada en release, sin tarball ficticio. El digest del manifiesto no acredita bytes.
6. Crear test vectors y reporte de compilación: sourceDigest, designDigest, compilerVersion, normalizedSchemaDigest, bindingDigest, contractDigest, manifestDigest, artifact/build ref, warnings y errores. El bundle de pruebas se ejecuta en CI aparte. No producir approved ni instalar si hay pruebas pendientes.
 
Determinismo: misma revisión, snapshot, catálogo de funciones nativas y toolchain fijados producen igual representación canónica, manifest y binding. Las fechas de captura, autor y estado de revisión pertenecen a evidencia, no introducen azar en el hash semántico. Artefactos reproducibles requieren comprobar el empaquetado y sus timestamps; no prometer reproducibilidad binaria por un hash JSON.

## 5. Ejemplo A — lectura Google Drive
Referencia viva: createGoogleReadPackage v1, search_drive_files y GoogleClient.listDriveFiles. No se inventa una nueva capability ni se declara alias document.search aprobado. Entrada existente: query trim min1 max500; pageSize entero 1..50 default20. Salida propuesta para siguiente revisión: envelope con files (lista acotada de metadatos allowlisted, campos exactos pendientes de contrastar con DriveFile y versión AG7), coverage single-page, source ref de cuenta y revisión controlada por servidor. No declarar búsqueda exhaustiva ni incluir token o contenido no autorizado. Validar tamaño máximo del paquete existente 512 KiB; si excede, rechazar o paginar solo mediante contrato aprobado, nunca truncar silenciosamente.
 
Binding: Google directo, función fija listDriveFiles, mapping query/pageSize. El servidor resuelve tenant/actor/owner y conexión con generación vigente; verifica scopes y ACL empresarial, antes y después; cancelación y presupuesto. El cliente no recibe provider, accountId ni URL desde el input. Riesgo low solo para el alcance validado; efecto read, idempotent respecto a efectos (los datos pueden cambiar), no auto retry por defecto. requiresApproval false es candidato coherente con v1, sujeto a política. Resultado readWithResult: valor y contractDigest, no claim de efecto. Provenance de conexión no equivale a permiso de consultar resultados históricos.
 
Casos: query vacía, pageSize51, propiedad extra, resultado demasiado grande, revocación tras petición, cuenta cruzada, documento fuera de ACL, cancelación. Todos bloquean exposición; no fabricar éxito. No ejecutar lectura real en diseño.

## 6. Ejemplo B — envío de WhatsApp (efecto)
Referencia viva: MetaWhatsAppClient.sendText(to,text), resultado {id,accepted:true,to}; código fija payload de texto, normaliza recipient y valida dígitos 6..20 y texto hasta 4096; esos límites son de implementación observada, no certificación del API ni validación suficiente de número/consentimiento. messaging.send es declaración del workspace 02, no registro C8 demostrado. No inventar ID definitivo: reconciliar identidad semántica y contrato antes de publicar.

Input candidato: recipientRef autorizado, texto no vacío max4096. Resolver número desde recurso de cliente y comprobar consentimiento/política de canal, ventana/plantilla cuando corresponda según verificación de proveedor. No permitir elegir phoneNumberId, token, Graph version, host ni custom body. Binding Meta directo, operación sendText fija, versión del proveedor explícita y revisada. Mapping de recipientRef requiere resolver recurso confiable previo al mapper puro, no consulta desde DSL. Salida normalizada: messageRef externo, estado accepted o confirmed solo según evidencia y efecto declarado; no duplicar número completo o texto en evento.
 
Contrato propuesto: notification, irreversible en el sentido de que no se puede garantizar retirar el mensaje, risk medium como candidato a revisar, requiresApproval true en piloto, at-most-once como objetivo del runtime, retryable false por defecto, no compensación declarada. No asumir idempotencia remota: comentario del cliente indica ausencia de clave propia; verificar documentación oficial al implementar. Un request aceptado con id no demuestra entrega ni lectura. Definir efecto objetivo explícito (aceptación por proveedor frente a entrega) y conservar distinción; en piloto mapear accepted:true a accepted, reconciliar antes de nuevo envío. No declarar confirmed por HTTP 200.
 
Recorrido: C4 con input revisado -> C5 aprueba exact revision -> task -> claim y fence -> packageExecutorTool extrae data -> valida binding, conexión y recurso actual -> dispatch único -> accepted/unknown -> reconciliación mediante estado/webhook autorizado vinculado a cuenta, id, claim y efecto original -> receipt según resultado y runtime. No reenviar tras timeout, 429/5xx, respuesta incompleta o fallo de validación posterior al dispatch. La clasificación de rechazo definitivo del cliente debe contrastarse por acción antes de asumir failed_without_effect. Cancelar no equivale a retirar un mensaje ya enviado. Si falta id y no hay consulta inequívoca, conservar unknown y resolución humana. No cambiar cuenta para repetir.
 
Gaps previos a implementación: contexto C8 confiable para conexión y recurso, cancelación externa al cliente, binding de confirmación, persistencia de correlación, revisión de webhook y política de consentimiento. Ningún mensaje enviado en este MT.

## 7. Tabla de outcomes y pruebas de aceptación
| Condición | Declaración adaptador | Comportamiento |
|---|---|---|
| Input inválido antes de despacho | rejected_before_dispatch si efecto | no llamada externa; retry solo decisión runtime |
| Proveedor prueba rechazo sin efecto | failed_without_effect | runtime decide si retry seguro tras transición durable |
| Proveedor acepta sin confirmar | accepted | conservar referencia y reconciliar |
| Efecto confirmado conforme al contrato | confirmed | resultado/receipt nativo |
| Timeout o error sin prueba | unknown | no repetición automática |
| Respuesta contradictoria o parseo tras efecto | unknown salvo evidencia positiva suficiente | reconciliar |
 
outcome.ts es autoridad de clasificación, no crear enum alternativo ejecutable. El contrato CapabilityExecutionResult actual solo admite confirmed/accepted/unknown en retorno; ausencia de efecto se declara mediante error tipado según puente y runtime. No convertir un error de transporte en retry_safe directamente: RuntimeStepFailure se emite tras transición de claim.
 
Pruebas deterministas propuestas: golden fixtures y digest estable, schema desconocido, campo faltante o extra, mapping incompatible, destino dinámico, ciclo/ref remota, prototype key, overflow, output inyectado, colisión de id, pin distinto, falta de executor, respuesta accepted/unknown, error contradictorio, replay tras revocación. Probar dos tenants, dos cuentas, revisión de efecto, cambios concurrentes, cancelación, crash antes/después de despacho y webhook duplicado. Diferenciar prueba de compilador, paquete C8, runner, integración proveedor, dogfooding real. Registrar PASS/FAIL/SKIP/NOT_RUN y SHA exacto.

## 8. Aprobación del artefacto y handoff
El responsable técnico revisa diff de contrato/binding frente a anterior revisión, efectos y permisos, fuentes, validadores, tests y limitaciones. ApprovalBinding liga digest de artefacto/manifest, evidencia de prueba y revisión técnica exacta; cambios invalidan. El operador de release usa instalación C8 estática y pin. Publicación de empresa y conexión son decisiones separadas. Un artefacto sin aprobación queda candidato; un paquete aprobado pero no instalado no es invocable; instalado no implica tenant-published. No extender C5 a aprobación de artefactos sin diseño de puerto y revisión de autoridad.
 
Decisiones pendientes: gramática y límites iniciales, formato de schemas consumido por C8, dónde ligar bindingDigest a publicación y ejecución, semántica de confirmación por efecto, compatibilidad del contexto con AG7, y mecanismo de aprobación de release. No hay tests ejecutados ni código creado. Próximo MT06 propuesto: ciclo de vida de releases, drift, retirada, migración de conexiones y reconciliación operativa; gates y handoff de implementación, respetando los mecanismos existentes.
