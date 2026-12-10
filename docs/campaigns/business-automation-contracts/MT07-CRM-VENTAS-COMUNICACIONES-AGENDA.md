# MT07 · CRM, ventas, comunicaciones y agenda

> 2026-12-10 · Fase 3, diseño documental.
> Main observado: 2798af73a442df9217493d60939b69dd739105d1 (PR #64).
> HEAD BA previo: ddb2878aceec291bc17c3c8477d0b706b35e4f45.
> Consume MT02–MT06; alcance BA-001…040, sin implementación.

## 1. Resumen para supervisor

Se propone un mapa de datos, operaciones y responsabilidad para los
40 SOPs de las primeras cuatro familias. No son 40 capacidades nuevas.
Los cuatro candidatos WhatsApp mantienen las secuencias de MT04.
Los otros 36 reciben un mapa de reutilización, no especificación ejecutable.
No duplicar CRM, agenda, store, bus, PDP ni aprobación.

La oleada 1 se integró en main mediante #64. La comparación desde la
base anterior devuelve 41 commits y 48 archivos. Incluye A01 y A19,
cambios de acciones, SOP executor y pruebas. El informe MT-00 registra
ensayo local y typecheck interrumpido; no atribuirle certificación posterior.
La integración no implica que A02–A08 estén terminados ni activa BA.
No rebase ni merge de nuestra rama en este turno.

## 2. Evidencia y correcciones

- CAPACIDADES.md de main distingue modo legacy y gobernado. WhatsApp
  envío y reconciliación tienen test de circuito propio con proveedor
  simulado. V2 persona figura gobernado en composición híbrida.
  Hay un SOP real por empresa probado en legacy. Reacciones y búsqueda
  de leads figuran pendientes en el registro leído.
- A19 está incorporado; informe propietario declara 29 pruebas y typecheck.
  No se han migrado filas históricas globales. No inferir procedencia.
- engine/leads.ts conserva LeadFicha con origen google_places obligatorio,
  leadRef derivado de tenant/placeId, status accepted y acceptedBy.
  No admitir leads externos simulando PlaceId ni usar acceptedBy como
  asignación de vendedor. PIPELINE_OWNER es ámbito de almacenamiento,
  no autoridad para actuar.
- LeadFollowUp tiene ref/step, threadId, replyToMessageId, to, subject,
  scheduledFor y estado. La semántica actual es correo, no omnicanal.
- followUpEligibility considera sent como abierto y exige paso previo
  enviado para progresar. Antes de encadenar pasos, caracterizar esa
  combinación con el propietario; no relajar límite tres ni reglas de baja.
- packages/domain/src/business.ts define metamodelo V1, versionado
  monotónico, procedencia y relaciones. Está marcado candidato a retirada.
  No construir una ontología BA dependiente de ese formato legado.
- engine/business.ts BusinessDataService admite consultas SQL/API/CSV/sheets.
  No convertir query_business en lector universal de CRM: requiere scope,
  fuente publicada y consulta parametrizada/permitida por productor.
  Lectura de SQL con filtros de palabras no acredita aislamiento de filas.
  Derivar a propietario si se usa para nuevos datos; no arreglar aquí.
- engine/cognition/v2/business-read.ts es seam interno limitado a
  read_workspace; no ampliar su allowlist ni encender pieza dormida.
- clientes/agntia/agency.json contiene oferta y límites comerciales,
  no una definición de entidades en el JSON leído. Corregir la inferencia
  previa de que ese fichero demuestra schema lead/client/invoice/call.
  Los comentarios de sops.ts mencionan esos tipos; no acreditan publicación.
  Las rutas supuestas schema.ts, business-schema.ts y business-v2.ts
  devolvieron 404. No se localizó aquí el metamodelo V2 definitivo.
- ontology-crosswalk.json es proposed-not-registered y authority none.
  Los nombres de operaciones de workspaces son candidatos, no IDs
  instalados. governed-command-map.ts sigue con BINDINGS vacío.
- GoogleClient tiene listEvents, createEvent, updateEvent, deleteEvent,
  reviewEvent y eventReceipt. No prueba adquisición exclusiva de recurso.
- Los 22 registros bootstrap no equivalen a 22 adaptadores gobernados.

## 3. Repos hijos: fuentes fijadas, no instalación

| Repo | SHA main observado | Evidencia |
| --- | --- | --- |
| agntia-clientes | 0ed7744f1ddf74ea305a84cf38b37eea6f509b38 | bridge/host, sdk, install:check. |
| agntia-ventas | 5e6307cca2bb6f1bf458fa2bcee4c67178e9a9dc | monorepo; instalación pendiente. |
| agntia-comunicacion | 880dbb8b1154d6beb82856bad5fa16deb4c574d3 | README documental, sin manifest raíz. |

Leído en cada SHA: docs/integration/AGENTE-INSTALL-HANDOFF-2026-12-03.md.
Los tres handoffs se declaran auditorías estáticas, sin instalación real.
Cada hijo exige su P0 audit, manifest, SDK/adapter, conexión y certificación.
No se inspeccionaron todos sus fuentes ni ramas de fábrica en MT07.
No tratar el commit del handoff como versión de paquete certificada.
C8 y el padre deben resolver export/ejecutor/digest y activación; no
importar otro JWT, autoridad, scheduler o store empresarial del hijo.
Agenda puede usar adaptador nativo; dueño de exclusión de recurso pendiente.

## 4. Mapa lógico de datos, no schemas nuevos

Referencias conceptuales para resolver con A11/A12 y propietarios.
No crear tablas, migraciones, IDs ni contratos de publicación desde BA.

| Concepto | Fuente candidata | Invariante |
| --- | --- | --- |
| Lead Places | LeadsService | Conservar tenant/placeId y procedencia. |
| Contacto y organización | clientes / definición publicada | Identidad única sólo con vínculo acreditado. |
| Identidad canal | binding + inbox + vínculo contacto | Cuenta y canal exactos, no número global. |
| Oposición | LeadOpposition / adaptación propietaria | No borrar por reintento o cambio de canal. |
| Permiso de contacto | política empresa y evidencia | Finalidad, vigencia, canal y revocación. |
| Oportunidad | ventas / entidad publicada | Etapa y versión, CAS y transición válida. |
| Presupuesto | ventas / artefacto versionado | Precios e importes verificables, revisión. |
| Conversación | canal y persistencia A19 | Hilo interno no equivale a hilo proveedor. |
| Mensaje | inbox y recibo proveedor | Entrada/aceptado/entregado separados. |
| Ticket | clientes | Estado, SLA y asignación autorizados. |
| Servicio/recurso | definición empresa y agenda | Duración, horario, zona y capacidad. |
| Cita | calendario/reserva autorizada | Evento no equivale a exclusión. |
| Seguimiento | LeadsService | Paso, estado, respuesta y claim vinculados. |

Un mismo hecho puede proyectarse en ficha, pipeline, agenda y chat,
pero tiene una sola fuente de verdad autorizada.
El grafo/memoria no sustituye el estado transaccional del proveedor.
La proyección no concede permisos de escritura ni de lectura cruzada.
Si CRM externo es maestro, mapear IDs y versiones; no sobrescribir
registros conflictivos por última fecha sin política aprobada.
El contrato de identidad de canal y consentimiento es brecha compartida.
Preservar baja en el alcance exigido por política; no inferir que afecta
sólo al proveedor o al hilo donde se produjo.
No almacenar PII o credenciales en C4 rationale, logs ni memoria libre.

## 5. Mapa de los 40 SOPs

R = reutilización candidata; G = brecha específica.
La clasificación individual D/P/U de MT02 no se modifica sin nueva prueba.
Oxx refiere a fichas editoriales de MT03; nombres restantes son conceptos.

| BA | Reutilizar / brecha de dominio |
| --- | --- |
| 001 | O03/O04; G alta externa con eventRef y dedup sin PlaceId. |
| 002 | O01/O02/O03; G vínculo WhatsApp a alta autorizada. |
| 003 | G webhook Ads autenticado y fuente de consentimiento. |
| 004 | read_mail_thread; G extracción y alta tipada. |
| 005 | investigar-leads; G merge de campos con procedencia y CAS. |
| 006 | leadRef sólo Places; G dedup general y revisión de fusión. |
| 007 | investigar-leads; G scoring por regla publicada, no LLM decisor. |
| 008 | G asignación por rol y disponibilidad, no acceptedBy. |
| 009 | O04; G segmentos versionados y criterio de pertenencia. |
| 010 | G delta/cursor, fuente maestra y conflictos. |
| 011 | O02–O11/O20 según MT04; preservar primer-contacto legacy. |
| 012 | O17–O19/O04/O08/O09; adaptación WhatsApp y triggers pendientes. |
| 013 | preparar-propuesta-piloto; G CPQ y cálculo monetario. |
| 014 | O17/O04; G quoteRef y consulta fresca de aceptación. |
| 015 | transition_entity; G FSM publicada para oportunidad. |
| 016 | revisar-pipeline; G umbral temporal y alerta durable. |
| 017 | save_artifact; G contrato de plantilla/versionado, no firma. |
| 018 | O04/O06/O07/O09; G segmentación, lotes y aprobación. |
| 019 | G historial de compra y regla de recomendación. |
| 020 | G vencimiento contractual acreditado y tarea de renovación. |
| 021 | O02/O04/O05/O10/O11/O08/O09; según MT04. |
| 022 | O05/O10/O11; G canal web externo y escalado. |
| 023 | O01/O02 y Google mail; G modelo multicanal y vínculos. |
| 024 | read_mail_thread; G clasificación tipada, revisión y etiquetas. |
| 025 | O02/O10/O11; G ticket y dedup por mensaje. |
| 026 | G routing por rol, SLA, disponibilidad y CAS. |
| 027 | G regla severidad, alerta y revisión. |
| 028 | O06/O07/O09; G estado ticket autorizado y destinatario. |
| 029 | O04/O06/O09; G encuesta, elegibilidad y persistencia. |
| 030 | O05/O10/O11; G resumen con evidencia y actualización tipada. |
| 031 | O13/O14/O15; G entrada web y exclusión recurso. |
| 032 | O13–O16 y O08/O09; perfiles A/B de MT04. |
| 033 | O13; leer disponibilidad no reserva. |
| 034 | GoogleClient; G delta y anti-bucle entre calendarios. |
| 035 | O06/O07/O09; confirmación sólo con recibo reserva. |
| 036 | O04/O06/O09; G trigger autorizado y relectura de cita. |
| 037 | GoogleClient review/update/delete; G operación y revisión exactas. |
| 038 | O04/O17; G evidencia de no-show y política de recuperación. |
| 039 | G lista espera, oferta con expiración y exclusión. |
| 040 | G solicitud de depósito, binding de pago y conciliación. |

BA-037: no eludir prohibición Delete:Event del kernel mediante otro verbo.
El productor determina transición de cancelación autorizada y adapter;
hasta entonces bloquear. BA-040 no equivale a cargar una tarjeta.
No resolver Stripe stub ni crear proveedor desde esta campaña.

## 6. Reglas de composición por familia

CRM: separar observar candidato, validar procedencia, crear/actualizar
registro y asignar. Dedup por identidad fuente y tenant, nunca sólo nombre.
Una coincidencia ambigua exige revisión. Fusión conserva procedencia y
referencias; no borrar históricos sin política. No usar teléfono público
como permiso para campañas. Las fronteras de agency.json prohíben
envíos masivos y cambios a clientes sin aprobación explícita.

Ventas: presupuesto borrador distinto de oferta enviada o aceptada.
Cálculo con unidades monetarias exactas según contrato financiero
del propietario. No deducir precio de texto LLM ni inventar descuento.
Pipeline es transición versionada, no escritura libre de status.
Seguimiento y renovación revalidan estado al despacho.
No usar llm_generate para decidir plazo, importe o permiso.

Comunicaciones: proveedor, cuenta, destinatario y finalidad vinculados.
Un evento de webhook no autoriza envío. O08 deriva destinatario.
El circuito humano existente de WhatsApp se conserva hasta C6.
No activar envío por existir tool registrada o SOP publicado.
Si accepted no equivale a entrega, informar aceptación.
Si outcome_unknown, reconciliar antes de nuevo efecto.

Agenda: zona IANA explícita y offset coherente, duración y horario.
Propuesta, confirmación y notificación son hechos distintos.
No inventar lock externo ni presentar evento como reserva exclusiva.
Reprogramar/cancelar exige versión, revisión y política de recurso.
Depósito requiere importe, moneda y proveedor autorizados, sin cargo
implícito. No enviar confirmación antes de recibo de reserva.

## 7. Aceptación complementaria

No son tests ejecutados. Reutilizar C1 y casos G/F/P/R/S/T/C anteriores.
No exigir estas pruebas para terminar oleada 2.

| Caso | Invariante comprobable |
| --- | --- |
| D01 | Mismo PlaceId en dos tenants no comparte ficha ni oposición. |
| D02 | Lead sin PlaceId no se registra con identificador inventado. |
| D03 | Contacto ambiguo no se fusiona ni asigna automáticamente. |
| D04 | acceptedBy no concede permiso de vendedor. |
| D05 | Cambiar cuenta/canal no limpia baja ni autorización. |
| D06 | Dos versiones del presupuesto no comparten revisión. |
| D07 | CAS de oportunidad evita sobrescribir transición concurrente. |
| D08 | Fuente maestra y cursor impiden bucle de sincronización. |
| D09 | Inbox ajeno o ticket privado no se proyecta en ficha. |
| D10 | SLA/score se calcula con regla y reloj fijados. |
| D11 | Evento ocupado o simultáneo no confirma dos reservas. |
| D12 | Reprogramar/cancelar no usa autorización de alta anterior. |
| D13 | Importe depósito distinto invalida revisión. |
| D14 | Adaptador hijo no instalado: denegación sin fallback. |
| D15 | Proyección de grafo no sustituye recibo de efecto. |
| D16 | Histórico A19 ambiguo no autoriza asociación comercial. |

## 8. Handoff y límites

Prioridad futura: vínculo de canal y permisos; FAQ/primera respuesta;
propuesta de cita; seguimiento después de adaptación y trigger autorizado.
Reserva exclusiva y depósitos quedan bloqueados hasta contrato real.
Esto es recomendación de orden, no selección de piloto por el founder.

A11/A12: localizar fuente canónica de entidad/publicación y asignaciones.
A05/A06/A07: vincular autorización, claims, revisión y efecto.
A08: reconciliar contratos de hijos con C8; no importar bridge histórico
sin prueba de compatibilidad. A19: consumir aislamiento ya integrado,
no migrar histórico. A10: conservar recorrido conversacional MT05/06.

Antes de código: A01–A08 en main, auditoría con clon real, compare actualizado,
selección founder, autorización de triggers y gates específicos.
No ejecutar pruebas de terceros ni modificar repos hijos en MT07.
No se verificó CI del merge #64 por separado, despliegue ni secretos.
No se han inspeccionado todos los fuentes de hijos ni localizado
metamodelo V2 definitivo. Los 40 BA se mapearon, no se certificaron.
Un único incremento documental; ninguna modificación productiva.
Siguiente MT08: ingestión, documentos, finanzas y conocimiento,
sin adelantar A20/B08 ni activar extracción ZIP.
