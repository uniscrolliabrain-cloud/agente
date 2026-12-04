# M06/08 — Wiring transversal y circulación de datos
Base 6b681186c5ac2dc9a71f797a61ef35db94bfd20b. Rigen README, M01–05 y diferencial FRACTAL entrante. Refinamiento A20–26/A30–31/A37, no backlog DATA paralelo. Objetivo: conectar realidad empresarial, capacidades, conocimiento y representación sin duplicar infraestructura.

## Decisión de composición
El origen (humano, API, MCP, SDK, hijo, documento) no determina una nueva arquitectura. Identificar productor, contrato nativo, transformación, fuente de verdad, consumidores, autorización y evidencia pertinente. Una lectura convencional autorizada no requiere LLM, evento ni memoria. Un comando convencional con efecto sigue gobierno aplicable; no bypass por no usar chat. Slow propone, kernel valida y autoriza, runtime ejecuta, Fast comunica. Los agentes tienen capacidades y SOPs en plano profesional.

## Matriz de circulación objetivo
| Información | Entrada/transformación | Fuente y consumidores | Evidencia y límites |
|---|---|---|---|
| Empresa, organización, personas | compilación, revisión, cambios autorizados | bundle/publicación, User/membership y persona nativos; equipo, Perfil, contexto | revisión, vigencia, aislamiento; profesión no permiso |
| Capacidades y SOPs | publicación de catálogo, asignación, programación | registry/bundle, PatternCompiler, SOPExecutor; Programación, Inteligencia, Slow | versión, digest, activación; no ejecutar candidato |
| Mensajes | canal/webhook o turno humano, normalización y dedupe | hilo/mensaje nativo; chat, Hoy, contexto | identidad fuente, correlación, recepción distinta de envío |
| Clientes y ventas | entrada humana/API/hijo, validación y dedupe | entidad CRM nativa; ficha, tareas, métricas | sourceId, revisión, fecha efectiva; no duplicar por agente |
| Facturas y movimientos | documento/proveedor, cálculo, conciliación | registro económico nativo; finanzas, gestoría, dirección | moneda, importe exacto, estado y fuente; previsión distinta de saldo |
| Trabajo humano | tarea, aportación y revisión | tarea/documento nativos; Hoy, proyecto, continuación SOP | autor humano y evidencia, no handler ficticio |
| Artefactos | runtime invoca hijo, valida salida | almacenamiento/documento nativo; proyecto, chat, documentos | referencia, formato, versión, acceso; no binarios en bus |
| Ejecución | plan autorizado, dispatch, resultado | claims/receipts/estado durable; Hoy, aprobaciones, Observer | resultado explícito, correlación, reconciliación |
| Conocimiento | corpus autorizado, hechos pertinentes, propuestas cognitivas | RAG, grafo, memorias y cards existentes; contexto Fast/Slow, Inteligencia | fuente/revisión/estado epistémico; no inferencia como hecho |
| Métricas | consulta agregada de fuente o eventos retenidos | consulta/proyección existente; dirección, Observabilidad | periodo, zona, denominador, cobertura; no contar eventos como tareas |
| Universo | dossier editorial y assets | manifest/representación; Universo, avatar | narrativa explícita, no evento real |
Cada fila es familia de circulación, no tabla nueva. M07 fija consumidores concretos de apps/web.

## Circuitos
Lectura: UI → ruta autenticada → servicio/query autorizado → fuente → proyección → UI. WorkspaceDispatcher.dispatchQuery resuelve handler y devuelve empty si falta: distinguir ausencia de handler de ausencia real de filas en consumidor pertinente. No alterar contrato global sin comprobar usos.
Comando: UI o Slow → intención/plan tipado → autoridad efectiva → runtime/servicio gobernado → operación → persistencia/receipt → consumidores. WorkspaceDispatcher.dispatchCommand llama handler directamente; revisar montaje y política antes de conectar comandos con efecto, no afirmar bypass a partir de clase aislada.
Asíncrono: trabajo durable, referencia de job proveedor, estado pendiente, resultado posterior autenticado, reconciliación, actualización. Reusar colas/claims existentes; no scheduler por hijo.
Cognitivo: evento pertinente → proyección validada → grafo/memoria/card cuando corresponda → contexto preparado → Fast/Slow. No duplicar registros de negocio ni convertir todos los eventos en conocimiento. CognitionBusinessRead.run es seam interno opt-in limitado a read_workspace, owner self, PDP y receipt; no generalizar como API de todas las lecturas.
Representación: query autorizada → ViewEnvelope cuando aplique → consumidor existente. adaptWorkspaceView conserva forbidden null, empty sin filas, stale true sin timestamp observado, canAct vacío. No usar fecha de render como frescura ni acciones inventadas; completar proyecciones específicas donde UX lo requiera.

