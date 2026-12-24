# Catálogo técnico de Pedro — patrimonio primero
Base padre `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Estado: `E` = definición/código observado, no instalado ni autorizado; `A` = adaptación propuesta; `N` = pieza faltante/candidata, no código. Consultar `clientes/agntia/sops.ts`, `packages/domain/src/sop.ts`, `packages/domain/src/kernel-contracts.ts`, `docs/manual/07-KERNEL.md`, `08-RUNTIME.md`, `11-CAPACIDADES.md` y [CONTEXTO-COMPARTIDO](../../CONTEXTO-COMPARTIDO/README.md). No crear un motor técnico paralelo ni registrar capacidades por prompt.

## Piezas nativas y adaptadores observados
| Pieza | Uso y límite | Acción |
|---|---|---|
| `plan-implementacion-piloto` | SOP nativo `recall_memory→llm_generate→save_artifact`; produce plan, no ejecuta intervención | E/A: reutilizar en plan de entrega; requiere alcance, accesos y aceptación reales |
| `auditar-web-lead` | `read_web→llm_generate→save_artifact`; evidencia pública, sin enviar formularios | E/A: reutilizar para diagnóstico de presencia; complementar con artefacto aprobado |
| `resumen-negocio`, `revisar-pipeline` | Lectura agregada y narrativa; no son fuente de verdad ni ejecución | E: usar como contexto, validar cifras contra registros |
| `vm.audit-web` | Inspección offline de HTML (máx. 8000 caracteres): URL, HTTPS, título, H1, imágenes sin alt | E: adaptar para comprobaciones deterministas; no es navegador |
| `webstudio.audit.html`, `webstudio.artifact.inspect` | Inspección de artefacto web aprobado con `html`/hash; límite 32768 caracteres; no crawler de URL arbitraria | E/A: usar cuando exista `web_artifact` aprobado; no probar envíos ni vulnerabilidades |
| `createWebstudioInspectionPackage` | Paquete de inspección con fuente/revisión/SHA256 | E: verificar pin y puerto antes de programar |
| `SECURITY_READ_CAPABILITIES` (`cyber-package.ts`, `@agntia/ciberseguridad alpha.2`) | Lectura autorizada; requiere aprobación; no escaneo activo por defecto | E/A: solo diagnóstico autorizado; contrastar versión final |
| `motion.behavior.compile` (`iamotion`) | Compila comportamiento visual con activos autorizados; no es generación audiovisual completa | A: usar para piezas de demo; verificar límites y salida |
| `video_preview` 1.1.0 (`@agntia/video 0.4.0`) | Preview con identidad y claim, aprobación, at-most-once; no retry automático | A: para antes/después sintético; no publica |
| `branding.compile-design-tokens` | Compila tokens de marca aprobada; no inventa paleta | A: aplicar identidad en demos y activos |
| `marketing_segment_audience` 1.1.0 (Marketing) | Requiere snapshot/revisión/permiso y aprobación; salida acotada (512 KiB) | A: colaboración con Ana; no proveedor activo |
| `sales.quote.calculate` 1.0.0 (Ventas) | Requiere `requestRef`, `revision`, `snapshotDigest` y aprobación; calcula, no acepta ni cobra | A: colaboración con Marcos/Antonio; sin snapshot, bloquear precio |
| `vm.propuesta` | Borrador HTML en sandbox con `client` y `scope`; revisión obligatoria | A: propuesta técnica sin publicación; no sustituye contrato |

## Capacidad y contrato real
Rutas del servidor bajo `apps/server/src/` salvo nota. `engine/sop-executor.ts`, `engine/worker.ts`, `engine/authority/procedure.ts` y `engine/execution/capability-runner.ts` muestran persistencia, checkpoints, claims y ejecución; verificar contrato concreto antes de implementar. Procedure v2 es una lista ordenada de 1–50 pasos con `capabilityId`, plantillas JSON y `when`; no soporta un DAG arbitrario. Un fan-out de demos o pruebas se compone con tareas nativas independientes, claves de idempotencia, concurrencia acotada, timeout y checkpoint por elemento. Un error individual no detiene el lote; un efecto incierto se reconcilia antes de repetir. Code, WebStudio, Muse, Codex, Claude o GPT son puentes provisionales bajo brief, sandbox, presupuesto, timeout, artefactos, verificación y revisión; no se añaden al enum de herramientas ni se presupone harness activo. Files conserva originales y derivados; RAG es descriptivo y no autoriza.

## Pipeline compartido propuesto (A/N)
- `P-01 demo privada`: oportunidad acreditada → brief de problema → selección de patrón → datos sintéticos → prueba → evidencia y limitaciones → `demoRef` para Marcos. Sin tocar sistemas ajenos.
- `P-02 diagnóstico local`: lectura pública autorizada → evidencia → propuesta pequeña de mejora → revisión humana. Sin publicar ni enviar formularios.
- `P-03 entrega`: aceptación + anticipo confirmado + alcance versionado → `plan-implementacion-piloto` → accesos delegados → baseline y reversión → ejecución autorizada → QA → paquete de entrega. La prueba no sustituye aceptación.
- `P-04 patrimonio`: patrón acreditado → retirar datos privados → conservar procedencia y versión → revisión de Juan → decisión del fundador. Una demo no se autopromociona a SOP activo.
Cada paso debe declarar referencia de revisión, autoridad, evidencia, fallo y reconciliación. La aritmética, filtros y transiciones son deterministas; el LLM interpreta o redacta, nunca autoriza.

## Boilerplates candidatos (esquemas de diseño, NO contratos instalados)
- `DemoBrief`: `{opportunityRef, needRefs[], serviceRef, constraints[], unknowns[], requestedDemo, deliveryTarget}`. Verificador: refs resuelven, oportunidad y revisión vigentes.
- `FeasibilityNote`: `{demoRef, patternRef, dependencies[], riskRefs[], feasible, limits[], unknowns[]}`. No promete plazo ni impacto.
- `DemoSpec`: `{demoRef, inputs[], syntheticDataRefs[], steps[], expectedOutputs[], reviewGates[], rollbackRef?}`. Datos sintéticos etiquetados.
- `DemoEvidence`: `{demoRef, sourceRefs[], testRuns:[{caseRef, result, evidenceRef, confirmed}], artifactRefs[], limitations[], unknowns[]}`. Resultado `confirmed` solo si hay recibo verificable.
- `EconomicEstimate`: `{scopeRef, effortMinutes?, directCosts[], assumptions[], unknowns[], confidence, approvedBy?}`. Precios y tarifas solo desde snapshot autorizado.
- `DeliveryPack`: `{engagementRef, scopeRevision, baselineRef, changeRefs[], testRefs[], accessRefs[], acceptanceCriteria[], handoffRefs[]}`. No confundir paquete con aceptación.
Cada schema candidato se traduce a Zod/TS cuando se implemente; aquí no se añade capacidad ni se ejecuta prueba.
