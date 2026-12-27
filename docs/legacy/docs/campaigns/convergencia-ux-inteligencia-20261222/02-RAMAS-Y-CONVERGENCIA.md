# Arqueología y ramas UX
18/12 se reportó 58/58 MT, 15 espacios auditados y 17 miniprogramas. Cierres parciales/pilotos; no toda capacidad certificada. MT00–27 c94793db; MT28–42 aa1e398e; MT58 [86939c0f](https://github.com/uniscrolliabrain-cloud/agente/commit/86939c0f), ux/convergence-mt58, docs/ux-audit/MT58-RECIBO-CONVERGENCIA.md. Base a836ea4b270d248484680563010207f930385b35. Se compararon ocho heads con main, se integraron tres archivos de evidencia de efectos (resumen, pruebas y censo), sin activación de piloto; CI no comprobada en sesión, NOT_RUN. MT59–63 continuaron convergencia. Se preservó PR155 frente a duplicación de MT32; backend MT58 excluido inicialmente por autorización/CAS/compatibilidad. [Regularización F00 c7fcfcc2](https://github.com/uniscrolliabrain-cloud/agente/commit/c7fcfcc2), baseline a61ba53ed79396f4620ebdf0a72e0db0fe399d96 y main 95076f88e1c82478a145221dff1328437e54aec5; verificador puro de integridad documental y estudio rescatados; CI reportada, pruebas independientes NOT_RUN.
## Ocho paquetes propuestos MT16
| Rama | Unidades |
|---|---|
| ux/product-base | P01 P08 P17 |
| ux/work-organizer | P03 P04 |
| ux/metrics | P02 |
| ux/decisions-receipts | P05 |
| ux/documents-knowledge | P06 P07 P11 |
| ux/conversation-communications | P09 P10 |
| ux/company-learning | P12 P13 P14 |
| ux/code-observation | P15 P16 |
Base congelada, propietario único, no sincronización continua; módulos en paralelo mediante puertos comunes; montaje compartido como patch separado, integración una vez. Dependencia base→todas; work/metrics/decisions→documents→company→conversation→code-observation; diferir cableado ante huecos, no dependencias circulares.
## Ocho cabezas de cierre MT58
| Circuito | Head exacto | Pendiente entonces |
|---|---|---|
| Contexto | 9ba0520a66c78dfc880faa504b027f054b3bbc1d | PR144/productor |
| Documentos | 22c546a78f8ea5832666da877752041d37f3803e | rutas, permisos, importación, cliente binario |
| Planificación | 0959591fc2999f55c6f0994d313f9c91c537bb1a | CAS, desvinculación, permisos, tablero |
| Comunicaciones | 0f04c72deb09f403f506d9a9c9f81c6bd746a8c3 | cuenta, pruebas, envío gobernado |
| Analítica | 41c24c7075630ec3e8486ccda7ac74882eaa36c1 | consumidor, permisos, fuentes |
| SOPs | e7e8455b38437497defcbb3e109340da08bf7ebb | CAS, carrera publicación y permisos |
| Estudio | e2dd3aeb6822166b1e38b1507d2d7d9b6d35852e | piloto y formación sin media |
| Efectos | d9781c3da7d9305b3602d032b757c653d08284f3 | parcial, evidencia externa |
## PR verificados al 22/12 (no acreditan despliegue)
- [149](https://github.com/uniscrolliabrain-cloud/agente/pull/149) MT00–26 fusionado 16/12; [150](https://github.com/uniscrolliabrain-cloud/agente/pull/150) recibo MT27-C 16/12; [157](https://github.com/uniscrolliabrain-cloud/agente/pull/157) MT28–42 17/12.
- [161](https://github.com/uniscrolliabrain-cloud/agente/pull/161) MT58–59 parcial 18/12 22:31; [163](https://github.com/uniscrolliabrain-cloud/agente/pull/163) aterrizaje 18/12.
- [162](https://github.com/uniscrolliabrain-cloud/agente/pull/162) cierre de agentes/patrimonio profesional cerrado, sin merge observado; [164](https://github.com/uniscrolliabrain-cloud/agente/pull/164) empleados digitales fusionado 18/12; [165](https://github.com/uniscrolliabrain-cloud/agente/pull/165) bloqueo Ana/Carla y [166](https://github.com/uniscrolliabrain-cloud/agente/pull/166) bloqueo contexto navegación abiertos.
- [170](https://github.com/uniscrolliabrain-cloud/agente/pull/170) ux/integracion-miniapps histórico 4ce53bc5b; fusionado 21/12 22:28:11 UTC; documentos, planificación, efectos, comunicaciones y estudio. Reportados typecheck OK, 148 pruebas focales, SOP guardado 503 entonces. Cambios en app.ts, document-read-routes, whatsapp-outbound, files, projects-routes, App.tsx, api, connected-spaces, inbox, projection, LiveDocumentsExplorer/domain y recibos MT45–57.
- [171](https://github.com/uniscrolliabrain-cloud/agente/pull/171) branding v1 ciruela/morado/oro, fusionado 20/12; histórico dcc97e7a3; docs/ux-estilo, 32 referencias, brand-v4.css, capturas.
- [142](https://github.com/uniscrolliabrain-cloud/agente/pull/142) Transversal V3 transferencia, [143](https://github.com/uniscrolliabrain-cloud/agente/pull/143) Mi Empresa, [145](https://github.com/uniscrolliabrain-cloud/agente/pull/145) Centro mando espacial V5, [148](https://github.com/uniscrolliabrain-cloud/agente/pull/148) continuidad/opciones/móvil, [151](https://github.com/uniscrolliabrain-cloud/agente/pull/151) menús/ajustes/chats limpios: fusionados.
- PR161 cambió ContextualPanel, chat-navigation, useChat, effect-summary, activity metrics, ProjectBoard, LiveOperationsStudio, LivePortfolio, CensusPanel, contratos chat snapshot/document integrity/transversal prompt. PR162 cambió RAG/perfiles, prompts, actor knowledge, almacenamiento, briefing y fuentes. Patrimonio de integración, no afirmación operativa.
## Agntia Code (campaña independiente)
16–18/12: 409 ramas censadas, 32 relevantes, 18 superficies, reportados 104 commits y 61 archivos en briefing MT56–63. Siete miniapps locales [PR147](https://github.com/uniscrolliabrain-cloud/agente/pull/147) abierto: Conversaciones, Terminal y ejecuciones, Campañas y macroturnos, Repositorios y ramas, Modelos y permisos, Editor de código y archivos, Revisión y entregas. Tres primeras fusionadas [154](https://github.com/uniscrolliabrain-cloud/agente/pull/154), [155](https://github.com/uniscrolliabrain-cloud/agente/pull/155), [156](https://github.com/uniscrolliabrain-cloud/agente/pull/156) el 17/12; [158](https://github.com/uniscrolliabrain-cloud/agente/pull/158) y [160](https://github.com/uniscrolliabrain-cloud/agente/pull/160) repositorios abiertos. Se priorizaron las cuatro primeras; modelos/editor/revisión congelados. MT56 commits 76b7a049 532ab08a 6d5e909c fdb5ea5f f2ae6adc 49c7358a ac847d5a (históricos); MT57 runtime/campañas, MT58 pruebas y despliegue; siguientes MT59–64 propuestos; convergencia local 7886ad84 reportada, push entonces bloqueado.
- Code PMV inicial campaign/code-pmv: solo chat Code3x, streaming, selector modelo, detener y aprobaciones; loop largo rojo reenvía 'sigue', pausa en error/aprobación. MT41 70ce2c14, V1/V2 conectados, consumo MT42 pendiente. Observer.ts recuperado selectivamente.
- Code Lite [169](https://github.com/uniscrolliabrain-cloud/agente/pull/169) fusionado 19/12 19:22; harness Codex App Server, chat directo/session worktrees. No recuperar indiscriminadamente terminal/editor/motores descartados. Reutilizar code_run/code_await, checkout autorizado, writer.lock, continuidad/sesión, contratos; no segundo agente, memoria, runner, permiso o VM.
- WebStudio/AutoWeb es especialización de Code, 11 bibliotecas y diez capacidades candidatas, campaign/autoweb-ux; MT01–13 documentados, MT11 5197cfce, MT12 390af1cb, MT13 6dc5d6e2; reportados 34 commits en hijo +2 UX, 131/131 acumuladas, Playwright selector duplicado; ramas A05 A07 A08 A19 B08 B09. No duplicar runtime/Computer/navegador.
- Rutas: docs/ux-audit, apps/web/src/product, apps/web/src/workspaces, docs/ux-estilo, apps/ui-lab (legacy), ux/convergence-mt58, ux/integracion-miniapps, campaign/welabs.
