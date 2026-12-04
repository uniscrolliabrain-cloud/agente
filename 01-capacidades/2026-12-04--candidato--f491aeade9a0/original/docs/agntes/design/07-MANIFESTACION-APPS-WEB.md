# M07/08 — Manifestación empresarial en apps/web
Base e70c628af7fd71c3e59711b4e094088b2d4092fb. Rigen README, M01–06 y handoff FRACTAL. Objetivo: conectar interfaces existentes con realidad empresarial y capacidades. No rediseño visual, no UI Lab activo, no almacén por personaje. La landing aprobada queda fuera.

## Superficies y alcance
Cuatro megaapps de 18 workspaces (principal, Mi Empresa, Agntia Code, Observabilidad) más 34 empresariales =106 nominales, no recuento verificado de rutas ni cobertura. Seis espacios profesionales por agente, no seis ejecutores. Mantener navegación, chat transversal, estética y ergonomía existentes; identificar composición desplegada y commit real antes de editar. El snapshot AGNTES contiene App.tsx con vistas y props de demo históricos; no asumir que es la versión desplegada ni reactivar UI Lab. FRACTAL 24 candidatos y 144 composiciones potenciales son referencia, no obligación de materializar 144 pantallas distintas.

## Seis espacios: productores, consumidores y acciones
| Espacio | Categorías/campos FRACTAL | Fuentes nativas a conectar | Interacción y criterio |
|---|---|---|---|
| Hoy | 13/49 | tareas, agenda, proyectos, aprobaciones, ejecución, resultados, incidencias, eventos pertinentes | abrir tarea, revisar, aprobar según política; briefing sustentado, fecha efectiva y zona; no presencia ficticia |
| Perfil | 14/44 | manifest/publicación, persona, organización, responsabilidades, relaciones, jornada y membresías | consultar equipo, editar mediante flujo autorizado; profesión no rol de acceso; separar humano/personaje |
| Inteligencia | 14/46 | dominios, taxonomías, competencias, catálogo, corpus/RAG, memorias y grafo autorizados | abrir fuente, consultar capacidad, revisar laguna; declaración no competencia medida ni permiso |
| Programación | 17/51 | SOP/skill/pattern/pipeline/boilerplate, asignación, trigger, objetivos, versiones, activación y política | preparar borrador, revisar/publicar/activar mediante rutas gobernadas; no ejecutar desde metadata |
| Evolución | 14/43 | resultados, feedback, evaluaciones, revisiones, aprendizaje cognitivo, métricas | revisar propuesta de mejora y evidencia; no autoactivar ni inventar ROI; TRAINING posterior |
| Universo | 15/45 | dossier, avatar, voz, assets, escenas, narrativa y preferencias editoriales | seleccionar representación autorizada; vida simulada explícita, no hecho empresarial |
Total 87/278. Catálogo es matriz de cobertura, no schema universal. Cada campo debe tener fuente, tipo, cardinalidad, unidad, vigencia y autoridad pertinentes; unavailable si falta productor. No forzar todos los campos a todos los agentes. Mantener especialización y perspectivas humanas.

## Cuatro megaapps y capacidades empresariales
Principal: chat, tareas, equipo, documentos, proyectos y actividad; consumir fuentes W01–08. Mi Empresa: organización, objetivos, procesos, recursos, actividad comercial y económica; reutilizar entidades, no duplicar CRM. Agntia Code: operaciones de desarrollo, diseño digital, ciberseguridad, vídeo/motion según capacidades instaladas; consumir artefactos, jobs, patchsets y evidencia; no crear otro runtime. Observabilidad: ejecución, eventos, costes medidos, salud y evidencia; distinguir métricas de negocio y telemetría, limitar acceso. Los 34 workspaces empresariales consumen sus queries y comandos nativos; vincular IDs de packages/workspaces y FRACTAL, no generar rutas desde inventario descriptivo. M08 verifica composición real y asigna cambios por consumidor. Estas agrupaciones funcionales no sustituyen catálogo exacto de navegación.

