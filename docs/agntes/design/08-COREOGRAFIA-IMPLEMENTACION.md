# M08/08 — Coreografía de implementación AGNTES
Base diseño 9c9e83ca961d97595c8c5f6f246e668ac71fe814; HEAD VIVA observado c03669baa366539c1f97df5c2a93417e13410dbc. No equivale a base certificada. README rector y M01–07 gobiernan contenido. A01–40 siguen como objetivos; las 50 unidades ORG/SEM/KNOW/OPS/CHILD y W01–10 son refinamientos, no backlog acumulativo. Esta matriz es plan de ejecución, no afirmación de carencias. Cada unidad se desglosa en hunks después de reconciliar HEAD y comprobar contratos.

## Campañas y unidades de trabajo
Prefijos de rutas: D=packages/domain/src; S=apps/server/src; E=S/engine; P=E/agents/personas; X=E/execution; C=E/cognition/v2; U=apps/web/src. Rutas comprobadas en árbol VIVA cuando indicadas; símbolos proceden de lecturas M01–07 y deben revalidarse. Destinos documentales y rutas de hijos se deciden con código real, no inventar endpoints.

| Unidad | Absorbe | Intervención y resultado | Gate focal |
|---|---|---|---|
| G01 | A31 | reconciliar FRACTAL/Trans/VIVA, fijar SHA y mapa de propietarios, scripts/lib/vertical-slice-bundle.ts y viva-domain-plan.ts; sin merge automático | base reproducible, conflictos explícitos |
| G02 | A01 ORG01 | vertical-slice-bundle y publicación existente: empresa compilable | replay no duplica empresa |
| G03 | A02 ORG02 | User/membership/TenantService, localizar implementación vigente; perfil laboral por tenant | humano dos empresas, revocación |
| G04 | A03 ORG03 | D/actors/manifest.ts, compiler.ts y dossiers FRACTAL: identidad revisada | homónimos separados, digest estable |
| G05 | A04 ORG04 SEM04 | D/ontology.ts, validación de instancias y organización fractal | relaciones válidas, sin grants |
| G06 | A03 ORG05 | P/registry.ts PersonaRegistry y publicación/activación VIVA | aislamiento y revisión exacta |
| G07 | A05 ORG09 W01 | P/registry.ts, invalidación y contexto autorizado | revocación no inicia trabajo |
| G08 | A06 SEM01 | D/taxonomy.ts y catálogo profesional FRACTAL | dominio resoluble por función |
| G09 | A07 SEM02 | D/ontology.ts, 18 taxonomías conceptuales | vocabulario válido sin 18 tablas |
| G10 | A07 SEM03 W02 | entidades nativas, localizar persistencia por vertical | fuente única de cliente/factura/tarea |
| G11 | A09 SEM05 | E/events/operational-facts.ts y estados nativos | corte temporal, moneda y modalidad |
| G12 | A08 SEM06 | D/semantic-lexicon.ts semanticBindingSchema | resolución exacta, alias explícito |
| G13 | A07 SEM08 | scripts/lib/viva-domain-plan.ts compileTenantDomain | digest y validación reproducibles |
| G14 | A10 KNOW01/02 SEM09 | dossiers, manuales y fuentes de empresa revisadas | corpus con revisión y alcance |
| G15 | A10 KNOW03 | P/actor-knowledge.ts readPublishedActorProfessionalContext | refs ambiguas/retiradas no servidas |
| G16 | A11 KNOW05 | C/rag.ts PreparedRagContext y E/rag.ts | recuperación autorizada, revocación |
| G17 | A12 ORG08 KNOW04 | P/conversation-profile.ts authorizedConversationProfile, selección Fast/Slow existente | voz profesional sin autoridad nueva |
| G18 | A12 KNOW07 | C/context.ts ContextServingFacade y C/prompts.ts PromptRegistry | presupuesto, trazabilidad, no fuga |
| G19 | A14 SEM07 OPS01 | X/capability-inventory.ts, E/capabilities/registry.ts | reconciliar 217 declaraciones/20 bootstrap, no activación por metadata |
| G20 | A14 OPS02 | D/capability.ts, handlers reales y X/capability-runner.ts | entrada inválida no dispatch, efectos separados |
| G21 | A13/15 ORG06 OPS03 | P/registry.ts, asignaciones y competencias humanas | competencia sin handler, asignación no grant |
| G22 | A16 OPS04 W03 | D/sop.ts, X/pattern-compiler.ts, E/sop-executor.ts | ID/revisión incompatible rechazados |
| G23 | A17 OPS05 KNOW06 | skills/marketplace y rutas existentes, manuales reales | skill versionada y disponible |
| G24 | A17 OPS06 | plantillas reutilizables, localizar mecanismo existente | variables y versión reproducibles |
| G25 | A18 OPS07 | X/pattern-compiler.ts PatternCompiler, E/sop-executor.ts | composición determinista, borrador inactivo |
| G26 | A19 OPS08 | X/pattern-drafts.ts y pattern-publication.ts, triggers existentes | activación explícita, ejecución única |
| G27 | A20 ORG07 OPS09 W04 | tareas, ask_user, aprobaciones, E/sop-executor.ts | espera humana y reanudación única |
| G28 | A21 | turno humano, Slow, kernel, X/capability-runner.ts, presenter existente | propuesta causal, autorización y resultado |
| G29 | A22 W08 SEM10 | E/workspaces/dispatcher.ts y E/views/workspace-adapter.ts | query autorizada sin LLM, comando gobernado |
| G30 | A23 W06 | X/capability-runner.ts y outcome.ts, claims VIVA | timeout incierto no duplica efecto |
| G31 | A24 W05 | receipts, entidades y eventos nativos | entregable trazable, accepted no confirmed |
| G32 | A25 W07 | C/projector.ts, runtime-outcome.ts, memoria/grafo existentes | replay y revocación sin contaminación |
| G33 | A27 CHILD01 | mapa 16 hijos M05, verificar operación/branch/SDK real | decisión por operación y fuente |
| G34 | A28 CHILD02 | selección founder y contrato de distribución por hijo | versión fijada, prioridad explícita |
| G35 | A29 OPS10 CHILD03 | atención/agenda, clientes/comunicación y conectores nativos | mensaje/cita/ticket con evidencia |
| G36 | A29 OPS11 CHILD03 | comercial, ventas/marketing/redes | lead deduplicado, contacto autorizado |
| G37 | A29 OPS12 CHILD04 | gestoría/finanzas/legal/seguros | borrador/efecto separados, cálculo exacto |
| G38 | A29 OPS13 CHILD05 | branding/diseño/vídeo/IAMotion fase1 | artefacto validado, fallo explícito |
| G39 | A29 OPS14 CHILD06 | formación/iadev/ciberseguridad, onboarding y restantes candidatos | rúbrica, sandbox, alcance y evidencia |
| G40 | A30 CHILD07 | E/capabilities/registry.ts, runner y dependencias reales | pin y rollback, sin dispatch paralelo |
| G41 | A32 ORG10 | P/screen-reader.ts, U/components/TeamView.tsx y team/TeamProfilePanel.tsx | Perfil/Universo, identidad y narrativa |
| G42 | A33 | screen-reader, tareas/agenda/operational-facts y consumidores | Hoy, corte temporal, estado real |
| G43 | A34 KNOW08 | screen-reader, actor-knowledge, catálogo y fuentes | Inteligencia, referencias resueltas |
| G44 | A35/26 | screen-reader, patrones y resultados/evaluaciones | Programación/Evolución, revisión no autoactiva |
| G45 | A36 CHILD08 | U/App.tsx, SidebarV2.tsx, workspaces/WorkspaceShell.tsx, hooks/useWorkspaceView.ts | mapa de 106 nominales a consumidores reales, sin rediseño |
| G46 | A37 W08 | U/hooks/useWorkspaceData.ts, useWorkspaceView.ts y API/session | cambio tenant, error no vacío, misma entidad |
| G47 | A38 W10 | fixture mínimo de empresa y recorrido seleccionado | humano+agente, resultado y evidencia |
| G48 | A39 W09 | E/events/operational-facts.ts, Observer/telemetría existentes | periodo, denominador, correlación y pruebas negativas |
| G49 | A40 | ledger de cierre y handoff dogfood/TRAINING | resultados satisfechos/parciales/pendientes, sin GO ficticio |

