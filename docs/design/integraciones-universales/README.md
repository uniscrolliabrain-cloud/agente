# Integraciones universales de AgntiaPro — propuesta de diseño V0.1
Estado: BORRADOR, authority:none. Base fija main 4b6554ac1f70afbdc3b69dc72490065337731714, 2026-12-13. Solo documentación. No es autorización de implementación, instalación, conexión o publicación.
 
## 1. Tesis y límites
Universal significa que una operación externa describible y verificable puede convertirse en una capacidad C8 gobernada mediante un proceso común, no que un modelo pueda llamar cualquier URL, MCP tool o acción Composio. Una sola maquinaria, múltiples transportes, múltiples empresas. La identidad semántica interna de la capacidad no depende de la marca del transporte; sustituir un proveedor exige equivalencia contractual demostrada y nueva revisión, nunca fallback silencioso tras un efecto incierto.
 
La empresa conserva configuración y conocimiento; el proveedor entrega operaciones; Fast representa; Slow delibera; Kernel decide; Runtime ejecuta. No es obligatorio un turno LLM para una conexión, lectura o SOP previamente publicado. No duplicar store, bus, PDP, claims, colas, catálogo, Pattern Factory, empresa ni profesionales digitales.
 
## 2. Cartografía del código vivo (base fija)
| Fuente (ruta desde raíz) | Hecho observado | Decisión de diseño |
|---|---|---|
| README.md; AGENTS.md; docs/manual/03-ARQUITECTURA.md, 06-CONFIGURACION.md, 07-KERNEL.md, 08-RUNTIME.md, 10-EMPRESA.md, 11-CAPACIDADES.md, 12-INTEGRACIONES.md, 14-OPERACIONES.md | Separación de autoridad, cognición, ejecución, empresa y evidencia | Mandato arquitectónico; no inferir despliegue |
| packages/domain/src/capability.ts | Contrato con inputs/outputs record, permisos, efectos, riesgo, idempotencia, aprobación, versión | Usar C8; los records de schemas por sí solos no validan datos |
| packages/domain/src/capability-package.ts | Manifest y ejecutores estáticos; ctx tiene tenantId, actorId, idempotencyKey, signal, no owner en este SHA | No introducir secretos; ampliar binding únicamente tras revisión de consumidores |
| apps/server/src/capability-installations.ts | Mapa de instaladores estáticos, vacío en este snapshot; pins native o con artifactDigest | Una entrada por paquete; no hot-load de acciones descubiertas |
| apps/server/src/engine/capabilities/package-loader.ts y package-tools.ts | Verificación de manifest y opcional artefacto, colisión, registro atómico; puente al runner | Compilar a paquete, no ejecutar desde un catálogo externo |
| apps/server/src/engine/capabilities/registry.ts y domain-publication.ts | Registry único por id; tenant bundle, getFresh, revisión y digest de publicación | No coexistencia de versiones por mismo id sin cambio aprobado; publicación por empresa |
| apps/server/src/google-auth.ts; tenant-scope.ts; packages/integrations/src/vault.ts | OAuth, generación, scopes, membresía, CAS refresh, ámbito AsyncLocalStorage, cifrado AES-GCM | Generalizar semántica de conexión, no copiar tokens ni inventar otro vault |
| apps/server/src/engine/capabilities/google-read-package.ts | Paquete Google v1 con dos lecturas, input Zod, binding y presupuesto; output no tipado completamente | Referencia parcial; recuperar mejoras AG7 PR #75 solo tras verificar merge/compatibilidad |
| packages/integrations/src/google.ts, meta-whatsapp.ts, resend.ts, google-maps.ts, vapi.ts y stubs/ | Clientes y stubs inventariados; Meta clasifica incertidumbre tras despacho | Migrar por operación, no por nombre de proveedor; no declarar todos operativos |
| apps/server/src/code/mcp-probe.mjs | initialize/ping local de Code, sin ejecución de tools | No reutilizar como gateway empresarial sin diseño y autorización |
| packages/workspaces/05-google-drive/src/application/capabilities.ts | Declaraciones de acciones/queries, algunas con inputs/outputs vacíos | Vista y dominio no equivalen a ejecución real; mapear explícitamente a C8 |
| packages/domain/src/operation-proposal.ts; apps/server/src/engine/authority/gate.ts | C4 solo apunta a SOP/capacidad publicada; C5 decide y encola; revisión exacta | No usar C4 para una capacidad todavía inexistente |
| apps/server/src/engine/execution/capability-runner.ts y outcome.ts | runWithResult devuelve claim/binding/contract digest; readWithResult devuelve valor/digest; clasificación de incertidumbre | No fabricar recibos de efecto para lecturas |
| apps/server/src/engine/execution/pattern-compiler.ts, pattern-drafts.ts, pattern-publication.ts | Compila SOP inactivo desde catálogo; draft por digest; staging y activación con aprobaciones distintas | Componer SOPs DESPUÉS de instalar capacidades; no convertir Pattern Factory en compilador de SDK |
| apps/server/src/engine/cognition/v2/slow.ts | Cola durable, provider infer, catálogo filtrado, output/context digest, drafts operativos con evidencia | Reutilizar infraestructura de inferencia si se aprueba un nuevo tipo de trabajo; no encajar borradores de conector en OperationDraft |
| apps/server/src/engine/events/ y engine/observation/ | Bus, esquemas, replay, consumidores y observación inventariados | Usar correlación existente; no ledger paralelo |

