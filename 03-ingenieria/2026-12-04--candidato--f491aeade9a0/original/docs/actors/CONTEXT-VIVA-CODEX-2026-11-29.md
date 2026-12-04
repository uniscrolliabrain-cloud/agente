# Transferencia de contexto VIVA / CODEX → ACTORS

Este briefing amplía tu conocimiento del repositorio. No modifica tu mandato, método, calendario ni ownership. Continúa con tu trabajo. Contrasta las referencias con el código vigente: las propuestas VIVA no son contratos certificados ni obligan a conservar abstracciones redundantes.

## Convergencia
ACTORS aporta identidad, especialización, conocimiento y proyecciones profesionales. Codex aporta integración de apps y superficies existentes. VIVA aporta contratos de gobierno, compilación, causalidad, evidencia y representación. Interesa un lenguaje común, no tres catálogos independientes.

Tu auditoría de 34 contratos, 217 declaraciones y 216 IDs, 18 superficies principales y 54 secciones de metaapps es una fuente importante. Mantener separados IDs nativos, identidad semántica, instancia tenant y revisión. refund.issue duplicado requiere contraste, no renombrado automático. bank.reconcile existente prevalece sobre nombres inventados. K1–K5 son niveles de conocimiento, nunca permisos.

## Referencias actualizadas
Rama integration/viva-codex:
- docs/viva/11-CIERRE-IMPLEMENTACION-REPRESENTACION.md
- docs/viva/12-BRIEFING-CODEX-APPS-REPRESENTACION.md (fc610839)
- packages/domain/src/semantic-lexicon.ts (c10de773)
- packages/domain/src/representation-ontology.ts (da5df268)
- apps/server/src/engine/cognition/v2/representation-publication.ts (64dfa448)
- graph.ts (10c78919, 0882b8fe)
- representation-selection.ts (916cf656, 13d3de12)

## Léxico compartido
semanticIdentitySchema: family + key canonical slug. semanticReferenceSchema: semantic + tenantId + instanceId + revision. semanticBindingSchema: semantic + source + nativeId. semanticKey produce family:key. semanticLexiconSchema versión 1.0 y revisión positiva, bindings únicos por fuente/familia/nativeId y fuente/identidad.
Familias actuales: tenant, domain, entity, actor, capability, skill, pattern, sop, pipeline, event, card, app, metaapp, workspace, view, component, intent, interaction, ui-state, evidence.
No convertir esto en renombrado masivo. Los IDs existentes y sus contratos prevalecen; usar correspondencias explícitas. Diferenciar identidad global ACTORS, personaId local, principal autenticado, instancia organizativa y representación. El léxico es provisional y puede necesitar reconciliación con tus contratos. No introducir otra familia o sinónimo sin contrastar semántica.

## Representación
representationOntologySchema contiene lexicon, surfaces y relations. Superficies app/metaapp/workspace/view/component; mode static/adaptive/served, revision, viewKind opcional. Relaciones contains, represents, supports-intent, offers-interaction. Contención acíclica. represents apunta a domain/entity/capability/skill/sop/card/evidence/ui-state. ActorCard y graphProposal ACTORS son proyecciones descriptivas, no hechos operativos. La relación entre actor y superficie puede derivarse de conocimiento y asignaciones sin otorgar permisos. No forzar una relación actor-superficie en el enum actual si no corresponde; documentar la necesidad para reconciliación.

Publicación VIVA: RepresentationPublication valida manifiesto, digest, revisión, tenant y aprobación mediante puerto todavía no conectado. Registros representation-revisions y representation-ontologies/active. Evento ui.representation.published con revision, lexiconRevision, manifestDigest, approvalId. Grafo consulta manifiesto y evento durable, revalida revocación. Selector filtra modos y superficie preferida, política canRepresent, devuelve procedencia con publicationEventId, manifestDigest, revisiones, requestDigest y decisionDigest, authority none. Todavía no hay wiring efectivo, consumidor de propagación ni recibo durable de selección. No confundir digest con autorización.