49 unidades de resultado, no 49 commits obligatorios. G35–39 son familias de verticales condicionadas a selección y madurez, no cinco megaimplementaciones obligatorias ni 16 repos a terminar indiscriminadamente. Cada hijo tiene su propia unidad de código si hace falta; no fijar archivos de hijo sin inspección. G41–46 se implementan sobre composición desplegada verificada, no sobre snapshot histórico por inercia.

## Oleadas y dependencias
O0 supervisor G01: recuperar HEAD, verificar gates y merge-base; crear rama propuesta integration/agntes desde VIVA revisada e incorporar diseño/FRACTAL por cambios seleccionados. No reset, force push, main ni deploy. Si VIVA cambia, actualizar base y revalidar antes de siguiente oleada.
O1 fundamentos G02–13: G02 antes G03/G06; G04 antes G05/G06; G08/09/12 antes G13; G05 necesita G03/04/09; G07 después G06/21. Trabajo disjunto de contenido y contratos; supervisor integra cambios de dominio y publicación.
O2 inteligencia y operaciones G14–26: G14 después G04/08; G15 después G12/06; G16 después G14/15; G17 después G06/21; G18 después G15–17; G19 después G12/13; G20/22 después G19; G21 después G05/06/19; G23/24 en paralelo si disjuntos; G25 después G22–24; G26 después G25. Dependencias cruzadas O1/O2 se resuelven por DAG, no barrera rígida.
O3 circuito transversal G27–32: G27 después G21/26; G28 después G17/18/20/26; G29 después G10/20; G30 antes cualquier efecto de G28/35–40; G31 después G30; G32 después G31. Preservar VIVA si ya satisface gate.
O4 verticales G33–40: G33 puede iniciar en O0 lectura; G34 decisión explícita antes G35–39; cada hijo entrega operación versionada; G40 integra por vertical con G19/20/22/30/31. G35–39 no esperan a todos los demás. Prioridad comercial pendiente.
O5 representación G41–46: G41 después G05–07; G42 después G11/27/31; G43 después G16/19/21; G44 después G26/31/32; G45 después G29/40 para superficies elegidas; G46 transversal. Diseño y mapeo pueden empezar antes, conexión final depende de productores.
O6 cierre G47–49: fixture incremental desde O1, gates por recorrido; G48 durante todas las oleadas; G49 tras evaluación global. No esperar al final para probar contratos.