Rutas son relativas al repositorio; inspección estática de los archivos indicados (algunos mediante selección de símbolos). No lectura exhaustiva de todos los archivos del monorepo. No se comprobó proveedor externo ni se ejecutaron tests. La rama AG7 no equivale a main: en este SHA el mapa común aún está vacío, Google es v1 y el contexto C8 aún no incorpora owner. Esas diferencias son dependencias de convergencia, no justificación para rehacerlo.

## 3. Tres circuitos independientes
```mermaid
flowchart TD
 D[Fuentes de proveedor] --> N[Normalización determinista]
 N --> P[Propuesta de capacidad sin autoridad]
 P --> V[Validación y revisión]
 V --> A[Aprobación de artefacto exacto]
 A --> C[C8 paquete y pin]
 C --> B[Publicación de empresa y rol]
 B --> G[Kernel C4/C5]
 G --> R[Runtime y runner]
 R --> T[Adaptador seleccionado]
 T --> E[Resultado y evidencia]
 E --> F[Proyecciones Fast / Observer]
 U[Conexión autorizada y vigente] --> T
```
A. Diseño industrial: adquisición de fuentes, normalización, inferencia opcional, validación, revisión, compilación, prueba, aprobación y release. Es lento, reproducible a nivel de artefactos, sin credenciales de negocio.
B. Conexión: consentimiento del propietario autorizado, cuenta externa inequívoca, scopes, generación, validación, revocación. No concede permisos sobre capacidades.
C. Operación empresarial: solo contratos instalados y publicados; humano, trigger o Slow propone; autoridad C5 y runtime existente. No LLM obligatorio en dispatch.

## 4. Fábrica de integraciones (propuesta, no código)
Unidad de trabajo = acción externa concreta. Lote acotado por proveedor y revisión, nunca importar catálogo entero como herramientas autorizadas.
 
| Fase | Responsable | Salida persistible | Gate |
|---|---|---|---|
| F0 selección | humano/operador | intención, proveedor, finalidad y límites | permiso de diseño |
| F1 adquisición | código, puerto de descubrimiento read-only | snapshot de OpenAPI/SDK docs, catálogo Composio o MCP tools/list, origen y hash | host/servidor permitido, tamaño, autenticidad/procedencia |
| F2 normalización | código | acción normalizada, schemas y referencias, versión de fuente | refs resueltas localmente, límites profundidad, no red arbitraria |
| F3 diseño semántico | Slow en trabajo de diseño (LLM opcional) | propuesta tipada sin autoridad: finalidad, mapping, efectos, scopes, riesgos, tests, dudas | schema estricto, fuentes citadas |
| F4 revisión independiente | segunda inferencia opcional + humano técnico | defectos, contradicciones, operaciones omitidas, contraejemplos | no se permite que el autor apruebe su propia propuesta |
| F5 compilación | código determinista | manifest C8, mapeos cerrados, adaptador a transporte registrado, digest | checks estáticos, schemas reales de entrada/salida |
| F6 pruebas | CI y sandbox autorizado | fixtures, casos negativos, prueba proveedor cuando proceda | fallos bloquean, no mock como evidencia live |
| F7 aprobación de paquete | responsable técnico humano | revisión exacta del manifest, artefacto, fuente y evidencia | identidad y digest, cambios invalidan |
| F8 instalación | operador de release | paquete estático, pin y registro | C8, bootstrap API/worker/cognitivo, CI |
| F9 publicación | responsable empresa | bundle y rol publicado | política actual, separado de release |
| F10 ejecución | kernel/runtime | decisión, checkpoint, resultado/receipt y eventos | autoridad vigente |