## Contraste de código y decisiones
- apps/web/src/App.tsx (lectura focal): TeamView, ChatPanel, WorkspaceShell, useWorkspaceData, useWorkspaces, useViewResolver, vistas y props de demo. Preservar shell y resolver; verificar branch/deploy y composición de megaapps antes de tocar navegación.
- components/TeamView.tsx: demoTeam separado por isDemoSession; sesión real getCompanyOverview + listAgents; listAgents.catch devuelve [] (puede ocultar error como ausencia); alta humana y rol, pausa demo-only; onOpenChat sin identidad seleccionada. Completar conexión a publicación/activación y selección de persona/hilo autorizada, no afirmar que endpoint falta en VIVA actual.
- components/team/TeamProfilePanel.tsx: ficha lateral actual muestra objetivo, actividad, SOPs y memorias, sin seis espacios en este snapshot. Reutilizar punto de entrada y componentes reales de la versión desplegada; no sustituir por ficha genérica ni crear seis copias por persona.
- api/agents.ts: AgentRole legacy owner /api/agent/roles; reconciliar con identidad/persona/publicación VIVA, no crear registro paralelo ni migrar destructivamente.
- hooks/useWorkspaceData.ts: polling /api/agent y /api/workspace cada 5s, dedupe JSON, sin guard de cambio de sesión explícito en hook observado; verificar apiFetch y ciclo de auth, limpiar datos obsoletos y diferenciar error de vacío.
- hooks/useWorkspaceView.ts: captureSession, subscribeToSessionChanges, isCurrent, detalle y ViewEnvelope; preservar guard de sesión, revisar recarga al cambiar tenant/actor y selección de vista. WorkspaceShell y ViewRenderer consumen vistas declaradas y resolver de intención; no imponer renderer genérico a interfaces diseñadas.
- SidebarV2.tsx (lectura parcial): AppView, useOrderedList y props de navegación/reordenamiento. Preservar comportamiento activo, no activar flags históricos por su nombre.
- VIVA snapshot 38d1ee4b268bc739136ce1e3e67b06a084d590e2 screen-reader.ts: ActorScreenReader.read, projectActorScreen, tenant/owner self, publicación/activación/digest/revocación y revalidación; source kinds actor-publication/activation-receipt/professional-context; coverage partial, authority none. 14 mapeos potenciales según handoff. Extender fuentes nativas y política de empleados autorizados, no relajar scope ni presentar campos declarados como verificados. asOf de generación no corte histórico. No copiar lector a rama antes de convergencia VIVA.

## Refinamientos de A32–37 (no nuevo backlog)
A32 Perfil/Universo: ORG/KNOW + publicación y assets; TeamView/TeamProfilePanel/API roles reconciliados con lector gobernado. Prueba identidad estable, homónimos separados, revocación y narrativa distinguida.
A33 Hoy: W02/04/05/06/09, tareas/agenda/ejecuciones/briefing; prueba corte temporal, trabajo humano atribuido y accepted no completado.
A34 Inteligencia: SEM/KNOW/OPS, fuentes y capacidades resueltas; prueba referencia no resuelta visible, documento revocado no recuperado, catálogo no autoridad.
A35 Programación/Evolución: OPS05–09, W06/07/09; borradores, activación, evaluación y mejora; prueba revisión no activa silenciosamente, métrica con denominador, historial real.
A36 Megaapps/workspaces: CHILD08/W08, App.tsx/SidebarV2/WorkspaceShell/hooks y componentes desplegados; mapear 106 nominales a rutas reales y productores, conservar diseño; prueba navegación móvil/desktop, consulta y acción autorizada, ausencia explícita.
A37 Coherencia: W01–10, identidad y fuente compartidas, sesión y permisos; prueba cambio tenant/actor durante carga, respuesta tardía descartada, error no vacío, misma factura/artefacto en chat y dashboard, sin duplicar ejecución.
M08 absorbe refinamientos en patchsets finales con archivos/símbolos verificados y dependencias; no sumar VIEW01–14.

## Aceptación transversal
Owner y empleado autorizado consultan equipo; seleccionan Marcos; Hoy muestra encargo audiovisual real de fixture, Perfil su función, Inteligencia capacidades disponibles, Programación SOP publicado, Evolución resultado evaluado si existe, Universo representación editorial. Runtime produce artefacto con operación hijo; Documentos y proyecto muestran misma referencia, chat comunica resultado, Observabilidad correlaciona ejecución. Caso negativo: job aceptado no terminado, otro tenant no accede, ausencia de coste no cero. Aplicar a atención, finanzas y trabajo humano sin simulación masiva. No exigir que todos los workspaces muestren el mismo dato.

## Límites
Leídos TeamView, TeamProfilePanel, api/agents, useWorkspaceData, useWorkspaceView, WorkspaceShell completos; App.tsx por líneas relevantes y SidebarV2 parcial; screen-reader.ts en snapshot VIVA indicado y handoff FRACTAL completo. No se verificó deploy ni catálogo exacto de 106 rutas, HEAD VIVA actual ni montaje completo; no afirmar paridad visual. Agrupaciones y cambios son diseño propuesto. No código funcional, tests, merge ni deploy. M08 cierra coreografía.
