# VIVA — Macroturno 02: distribución conceptual de las doce campañas

Fuente: 01-VISION-CONCEPTUAL.md, blob 0bdebf6211e670c686ce97892cdcfd3b61210cca. Baseline común ffb10b943a9550a483124969f861d2347ffea944. Documento conceptual, no especificación técnica ni autorización de implementación.

## Campañas

### VIVA01 — Coordinación y conservación
Rama: `viva/01-baseline`.
- Objetivo: Fijar baseline común, alcance y coordinación de las doce ramas; distinguir evidencia histórica de certificación actual.
- Entregables conceptuales: Inventario de dependencias y consumidores, ledger reconciliado, registro de candidatos legacy sin borrado, reglas de integración.
- Gate de resultado objetivo: Ninguna campaña modifica contratos compartidos unilateralmente; baseline y evidencias trazables.
- Frontera: No rediseñar core ni decidir sustituciones antes del contraste.
- Dependencias y coordinación: Todas
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA02 — Instrumentación viva
Rama: `viva/02-observability`.
- Objetivo: Observar funcionamiento real de core, kernel, runtime, bus, cognición y middleware; Grafana, Sentry y OTel complementarios.
- Entregables conceptuales: Señales de salud, errores, latencia, pérdidas de telemetría, alertas y correlación; distinguir ausencia de datos de cero.
- Gate de resultado objetivo: Una interacción real produce señales correlacionables sin alterar autoridad ni ejecución; secretos y payloads sensibles no salen en etiquetas.
- Frontera: No sustituir expediente cognitivo ni crear autoridad operativa.
- Dependencias y coordinación: 01; alimenta 03,04,08,10,11,12
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA03 — Expediente cognitivo
Rama: `viva/03-cognitive-evidence`.
- Objetivo: Reconstruir qué ocurrió en un turno desde prompt usuario hasta resultado y view.
- Entregables conceptuales: Prompt compuesto, respuesta Fast, propuesta Slow, JEV, snapshots, atención, cards, decisiones, eventos, grafo, memorias, receipts y procedencia.
- Gate de resultado objetivo: Una consulta autorizada reconstruye causalidad y distingue hechos, inferencias y huecos; no inventa razonamiento privado.
- Frontera: No duplicar almacenes sin evidencia ni exportar prompts a métricas públicas.
- Dependencias y coordinación: 01,02; alimenta 04,08,11
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA04 — Gemini interlocutor independiente
Rama: `viva/04-slow-observer`.
- Objetivo: Tercera API, segunda instancia Slow, con conocimiento arquitectónico equivalente y contrato propio de observación y chat directo con fundador.
- Entregables conceptuales: App privada independiente, monitorización y diagnóstico sobre evidencias, sesiones separadas, acceso autorizado; adaptación de prompt/corpus al proveedor.
- Gate de resultado objetivo: El fundador pregunta por un turno y obtiene explicación contrastable; Observer no autoriza ni ejecuta ni contamina memoria empresarial automáticamente.
- Frontera: No convertirlo en modo de LAIA ni asumir portabilidad de fine tuning; hosting pendiente.
- Dependencias y coordinación: 02,03; acompaña 05–12
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA05 — Agentes canónicos y Equipo
Rama: `viva/05-fast-agents`.
- Objetivo: Reconciliar agentes de landing, workspaces, Equipo y dataset; consolidar identidades conversacionales y espacio individual.
- Entregables conceptuales: Inventario canónico, responsabilidades, contexto Fast y gestión de capacidades por agente; perfiles y permisos efectivos.
- Gate de resultado objetivo: Cada agente identificado tiene espacio propio en Equipo y conversación contextual; representación coherente con registro real.
- Frontera: No inventar roster ni doce runtimes autónomos ni exigir pantallas nuevas por agente.
- Dependencias y coordinación: 01; coordina 06,07,08,11
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA06 — Owner y empresa real
Rama: `viva/06-owner-compiler`.
- Objetivo: Convertir Agntia Demo en cliente multi-tenant persistente vinculado a identidad autenticada Uniscroll/Abrain.
- Entregables conceptuales: Especificación empresarial compilable, membership, actores y registros con procedencia; fixture separada; compilación repetible.
- Gate de resultado objetivo: Owner autenticado recupera empresa persistente; repetición no duplica; accesos cruzados denegados; datos sintéticos no se presentan como hechos.
- Frontera: No hardcodear excepción ni provisionar correo no confirmado ni activar efectos sobre contactos ficticios.
- Dependencias y coordinación: 01; coordina 05,07; alimenta 08,11
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA07 — Ontologías y competencias
Rama: `viva/07-domains`.
- Objetivo: Compilar ontologías, dominios, metacapacidades y capacidades efectivas de empresa.
- Entregables conceptuales: Vocabulario, relaciones, responsabilidades, competencias, versiones y permisos coherentes con contratos existentes.
- Gate de resultado objetivo: Empresa y agentes reconocen competencias efectivas; referencias válidas y disponibilidad diferenciada de declaración.
- Frontera: No imponer taxonomía nueva sin contrastar código ni definir SOPs antes de base empresarial.
- Dependencias y coordinación: 05,06; alimenta 08,09,11
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA08 — Instanciación y propagación
Rama: `viva/08-propagation`.
- Objetivo: Verificar que empresa compilada y equipo se proyectan por todo el circuito cognitivo y operativo.
- Entregables conceptuales: Relaciones, tarjetas, eventos, grafo multicapa, memorias, snapshots, atención, contexto Fast/Slow y permisos.
- Gate de resultado objetivo: Cambios autorizados producen efectos trazables y aislados; Observer explica evidencia; no hay propagación silenciosa a otro tenant.
- Frontera: No rediseñar física cognitiva sin datos ni conceder autoridad a LLM.
- Dependencias y coordinación: 02,03,05,06,07; alimenta 09,11
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA09 — Procedimientos y frameworks
Rama: `viva/09-sop-factory`.
- Objetivo: Definir SOPs, pipelines, skills, boilerplates y frameworks asociados a capacidades empresariales ya compiladas.
- Entregables conceptuales: Procedimientos versionados y gobernados, composición y ejecución mediante runtime existente, aprobaciones y resultados.
- Gate de resultado objetivo: Procedimiento autorizado ejecuta y registra resultado; rechazo y fallo se distinguen; reintentos no duplican efectos.
- Frontera: No crear segundo runtime ni confundir plantilla con ejecución real.
- Dependencias y coordinación: 07,08; alimenta 10,11
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA10 — APIs y middlewares
Rama: `viva/10-verticals`.
- Objetivo: Conectar herramientas seleccionadas tras base empresarial; verificar ciberseguridad instalada y su paridad.
- Entregables conceptuales: Integraciones con identidad, permisos, evidencias y disponibilidad; primeros recorridos completos; Google/WhatsApp candidatos.
- Gate de resultado objetivo: Al menos recorrido seleccionado verificable bajo gobierno; proveedor no disponible se declara; efectos externos autorizados.
- Frontera: No activar todos los proveedores ni asumir paquete instalado equivale a servicio operativo.
- Dependencias y coordinación: 02,08,09; alimenta 11,12
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA11 — Clon y wiring paralelo
Rama: `viva/11-served-views`.
- Objetivo: Clonar los 18 workspaces existentes en apps/ui-lab y conectar progresivamente a backend real preservando UX.
- Entregables conceptuales: Clon separado de fixture original, mismos componentes cuando proceda, proyecciones autorizadas y estados reales; Equipo conectado.
- Gate de resultado objetivo: Cada superficie conectada muestra procedencia y estado efectivo; no fallback sintético silencioso; trazabilidad fuente a impresión.
- Frontera: No ampliar a otros conjuntos de 18 ni rediseñar landing; lista exacta pendiente de auditoría.
- Dependencias y coordinación: 01 desde inicio; integra entregas 02–10; alimenta 12
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

