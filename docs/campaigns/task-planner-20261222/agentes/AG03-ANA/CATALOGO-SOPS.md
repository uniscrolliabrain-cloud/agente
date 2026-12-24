# Catálogo técnico de Ana — patrimonio primero
Base padre `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Estado: `E` observado, `A` adaptación propuesta, `N` faltante/candidato; ninguna pieza está instalada ni autorizada por aparecer aquí. Consultar `clientes/agntia/sops.ts`, `packages/domain/src/sop.ts`, `packages/domain/src/kernel-contracts.ts`, `docs/manual/11-CAPACIDADES.md` y [CONTEXTO-COMPARTIDO](../../CONTEXTO-COMPARTIDO/README.md). No crear un motor de marketing paralelo.

## Piezas nativas y adaptadores observados
| Pieza | Uso y límite | Acción |
|---|---|---|
| `auditar-web-lead` | `read_web→llm_generate→save_artifact`; evidencia pública sin enviar formularios | E/A: reutilizar hallazgos para argumentos; no convertir señal en intención de compra |
| `revisar-pipeline` | `query_business→llm_generate→save_artifact`; narrativa sobre agregados | E/A: calcular embudo por código y usar LLM solo para resumir |
| `resumen-negocio` | Informe agregado negocio | E: contexto; no sustituye analítica de campaña |
| `marketing_segment_audience` 1.1.0 | `marketing-package.ts` y final-child-packages; requiere snapshot/revisión/permiso y aprobación; salida 512 KiB | A: segmentación asistida con proveedor no asumido; validar IDs exactos y revalidación |
| `@agntia/sdk 0.1.0` / `@agntia/marketing-sdk` | Contratos declarados de marketing; proveedores deshabilitados en repo hijo | E/N: inspeccionar contrato y puerto; no instalar por prompt |
| `branding.compile-design-tokens` | Compila tokens de marca aprobada; no inventa paleta | A: consistencia visual de landing y piezas |
| `video_preview` 1.1.0 (`@agntia/video 0.4.0`) | Preview con identidad y claim, aprobación, at-most-once | A: guiones y previews; no publicar |
| `motion.behavior.compile` (`iamotion alpha.0`) | Compila comportamiento visual con activos autorizados; no es generación completa | A: piezas de demo; verificar límites |
| `webstudio.audit.html`, `webstudio.artifact.inspect` | Inspección de artefacto web aprobado; no crawler de URL arbitraria | A: auditar prototipos de landing ya aprobados |
| `vm.social-post-prepare` | Adapta un brief a variantes por canal con límite de caracteres | A: preparar variantes; no publicar |
| `vm.propuesta` | Borrador HTML en sandbox; revisión obligatoria | A: propuesta de campaña o landing; no sustituye aprobación |
| `sales.quote.calculate` 1.0.0 | Requiere refs, revisión, `snapshotDigest` y aprobación | A: escenarios con Antonio; cálculo no aceptación ni gasto |

## Capacidad y contrato real
Rutas del servidor bajo `apps/server/src/` salvo nota. `engine/capabilities/marketing-package.ts`, `final-child-packages.ts`, `branding-package.ts`, `video-package.ts`, `iamotion-package.ts`, `webstudio-package.ts` y `vm-skill-package.ts` documentan paquetes, bindings y límites. Verificar IDs, schemas, versión y puerto antes de implementar; no mezclar versiones legacy/final. Procedure v2 es secuencial (1–50 pasos); lotes de variantes o landings se diseñan como tareas nativas independientes con deduplicación, presupuesto, concurrencia acotada, checkpoint y resultado parcial. Cualquier gasto, publicación o envío es una operación separada bajo autoridad y recibo; un borrador no es efecto. Métricas y asignaciones se calculan por código: conservar periodo, fuente, denominador, cobertura y deduplicación; si el denominador es cero o la atribución es insuficiente, devolver desconocido, no cero ficticio. Gasto aprobado, comprometido y confirmado son estados distintos.

## Pipeline compartido propuesto (A/N)
- `A-01 señales`: fuentes autorizadas → normalizar y deduplicar → `MarketSignal` con procedencia → hipótesis de segmento y brief. No confundir señal con intención de compra.
- `A-02 factoría`: brief versionado → variantes de copy, guion, landing y activo → validación de derechos, precisión, accesibilidad y CTA → artefacto versionado → revisión humana. No publicar por generar.
- `A-03 captación`: landing o canal autorizado → evento de consulta con fuente y consentimiento cuando proceda → deduplicación → oportunidad y handoff a Marcos. Probar CTA con destino controlado.
- `A-04 campaña externa`: propuesta con canal, audiencia, versión, presupuesto máximo, moneda, periodo y criterio de parada → aprobación específica → ejecución → recibo del proveedor → reconciliación. Sin proveedor, preparar alternativa orgánica. No reintentar gasto incierto a ciegas.
- `A-05 aprendizaje`: eventos reales → métricas deterministas → hipótesis de mejora → propuesta de variante → revisión con Juan y responsables. Conservar fuentes y versiones; RAG no sustituye registros.

## Boilerplates candidatos (esquemas de diseño, NO contratos instalados)
- `MarketSignal`: `{signalKey, sourceRef, observedAt, segmentHint, observation, hypotheses[], unknowns[], collectionPolicyRef}`. Verificador: fuente autorizada y fecha.
- `SegmentBrief`: `{segmentKey, territoryRef, needHypotheses[], sourceRefs[], exclusions[], unknowns[], priorityReason}`. Sin cifras inventadas.
- `CampaignBrief`: `{campaignKey, revision, offerRef, audienceRef, problemRef, channel, cta, claimsAllowed[], budgetLimit?, currency?, start?, end?, stopCriteria[], approvalRef?}`. Aprobación de contenido no es aprobación de gasto.
- `CreativeAsset`: `{assetRef, familyKey, version, channel, format, claimRefs[], landingRef?, ctaRef?, rightsRefs[], reviewState, approvedBy?}`. Borrador/revisión/aprobado/publicado son distintos.
- `LandingSpec`: `{landingRef, version, offerRef, heading, proofRefs[], ctaRef, destinationRef, accessibilityChecks[], testPlan}`. CTA con destino controlado; no formulario real sin autorización.
- `MarketingMetricSnapshot`: `{period, sourceRefs[], coverage, denominators, counts, computedAt, dedupeKey, unknowns[]}`. Cálculo determinista; `unknown` si falta denominador.
- `InvestmentScenario`: `{scenarioRef, campaignKey, spend?, expectedRange?, assumptions[], ownerRefs[], decisionNeeded[]}`. Sin gasto; Antonio confirma caja.
- `LearningProposal`: `{hypothesisRef, evidenceRefs[], result, confidence, nextVariantRef?, ownerRef}`. No declarar ganador con muestra insuficiente.
