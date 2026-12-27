# SOPs futuros y experiencia de Juan
No son SOP activos ni identificadores existentes: nombres candidatos para composición versionada. Reutilizar la separación de recetas de clientes/agntia/sops/dinero.ts, pero ejecutar automatismos por C5 operations/procedure v2. Contratos y datos versionados, pasos <=50, política y roles explícitos. Las fuentes/filtros son datos; no crear lógica diferente por persona.
 
| SOP candidato | Disparador | Unidad / salida | Condición de aceptación |
|---|---|---|---|
| funding.seed-import | manual tras aprobación | lote Markdown Agntia Clientes | fuente original SHA+fila, separación entidades/programas/calls, sin pérdida de pistas |
| funding.discover-sources | semanal autorizado | candidatos por país | motivo, URL/parent, revisión humana antes de activar |
| funding.scan-source | dueAt / system trigger | lote página por sourceId | evidencia, cursor atómico, retry idempotente |
| funding.verify-call | nueva candidata/revisión | edición con evidencias por campo | primarias y discrepancias preservadas |
| funding.assess | verified/profileChanged | assessment por versión y proyecto | razones/unknown y cálculos deterministas |
| funding.daily-brief | 08:00 Atlantic/Canary | un digest de delta y salud | no duplicar fecha/tenant, mostrar faltantes |
| funding.urgent-change | prórroga, suspensión o vencimiento cercano | aviso interno | dedupe revision+tipo+destinatario, sólo si material |
| funding.partner-map | manual/semanal autorizado | lista de proyectos y posibles socios | origen CORDIS/Eureka + ruta colaboración, no contactos automáticos |
| funding.prepare-dossier | Juan selecciona | índice memoria técnica, calendario, presupuesto, evidencia | draft explícito, sin solicitud |
| funding.audit-coverage | semanal | matriz país × fuente × última ejecución | retraso y bloqueos visibles |
 
Capacidades candidatas mínimas (nombres sujetos a registro y colisiones): funding.source.listDue, funding.source.fetchBatch, funding.call.ingestRevision, funding.call.verify, funding.assessment.compute, funding.brief.publishInternal, funding.dossier.prepareDraft. source.fetchBatch tiene egress externo autorizado y límites; ingestRevision/assessment/publish son escrituras durables internas, no operaciones de lectura ficticias. Cada capability fija contractDigest, inputs tipados (sourceId/callId/ref, nunca URL cruda ni tenant del modelo), effect/risk/outcome, size, timeout y permisos; usar runner gobernado. La verificación puede requerir paso LLM acotado: JSON schema, evidence ref obligatoria, salida abstiene cuando no sabe; no ejecuta herramientas. Cálculo y clasificación de elegibilidad por reglas deterministas. Evitar confundir publicación interna con envío externo.
 
## Día a día
08:00 Juan abre el espacio de financiación (proyección de lectura, no otra app). Informe compacto: novedades reales, revisiones y cierres, estado de fuentes, top 5/10 elegibles preliminares, proyectos del software, razones, cuánto requerirían de caja, requisitos por confirmar, fecha de acción. Separar subvención, préstamo, premios, licitaciones, compute/infra y socios. Campo «financiación máxima» debe etiquetar beneficiario/consorcio/global. Si cero novedades, informar «sin cambios en X de Y fuentes, Z fallaron», no declarar «no hay nuevas ayudas».
 
## Superficie
- Vista inicial: filtros 10→1, modalidad, proyecto, país, plazo, anticipo, aporte propio, elegibilidad/evidencia. Contadores por tipo, buscar sobre campos estructurados y RAG selectivo.
- Ficha de oportunidad: estado, fuente oficial abre en enlace, fecha de consulta, versión, importe y moneda, cláusulas y requisitos, cambios, comparativa con perfil, próximos pasos, estimación tesorería.
- Agenda: fechas y alertas propuestas internas, no duplicar calendario/automatizaciones existentes. Usar hilo de automatización con tenant/actor validado si procede.
- Juan puede pedir «qué cambió en Francia», «qué podría pedir solo sin socios», «sólo ayudas 10/10 de fondo perdido con anticipo», «qué proyecto de Agntia encaja», «prepara expediente de X». Respuestas con evidenceRef y datos actuales; no web indiscriminada en chat.
- Dossier y pipeline: discovered→reviewed→shortlisted→draft→approved externally→submitted (solo con recibo del canal autorizado)→decision→justification; no estado ficticio. Diseño futuro no concede permiso al analista para enviar nada.