## Resultado y temporalidad
Preservar execution/outcome.ts: rejected_before_dispatch, failed_without_effect, accepted, confirmed, unknown. Solo ausencia positiva de efecto permite considerar retry seguro según política; accepted/unknown requieren reconciliación. Resultado local validado no implica entrega externa. Correlacionar identidad nativa, operación y receipt; no imponer un identificador global nuevo. Separar fecha efectiva, registro, vigencia, corte de consulta y generación de vista. Reloj lógico/cursor según contrato. Handoff FRACTAL 87 categorías/278 campos es matriz de cobertura, no schema universal; 14 mapeos potenciales del lector en snapshot citado no porcentaje de producto. Distinguir vacío, desconocido, no aplicable, obsoleto, parcial, incierto y no autorizado sin filtrar existencia protegida.

## Conexiones y decisiones focales
- capabilities/registry.ts: capabilityScopeMode y dispatchCapabilityProvider unifican selección; preservar published/tenant/legacy y fresh bundle/version/digest. Confirmar montaje app.ts y VIVA vigente antes de cambios.
- execution/capability-runner.ts, sop-executor.ts y tool-executors.ts: preservar camino de ejecución y claims, conectar operaciones CHILD sin ruta alternativa. Evidencia histórica M07, no lectura nueva completa.
- events/operational-facts.ts: readOperationalFacts agrega system-events retenidos por tenant y periodo [from,until), zona explícita; caller autoriza métricas tenant. readExecutionFacts agrupa taskId/executionId/correlationId, sopId y tipo. No interpretar agrupación como número de trabajos únicos ni cobertura total.
- events/bus.ts, cognition/v2/storage.ts, projector.ts, runtime-outcome.ts, memory.ts, graph.ts, attention.ts: reutilizar mecanismos existentes según evidencia M02; confirmar productores y consumidores al implementar. No nuevo bus ni memoria.
- views/workspace-adapter.ts y workspaces/dispatcher.ts: preservar contratos, completar fuentes y proyecciones según necesidad; verificar autorización aguas arriba y handlers.
- FRACTAL handoff: integrar temporalidad en SEM05, fuentes en SEM03/KNOW03, identidad compartida en A24/A37 y fixtures en A38–39. No crear DATA/VIEW/INT paralelos.

## Refinamientos de implementación W01–10 (etiquetas de trazabilidad, no nuevos patchsets acumulativos)
W01→ORG01/05/09, SEM08: publicación empresarial a registros, cache y contexto; prueba revisión revocada no servida.
W02→SEM03/05: fuentes empresariales y temporalidad; prueba mismo hecho en dos vistas, corte consistente, moneda y periodo.
W03→OPS01/04, CHILD07: descubrimiento y dispatch compatibles; prueba versión obsoleta/ID desconocido no ejecutan.
W04→OPS09/10: comandos humanos/canales y espera; prueba dedupe y reanudación única, autoridad conservada.
W05→OPS11/12/13: resultados de operaciones e hijos a fuentes nativas; prueba artefacto/registro válido y fallo no éxito.
W06→A23/24, OPS02: outcome y reconciliación; prueba timeout tras dispatch no repite efecto, accepted no confirmed.
W07→A25, KNOW05/07: eventos pertinentes y contexto; prueba replay sin duplicar memoria, fuente revocada excluida.
W08→A22/37, SEM10: queries y proyecciones autorizadas; prueba empty vs unavailable, sin LLM/evento obligatorio.
W09→A24/39: métricas y Observer; prueba denominador, zona, periodo y correlación; no telemetría privada.
W10→A38–40: fixtures transversales de atención, comercial, finanzas, producción y trabajo humano; prueba consistencia de resultados y aislamiento. No simulación masiva.
M08 absorbe estos refinamientos en unidades previas y fija archivos, símbolos, dependencias y gates; no sumar diez módulos.

## Ejemplo de aceptación
Marcos recibe encargo audiovisual; humano aporta medios; Slow propone; kernel autoriza; runtime invoca hijo, recibe referencia de artefacto validado y conserva estado. Documentos muestra archivo, proyecto muestra entregable, Hoy muestra tarea y Fast comunica resultado. LAIA puede resumirlo y Antonio consultar coste si existe dato autorizado. Si el proveedor solo acepta job, no afirmar vídeo terminado. Si no hay coste, no inventar cero. El mismo patrón se aplica a factura, ticket y formación, con fuentes específicas.

## Límites
Leídos en base indicada README AGNTES, handoff FRACTAL, informes M02/M07/M11 y diseño M05; código completo dispatcher.ts, registry.ts, workspace-adapter.ts, operational-facts.ts, business-read.ts y outcome.ts. HEAD AGNTES avanzó desde M05 por cambios concurrentes; se conserva handoff entrante. No se verificó HEAD VIVA actual ni montaje completo de app.ts, ni se ejecutaron tests. Matriz y refinamientos son diseño, no wiring implementado. No código funcional ni despliegue. M07 concreta representación.
