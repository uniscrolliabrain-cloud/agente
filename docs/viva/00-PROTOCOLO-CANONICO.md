# VIVA — protocolo de coordinación (pre-especificación)
Baseline común: ffb10b943a9550a483124969f861d2347ffea944. Doce ramas remotas viva/01-baseline a viva/12-dogfooding. No modificar main ni desplegar sin aprobación. No eliminar, renombrar ni desactivar legacy en esta etapa.
## Alcance confirmado
Tenant real Agntia Demo asociado a identidad autenticada Uniscroll/Abrain (email exacto pendiente de confirmación privada). Migrar especificación sintética con procedencia, no simular hechos reales. Ontologías, dominios, metacapacidades, capacidades, agentes canónicos de landing y workspaces, espacio individual en Equipo. Propagación verificable. Después SOPs, pipelines, boilerplates, skills y APIs. Fast, Slow operativo y Gemini Slow Observer independiente con chat privado y evidencia de lectura. Clon de los 18 workspaces existentes en apps/ui-lab, wiring en paralelo al backend; traslado posterior a apps/web, sin ampliar a otros conjuntos de 18 ni rediseñar UX.
## Ramas y alcance provisional (no especificaciones de implementación)
01 baseline: inventario, ledger, contratos, ownership de archivos y gates.
02 observability: instrumentación, exportadores, señales reales.
03 cognitive-evidence: expediente correlacionado y procedencia.
04 slow-observer: Gemini, contrato de lectura y conversación, app privada.
05 fast-agents: reconciliar roster, perfiles, espacios Equipo.
06 owner-compiler: identidad, tenant, compilación de dataset.
07 domains: ontologías, dominios, metacapacidades y capacidades.
08 propagation: instanciación, permisos, grafo, bus, memoria y contexto.
09 sop-factory: reutilizar contratos y runtime de procedimientos.
10 verticals: middleware ciberseguridad y APIs seleccionadas.
11 served-views: clon 18 workspaces y wiring paralelo.
12 dogfooding: traslado a web, integración y certificación.
## Fases obligatorias por rama
A inventario de fuentes, imports, consumidores, rutas, pruebas, documentación y diferencias de versiones.
B clasificación REUSE / EXTEND / WIRE / REPAIR / CONSOLIDATE / NEW_REQUIRED / LEGACY_CANDIDATE / ORPHAN_CANDIDATE / PROTECTED / UNVERIFIED. Evidencia con SHA, archivo y líneas; ausencia de evidencia no prueba código muerto.
C especificación de delta mínimo, contratos, dependencias, superficies de escritura, rollback y pruebas. Revisión humana antes de implementar.
D patchsets incrementales y pruebas focales; sin duplicar servicios.
E integración y pruebas de aislamiento, regresión, procedencia, seguridad y observabilidad.
F informe con resultados ejecutados, pendientes y aprobación.
## Gates
G0 baseline y worktree limpio, sin tocar trabajo ajeno.
G1 auditoría y clasificación verificadas, consumidores y duplicidades identificados.
G2 diseño aprobado, contratos y ownership compatibles.
G3 typecheck, pruebas focales y regresión; no inventar resultados.
G4 integración, replay/idempotencia/aislamiento según superficie, trazas verificables.
G5 aceptación UX y/o operativa, rollback, informe; proveedores reales solo con autorización.
## Primera lectura de código (parcial)
README.md: invariantes Slow propone, kernel autoriza, runtime ejecuta, Fast comunica.
apps/server/src/engine/capabilities/registry.ts: CapabilityRegistry y TenantScopedCapabilityRegistry existentes; evaluar reutilización, no duplicar.
apps/server/src/engine/tenant.ts: TenantService, memberships y resolución estricta; revisar fallback default y llamadas reales antes de provisionar.
packages/domain/src/ontology.ts: OntologyBundle congelado y versionado; validación de kinds, no relaciones de instancia; revisar implementación y consumidores.
apps/web/src/components/TeamView.tsx: consulta company y agent roles en modo real; estado activo/pausa documentado como pendiente; listAgents captura error como lista vacía, revisar semántica.
apps/ui-lab/src/team-v1/TeamWorkspace.tsx: usa demoTeam y estado local, reutiliza modales web; candidato WIRE, no reemplazar sin auditoría.
apps/web/src/demo/tenant.ts: demo Interfaz y token local; no confundir con Agntia Demo persistente.
apps/ui-lab/src/registry.tsx: mezcla previews fixture/demo/api y componentes web compartidos; identificar los 18 exactos desde el shell canónico antes de clonar.
Inventario del árbol: 5744 entradas, no truncado. Lectura parcial de ocho archivos; no certifica cobertura ni ejecución. No se ha creado worktree local, no se han ejecutado pruebas ni modificado código funcional.
