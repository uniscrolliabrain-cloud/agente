# BIOPSIA-33 — recolección del 13 de diciembre de 2026

Estado: candidato acumulativo de integración, NO CERTIFICADO. Rama única biopsia-33-convergencia. Base main bd700a7e8e11d633ae3eaada9eca62ca020fcc6d. Durante la recolección main avanzó a a6f31cf9c24425402ed0c3ad452fb9d7cd98bef0 por trabajo externo; incorporado íntegramente (7 rutas sin solapamiento). Esta operación no escribió main. Sin despliegue, force, eliminación de ramas ni cambios de secretos.

## Alcance y prueba de recolección
- Las 27 ramas de ejecución B31/B32 fijadas por SHA: 129 + 23 commits funcionales exclusivos, todos con fecha de committer 2026-12-13 UTC. Todos los 152 SHAs aparecen en la ascendencia de la rama acumulativa. Los seis B32 sin commits nuevos son ancestros de B31 ya preservados.
- [INVENTARIO-B31.json](INVENTARIO-B31.json) y [INVENTARIO-B32.json](INVENTARIO-B32.json): inventario individual de SHAs, mensajes, fechas y blobs de origen/final. B31: 72 blobs exactos, nueve sustituciones explicadas; B32: 19 exactos, dos sustituciones explicadas. Cero commits ausentes, cero diferencias sin atribuir en los snapshots verificados. No se afirma revisión semántica exhaustiva de cada línea ni equivalencia de comportamientos.
- 190 documentos exactos de las ramas centrales B30 V2, B31 y B32. 74 commits documentales distintos en su ascendencia (incluyen los commits de fundación ya heredados). Ramas centrales congeladas: 62e2fe5a66ace7004eb926a346c357c7b1fbc0fa, af56adaeaa78406724be1634845d0c8231ea4644, 3e50f851985447111af9833a9e001647ae72145e. Se usó B31 más reciente, no la copia histórica contenida en B32.
- Scope explícito: campañas de biopsia y candidatos relacionados, no barrido de todos los commits de las 282 ramas del repositorio ni otros repos. Relectura de refs de biopsia confirma puntas de trabajo sin cambios al cierre del inventario.
- El único solapamiento independiente B31/B32 en actions.ts conserva la versión B32 AG4 (hash en retry, proyección de aprobación requiere status approved y hash exacto, quorum durable). Los restantes cambios sucesivos de B32 heredan sus bases B31.

## Recolección, cableado y recuperación
| Commit B33 | Contenido |
|---|---|
| b0ab14ec | Identidad, kernel, autoridad, runtime, almacenamiento B31 |
| 18fc1d8a | Eventos, cognición, conocimiento, patrones, C9 B31 |
| 69fd5d30 | Gate, admisión, propuesta, Procedure, Slow B32 |
| 569b5040 | JEV, Fast, memoria, RAG y registry B32 |
| b8d1fa90 | Reconciliación actions.ts |
| 3f5bd32c | Montaje JWT read-only y PDP fresco; signed links, CAS exacto, maxRefs, logging 5xx, cancelación y guard de operación |
| ccda4010 | Recuperación del drenaje Slow cuando falla observación, cancelación antes de claim, relectura de evidencia y test histórico |
| b02f6fac | Archivo exacto de documentos centrales y su ascendencia |
| 08667a35 | Recuperación de 13 métodos informativos, freeze en prompt de admisión y conexión al renderer existente en provider; test focal |
| c6ae2e47 / b6026a44 | Verificación de ascendencia y blobs de los 152 commits |

## Patrimonio P03 de ayer — no confundir con los commits de hoy
Biopsia-30 original diverge de main por 76 commits exclusivos, con base común c80ec7f23141e13dc2391158fa5b9933b86e966b. Las implementaciones exclusivas de esa rama son del 12 de diciembre; el único commit exclusivo del 13 de diciembre es BIO-03 documental 2a0ca60f61ec6587303c8195399b140e8016e4c2. Se conserva el informe exacto, además del BIO-22 original como evidencia histórica, en fuentes/. No se fusiona el árbol antiguo ni se declara integrado su historial funcional completo. Fuente P03 previa plano/convergencia-p03-final b8e366d4e5c3d3045fd20a52e8827bd1f02b19b2; [PATRIMONIO-P03.json](PATRIMONIO-P03.json) registra todos los paths y commits de la divergencia, incluso los que el endpoint compare trunca. Se adaptaron específicamente e0f15248/6e289492 (drenaje y shutdown) y las guías de skills/revalidación de observación del patrimonio P03. El resto queda localizable y no se elimina. BIO-22 de V2 todavía es plantilla en el snapshot central, no se proclama entregado.

## Residuales de integración que impiden certificar
1. P0: JWT/PDP ahora montados; probar HTTP revocación, roles legacy, provisionamiento explícito, sesión y dos tenants. No declarar cierre por montaje. Validar tests que usen dobles del Store ahora que withWrite exige CAS exacto.
2. Kernel: confirmar concurrencia, writeReady, contratos snapshot/replay, locks y reservas con Store real; los tres B32 kernel sin commits no equivalen a pérdida (B31 AG2 aportó 11).
3. Authority/Runtime: cerrar admisión held -> decisión durable -> release y reconciliación crash/CAS; firmas deferred ligadas a hash en actions-deferred.ts; revisar resultado opcional genérico vs retry_safe (B32 protege marcadores accepted/unknown, aún hay legado). Validar leases, cancellation, receipts, Stripe y Google generación en consumidores; no efectuar llamadas reales. Loader C8 y pins reales aún sin montaje certificado.
4. Persistencia: conservar COGNITION_V2_SHARED_RLS_NOT_CERTIFIED y guardas de audit hasta migración explícita y PostgreSQL 17 restringido; no quitar flags ni ampliar permisos. Revisar readiness, ontology, heartbeat, GUC y CAS físico, mantenimiento por cursor total y recuperación de files.
5. Slow: productor de drafts y receptor C4 ya presentes; todavía falta puerto de composición confiable que resuelva rol ejecutor, destino instalado y evidencia fresca desde job, idempotencia y autorización. No activar ejecución automática ni inferir roles del modelo. JEV sigue fail-closed sin policy/consentimiento. Métodos de skills son informativos, no trece algoritmos certificados. Revisar compatibilidad de prompts congelados y replay de trabajos admitidos antes del cambio. Medir Fast C11 y reconexión real; aclarar semántica budget=0.
6. RAG/memorias/Observer: pruebas de revocación, retención, ranking versionado, replay, transacción y causalidad; ACK de MetaHints tras recibo de entrega durable. Pattern Factory debe montar prepare/stage/activate con doble aprobación y evidencia de evento; no crear store paralelo.
7. Empresa/actores: B31 BuildApplier y B32 registry recogidos; C9 publicación, organización, delegación, cache y lifecycle nativo de assignments requieren contraste y pruebas. Los dos B32 sin commits no se consideran completados. Evaluar patrimonio P03 anterior antes de construir.
8. Gates: typecheck servidor/web/worker, pruebas focales, suite completa sin proveedores, capacidades, arquitectura, siete audits, smoke y PostgreSQL aislado. No se ejecutaron localmente por acceso solo API GitHub. No marcar certificado hasta evidencia del SHA exacto. Nada a main ni deploy.

## Próxima decisión
Trabajar únicamente sobre esta rama acumulativa. No abrir otros agentes en ramas antiguas ni borrarlas mientras queden fuentes históricas fuera de integración. Revisar rojos del candidato, aplicar wiring pendiente y certificar por circuito, no por cantidad de commits.