## Cognition y conocimiento profesional
HumanTurnJournal vincula turno, actor, tenant, thread/run y evento. TurnEvidenceReader agrega prompts, recibos, origen Slow, propuestas, tarjetas, pensamientos, grafo, resultados runtime y auditoría kernel. Slow origin threadId/runId/inputEventId permite correlación causal. La información ACTORS puede ser candidata a conocimiento profesional recuperable, nunca contexto autorizado por sí sola. Mantener las seis clases de memoria ACTORS separadas; no inyectar dossiers directamente ni transformar ficción en evidencia. projectActor actualmente no verifica que los componentes recibidos correspondan al digest del manifiesto; el propio documento 07-COGNITION lo reconoce. Importa distinguir procedencia editorial, artefacto compilado y evidencia operativa.

Observer independiente: metadata por defecto, consentimiento semántico específico, Gemini separado, historial durable y contexto revalidado. Puede explicar decisiones cuando exista evidencia, no atribuir pensamientos ni acciones no registradas. No tiene autoridad.

## Compilación empresarial
scripts/lib/viva-owner-preflight.ts: identidad owner existente, tenant explícito, rechazo de ambiguos, sin nueva identidad.
scripts/lib/vertical-slice-bundle.ts: modo existing-owner, personas y automatizaciones declarativas, memberships y asignaciones.
scripts/lib/viva-domain-plan.ts y viva-domain-publication.ts: plan de dominio, ontologyBundle, entidades/relaciones, referencias de capacidades y revisiones, digest y publicación gobernada provisional.
kernel/personas-bootstrap.ts: activación explícita, registros tenant:persona, malformados deshabilitados.
conversation-profile.ts: perfil descriptivo autorizado por tenant y owner, sin permisos.
El plan offline ACTORS no debe activar personas ni escribir persona-instances. Sus referencias pendientes pueden resolverse contra catálogo y compilador empresarial, no inventar otro instalador.

## Procedimientos y ejecución
pattern-compiler.ts, pattern-drafts.ts y pattern-publication.ts: borrador, digest, revisiones de capacidades, staging SOP inactivo con aprobación. Integración real de aprobación pendiente. SOPs candidatos de ACTORS son conocimiento, no procedimientos ejecutables hasta resolución, política y validación. CapabilityRunner revalida contrato antes de despacho; diferencia not_dispatched de resultado incierto, idempotencia y fencing. assistant.approve_action no autoriza autoaprobación. UI local no es SOP empresarial.

## Apps y Codex
34 workspaces demo, 18 superficies principales (16 AppView + Perfil/Ajustes), 18 secciones por Tu Empresa, Agntia Code y Observabilidad: 106 nominales, no rutas independientes. Tu inventario es fuente útil para Codex. Cambios recientes en apps/ui-lab/src/apps-launcher: launcher-catalog, launcher-search, DesktopIcons, AppDrawer, AppTransition, WorkspaceDemo, scenarios, CSS y estado. Revisar snapshot actual, no asumir autoría o exhaustividad. ViewSpec, WorkspaceSpec y ViewEnvelope son contratos existentes; evitar renderer alternativo. No conectar data real ni modificar diseño aprobado ahora.

## Coordinación
Interesa que tus catálogos, conocimiento K1–K5, dominios, referencias de SOP y proyecciones de actor puedan cruzarse con el inventario real de Codex y el léxico VIVA sin duplicación. Puedes señalar equivalencias, conflictos, relaciones faltantes y propuestas de reconciliación en tus documentos según tu propio método. No se pide que edites kernel, runtime, bus, grafo, bootstrap ni UI compartida desde ACTORS. La información nueva es contexto para tus decisiones, no una orden de reestructurar lo que ya funciona.

Los 24 macroturnos adicionales VIVA produjeron 73 commits sin pruebas ejecutadas; estado IMPLEMENTATION_INCOMPLETE / NOT_CERTIFIED. Tus propios informes también distinguen drafts, proyecciones y operación real. Mantener esa precisión. No merge a main ni deploy sin autorización.
