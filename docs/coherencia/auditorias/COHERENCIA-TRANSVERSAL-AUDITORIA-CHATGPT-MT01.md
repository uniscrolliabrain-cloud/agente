# Auditoría transversal ChatGPT — MT01: contratos, circuitos y riesgos de convergencia

- **Repositorio:** `uniscrolliabrain-cloud/agente`
- **Rama de auditoría:** `audit/chatgpt-coherencia-transversal`
- **Base declarada:** `main` al crear la rama; commit base pendiente de fijar mediante checkout local/Git.
- **Fecha:** 2026-12-28
- **Tipo:** auditoría documental inicial y definición del trazado de código para los siguientes macroturnos.
- **Estado:** parcial; no certifica implementación, ejecución, tests ni despliegue.
- **Cambios de producto/código:** ninguno. Solo este artefacto de auditoría.

## 1. Objetivo y criterio

Evaluar si AgntiaPro preserva una inteligencia/runtime compartidos y actores como perspectivas profesionales, con autoridad separada de la cognición y con memoria recuperable sustentada en evidencia. La documentación oficial confirma que el repo no pretende ser una colección de agentes independientes con permisos propios. Los manuales advierten expresamente que los diagramas y contratos describen responsabilidades y no certifican que todos los conectores estén montados.

## 2. Fuentes oficiales leídas en main

- `README.md`
- `docs/manual/03-ARQUITECTURA.md`
- `docs/manual/07-KERNEL.md`
- `docs/manual/08-RUNTIME.md`
- `docs/manual/09-COGNICION.md`
- `docs/pendientes/CIERRE.md`

Los documentos `docs/pendientes/COHERENCIA-TRANSVERSAL.md` y `COHERENCIA-TRANSVERSAL-AUDITORIA-2.md` no se encontraron en la ruta indicada en main durante esta consulta. No se concluye que no existan en otras ramas o rutas.

## 3. Hallazgos documentales iniciales

### DOC-01 — La arquitectura define fronteras claras, pero el diagrama no es evidencia de integración
**Estado:** CONFIRMED documentalmente  
**Evidencia:** `docs/manual/03-ARQUITECTURA.md` declara que el diagrama es lógico y no certifica que todos los conectores estén montados; separa interacción, cognición, autoridad, ejecución y representación.  
**Riesgo:** auditar solo clases o diagramas puede sobreestimar la integración end-to-end.  
**Siguiente comprobación:** seguir llamadas desde rutas reales de conversación/propuesta hasta gate, task worker, receipt, evento, proyección cognitiva y recuperación Fast; registrar variantes de composición y flags.

### DOC-02 — La autoridad depende de principal, tenant, rol, política y versión exacta
**Estado:** CONFIRMED documentalmente; montaje y cobertura adversa NOT TESTED  
**Evidencia:** `docs/manual/07-KERNEL.md` describe deny-by-default, fail-closed, revalidación ante revocación y vínculo de la decisión con objetivo/revisión. También advierte que los puertos no certifican atomicidad de todos sus montajes.  
**Riesgo:** un contrato bien diseñado puede tener consumidores que omitan contexto o montajes no atómicos.  
**Siguiente comprobación:** enumerar todos los puntos de admisión y dispatch; probar identidad ausente, tenant cruzado, permiso revocado, revisión antigua y concurrencia.

### DOC-03 — El runtime distingue efecto confirmado de ejecución incierta
**Estado:** CONFIRMED documentalmente; comportamiento real por adaptador PARTIAL/NOT TESTED  
**Evidencia:** `docs/manual/08-RUNTIME.md` define checkpoint, lease, fence, CAS y estado incierto, y advierte que ninguno garantiza por sí solo idempotencia externa.  
**Riesgo:** reintento automático de un efecto ya despachado pero no confirmado, o falsa declaración de éxito.  
**Siguiente comprobación:** trazar cada adaptador externo desde dispatch hasta receipt; inspeccionar reconciliación y retry_safe; identificar capacidades que no soportan idempotencia/reconciliación.