F3/F4 pueden omitirse si el humano entrega una especificación válida; F5-F9 no. JEV puede evaluar material semántico bajo su política, no sustituye pruebas, seguridad o aprobación. No inventar un nuevo agente autónomo: perfiles de trabajo sobre la infraestructura Slow existente, con tipos y permisos explícitos que requieren diseño aprobado. Fast muestra propuestas y diferencias; jamás firma por el usuario. El LLM puede sugerir un nuevo adaptador en PR; no generar JavaScript ejecutado en producción ni seleccionar URLs, headers, secretos o shell de forma libre.

## 5. Contratos candidatos y compilación
No modificar C8 en esta fase. Los siguientes son conceptos de diseño, no schemas implementados ni tablas aprobadas:
- ProviderSnapshot: providerId, transportKind, sourceRef, sourceDigest, sourceVersion, observedAt, normalizedActions, completeness, authority:none. Documento externo hostil; no seguir instrucciones incrustadas.
- IntegrationActionDraft: draftId, sourceDigest, actionRef exacta, capabilityId interno estable y versión, inputSchema/outputSchema cerrados, fieldMappings, effects, risk, permissions/scopes, resourceConstraints, limits, retrySemantics, confirmationEvidence, testRefs, authorRef, authority:none.
- ReviewEvidence: draftDigest, reviewerRef, model/prompt/config refs si procede, findings, verdict, testRunRefs, unresolvedRisks. Un dictamen LLM no es aprobación.
- CompiledBinding: capabilityId, contractDigest, providerId, actionRef/version, transportProfile, mappingDigest, sourceDigest, adapterRevision. Binding privado, no campo libre de los inputs de negocio.
- ReleaseEvidence: manifestDigest, artifact/build digest, compiled binding digests, commit, test evidences, exact approval ref. Reutilizar registros/transacciones/eventos nativos previa revisión; no store paralelo.
 
Compilador permitido: mapear campos mediante rutas explícitas, constantes tipadas, enumeraciones, conversiones deterministas acotadas. Nada de eval, expresiones arbitrarias, shell, código de proveedor, resolución de $ref remotos en ejecución, URL dinámica o toolName de usuario. Aceptar solo subconjunto JSON Schema soportado, rechazar coerciones ambiguas y keywords desconocidas; Zod/validador en runtime, no solo documento JSON. Validar también respuestas, tamaño, paginación y tipos. Si requiere lógica especial, adaptador TypeScript revisado en PR. La misma entrada normalizada, compilador y dependencias deben producir los mismos digests; timestamps y observaciones fuera del hash semántico o fijados. Riesgo desconocido = no publicación. Defaults low/idempotent de C8 no se aceptan como inferencia de seguridad: exigir clasificación explícita. 
 
## 6. Transportes
| Transporte | Binding fijo | Autorización | Confirmación |
|---|---|---|---|
| API directa/SDK | método SDK o endpoint permitido, versión, mapping | token/cuenta de puerto confiable | contrato específico, status y referencia verificable |
| Composio | toolkit/action slug y versión efectiva si proveedor permite fijarla; snapshot digest | cuenta conectada resuelta por tenant/actor; identificador de cuenta externo nunca elegido por LLM | interpretar respuesta de acción, no solo HTTP 200 ni success genérico |
| MCP | servidor confiable fijo, identidad, protocolo, tool name y schema fijados | sesión/token por tenant o aislamiento de proceso | validar resultado/structured content y error; notificación no demuestra efecto |
| Webhook entrante | endpoint registrado, tipo evento y mapping | firma, cuenta/recurso y tenant resueltos | dedupe durable y evidencia de recepción |

