# CORE12 — Replanificación operativa R2 (vigente)
Orden del fundador: priorizar implementación de código en macroturnos; pruebas y certificación después, por orquestador. Esta instrucción prevalece sobre planes MT02+ anteriores. MT01 se conserva como evidencia. Corte de lectura: ocho informes AG01/02/03/05/07/08/10/11 accesibles; AG04/06/09/12 devolvieron 404. Auditoría externa aportada por fundador coincide. No confundir 404 con ausencia de trabajo.
Base original 7103b8f5; main observado d8659c3cd0d0c800886275e3ad367275f5cf8e24; seis commits nuevos de observabilidad (db.ts, cognition runtime/storage, index y UI observabilidad, entre otros), preservar. Rama común de recepción: campaign/core12-entrega, creada desde este main. Rama central campaign/core12-convergencia es control documental. 
## Regla nueva
Cada S autoriza un MT de implementación. No más MT exclusivos de auditoría, test o certificación. Lectura/reconciliación mínima necesaria dentro del MT, luego código efectivo y commit. Si MT01 todavía no existe, cerrar informe breve primero y avanzar a código en ese mismo turno con autorización S; no saltarse invariantes. No exigir esperar los 12 informes para cambios independientes. Bloquear únicamente frontera compartida sin contrato fijado. No ejecutar suites, typecheck, E2E, proveedores ni certificar durante MT de agente; preservar pruebas existentes sin deshabilitarlas. Casos de regresión propuestos en ficha; orquestador implementa/ejecuta tests y certifica sobre conjunto. No falsificar PASS. Los gates de seguridad siguen intactos. Si CI automático corre, no afirmar certificación ni usarlo como sustituto de integración.
## Plan por agente
### AG01
Rama: campaign/core12-ag01-c8-registro
MT02: implementar y congelar inmediatamente la interfaz común del instalador, contexto de puertos confiables mínimos, validación de pins y composición compartida; comprobar retorno de IDs contra registro/ejecutores. Publicar commit y ficha para AG02 antes de que este conecte entradas. MT03: completar protección de colisiones, fallos de arranque y distinción native/external; no prometer rollback de recursos sin soporte. Integrar entrada de cyber solo si AG02 delega expresamente. Entregar código de bootstrap, no fixtures ni suites.
Dependencias: AG02 posee adaptadores y entradas; AG03 revisa autoridad de puertos; AG05 ámbito. R01-01/03/06/07 prioritarios.

### AG02
Rama: campaign/core12-ag02-c8-verticales
MT02: recuperar e implementar adaptadores/artefactos Cyber, IAMotion, WebStudio, Clientes y Marca; contrastar #87 y PR previos con main; conectar entradas solo tras contrato AG01. MT03: recuperar Vídeo, Google native, Marketing, Redes y Ventas, con puertos de host autorizados; escoger operaciones útiles sin efectos externos para primer montaje. MT04: completar lockfile único, Dockerfile, pins reproducibles, registro diez verticales y compatibilidad de arranque. Si una vertical carece de artefacto legítimo, dejar bloqueo explícito y no fabricar un instalador. Entrega por lotes de commits. No ejecutar proveedores ni pruebas.
Dependencias: AG01 congela interfaz en MT02; AG02 dueño único de package.json/lockfile/vendor/entradas C8, coordinar Dockerfile. AG03 binding; AG10 patrimonio. Fuente AG02 MT01 incluye ramas marca/vídeo/marketing.

### AG03
Rama: campaign/core12-ag03-autoridad-efectos
MT02: implementar binding de revisión a proveedor/cuenta/conexión/generación resuelto por puerto confiable al crear review, digest y persistencia exactos; mantener revisión antigua fail-closed y renovación. Definir contrato lectura/listado revisión para AG11 en primer commit. MT03: completar release/dispatch, verificación vigente y revocación; reutilizar ActionService cuando corresponda, resolver cuenta multiproveedor con AG02 y no relajar runner. Entregar código y especificación de casos pendientes, no ejecutar tests.
Dependencias: AG07 necesita binding y semántica de pasos con aprobación; AG11 necesita revisión exacta y rutas; AG08 necesita puerto de aprobación por propósito. No compartir generaciones falsas.

