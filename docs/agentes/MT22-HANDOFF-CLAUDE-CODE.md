# MT22 — Handoff final: constitución, formación y puesta en servicio
Fecha: 2026-12-17. Repo uniscrolliabrain-cloud/agente.
Estado: entrega de campaña para convergencia y certificación, NO certificación funcional ni autorización de despliegue. No merge a main ni escrituras en producción realizados por esta campaña.

## Mandato
LAIA=Manager; Marcos=Ventas; Pedro=Tecnología; Antonio=Finanzas; Juan=Administración/Gestoría; Ana=Publicidad; Carla=Redes/Comunidad. No entidades computacionales persistentes: SOPs autorizan invocaciones efímeras de modelos compartidos con system prompts y RAG pertinentes. Patrimonio persistente externo. Slow propone, Kernel valida, Runtime ejecuta, Fast comunica. No nueva lógica empresarial ni runtime paralelo. Terminar antes de ampliar.

## Ramas y convergencia
Comparación MT20 contra main: todas divergidas, 196 commits por detrás en ese momento; volver a comparar antes de integrar. 57 commits propios y 49 archivos sumados antes de este handoff.
- agentes/2026-12-16/base: 16 commits propios, 12 archivos; actor-knowledge, cognition v2 context/rag/runtime/storage, professional-rag-scope/bindings, tests y MT03/06/07/08.
- agentes/2026-12-16/laia: 6 commits, 5 archivos; identidad, professional, cognition y expedientes MT01/02.
- agentes/2026-12-16/marcos: 6 commits, 5 archivos; igual, preservar Venture y captación.
- agentes/2026-12-16/pedro: 3 commits, 3 archivos; cognition y expedientes.
- agentes/2026-12-16/antonio: 3 commits, 3 archivos; cognition y expedientes.
- agentes/2026-12-16/juan: 3 commits, 3 archivos; cognition y expedientes.
- agentes/2026-12-16/ana: 3 commits, 3 archivos; identidad y expedientes; carpeta ana-publicista.
- agentes/2026-12-16/carla: 17 commits, 15 archivos; identidad/professional/cognition, fuentes recuperadas, roster, CLI de alta y test.
- Rama separada agentes/2026-12-16/briefing: trabajo exploratorio de conversación compartida; revisar aparte, no incluir automáticamente en estas ocho. No afirmar orquestación automática de 8 interlocutores implementada.
Crear rama de convergencia desde main actual. Comparar three-way por archivo con ancestro común, preservar cambios concurrentes. Priorizar identidad/documentos y CLI; revisar modificaciones core con sus propietarios. No copiar archivos completos antiguos sobre main. No desplegar ni mergear sin autorización de founder.

## Cambios y riesgos core
MT09 a MT17: a435219a, e84a4acd, e5d4d8c3, 25f620d7, afdde90f, 9c848a8f, 6b8f3a18, fd021c12, cc40f1d7, 42c32159, a9922795, ed066fa7.
Se añade professional_scope jsonb a cognition_v2_rag_refs mediante installCognitionV2, IDs de referencia scoped, validación de fuentes/versiones, AsyncLocalStorage por scope profesional, digest en snapshot/cache, puerto trusted y lector persistente read-only en records. NO está habilitado el proveedor persistente; no existe escritor aprobado certificado. No confundir adaptador con implementación completa. NO se ha hecho ingesta. Los siete cognition.json tienen knowledgeRefs vacíos. prepareProfessional no tiene caller productivo demostrado. Falta preparar fuera de Fast con bindings realmente autorizados. No activar lector genérico solo porque existe.
Revisar antes de merge:
- Validación de pins debe ser obligatoria para referencias profesionales en producción (actual pins opcional); comprobar acceso a fuentes mismas por RAG general y otros canales, no solo refs scoped. Evitar que fuente profesional se materialice como referencia general sin ámbito. Revisar evidencia derivada/inferenceDependencies, memoria longitudinal y prompts históricos.
- Contexto ALS: revalidación en todas las rutas de snapshots, ledger, Slow, recovery, prepared external snapshots y APIs; no usar scope de navegador. Evitar recursión y leaks async. Prepared externo hoy permanece general; verificar ruta transversal y corregir si pierde patrimonio. Revisar early completion y verificación posterior a commit; no emitir respuesta exitosa/recibo incoherente.
- Latencia: readPins y assertPersonaCurrent hoy pueden repetir consultas; medir y reutilizar singlePass con fronteras de revocación, no embeddings/remote retrieval en Fast.
- Reader records solo lectura: owner tenant + actorId + owner + publicación + identidad + ref. Falta writer con aprobación, revocación, auditoría y control de acceso; verificar que no hay CRUD genérico capaz de falsificar binding.
- Revisar cambios de shape de readPublishedActorProfessionalContext (knowledgeRefs), digests previos, historial, tests. No romper consumidores ni versionar por fuerza.
- Probar schema, types, circular dependencies, migrations, PGlite y Postgres reales. Ninguna ejecución de tests certificada por esta campaña. No presentar inspecciones estáticas como tests en verde.