### DOC-04 — La cognición tiene cola durable y módulos separados, pero su activación depende de composición
**Estado:** CONFIRMED documentalmente; cobertura de montajes PARTIAL  
**Evidencia:** `docs/manual/09-COGNICION.md` describe runtime V2, sumidero durable, proyecciones, ledger, Fast, cola Slow, memorias, atención, RAG y grafo; advierte que no debe inferirse activación universal de la mera presencia de una clase.  
**Riesgo:** módulos funcionales pueden quedar desactivados por perfil, flags, worker o composición; Event Bus entregado no necesariamente significa procesamiento cognitivo terminado.  
**Siguiente comprobación:** mapear createApp, API worker, cognition worker y composición embebida; verificar flags y consumidores; medir lag, ACK/checkpoint y replay.

### DOC-05 — Existe una diferencia epistemológica importante entre evento, memoria, resultado y efecto
**Estado:** CONFIRMED documentalmente  
**Evidencia:** manuales distinguen propuesta, decisión, ejecución, receipt, evidencia y memoria; FiveMemories se basa en proyecciones versionadas/eventos y no convierte informes de runtime en efectos externos verificados ni SOP ejecutables.  
**Riesgo:** respuestas posteriores podrían afirmar como hecho un plan, una inferencia o una operación sin confirmación.  
**Siguiente comprobación:** rastrear metadatos de origen, categoría epistémica, certeza, revocación, conflicto y vínculos con operationId/receiptId en cada memoria y prompt de Fast.

### DOC-06 — La visión de cierre actual puede entrar en tensión con preservar capacidades latentes
**Estado:** CONFIRMED como tensión documental; decisión vigente debe validarse con el fundador  
**Evidencia:** `docs/pendientes/CIERRE.md` indica congelar el repositorio, cerrar ramas y guardar/retirar componentes, pero también dice conservar grafos, bus y plataforma, y no tocar Agntia Code ni voz/teléfono/vídeo.  
**Riesgo:** auditorías podrían proponer reactivación o eliminación en contra de prioridades actuales, o tratar componentes guardados como integrados.  
**Siguiente comprobación:** construir inventario por pieza: activa, conectada, dormida, legacy, guardada, protegida por tests, retirada; contrastar cada estado con decisión reciente y ruta de composición.

### DOC-07 — La recuperación de backup figura como problema conocido pendiente
**Estado:** CONFIRMED documentalmente; reproducción NOT TESTED  
**Evidencia:** `docs/pendientes/CIERRE.md` marca pendiente hacer copia de DB y comprobar recuperación, y remite a un fallo conocido en el mapa.  
**Riesgo:** no poder reconstruir operación, conocimiento, eventos y memoria tras pérdida/restauración.  
**Siguiente comprobación:** localizar el hallazgo en `docs/mapa/MAPA.md`, identificar procedimientos y datos dependientes; diseñar ensayo local con fixture, nunca producción.

### DOC-08 — La existencia de múltiples workers introduce una frontera operacional que debe auditarse
**Estado:** CONFIRMED documentalmente  
**Evidencia:** `docs/manual/03-ARQUITECTURA.md` distingue API, worker de tareas, worker cognitivo y worker de navegador; workers separados requieren DATABASE_URL y la cognición embebida es explícita.  
**Riesgo:** configuración de despliegue/perfil puede ejecutar solo parte del circuito, generar lag o fallos de disponibilidad.  
**Siguiente comprobación:** comparar entrypoints, env requirements, health/readiness, leases, shutdown, retries y tests de composición; no inspeccionar secretos ni servicios desplegados.

## 4. Riesgos críticos a verificar en código