### AG04
Rama: campaign/core12-ag04-bus-resultados
Si falta MT01, terminarlo brevemente en primera parte del próximo MT y pasar a implementación independiente en ese mismo MT, dejando informe. MT02: inspeccionar semántica real de emit/ACK y corregir publishOutcome con identidad estable de transición, dedupe y verificación de ACK durable si defecto se confirma. MT03: conectar mantenimiento/reconciliación y consumidores necesarios, preservar estados accepted/unknown, sin reenvío de efectos. Entregar código y contrato de eventos.
Dependencias: AG03 receipt/outcome, AG06 proyecciones, AG11 representación. No asumir duplicación si bus ya garantiza equivalencia.

### AG05
Rama: campaign/core12-ag05-rls-cognition
MT02: implementar separación migrador/runtime y preparación de storage por perfil confiable, corregir conexión de prepareCognitionStorage y puertos de identidad si discrepancia se confirma; preservar trabajo concurrente db.ts/storage.ts. MT03: corregir alcance físico en consumidores concretos, actor/tenant y revocación; preparar configuración/DDL de fixture sin ejecutarla. Mantener barrera shared hasta certificación final y autorización. Entregar código y matriz de roles/grants/consumidores.
Dependencias: AG06 runtime y AG09 empresa; AG03 autoridad; AG10 Computer. No conceder acceso global a membership; no activar tenants.

### AG06
Rama: campaign/core12-ag06-laia-jev
Si MT01 falta, terminarlo de forma acotada y comenzar código en mismo MT. MT02: implementar cierre de wiring Fast→recibo→observación Slow→JEV, política y consentimiento, catálogo por rol; conservar cambios observabilidad concurrentes runtime.ts/storage.ts. MT03: completar entrega de contexto/memoria, recuperación de egress, revocación y fallback según evidencia; preparar configuración no productiva sin activar cuentas/tenants. Entregar código y contrato a AG11/12.
Dependencias: AG05 posee persistencia/RLS; AG04 eventos; AG03 autoridad. No inferencia real ni pruebas ahora.

### AG07
Rama: campaign/core12-ag07-sop-procedure
MT02: implementar ruta compositiva para IDs de capacidades soportadas con validación de contrato y ejecutor real; preservar enum/legacy donde sea necesario y usar runner compartido, sin abrir allowlist indiscriminada. MT03: alinear checkpoint/recibos/opcionalidad y pasos diferidos; integrar aprobación exacta con AG03 solo cuando exista contrato; conservar denegación si no. Entregar código y matriz efectiva de compatibilidad a AG08/09/12.
Dependencias: AG01/02 capacidades, AG03 aprobación, AG04 outcome, AG08 patrones. No motor paralelo.

### AG08
Rama: campaign/core12-ag08-pattern-publication
MT02: implementar puertos explícitos de persistencia física SOP owner vs tenant publication y conectar preparación/draft a servicio existente; preservar transacción y scope. MT03: conectar stage/activate/reconcile con aprobación por propósito/digest y journal verificable; revisión/inactivo y protección CRUD sin sobrescribir evidencia. No activar patrones por aprendizaje; no inventar versionado paralelo. Entregar código y contratos, no suites.
Dependencias: AG03 aprobación, AG04 journal, AG05 store, AG07 compatibilidad, AG09 publicación. R08-01/02/03/04 prioritarios.

### AG09
Rama: campaign/core12-ag09-empresa-c9
Si MT01 falta, terminarlo brevemente y empezar código independiente en mismo MT. MT02: implementar conexiones faltantes de compilación/publicación C9, validar scope y bundle exacto; recuperar normalización histórica selectiva solo si compatible. MT03: cerrar disponibilidad efectiva de catálogo y revisiones con AG01/02/05/08, conexión a superficies con AG11. No importar cuatro empresas reales ni activar tenants. Entregar código y fixtures de datos mínimos solo si son necesarios para composición, no pruebas.
Dependencias: AG10 ofrece 7649a8bf/53bab5c2; AG05 físico; AG11 UI. No confundir carpeta con tenant ni publicación con grant.

