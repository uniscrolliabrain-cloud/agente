# Catálogo técnico de Juan — patrimonio primero
Base padre `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Estado: `E` observado, `A` adaptación propuesta, `N` faltante/candidato; ninguna pieza está instalada ni autorizada por aparecer aquí. Consultar `apps/server/src/files.ts`, `clientes/agntia/sops.ts`, `docs/manual/11-CAPACIDADES.md`, [SOPS-ACADEMIA-COGNICION](../../CONTEXTO-COMPARTIDO/SOPS-ACADEMIA-COGNICION.md) y [CONTEXTO-COMPARTIDO](../../CONTEXTO-COMPARTIDO/README.md). No crear un motor documental ni de conocimiento paralelo.

## Piezas nativas y adaptadores observados
| Pieza | Uso y límite | Acción |
|---|---|---|
| `files.ts` (`import`, `ingestSource`) | Importación durable con hash, `fsync`, `rename` y publicación transaccional; reconciliación; admite audio/vídeo/ZIP en base inspeccionada | E: reutilizar para originales y derivados; límite normal 10 MiB, media configurable `AGNTIA_MEDIA_MAX_MB` (200 MiB por defecto en el corte); no certificado para extracción segura ni workspace completo |
| File Manager histórico (original/working/snapshots/exports) | Diseño candidato sobre Files/Computer, con manifiesto y estructura relativa | A: recuperar como capacidad candidata; rechazar traversal, symlinks/hardlinks, archivos especiales y límites de expansión; no crear otro motor |
| `verificar-base-contacto` | `llm_generate→save_artifact`; evaluación candidata de base de contacto | E/A: propuesta interpretativa, no autoridad jurídica; Juan aporta evidencia a Marcos |
| `clientes.case.read({caseId})` | Requiere binding autorizado; devuelve estado de caso | E: lectura tipada, no CRM universal ni permiso general |
| `clientes.case.open({eventId})` | Requiere aprobación y puerto de apertura; recibo confirmado tras commit | E: no abrir caso sin autoridad y contrato |
| `vm.alta-cliente` | Valida `name, company, cif, email, need?, budget?`; devuelve `valid true` o error | E: validar candidato, no alta efectiva; no usar como fuente de verdad |
| `auditar-web-lead` | `read_web→llm_generate→save_artifact`; sin enviar formularios | E/A: conservar evidencia pública; no sondeo |
| `plan-implementacion-piloto` | `recall_memory→llm_generate→save_artifact`; plan, no ejecución | E: referencia para expediente técnico, no prueba de entrega |
| RAG/COG candidatos | `SOPS-COGNITIVOS-Y-RAG.md`: COG-001–020 y RAG-001–025 como diseños documentados | N: no instalados; contrastar contrato y fuente antes de usar |
| Captura y transcripción | Captura en OPPO/archivo; transcripción con marcas temporales; proveedor Gemini u otro autorizado no asumido | A/N: original intacto, transcripción literal separada de interpretación; no afirmar STT ni permiso de transferencia |

## Capacidad y contrato real
Rutas del servidor bajo `apps/server/src/` salvo nota. `files.ts` usa `MAX_BYTES = 10 * 1024 * 1024` y `MEDIA_MAX_BYTES` desde `AGNTIA_MEDIA_MAX_MB` (200 por defecto); antes de implementar, verificar límites, MIME, almacenamiento y contratos de importación. `PG` almacena metadatos y fichas; no requiere binarios grandes. Un original tiene id estable, ubicación/referencia, revisión, tipo, tamaño, hash verificable, fecha, autor y ámbito de acceso. Un derivado tiene original y revisión, tipo, segmentos/páginas/tiempos, versión de extracción, modelo si aplica, estado y revisión humana. Una ficha tiene tema único, texto breve, fuente y segmento, vigencia, ámbito, tipo epistemológico (hecho/hipótesis/objetivo/historia/decisión) y relaciones justificadas. No diseñar tablas nuevas antes de contrastar store y rag-sources existentes. RAG recupera conocimiento autorizado; no concede permisos ni ejecuta instrucciones. Procedure v2 es secuencial; el procesamiento por documento o expediente se reparte en tareas independientes con hash, idempotencia, checkpoint y reconciliación.

## Pipeline compartido propuesto (A/N)
- `J-01 patrimonio`: inventario autorizado → normalizar identidad/revisión → deduplicar → mapa de fuentes con acceso y vigencia. No sobrescribir originales.
- `J-02 oferta y marca`: fuente vigente → ficha pequeña con procedencia y alcance → revisión → recuperación por profesional. Una ficha no sustituye el original ni autoriza uso.
- `J-03 conocimiento`: original → extracción/transcripción → interpretación revisable → ficha con fuente, segmento, vigencia, ámbito, responsable y tipo → revisión → recuperación autorizada. Contradicciones visibles; revocación y sustitución versionadas.
- `J-04 expediente`: referencias de cliente, oportunidad y encargo → propuesta versionada, aceptación, permisos, documentos, pruebas → vínculos y pendientes. Otros confirman cobro, entrega y aceptación; Juan conserva evidencia.
- `J-05 captura`: grabar/importar → conservar original antes de procesar → destino Drive/GitHub/OPPO según tamaño, acceso y disponibilidad → derivados independientes → revisión. Fallo de red conserva captura local; no afirmar subida completa sin recibo.
- `J-06 obligaciones`: jurisdicción y situación → fuente oficial vigente → requisitos y fechas verificadas → revisión profesional → propuesta de agenda. No inventar impuestos, plazos ni compromisos.
- `J-07 aprendizaje`: experiencia acreditada → síntesis con responsable → SOP empresarial narrativo candidato → revisión → decisión del fundador. Separar SOP narrativo de contrato computacional; nunca activar por extracción automática.

## Boilerplates candidatos (esquemas de diseño, NO contratos instalados)
- `SourceInventory`: `{sourceId, locationRef, kind, revision?, ownerRef, accessScope, lastCheckedAt, status, gaps[]}`. Una fuente declarada no es fuente leída.
- `OfferKnowledgeCard`: `{offerRef, version, scope, exclusions[], sourceRefs[], validFrom?, validUntil?, ownerRef, status, unknowns[]}`. Vigencia y alcance explícitos.
- `TerritoryEvidence`: `{territoryRef, sourceRef, observedAt, identityKey, facts[], duplicates[], unknowns[], freshness}`. Para Marcos; no ficha aceptada por sí sola.
- `ProcedureReference`: `{procedureRef, sourceRef, version, kind:"sop_narrative"|"blueprint"|"candidate", ownerRef, inputs[], outputs[], authorityNotes[], unknowns[]}`. Para Pedro; no se instala.
- `BrandResource`: `{resourceRef, version, brandRef, rightsRefs[], channels[], sourceRef, validUntil?, status}`. Para Ana/Carla; permiso de uso explícito.
- `CommercialDossier`: `{opportunityRef, revision, sourceRefs[], offerRef?, permissionRefs[], documents[], evidenceRefs[], pendingRefs[], gaps[]}`. Conserva evidencia; no crea aceptación.
- `ObligationItem`: `{obligationRef, jurisdictionRef, officialSourceRef, requirement, dueDate?, status, reviewRef?, unknowns[]}`. Sin asesoría inventada.
- `KnowledgePriority`: `{cardRef, utilityForRefs[], evidenceRefs[], freshness, gaps[], proposal, reviewRef?}`. Prioridad propuesta, no aprobación.