## Patrimonio inicial
Docs canónicos docs/agentes/PLAN-MAESTRO-INTEGRADO.md, docs/agentes/README.md y docs/operaciones/agentes/. MT01/02 por empleado. MT07 inventario preliminar de 14 fuentes con blobs históricos: revalidar rutas/commits y clasificación antes de ingesta. No es inventario exhaustivo. MT18 actualiza Pedro 0554b018, Antonio 6adae5b1, Juan c96f7289. Los siete tienen cognition nativo candidato. No afirmar publicados. Preservar ficción separada de hechos y experiencia. Juan histórico financiero homónimo en cuarentena; no mezclar con Juan gestoría ni Antonio. Precio 360 EUR histórico, no oferta vigente. No generar recuerdos ficticios como recibos de ejecución.
Utilizar SOPs existentes; 45 candidatos de SOP cognitivo/RAG no son instalaciones. No generar código empresarial. Formación especializada en MT02; no declarar un catálogo de system prompts operativo sin prueba. Recuperar fuentes profesionales aprobadas, seleccionar primeras por rol, indexar con RAG nativo y vincular versiones exactas. No usar blobs Git como sourceId. No publicar cambios sobre identidades activas sin camino nativo de upgrade autorizado: publisher actual rechaza identidad ya instalada; no borrar ni sobreescribir para forzarlo.

## Alta y base de datos
Última consulta exitosa anterior: Supabase proyecto agntiapro ref gcfkdlgkxxegpqleezvc, tenant agntia, cinco identidades gobernadas habilitadas agntia-laia, agntia-marcos, agntia-pedro, agntia-antonio, agntia-juan-gestoria; tres owners por identidad. Cinco instancias legacy con IDs cortos también habilitadas; no eliminar a ciegas. Ana y Carla ausentes en aquella consulta. 5 publicaciones/contextos/heads/receipts por tenant agntia. No crear auth.users para empleados conceptuales.
MT21: el 17 dic 2026 20:05 UTC tres SELECT fallaron por timeout HTTP 544; no hay confirmación actual. Solo acceso de lectura Supabase disponible. Neon no conectado en esta sesión. NO se conoce DSN efectiva de Fly. Determinar servidor real mediante CLI/secret metadata sin imprimir secretos, comprobar API y worker, identidad de DB, esquema y tenant. No ejecutar configure-prod-db.yml para simplemente registrar empleados; podría cambiar la base. No duplicar registros en dos DBs si solo una es autoridad.
Carla branch contiene roster y CLI --solo, reanudación restringida de publicación deshabilitada. Revisar scripts/pmv-agentes.ts, scripts/lib/pmv-enrollment-roster.ts, tests/pmv-enrollment-roster.test.ts, founder-organization.ts, team.json y tests que asumen 6. Confirmar folder/identityId exactos (ana-publicista, juan-gestoria, carla); revisar tipado r.identityId y --empresa; evitar IDs legacy duplicados. Runbook MT05 propone, tras pruebas y aprobación, pnpm pmv:agentes publicar --empresa=agntia --tenant agntia --email "$AGNTIA_OWNER_ADMIN_EMAILS" --solo ana-publicista,carla --confirmo. Verificar flags/owner real antes de ejecutar; no lanzar a ciegas. No conceder SOPs o permisos por identidad. Validar activación por head/receipt y membresía humana real.

## Certificación obligatoria y orden de cierre
1. Convergencia en rama aislada desde main actual; comprobar diff, no regresiones y contracts congelados.
2. Instalar dependencias según lockfile, typecheck, ejecutar tests de actor/publication/activation, professional prompt/RAG/scope, memory/context/slow/transversal y enrollment. Registrar comandos, versiones y resultados reales. Probar PGlite aislado antes de DB real.
3. Probar mismo humano, tenant, query A/B/A; fuentes exclusivas y comunes, aislamiento de cache/replay, cambio de activación, revocación/reindexación, fuentes duplicadas/no aprobadas, cross-tenant, prompt injection, dependencia derivada y RAG general. Certificar que Fast no llama embeddings externos. Comprobar latencia y recibo.
4. Formación: observar turno completado con Slow existente, anclar corrección founder como candidato, revisión/autorización y persistencia departamental entre sesiones. Actualmente aprendizaje durable por departamento NO demostrado. No inventar éxitos ni sistema paralelo.
5. Con DB efectiva identificada y autorizada, aplicar migración no destructiva, altas faltantes mediante procedimiento nativo, comprobar siete empleados y estado legacy, conservar datos. Publicar actualización de patrimonio solo por lifecycle autorizado. Verificar recuperación real de fuentes iniciales, no solo tags.
6. Verificar chat real con los siete, cambio interlocutor, autoridad/recibos y memoria tras nueva sesión. Briefing compartido automático es requisito separado pendiente de prueba, no confundir con selector.
7. Entregar informe con SHA, tests, evidencias DB sin datos privados, resultados observables, bloqueos y rollback. Founder decide merge/despliegue.

## Prompt para Claude Code
Eres responsable de cerrar esta campaña, no de rediseñarla. Lee este handoff y los expedientes, toma las ocho ramas desde main vigente, converge con cuidado, ejecuta las pruebas reales y corrige únicamente carencias de integración y seguridad. Prioriza que los siete empleados estén operativos con su patrimonio autorizado. No declares completado lo que no puedas probar. Si falta aprobación, acceso a DB o mecanismo nativo de upgrade/publicación, informa con evidencia y deja la intervención preparada sin simularla. No merges main ni despliegues sin autorización expresa.
