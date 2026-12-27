# Catálogo técnico de Antonio — patrimonio primero
Base padre `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Estado: `E` observado, `A` adaptación propuesta, `N` faltante/candidato; ninguna pieza está instalada ni autorizada por aparecer aquí. Consultar `clientes/agntia/sops.ts`, `packages/domain/src/sop.ts`, `docs/manual/11-CAPACIDADES.md` y [CONTEXTO-COMPARTIDO](../../CONTEXTO-COMPARTIDO/README.md). No crear una contabilidad paralela.

## Piezas nativas y adaptadores observados
| Pieza | Uso y límite | Acción |
|---|---|---|
| `resumen-negocio` | `query_business→llm_generate→save_artifact`; resumen agregado | E/A: usar como narrativa sobre cifras calculadas; no confiar ciegamente en el LLM para aritmética |
| `recordar-pago-vencido` | Recordatorio de deuda; preparación no cobro | E/A: comprobar deuda, pago real y permiso antes de comunicar; no emitir pago |
| `conciliacion-mensual` | Consultas cobradas/pendientes, LLM, informe | E/A: sustituir cálculo LLM por aritmética exacta; preservar movimientos y discrepancias |
| `revisar-pipeline` | Revisión comercial con agregados | E/A: embudo con estados confirmados; no confundir oportunidad con venta ni factura con caja |
| `sales.quote.calculate` 1.0.0 | Requiere `requestRef`, `revision`, `snapshotDigest` y aprobación; calcula, no acepta ni cobra | A: colaborar con Marcos; sin snapshot autorizado, precio bloqueado o sin cifra |
| `vm.factura` | Entrada `client, amount, concept?, period?`; salida `number, client, amount, vat, total, path`; borrador HTML en sandbox | E: borrador revisable; no emite ni declara impuesto sin aprobación; revisar fiscalidad |
| `vm.facturacion` | Hasta 100 filas `amount,paid`; salida `total,count,unpaid` | E: resumen auxiliar; no es libro contable ni banco |
| `business-intel/kpis.py` | Citado como fuente candidata, no figura en las definiciones observadas | N: no usar como capacidad instalada; verificar repo/ruta antes |
| `files.ts` | Conserva originales y derivados; hash, fsync, rename, publicación transaccional | E: reutilizar para documentos y recibos; no almacenar binarios en fichas |
| RAG / `query_business` | Descripción y recuperación de conocimiento | E: descriptivo, no autoridad ni cálculo financiero |

## Capacidad y contrato real
Rutas del servidor bajo `apps/server/src/` salvo nota. `clientes/agntia/sops.ts` contiene las definiciones semilla; `packages/domain/src/sop.ts` fija herramientas; `apps/server/src/files.ts` documenta importación durable y reconciliación. Verificar contrato y esquema antes de programar. No asumir conexión bancaria, pasarela, Gmail, WhatsApp, Resend ni Composio: cada integración exige scope, identidad, permiso, recibo y reconciliación. Importes en decimal exacto o unidades menores según el contrato nativo, nunca float binario; moneda explícita y sin sumar monedas distintas sin conversión documentada. Estados: borrador, aprobado, emitido, pendiente, parcial, conciliado, discrepancia, incierto, revertido. Procedure v2 es secuencial; el procesamiento por fila o documento se reparte en tareas nativas independientes con clave idempotente, checkpoint y conciliación. Una corrección se conserva como historial, no se borra. Un recibo incierto no se reintenta ni se marca cobrado.

## Pipeline compartido propuesto (A/N)
- `E-01 economía de propuesta`: alcance versionado → horas, coste/hora, costes directos, reserva de riesgo y margen objetivo → cálculo determinista de precio candidato. Validar margen `0 ≤ m < 1`, moneda y parámetros; no inventar tarifas ni impuestos. Fundador aprueba condiciones. Precio confirmado no es aceptación ni cobro.
- `E-02 anticipo y saldo`: aceptación explícita + condiciones aprobadas → borrador 50% → emisión solo por contrato autorizado → movimiento acreditado → conciliación → comunicar condición a Pedro, sin sustituir autorización de intervención. Entrega aceptada → saldo → documento y conciliación. Si no hay fuente bancaria, dejar pendiente.
- `E-03 conciliación`: fuente original → normalizar movimiento con id, fecha, moneda e importe exacto → candidatos de asignación → validar coincidencia y saldo → asignación atómica e idempotente por revisión. Evitar doble imputación; ambiguos a revisión manual; correcciones trazables.
- `E-04 tesorería`: saldo acreditado a fecha + movimientos confirmados posteriores sin doble conteo → posición; previsión separada por escenario y fecha; compromisos explícitos. No gastar ingresos previstos.
- `E-05 rentabilidad`: ingresos reconocidos según criterio documentado, costes directos y asignaciones explícitas → contribución; no confundir con beneficio contable ni caja. CAC solo con gasto y clientes atribuibles; denominador cero o desconocido → no disponible.
- `E-06 obligaciones`: Antonio coordina con Juan requisitos administrativos y fiscales; no inventa fechas ni tipos impositivos.

## Boilerplates candidatos (esquemas de diseño, NO contratos instalados)
- `EconomicSnapshot`: `{asOf, currency, sourceRefs[], balances[], committedOutflows[], pendingInflows[], coverage, unknowns[]}`. Solo caja acreditada; previsión separada.
- `Commitment`: `{commitmentKey, providerRef?, concept, amount, currency, dueDate?, status:"proposed"|"authorized"|"committed"|"paid"|"disputed"|"cancelled", evidenceRef?}`. No confundir factura con pago.
- `EffortEstimate`: `{scopeRef, revision, roles[], hours?, directCosts[], assumptions[], unknowns[], ownerRef}`. Estimación separada de medición.
- `PriceScenario`: `{scenarioRef, scopeRef, currency, hours?, costRate?, directCosts[], riskReserve?, targetMargin?, price?, validations[], approvedBy?}`. Precio candidato, no aprobado por defecto.
- `PaymentTerms`: `{termsRef, scopeRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`. 50/50 como política de escenario, no constante legal universal.
- `AcquisitionScenario`: `{scenarioRef, campaignKey, spend?, currency, expectedClients?, cac?, assumptions[], unknowns[], decisionNeeded}`. Sin gasto; `unknown` si falta denominador.
- `ExpenseRisk`: `{riskRef, item, amount?, currency, likelihood?, impact?, evidenceRefs[], mitigation, unknowns[]}`. Cualitativo cuando no hay importe.
- `LedgerReconciliation`: `{movementRef, sourceRef, amount, currency, date, candidateRefs[], assignmentRef?, state, difference?, reviewedBy?}`. Idempotente por revisión; no borra movimientos.
- `EconomicDossier`: `{dayRef, factsRefs[], scenariosRefs[], risks[], pendingDecisions[], unknownAmounts[], narrative?}`. La narrativa LLM solo usa cifras calculadas.
