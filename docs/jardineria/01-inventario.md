# Inventario inicial de jardinería
Corte inspeccionado: [dcc97e7a3](https://github.com/uniscrolliabrain-cloud/agente/commit/dcc97e7a3980e40b80ffdf422c0aef23a9de771a). Árbol completo: 8561 archivos, 4624 docs, 845 UI Lab. No lectura individual completa. Los siguientes 58 puntos son candidatos, no defectos reproducidos.
| ID | Objeto | Evidencia / decisión pendiente |
|---|---|---|
| J01 | engine/service.ts | 3404 líneas; delimitar responsabilidades sin añadir capas |
| J02 | app.ts | 1731 líneas; simplificar composición |
| J03 | capabilities/registry.ts | tres modos legacy/tenant/published; comprobar consumidores |
| J04 | runner | perfiles legacy_v1/governed_v2; demostrar sustitución |
| J05 | ciclos | 13 según observatorio; eliminar ciclos reales, distinguir imports de tipo |
| J06 | fronteras | kernel/personas-bootstrap.ts y integrations/google.ts cruzan capas |
| J07 | tenant fallback | computer.ts:253,272 y conversation.ts:861; comprobar alcance y fallo cerrado |
| J08 | catch vacíos | inventariar y clasificar por efecto, no eliminar mecánicamente |
| J09 | MemoryService | app.ts:322 y service.ts:287 instancian separadamente; medir duplicación efectiva |
| J10 | worker.ts | lógica específica leads/seguimiento desde línea 1016; evaluar SOP declarativo |
| J11 | cognición | legacy-adapter/backfill y V2; conservar migración necesaria |
| J12 | memoria | engine/memory.ts, cognition/v2/memory.ts y longitudinal; delimitar responsabilidades |
| J13 | aprendizaje | LearningService, LearningObserver y consolidación; no asumir equivalencia |
| J14 | meta-hints-prompt.ts | candidato sin importadores estáticos |
| J15 | planner | service.ts:316 StubPlanner fallback; comprobar uso |
| J16 | sop-executor.ts | 1330 líneas; caminos históricos y gobernados |
| J17 | response-edit | draft y executor candidatos sin consumidores estáticos; recuperar si falta cableado |
| J18 | eventos | replay.ts/snapshot.ts candidatos; verificar consumidores dinámicos |
| J19 | events/schemas.ts | >1100 líneas; tamaño no demuestra defecto |
| J20 | autoridad | ciclo pattern-catalog/sop-fence; delimitar |
| J21 | persistencia | db.ts, db-tenant.ts, db-rls.ts; coordinar campaña activa |
| J22 | configuración | 245 variables, 75 sin documentar |
| J23 | arranque | API, worker, cognition-worker, demo, Computer; medir inicializaciones |
| J24 | infra | revisar perfiles y workflows históricos |
| J25 | observatorio | 189 archivos sin dominio según informe; corregir clasificación |
| J26 | kafka exporter | candidato sin importadores; verificar uso externo |
| J27 | dependencias | 3 críticas, 26 altas, 32 desactualizadas; comprobar exposición |
| J28 | vendor | 27 artefactos; verificar versiones/digests y consumidores |
| J29 | workspaces | 35 directorios numerados más nuevos; preservar 18 reales, verificar rutas |
| J30 | centros de mando | editorial, espacial, legacy, numerado y estudio; no confundir funciones distintas |
| J31 | vistas antiguas | TasksView, ProjectsView, DocumentsView, MemoryView, TeamView, Login; verificar reachability |
| J32 | CSS | App.tsx importa cuatro capas adicionales |
| J33 | index.css | 183988 bytes; medir CSS utilizado |
| J34 | brand-v4.css | sobreescrituras !important; consolidar tokens |
| J35 | demo | separar fixtures de sesión operativa |
| J36 | duplicados fuente | siete grupos idénticos web/UI Lab: Markdown, landing.css, BusinessCommandStudio, Inspector, Timeline, Visualizer, model |
| J37 | navegación | traducción de rutas históricas en App.tsx |
| J38 | connected-spaces.ts | registros manuales de espacios y pilotos; verificar coherencia |
| J39 | UI Lab | separar patrimonio y experimentos mediante WeLabs, sin perder originales |
| J40 | Code | bridge, cli, runner, native-session, codex-app-server; verificar roles antes de consolidar |
| J41 | Code auxiliares | inspect, mcp-probe, tool-client; comprobar CLI y consumidores externos |
| J42 | Code UX | cinco candidatos sin importadores; verificar |
| J43 | Code config | inventariar referencias de entorno y perfiles |
| J44 | Computer | delimitar servidor, Computer y worker |
| J45 | lint | Biome único gate rojo |
| J46 | pruebas | 29 archivos fuera de suite principal; algunos tienen workflow específico |
| J47 | Code CI | code-pmv-test.yml instala npm aislado con versiones propias; comprobar divergencia |
| J48 | coste CI | 521/542/810 s días 19/20/21; no equivale a latencia productiva |
| J49 | tests históricos | 543 archivos ejecutados según informe; conservar regresiones vigentes |
| J50 | tipos | revisar supresiones en UX y observabilidad |
| J51 | docs | 4624 archivos; separar manual, evidencia y patrimonio |
| J52 | copias | 88 grupos idénticos >1KB en aplicaciones/paquetes incluyendo copias históricas; 106 copias adicionales |
| J53 | ramas | 273 integradas; respaldo y verificar ancestría antes de borrar |
| J54 | ramas | 44 estancadas con trabajo; recuperar patrimonio |
| J55 | colisiones | 125 archivos compartidos entre PR según informe 21 |
| J56 | CORE12 | nueve reconciliaciones pendientes según observatorio |
| J57 | scripts | 115 archivos; verificar invocaciones CI/CLI |
| J58 | workflows | 26; clasificar vigentes, históricos y duplicados |
## Fuentes
[Observatorio 21](https://github.com/uniscrolliabrain-cloud/agente/tree/observatorio/docs/observabilidad/2026-12-21): arquitectura, biopsia-diaria, ramas, configuracion, tests-salud, superficies, dependencias. Los números son del corte, no métricas en vivo. No se han ejecutado pruebas nuevas.