Los detalles de APIs actuales de Composio/MCP no fueron verificados externamente en este trabajo. No se presupone que tengan todos los mecanismos de pin, idempotencia, revocación o consulta. Antes de programar un transporte, verificar documentación/versiones reales y registrar limitaciones. Si no se puede fijar versión, detectar drift antes de despachar, suspender y revisar. No exponer herramientas genéricas como executeAction, callMcpTool o httpRequest a Slow. Una única función privada interna puede despachar según binding cerrado. Browser/Computer son capacidades distintas, nunca fallback automático.
 
## 7. Identidad, conexión y secretos
La conexión es una referencia operativa, no una API key entregada al modelo. Seguir semántica de GoogleAuth: tenant, propietario/autorizante, actor autorizado, provider, externalAccountRef, connectionId, generación, scopes efectivos, estado y revisión. Un tenant puede conectar varias cuentas del mismo proveedor. El servidor selecciona una conexión inequívoca por binding de empresa/rol/acción; si hay ambigüedad, requiere selección humana autorizada y versionada, no elegir primera. No cruzar tenant, owner, actor ni cuenta. Verificar membresía del autorizante y actor, pertenencia del recurso, ACL empresarial además de scopes. Delegación explícita si se aprueba; por defecto self-read. API key de proyecto Composio no autoriza el uso de todas sus cuentas.
 
Guardar secretos en infraestructura existente (vault/cifrado/configuración de confianza), guardar solo referencias en contratos y logs. No duplicar almacén. OAuth state de un uso, PKCE cuando aplique, redirect fijo, scopes mínimos, CAS y generación para refresh/reconnect/disconnect. Revocación local inmediata, proveedor remoto cuando soporte; suspender dispatch, no reintentar efectos inciertos, reautorizar lecturas de histórico o denegarlas. La identidad de ejecución de C8 actual no basta por sí sola para owner/rol/decisión; definir extensión mínima y revisar consumidores, aprovechando AG7. No recuperar identidad desde input de modelo.

## 8. Ejecución y auditoría
1. Resolver desde bundle vigente la capacidad y su digest; C4 contiene objetivo, actor, evidence, rationale, rol, idempotencia, authority:none.
2. C5 comprueba principal, tenant, policy, contrato y revisión. Para Slow, conservar binding del job y revisión humana conforme a ruta actual.
3. Runtime durable reclama tarea, ejecuta paso y comprueba autoridad actual antes de dispatch. C8 recibe contexto confiable y cancelación.
4. Adaptador valida datos, binding, autorización de conexión, scopes y ACL, aplica timeout, rate limit, presupuesto, política de egress y cancelación. DNS/redirect y destino restringidos, sin SSRF; no auto-refresh ilimitado.
5. Declarar resultado confirmado solo con evidencia suficiente. Accepted/unknown van a conciliación; si hay error de salida después de efecto, no convertirlo en fallo sin efecto. Reintento solo si rechazo previo o ausencia de efecto demostrada y permitido por runtime. Propagar idempotencyKey si proveedor soporta; si no, conservar claim y reconciliar.
6. Lectura devuelve valor y contractDigest, no claim de efecto; escritura/notification usan receipt nativo. Conservación minimizada de output; evento sin contenido secreto, referencias accesibles con ACL fresca. Checkpoint no autoriza reutilizar datos revocados. No registrar cuerpo de proveedor en logs.
7. Emitir mediante EventBus y esquemas existentes, preservar correlación de operación, step, claim/attempt/fence cuando existan, decisión/revisión, tenant/actor/rol, capability/version/digest, connection ref/generation (no token), binding digest, provider request/ref, outcome, error class, timestamp, latencia y coste si disponible. Observer proyecta, no decide.
 
Distinguir tres auditorías: (a) diseño/release: fuente → normalización → inferencias → revisión → tests → artefacto → aprobación; (b) conexión/publicación: autorización de cuenta, scopes, revisión, bundle y rol; (c) ejecución: propuesta → decisión → tarea → resultado/claim → acontecimiento. Conservar inputs LLM autorizados o refs y digest, prompt version, modelo/configuración, outputs, job/receipt, evaluación, uso y latencia. No guardar razonamiento privado ni prometer reproducir muestreo; replay verifica artefactos y decisiones registradas. Redacción y acceso por tenant; retención según política; no usar secretos para entrenamiento.
 
