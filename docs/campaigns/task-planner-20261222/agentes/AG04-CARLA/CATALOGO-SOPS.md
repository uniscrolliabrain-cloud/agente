# Catálogo técnico de Carla — patrimonio primero
Base padre `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Estado: `E` observado, `A` adaptación propuesta, `N` faltante/candidato; ninguna pieza está instalada ni autorizada por aparecer aquí. Consultar `clientes/agntia/sops.ts`, `packages/domain/src/sop.ts`, `docs/manual/11-CAPACIDADES.md` y [CONTEXTO-COMPARTIDO](../../CONTEXTO-COMPARTIDO/README.md). No crear un motor social paralelo.

## Piezas nativas y adaptadores observados
| Pieza | Uso y límite | Acción |
|---|---|---|
| `redes-package.ts` (`createRedesCapabilityPackage`, `createRedesPreparationPackage`) | Salud local y manifiesto de preparación con hashes de payload/rights/policy/slot, assets y `approvalId`; variante final requiere `redesC8`; preparar no publica | E/A: usar para preparar publicación y validar permisos; verificar manifiesto y versión |
| `video_preview` 1.1.0 (`@agntia/video 0.4.0`) | Preview con identidad y claim, aprobación, at-most-once; no retry automático | A: clips breves a partir de demos; no publicar |
| `motion.behavior.compile` (`iamotion alpha.0`) | Compila comportamiento visual con activos autorizados; no es generación audiovisual completa | A: piezas de vídeo; verificar límites |
| `branding.compile-design-tokens` | Compila tokens de marca aprobada; no inventa paleta | A: coherencia de perfiles y carruseles |
| `marketing_segment_audience` 1.1.0 | Requiere snapshot/revisión/permiso y aprobación; salida 512 KiB | A: adaptar segmento con Ana; no asumir proveedor |
| `vm.gmb-post-prepare` | Prepara publicación local con texto y foto opcional; salida empaquetada | E: borrador para ficha local; no publica |
| `vm.social-post-prepare` | Adapta un brief a variantes por canal con límite de caracteres | E: borradores multiformato; no publica |
| `vm.whatsapp-reply-prepare` | Borrador de respuesta con tono formal/cercano y categoría | E: preparar respuesta; no enviar ni crear consentimiento |
| `auditar-web-lead` | `read_web→llm_generate→save_artifact`; sin enviar formularios | E/A: leer presencia pública; no sondeo |
| `primer-contacto` | `recall_memory→llm_generate→save_artifact→prepare_email`; preparación no envío | E/A: solo con permiso y oposición verificadas; no sustituye bandeja de Carla |
| `verificar-base-contacto` | Juan evalúa propuesta; no concede permiso jurídico | A: handoff a Juan antes de contacto dudoso |
| `vm.audit-web` | Inspección offline de HTML (máx. 8000 caracteres) | E: revisar página o perfil propio; no navegador |

## Capacidad y contrato real
Rutas del servidor bajo `apps/server/src/` salvo nota. `engine/capabilities/redes-package.ts`, `video-package.ts`, `iamotion-package.ts`, `branding-package.ts`, `marketing-package.ts`, `final-child-packages.ts` y `vm-skill-package.ts` fijan familias, bindings y límites. `redes` final exige `redesC8` y un puerto confiable; no se presupone conector social, proveedor ni cuenta activa. Gmail, WhatsApp, Resend y Composio requieren verificar scope, identidad, permiso, recibo y reconciliación. Un manifiesto de preparación no es publicación; un `approvalId` no cubre otra versión, canal o destinatario. Procedure v2 es secuencial (1–50 pasos); escucha o producción por elemento se reparte en tareas nativas independientes con deduplicación por identidad, concurrencia acotada, checkpoint y resultado parcial. `Files` conserva originales y derivados; `RAG` describe, no autoriza. No reintentar publicación incierta a ciegas.

## Pipeline compartido propuesto (A/N)
- `C-01 escucha`: lectura autorizada de fuentes públicas o cuentas propias → normalizar canal/identificador/fecha → deduplicar → señal con enlace y contexto → clasificación cognitiva → hipótesis o pregunta. No recopilar datos privados innecesarios ni eludir reglas.
- `C-02 conversación`: evento entrante → identidad y canal confiables → clasificación orientación/interés/incidencia/oposición → conocimiento autorizado → borrador → autorización aplicable → envío por capacidad existente → recibo → reconciliación. Una negativa excluye nuevos contactos; comprobar estado vigente antes de enviar. Incidencia a Pedro, interés a Marcos, pregunta recurrente a Juan.
- `C-03 distribución`: brief y activo versionado de Ana/Pedro → adaptación por canal → comprobar derechos, afirmaciones, accesibilidad y reglas → aprobación de versión/canal → publicación → confirmación del proveedor. No publicar por preparar.
- `C-04 relaciones`: contexto comunitario → aportación útil → propuesta de participación → autorización → conversación legítima → seguimiento o cierre. Colaboración no es contrato; reseñas voluntarias, sin incentivos condicionados ni testimonios ficticios.
- `C-05 aprendizaje`: eventos reales → métricas deterministas con periodo y denominador → preguntas recurrentes e hipótesis → revisión con Ana, Marcos, Pedro y Juan. Alcance, interacción, conversación útil, oportunidad, aceptación y cobro son distintos; Antonio confirma caja.

## Boilerplates candidatos (esquemas de diseño, NO contratos instalados)
- `CommunityMap`: `{communityKey, sourceRef, channel, rulesRef, audienceHints[], observedAt, unknowns[]}`. Enlace y reglas verificables; sin perfilado sensible.
- `PublicSignal`: `{signalKey, channel, sourceRef, observedAt, excerptRef, context, hypotheses[], permissionStatus:"public_signal"|"permitted"|"opposed"|"unknown", dedupeKey}`. Señal pública no es consentimiento.
- `ProfileAudit`: `{profileRef, version, observedAt, brandRef, consistencyFindings[], missingRefs[], proposedFixes[], unknowns[]}`. Sin buscar fallas explotables.
- `ChannelBrief`: `{briefRef, channel, audienceRef, offerRef, claimRefs[], assetRefs[], policyRefs[], approvalNeeded, unknowns[]}`. Brief de Ana adaptado; no publica.
- `ClipSpec`: `{clipRef, demoRef, version, targetChannel, durationLimit, scenes[], captionsRef?, rightsRefs[], claimRefs[], approvalState}`. Antes/después sintético etiquetado cuando corresponda.
- `ContentFamily`: `{familyKey, briefRef, variants:[{variantRef, format, textRef, mediaRefs[], limits, status}], reviewRefs[]}`. Borradores versionados y deduplicados.
- `PublishRequest`: `{requestRef, assetRef, version, channel, accountRef, scheduledAt?, approvalRef, rightsRefs[], policyChecks[], idempotencyKey}`. Aprobación específica de versión/canal; envío solo por capacidad existente.
- `ConversationDraft`: `{threadRef, channel, category, draft, policyRefs[], permissionCheckRef, status:"draft"|"blocked"}`. No enviar sin recibo y permiso vigente.
- `CommunityReceipt`: `{requestRef, providerRef?, confirmed, receiptRef?, uncertain, observedAt, limitations[]}`. Receipt confirmado u `incierto`; no se repite a ciegas.