### VIVA12 — Traslado a web y certificación
Rama: `viva/12-dogfooding`.
- Objetivo: Trasladar el mismo conjunto de 18 workspaces a apps/web y preparar despliegue real AgntiaPro.com.
- Entregables conceptuales: Paridad visual y funcional, integración, persistencia, aislamiento, rollback y recorrido del owner real.
- Gate de resultado objetivo: Owner utiliza empresa y agentes con datos reales; observabilidad independiente explica recorrido; despliegue solo aprobado.
- Frontera: No crear producto paralelo ni publicar secretos ni declarar producción certificada sin pruebas.
- Dependencias y coordinación: 01–11
- Fases conceptuales: identificar estado y entradas; consolidar alcance y relaciones; materializar resultado tras diseño aprobado; verificar evidencia y entregar a consumidores. No son patchsets ni gates ejecutables todavía.

## Paralelismo y fronteras
01 coordina todas. 02–04 constituyen instrumentación y observación independiente; 05–08 constituyen empresa y propagación; 09–10 operación posterior a la base compilada. 11 arranca en paralelo desde el inicio de implementación autorizada, consume incrementos del backend y no obliga a esperar al cierre de todas las ramas. 12 traslada el clon conectado a web posteriormente. Dependencias son de resultados, no bloqueo de investigación ni orden de merge definitivo. 05 define identidades y espacios; 06 provisiona empresa e identidad owner; 07 define semántica y competencias; 08 verifica instanciación y propagación; 11 conecta proyecciones sin apropiarse de autoridad backend. 02 señales operativas, 03 expediente, 04 interpretación y conversación; no duplicar sus responsabilidades. 09 procedimientos, 10 adaptadores y recorridos. 11 laboratorio, 12 producción.
## Gates comunes conceptuales
G0 baseline y aislamiento del trabajo; G1 auditoría respaldada por evidencia; G2 diseño aprobado y fronteras compatibles; G3 pruebas focales y regresión; G4 integración, aislamiento y propagación; G5 aceptación, rollback y reporte. Los comandos, umbrales, archivos y ownership de escritura se fijarán en macroturno 06, no ahora.
## Secuencia de ocho macroturnos
01 visión (publicada); 02 distribución conceptual (este documento); 03 auditoría exhaustiva; 04 informe independiente; 05 contraste objetivo/código; 06 diseño técnico; 07 implementación; 08 integración y certificación. No confundir las doce ramas con los ocho macroturnos. No borrar ni renombrar legacy. No modificar main ni desplegar sin autorización. No inventar roster, lista de 18, correo exacto ni proveedor definitivo. Worktree físico pendiente; no se han ejecutado pruebas ni cambiado código funcional.