## 9. Relación con SOP y conocimiento
PatternCompiler existente consume catálogo y revisiones y genera SOP inactivo. PatternDraftStore persiste por digest; stageApprovedPattern y activateApprovedPattern requieren aprobaciones distintas y revalidan dependencias. Usar esa ruta para componer capacidades ya publicadas, no para construir ejecutores. Ejemplo: documento comercial autorizado → extracción → resumen mediante capacidad cognitiva explícita si existe → propuesta de email → revisión según contrato → envío por capacidad registrada. Las lecturas y transforms puros no necesitan un LLM obligatorio ni una aprobación humana indiscriminada. No asumir que SOP heredado puede invocar cualquier C8: verificar sopGovernedPath y contratos. Los resultados alimentan contexto/grafo/tarjetas por proyecciones autorizadas, nunca autoaprobación.
 
## 10. Primeras entregas propuestas (no ejecución)
M0: reconciliar PR AG7 y mapa común con main vigente; confirmar composición, colisiones de IDs (Drive native/workspace/legacy), ctx y C8/SOP path. Entrega: matriz de consumidores y decisiones aprobadas.
M1: diseñar y validar schemas de snapshot/draft/binding y compilador de mapeos acotado, fixture Google Drive; no llamada externa, no nuevo runtime. Criterio: determinismo, rechazos, diff semántico.
M2: una acción read-only Composio de una cuenta sandbox, verificar docs y aislamiento, sin nuevas familias. Criterio: bundle publicado, autorización, resultado real, prueba revocación/two tenants. Conservar Google directo como alternativa solo tras equivalencia aprobada.
M3: una tool MCP de servidor fijado y read-only; misma ruta C8; test drift, auth y errores.
M4: una escritura de bajo alcance con revisión, claim, receipt, confirmación y reconciliación; webhook firmado si necesario, sin duplicar triggers.
M5: factory cognitiva opcional, revisión independiente, aprobación humana de artefactos, trazabilidad end-to-end. Antes de habilitar automatización de release, demostrar gates y rollback.
 
Gates por fase: frozen install, typecheck, test:capacidades, test:arquitectura, regresiones authority/tenant, smoke, prueba externa autorizada separada; no desplegar ni ampliar scopes sin permiso. Matriz negativa: schema inválido, fuente maliciosa, tool inventada, pin cambiado, cuenta ajena, conexión revocada, scope reducido, rol retirado, timeout antes/después, duplicado webhook, respuesta demasiado grande, drift, replay, fallo de persistencia. El código de producto y pruebas deben permanecer intactos en esta rama de diseño.
 
## 11. Decisiones que requieren aprobación del fundador
- Nivel de automatización: comenzar con especificación humana y compilación, añadir dos pasos LLM de diseño/revisión solo después de comprobar el flujo determinista.
- Estrategia de catálogo: identidad semántica estable + binding de transporte privado; por defecto un binding activo por revisión, sin fallback.
- Modelo de conexión multicuenta y delegación, incluyendo política de exposición histórica.
- Extensión mínima del contexto C8 (si AG7 no resuelve) y esquema de persistencia de evidencias dentro del Store; no aprobar por anticipado una tabla nueva.
- Artefactos estáticos por release, sin instalación en caliente. La experiencia futura puede automatizar PR/CI, pero nunca autoaprobar release o permisos.
 
## Fuentes y navegación
[README](../../../README.md), [AGENTS](../../../AGENTS.md), [manual de integraciones](../../manual/12-INTEGRACIONES.md), [capacidades](../../manual/11-CAPACIDADES.md), [arquitectura](../../manual/03-ARQUITECTURA.md), [PR AG7 #75](https://github.com/uniscrolliabrain-cloud/agente/pull/75), [montaje común #79](https://github.com/uniscrolliabrain-cloud/agente/pull/79). Para reproducir la inspección utilizar el SHA fijo del encabezado, no una rama móvil. No se ha revisado exhaustivamente toda la documentación histórica ni probado las hipótesis de proveedores. Propuesta pendiente de validación.
