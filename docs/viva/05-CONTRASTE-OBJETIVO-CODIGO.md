# VIVA 05 — Contraste objetivo/código
Baseline ffb10b943a9550a483124969f861d2347ffea944. Fuentes reabiertas 01-VISION-CONCEPTUAL y 04-INFORME-AUDITORIA-INDEPENDIENTE. Decisión founder: identidad existente Google/GitHub y cuentas empresariales compartiendo correo confirmado privadamente; no publicar correo ni secretos. Configuración comercial histórica excluida. No asumir acceso a cuentas ni consentimientos.
## Nuevas comprobaciones estáticas
oauth-login.ts 1–140, 240–410: Google exige email_verified true; GitHub selecciona primary verified o verified; ambos getByEmail normalizado, reutilizan usuario activo; creación authProviderId provider:email, no subject; binding ACME específico GitHub; state consumido atómicamente y cookie. users.ts 1–170: UUID persistente, lookup por email, índice authProviderId, un campo singular. Mismo email verificado normalmente resuelve mismo usuario existente; no certifica DB real ni unicidad bajo callbacks simultáneos de proveedores diferentes. No migrar identidad automáticamente. google-auth.ts 1–140: conexión operativa separada, scopes, authorizer, tenant, generación, cifrado y membership; no copiar tokens entre tenants. auth-routes.ts 1–140: sesión durable y afterLogin fail-soft. index.ts 1–100: confirma guard RLS fail-closed si MULTI_TENANT_SHARED=true; corrige riesgo R02 de informe 04 respecto al entrypoint normal, no prueba despliegue ni todas tablas. Bootstrap personas usa registry nuevo y tenants default/_example antes de createApp; investigar si registro llega al runtime. Worker cognitivo embebido opt-in. engine/workspaces/index.ts: registry, dispatcher, bridge y default views. SidebarV2.tsx 1–140: AppView 16 variantes, flags demo y legacy; no equivale a 18 workspaces.
## Delta por campaña
| Rama | Conservar | Delta objetivo | Evidencia de aceptación |
|---|---|---|---|
| 01 | baseline, protocolos | ownership, ledger y worktree verificable | refs, árbol, gates reproducibles |
| 02 | hooks y métricas | correlación y cobertura de señales reales, exportadores | traza real, pérdidas explícitas, no secretos |
| 03 | PromptRegistry, journal, snapshots, ledger | lectura causal autorizada de turno y huecos | expediente con revisiones y receipts |
| 04 | clientes LLM y política de egress | contrato Observer independiente, corpus y chat privado | respuesta con referencias, denegación de mutación |
| 05 | PersonaRegistry, Team UI | roster reconciliado, contexto Fast y gestión efectiva | agente seleccionado y capacidades persistentes |
| 06 | OAuth, UserService, TenantService, scoped store | preflight identidad existente, compilación repetible, membership owner | mismo UUID por ambos logins, aislamiento y persistencia |
| 07 | OntologyBundle y registry | instancias empresariales y competencias versionadas | referencias válidas, declaración distinta de autorización |
| 08 | bus, kernel, graph, memories, projector | propagación observable y reconciliación | cambio autorizado visible en consumidores sin fuga |
| 09 | SOPExecutor, skills y schemas | catálogo nuevo ligado a capacidades compiladas | ejecución, denegación, idempotencia |
| 10 | CyberSdkBridge y proyección | verificar versión, servicio y permisos; conectar APIs elegidas | recorrido gobernado y receipts |
| 11 | componentes y ViewEnvelope | clon live separado, inventario exacto 18 y wiring incremental | datos reales, estados error/empty/denied, paridad UX |
| 12 | web y auth | traslado mismo clon y certificación | recorrido owner, regresión, rollback |
## Dependencias y criterios
02/03 alimentan 04; 05 y 06 coordinan identidades; 07 depende de empresa y roles; 08 verifica propagación antes de 09/10; 11 empieza en paralelo y consume incrementos; 12 después. No decidir orden de merge todavía. Prioridad crítica: verificar identidad, scope y RLS real antes de escrituras; política de acceso/egress antes de Observer; lista 18 antes de wiring definitivo; roster antes de instanciar agentes; proveedor antes de efectos. La identidad del owner no concede permisos bancarios ni de terceros. Preflight debe ser lectura, si hay duplicados o conflicto ACME detener y reportar, no fusionar ni reasignar automáticamente. No usar seed default.
## Pendientes para 06
Consumidores transitivos y composición createApp, catálogo exacto 18, roster completo, paridad SDK, configuración live y pruebas. G1 no certificado. No bloquear documentación de diseño por falta de acceso live; sí bloquear ejecución afectada. No tocar main, no provisionar, no desplegar. No crear nuevos contratos si existe equivalente. Este documento define deltas, no patchsets ejecutables.