## Coreografía de agentes de desarrollo
Supervisor único dueño de integration/agntes, archivos compartidos (app.ts, registry, schemas, lockfile, migraciones), merge y ledger. Cuatro líneas paralelas propuestas: T1 organización/semántica; T2 conocimiento/cognición; T3 operaciones/verticales; T4 representación/aceptación. No dos escritores sobre mismo archivo; si comparten contrato, supervisor fija primero revisión y entrega seam. Ramas propuestas campaign/agntes/01-org-sem, 02-knowledge, 03-operations, 04-web (usar nombres con prefijo común sin colisión de refs). Hijo campaign/agntes/<operacion> en repo propietario; padre integration-<vertical> solo cuando proceda. No se crean ramas en este macroturno.
Cada macroturno de código: gate 1 base y resultado; gate 2 lectura focal y clasificación preserve/complete/modify/connect/develop/discard; gate 3 implementación granular; gate 4 pruebas focales y typecheck pertinentes; gate 5 diff/revisión y compatibilidad; gate 6 commit/handoff y actualización ledger. Si falla base, reportar bloqueo con evidencia, no reescribir arquitectura. No informes pequeños ni auditoría general. El agente puede dividir unidad en patchsets de 1–N hunks coherentes y publicar en rama propia. Supervisor revisa y decide integración.

## Handoff obligatorio por unidad
ID G y objetivos A/refinamientos; SHA base y head; repositorio/rama; resultado empresarial; archivos y símbolos exactos tocados; decisiones de preservación; contratos/versiones y dependencias; pruebas ejecutadas con comando y resultado; efectos externos (ninguno por defecto); limitaciones, rollback, siguiente dependencia. Estados planned/ready/in_progress/blocked/implemented/verified/integrated/satisfied_by_existing/deferred son etiquetas de ledger documental, no enum de runtime. No marcar verified sin evidencia. Si no se ejecutan pruebas, decirlo.

## Gates de aceptación global
Compilación repetible, identidad y organización mixta; semántica y fuentes; contexto profesional autorizado; catálogo/SOPs reales; trabajo humano y runtime con espera y resultados; operaciones de hijos fijadas; consumidores apps/web y aislamiento; observabilidad y reconciliación; cierre con empresa mínima y extensibilidad. Pruebas positivas y negativas por unidad, sin dataset masivo. Cierre de diseño no equivale a cierre de código ni GO beta. El founder conserva selección comercial, autorización de merge/deploy y efectos reales.

## Límites
Se reabrieron siete diseños y patchsets originales (extracción focal de encabezados/unidades, lectura ampliada M03–05 y A01–40), y árbol VIVA HEAD indicado. No se comprobó implementación completa de cada símbolo, tests, deploy, ramas activas de hijos ni base certificada. Las rutas/símbolos de intervención son candidatos verificados por árbol o lecturas previas; los hunks exactos dependen del HEAD de ejecución. No se ejecutó código ni se creó rama de implementación. Esta es la coreografía definitiva de alcance, no un patchset aplicable automáticamente.