### AG10
Rama: campaign/core12-ag10-arqueologia-p03
MT02: recuperar directamente endurecimiento Computer de scope/identidad R10-01 si no existe equivalente, con cambios mínimos en computer.ts, preservar modo legacy explícito autorizado; enviar a dueños referencias exactas de normalización C9, operations UI y goal-proposals. MT03: recuperar solo exclusivos operativos no solapados de P03 (Computer/Code/voz/adjuntos si alcanzables y pertinentes); comprobar consumidores al editar y dejar disposición de cada parche. No hacer otra arqueología masiva ni merge histórico. No introducir autonomía extra.
Dependencias: AG03/05 coordinan Computer; AG09 normalización; AG11 superficies; AG07 goal-proposals solo si imprescindible. Si equivalente, no duplicar; entregar otros exclusivos demostrables.

### AG11
Rama: campaign/core12-ag11-superficies
MT02: implementar guard tenant/no-store/session para /api/operations y cliente gobernado recuperando P03 selectivo, corregir labels desconocido/outcome_unknown. MT03: conectar bandeja/revisión exacta, tareas/resultado y reconciliación sobre UI existente con contrato AG03/04/06; mantener ActionProposal legacy separado y no presentar éxito prematuro. Preservar UX #85 y observabilidad concurrente. Entregar código, no rediseño ni E2E.
Dependencias: AG03 productor de API/revisión, AG04 outcome, AG06 recibo, AG09 estado empresa. R11-01/02/04 y R10-05.

### AG12
Rama: campaign/core12-ag12-certificacion-e2e
Si falta MT01, terminarlo de forma acotada. MT02: implementar código de ensamblaje/composición transversal que falte fuera de ownership, p. ej. verificación de identidad de perfiles API/worker y wiring de contratos compartidos, únicamente si se constata hueco y dueños delegan. Preparar entrypoint/harness reutilizable para ejecución posterior, sin ejecutar tests ni certificaciones. MT03: implementar adaptadores de integración residuales explícitamente delegados; elaborar mapa de commits y casos adversos para orquestador. No convertir este carril en una segunda integración ni tocar contratos ajenos. Si no hay hueco de producción, entregar tooling ejecutable de ensamblaje/fixtures como código, no un informe solamente.
Dependencias: Participación continua: revisar fichas de contratos y dependencias, sin bloquear trabajos independientes; orquestador conserva merge, tests y certificación. No inventar cambios por cumplir cuota.

## Entrega
Al terminar cada MT commit código en rama propia y ficha docs/campaigns/core12/handoff/AGxx/MTxx.md: SHA base y commits funcionales exactos, archivos, contratos antes/después, consumidores, dependencias, riesgos, casos de prueba pendientes, estado NOT_RUN. Al completar últimos MT abrir un PR desde rama propia hacia campaign/core12-entrega (no main), un PR por agente; si ya existe, actualizarlo mediante nuevos commits. PR en borrador o abierto, sin automerge; no merge por agente. No copiar MISSION.md sobre otro. Orquestador recoge commits funcionales y fichas de rutas únicas, resuelve conflictos y fusiona selectivamente. No enviar secretos ni producción. No afirmar que PR abierto es código integrado.
## Cierre central posterior
Reconciliar doce entregas y main concurrente, resolver conflictos por ownership, construir SHA candidato, añadir regresiones, typecheck/build/pruebas focales y adversas, PG17/fixtures y gates; pruebas reales solo con autorización. Corregir en rama común, repetir gates en SHA exacto. Certificar C01–C08 y estado de cada vertical, GO/NO-GO explícito. Solo orquestador lleva a main tras certificación y autorización del fundador.
