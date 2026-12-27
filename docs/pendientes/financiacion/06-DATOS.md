# Modelo de datos y trazabilidad (propuesta)
Aplicar el Store/PG y tenant scope vigentes. Antes de decidir tabla dedicada, probar records y query/indexes con volumen representativo; añadir migración e índice si medición lo exige. No agregar nuevo store ni identidad. Separar datos públicos, clasificación privada y documentos de solicitud. Identificador de cada entidad estable, revisiones inmutables, vistas reconstruibles.

| Registro lógico candidato | Campos esenciales |
|---|---|
| source | sourceId, publisher, jurisdiction(s), collection, canonical URL, status, schedule, terms, adapterVersion, allowedHosts, approvedRevision, owner/tenant |
| sourceCursor | sourceId, increment token/watermark, lastAttempt, lastSuccess, nextDueAt, lease/fence, status y error redactado |
| crawlRun | runId, sourceRevision, window, started/completed, correlationId, requests/pages, HTTP status, bytes, cost, outcome, cursor before/after, receiptRef |
| snapshot | sourceId, external ref, original/final URL, retrievedAt, effectiveAt, MIME, bytes, sha256, storageRef, original locale, parser version, expiry policy |
| entity | stableId, kind=publisher/programme/call/topic/edition/notice/procurement/award/credit/equity/service, parentId, canonical official ID, alias refs, source |
| opportunityRevision | entityId, contentDigest, validFrom, observedAt, status, title original/translated, funding modality, geography, dates/timezone precision, amount fields, eligible beneficiaries, links, restrictions, clause evidence refs |
| evidence | snapshotId/page/selector/JSON pointer, excerpt breve permitida, text hash, capturedAt, authoritative role, field name, original value, parser/extractor/version |
| assessment | opportunity revision + profile revision + project revision + policyVersion, eligibility enum, priority, reasons, missing facts, requirements, funding/cashflow estimates, reviewer |
| shortlist / dossier | tenant, owner, Juan assigned ref, selected revision refs, milestones, actions proposed, state, audit receipts, documents private refs |

No guardar contenido duplicado expuesto en el índice general; blobs grandes referenciados fuera de filas con ACL y hash (usar servicio de archivos existente si cumple aislamiento y retención; validar). No recopilar datos identificativos de adjudicatarios por defecto.

## Identidad y deduplicación
- ID oficial por namespace (BDNS código; UE topic/call ID+edición; FSTP proyecto+call+round; TED publication/notice ID y revisión). Cada nueva edición conserva identidad separada. ID determinista de fuente + externo cuando no haya identificador global. Alias de URL, idioma, mirror, RSS y boletín.
- Primero exact matching IDs; luego comparar publicador, programa, edición, familia, deadline, cuantías y texto normalizado. Similaridad textual sólo candidata: no fusionar automáticamente si ediciones/identificadores difieren. Fusión revisable con trazabilidad de aliases; permitir split. Un programa paraguas y su hijo no son duplicados ni dos grants iguales.
- Un hash de contenidos de campos normalizados marca cambio material. Nuevo snapshot con sólo CSS/tracking no genera alerta. Corrección legal, plazo, importe o elegibilidad crea revisión; preservar anteriores, señalar discrepancia. Fuente primaria jurídica y autoridad gestora prevalecen para campos relevantes; contradicción no resoluble → disputed, ninguna fecha fiable.
- Claves idempotentes: gate propuesta (tenant, sourceId, policyRevision, slot); tarea/lote añade pagina cursor y digest; snapshot digest; revisión (entityId, canonicalDigest). No usar hora actual aleatoria. CAS para avance de cursor; no marcar tarea confirmada si persistencia parcial. Paginar keyset conforme al Store. Guardar evento/recibo tras transacción durable; en restart reconciliar por claves.
 
## Normalización financiera y temporal
amount: currency ISO, cents exactos o decimal con escala autorizada, scope per beneficiary/per consortium/total call/unknown, min/max, cap nullable, grantRate, advancePct, reimbursement rule, ownContribution, guarantees, tax handling, de minimis/state-aid regime (clause). No convertir moneda sin tipo/fuente/fecha y conservar el original. No sumar presupuesto total de programa como ayuda individual. Si falta cifra, null y reason. Separar modalidad no reembolsable, loan, equity, service/cloud, prize, procurement.
dates: sourceDate raw, precision exact/date-only/estimated/unknown, timezone, opening, deadline, planned/revised/actual/cancelled, observedAt. No inferir hora 23:59; comparar conservador y pedir corroboración. Relacionar prórroga/corrección con revisión original. Estado fuente (observed/verified/stale/disputed/withdrawn) independiente de status convocatoria (planned/open/closed/suspended/cancelled/unknown) y elegibilidad.
 
## RAG y búsqueda
PG es verdad; filtros jurisdicción, deadline, modalidad, elegibilidad, prioridad y cifras se ejecutan con datos estructurados antes de RAG. Ingestar sólo bases/revisiones relevantes a RagService con sourceId/digest y scope autorizado; preservar pins y revocación. Preguntas de Juan exigen referencias actuales y validación de datos antes de mostrar. Fast consulta proyección preparada; no solicita web por cada turno. En docs fuente retirar/archivar revisiones, no borrar trazabilidad. Evitar indexar cada PDF masivo: seleccionar por shortlist y presupuestos.