1. **Efecto externo + receipt:** ventana entre dispatch, efecto y persistencia de evidencia; política de estado unknown.
2. **Bus + consumidor:** diferencia entre publicación durable, entrega, procesamiento, proyección y ACK; recuperación de consumer.
3. **Actor/tenant attribution:** continuidad de identidad en conversación, propuesta, tarea, evento, memoria y recuperación.
4. **Cognición asíncrona:** fallo o lag de Slow/KnowledgePreparation no debe ocultar que la operación ya ocurrió ni convertirlo en falsa memoria.
5. **Composición y flags:** capacidad declarada versus capacidad activa por perfil/worker.
6. **Restauración:** reconstrucción de conocimiento/memoria y consistencia con eventos, receipts y versiones.
7. **Cierre/archivo:** distinguir capacidad activa de patrimonio latente que se conserva sin activación.

## 5. Matriz de certeza

| Afirmación | Estado |
|---|---|
| El diseño separa cognición, autoridad, runtime y representación | Confirmado en documentación |
| Todos los caminos respetan esas fronteras | No demostrado |
| Todos los conectores están montados | No demostrado; manual lo niega como inferencia válida |
| La autorización es atómica en todos los montajes | No demostrado |
| Todos los efectos externos son idempotentes/reconciliables | No demostrado; manual advierte límite |
| Cognición procesa cada evento hasta memoria recuperable | No demostrado |
| Los workers están correctamente desplegados en todos los perfiles | No demostrado |
| La restauración de backup funciona | Documentado como pendiente |
| El inventario de capacidades dormidas está completo | No demostrado |

## 6. Plan de auditoría por macroturnos

- **MT02 — Trazado de identidad y autoridad:** rutas de Fast/Slow, propuestas, gate, PDP, tareas, roles, tenant, revocación.
- **MT03 — Runtime, efectos y receipts:** operación por operación, adaptadores, retry, unknown, reconciliación y cancelación.
- **MT04 — Event Bus y consumers:** persistencia, publication keys, dedupe, delivery ledger, ACK, replay, checkpoint, DLQ.
- **MT05 — Conocimiento empresarial y fichas:** productores, versiones, eventos, proyección, lectura autorizada, contradicción y vigencia.
- **MT06 — Memoria profesional y cognición:** FiveMemories, Slow, KnowledgePreparation, RAG, graph, attribution, certainty, revocation y recuperación Fast.
- **MT07 — Workers, flags y composición:** API, task worker, cognition worker, Computer/browser worker, perfiles, health y degradación.
- **MT08 — Alarmas, tareas programadas y restart:** persistencia, ejecución idempotente, límites de tiempo y reconciliación.
- **MT09 — Capacidad transversal:** correo, Drive, Sheets, WhatsApp, voz/teléfono, Agntia Code, web y otras superficies; clasificación real por estado.
- **MT10 — Backup, restore y recuperación integral:** diseño de ensayo seguro, reconstrucción y aceptación.
- **MT11 — Tests y escenarios end-to-end:** mapa de cobertura, tests faltantes y experimentos locales seguros.
- **MT12 — Matriz final de convergencia:** contradicciones, dependencias, prioridades, criterios de aceptación y plan mínimo sin subsistemas innecesarios.

## 7. Límites de esta entrega

Esta MT01 es una revisión de documentación oficial de main y definición del siguiente trazado. No se han leído exhaustivamente los módulos fuente ni ejecutado tests. Todos los riesgos que exceden el contenido documental permanecen NOT TESTED. No se ha tocado código, configuración, DB, servicios, producción ni secretos. No se ha creado PR ni merge.

## 8. Criterio de aceptación de la auditoría global

La auditoría se considerará completa solo cuando cada flujo crítico tenga:
- origen y consumidor identificados;
- contratos y autoridad verificados;
- persistencia y causalidad trazadas;
- estados de efecto/receipt diferenciados;
- actor y tenant conservados;
- recuperación y replay comprobados;
- evidencia de tests o experimento local;
- límites de integración y flags documentados;
- criterio de aceptación verificable;
- decisión clara de mantener, conectar, reparar, archivar o retirar.
