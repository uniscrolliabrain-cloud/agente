# MT09 — Reconciliación integral de la arqueología

**Base final de investigación:** [0ce7b12e](https://github.com/uniscrolliabrain-cloud/agente/commit/0ce7b12e993649201ec151008286ae35d038cafd).

## 1. Recuperación de una prueba integral que ya existe

He encontrado una de las piezas más útiles de toda la investigación:

[`tests/viva-c10-positive-slice.test.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/tests/viva-c10-positive-slice.test.ts)

Esta prueba ya contempla un recorrido que combina:

- Publicación de un profesional digital.
- Activación autorizada.
- Asignación de rol ejecutor.
- Conversación mediante Fast.
- Registro del turno humano.
- Recuperación del recibo conversacional.
- Generación de propuestas Slow.
- Admisión de propuestas.
- Ejecución gobernada.
- Recuperación de evidencias.
- Revocación durante el proceso.

Es un escenario sintético, aislado y con efectos locales. No certifica una operación empresarial real con proveedores externos.

Pero constituye una base de integración que debemos aprovechar para construir nuestras pruebas conversacionales completas. No empezamos desde cero.

## 2. Recuperación de investigaciones anteriores del propio repositorio

He encontrado el documento del 13 de diciembre:

[`docs/operaciones/06-TRAZADO-NUCLEO-MT04.md`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/operaciones/06-TRAZADO-NUCLEO-MT04.md).

Contiene descubrimientos anteriores que coinciden con nuestra investigación y añade dos incompatibilidades especialmente relevantes:

**D045 — Vinculación de aprobaciones con conexiones externas.**

El `ReviewRecord` de AuthorityGate no incorpora `connectionId` y `connectionGeneration`, mientras que CapabilityRunner exige esos datos para determinadas escrituras externas aprobadas.

Esto podría bloquear operaciones como enviar un correo o publicar contenido, aunque la aprobación humana y el proveedor existan.

**D046 — Publicación de resultados.**

`publishOutcome()` emite eventos sin una clave explícita de deduplicación y sin comprobar el resultado de emisión.

Puede existir un trabajo terminado de forma durable cuya publicación de resultados no haya quedado confirmada.

Ambas cuestiones estaban identificadas antes de nuestra investigación. Debemos recuperar las soluciones que puedan existir en campañas posteriores antes de escribir ninguna nueva.

## 3. Hallazgo decisivo: parte de las correcciones ya se desarrollaron en CORE12

He recuperado los informes de entrega de AG03 y AG04 del 14 de diciembre.

No solo describen problemas: identifican commits funcionales que los agentes realizaron en sus respectivas ramas.

### AG03 — Autoridad y vinculación de efectos externos

| Commit | Trabajo registrado |
|---|---|
| `1ed475c1` | Binding de revisión y conexión externa |
| `3cb11187` | Resolución nativa de conexión Google |
| `b2423863` | API de consulta de revisiones |
| `5f9ce7b4` | Decisión transaccional y CAS vinculado |
| `8f9d8553` | Protección de procedimientos con efectos externos |

Fuente: [CORE12 — AG03 MT02](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/operaciones/2026-12-14/12-40Z-CORE12/archivo/entrega/handoff/AG03/MT02.md).

### AG04 — Bus de eventos y resultados

| Commit | Trabajo registrado |
|---|---|
| `28d39964` | Clave durable de publicación y recibo de evento |
| `1d4fc312` | Publicación idempotente de resultados persistidos |

Fuente: [CORE12 — AG04 MT02](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/operaciones/2026-12-14/12-40Z-CORE12/archivo/entrega/handoff/AG04/MT02.md).

Los informes están archivados en `main`, pero las versiones del código que he inspeccionado no contienen todas esas modificaciones.

**Antes de volver a desarrollar estas correcciones, habrá que recuperar esos commits, comprobar su disponibilidad y reconciliarlos con el código actual.**

## 4. También he encontrado el origen exacto de la conexión pendiente de Slow

En [`docs/legacy/docs/biopsia-32/INFORMES/AG10.md`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/legacy/docs/biopsia-32/INFORMES/AG10.md) aparecen los commits:

- `992f28b8`: desarrollo de propuestas operativas de Slow.
- `4830f29b`: cierre de deliberación en el runtime.

El informe identifica expresamente como trabajo residual la conexión del cierre de deliberación con `proposeFromSlow()` desde el worker autorizado.

Esto coincide exactamente con la discontinuidad que encontramos en MT02 y MT03.

No es una hipótesis arquitectónica nueva. Es una conexión que los propios desarrolladores anteriores dejaron identificada como pendiente.

## 5. Confirmación: los nueve commits recuperados existen realmente

He consultado individualmente los nueve commits históricos mediante GitHub. Todos siguen accesibles.

También he contrastado sus principales identificadores contra el código actual de `main`.

| Implementación recuperable | Commit verificado | Situación |
|---|---|---|
| Binding exacto de revisión | [`1ed475c1`](https://github.com/uniscrolliabrain-cloud/agente/commit/1ed475c156af6cab2fe4149401b78715fe9a865b) | No localizado en main |
| Resolución de cuenta externa | [`3cb11187`](https://github.com/uniscrolliabrain-cloud/agente/commit/3cb11187a373b056d5ac30c055b8f12e907c331f) | Pendiente de reconciliar |
| API de revisiones pendientes | [`b2423863`](https://github.com/uniscrolliabrain-cloud/agente/commit/b24238630753343ef80ed04f30f19c82e5f53f0a) | Pendiente de reconciliar |
| Admisión concurrente | [`5f9ce7b4`](https://github.com/uniscrolliabrain-cloud/agente/commit/5f9ce7b40d97f184a235a4aa051c6b52692b2e64) | Pendiente de reconciliar |
| Protección de efectos externos | [`8f9d8553`](https://github.com/uniscrolliabrain-cloud/agente/commit/8f9d85532d0954da19927e87dfd214edcd93aafb) | Pendiente de reconciliar |
| Recibos durables de publicación | [`28d39964`](https://github.com/uniscrolliabrain-cloud/agente/commit/28d399647eb7815eeb41c1b615be78e8a4f1f7e1) | No localizado en main |
| Publicación confirmada de resultados | [`1d4fc312`](https://github.com/uniscrolliabrain-cloud/agente/commit/1d4fc312a766dd7d604a4608f9918fe3a24cff16) | Pendiente de reconciliar |
| Propuestas tipadas de Slow | [`992f28b8`](https://github.com/uniscrolliabrain-cloud/agente/commit/992f28b8975dc51f10de635b3b243d459f688dbd) | Implementación presente |
| Cierre de deliberación | [`4830f29b`](https://github.com/uniscrolliabrain-cloud/agente/commit/4830f29b4e0587bb0db758ba20da31b399e6e900) | Implementación presente |

Este hallazgo justifica plenamente haber realizado la arqueología antes del diseño.

No debemos volver a pagar el coste de desarrollar software que otros agentes ya construyeron.

---

# Inventario reconciliado de los nueve macroturnos

La siguiente clasificación distingue lo que existe, lo que necesita cableado y lo que todavía requiere investigación durante la implementación.

## 6. Patrimonio del core y runtime

| Capacidad | Situación | Trabajo necesario |
|---|---|---|
| Identidad humana | Implementada | Reutilizar |
| Identidad profesional digital | Implementada | Reutilizar |
| AgentSkin dinámico | Implementado | Conectar |
| Organizaciones mixtas | Implementadas | Conectar |
| Perfiles humanos | Implementados | Conectar |
| Relaciones profesionales | Proyectadas | Completar |
| Publicación de actores | Implementada | Reutilizar |
| Activación de actores | Implementada | Reutilizar |
| Asignación de competencias | Implementada | Conectar |
| Permisos y membresías | Implementados | Reutilizar |
| Policy Decision Point | Implementado | Reutilizar |
| AuthorityGate | Implementado | Recuperar mejoras |
| OperationProposal | Implementado | Reutilizar |
| OperationExecutor | Implementado | Reutilizar |
| CapabilityRunner | Implementado | Reutilizar |
| Intérprete de procedimientos | Implementado | Reutilizar |
| SOPExecutor | Implementado | Reutilizar |
| Claims e idempotencia | Implementados | Reutilizar |
| Fencing | Implementado | Reutilizar |
| Checkpoints | Implementados | Reutilizar |
| Workers durables | Implementados | Reutilizar |
| Aprobaciones | Implementadas | Reconciliar |
| Recibos estructurados | Implementados | Reutilizar |
| Reconciliación de efectos | Implementada | Completar |

## 7. Patrimonio cognitivo y contextual

| Capacidad | Situación | Trabajo necesario |
|---|---|---|
| Fast | Implementado | Reutilizar |
| Slow | Implementado | Reutilizar |
| JEV | Implementado | Verificar configuración |
| Diario humano durable | Implementado | Reutilizar |
| PromptRegistry | Implementado | Reutilizar |
| System prompt profesional | Parcialmente compuesto | Completar |
| ContextServingFacade | Implementado | Reutilizar |
| ContextSnapshotV2 | Implementado | Reutilizar |
| Global Attention Workspace | Implementado | Reutilizar |
| Memoria semántica | Implementada | Conectar productores |
| Memoria episódica | Implementada | Reutilizar |
| Memoria procedimental | Implementada | Reutilizar |
| Memoria autobiográfica | Implementada | Reutilizar |
| Memoria de trabajo | Implementada | Conectar productores |
| Memoria longitudinal | Implementada | Verificar activación |
| Empaquetado contextual | Implementado | Aprovechar cuotas |
| RAG preparado | Implementado | Conectar preparación |
| RAG profesional versionado | Implementado | Conectar documentos |
| Feedback contextual | Implementado | Reutilizar |
| Tarjetas cognitivas | Implementadas | Reutilizar |
| Ledger de tarjetas | Implementado | Reutilizar |
| Recuperación de entregas | Implementada | Reutilizar |
| Aprendizaje por recibos | Implementado | Completar |
| Cierre de deliberación | Implementado | Conectar consumidor |
| Admisión de propuestas Slow | Implementada | Conectar |
| Evidencias de turno | Implementadas | Reutilizar |

## 8. Patrimonio comunicativo

| Capacidad | Situación | Trabajo necesario |
|---|---|---|
| Hilos persistentes | Implementados | Reutilizar |
| Historial visible | Implementado | Reconciliar |
| Historial cognitivo | Implementado | Reconciliar |
| Asignación de conversaciones | Implementada | Revisar semántica |
| Conversaciones de automatizaciones | Implementadas | Reutilizar |
| AgentMessage | Implementado | Revisar consumidores |
| Handoff | Implementado | Completar |
| Presencia | Implementada | Robustecer |
| Bloqueo de edición | Implementado | Robustecer |
| CAS | Implementado | Completar cableado |
| EventBus | Implementado | Recuperar mejoras |
| Replay durable | Implementado | Conectar |
| Streaming SSE | Implementado | Conectar |
| Notificaciones | Implementadas | Reconciliar |
| Procedencia conversacional | Implementada | Reutilizar |
| Referencia mensaje-tarea | Declarada | Conectar |
| Entrega asíncrona al chat | Parcial | Completar |
| Transferencia de interlocutor | No acreditada | Componer desde lo existente |
| Conversaciones multihumano | No acreditadas | Investigar extensión mínima |

## 9. Patrimonio de interfaces y canales

| Capacidad | Situación | Trabajo necesario |
|---|---|---|
| Botón transversal de chat | Implementado | Reutilizar |
| Chat principal | Implementado | Reutilizar |
| Chat móvil | Implementado | Reutilizar |
| Selector profesional | Implementado | Conservar |
| WorkspaceShell | Implementado | Conectar contexto |
| ViewResolver | Implementado | Completar |
| ViewEnvelope | Implementado | Reutilizar |
| Lectura autorizada de workspaces | Implementada | Conectar |
| Panel contextual | Implementado | Completar |
| Representaciones profesionales | Implementadas | Conectar |
| Retratos y avatares | Referencias existentes | Completar |
| Dictado | Implementado | Reutilizar |
| Captura de audio | Implementada | Reutilizar |
| Coordinador de voz | Implementado | Montar |
| Adaptador voz-Fast | Implementado | Conectar |
| Gestión de adjuntos | Implementada | Reutilizar |
| Representación multimedia | Parcial | Completar |
| Contexto situacional en Fast | No acreditado | Conectar |

## 10. Patrimonio de integraciones

| Capacidad | Situación | Trabajo necesario |
|---|---|---|
| Registro de capacidades | Implementado | Reutilizar |
| Bundles por empresa | Implementados | Reutilizar |
| Adaptador universal de paquetes | Implementado | Reutilizar |
| Instalador de paquetes hijos | Implementado | Registrar instalaciones |
| Inventario de repositorios hijos | Implementado | Actualizar evidencias |
| Reconciliador profesional | Implementado | Conectar |
| Google Drive | Implementación parcial | Completar operaciones |
| Gmail | Implementado | Certificar |
| Resend | Implementado | Conectar al runtime |
| Generación GPT Image | Workflow implementado | Conectar |
| Branding | Software en hijo | Instalar y certificar |
| Marketing | Software en hijo | Instalar y certificar |
| Redes sociales | Software en hijo | Instalar y certificar |
| IAMotion | Software en hijo | Instalar y certificar |
| Vídeo | Software en hijo | Instalar y certificar |
| KPIs sociales | Parcial | Conectar proveedor real |
| Programación externa | Parcial | Reconciliar |
| Publicación externa | No acreditada | Certificar proveedor |

---

# 11. Qué debe hacer realmente la campaña

Después de los nueve macroturnos, distingo cinco tipos de trabajo, todos igualmente necesarios para que el circuito completo funcione.

| Trabajo | Alcance |
|---|---|
| Recuperación | Rescatar commits y desarrollos anteriores |
| Reconciliación | Eliminar discontinuidades entre implementaciones existentes |
| Cableado | Conectar productores, consumidores y superficies |
| Terminación | Completar implementaciones parciales |
| Certificación | Demostrar cada recorrido con pruebas reales |

La creación de componentes adicionales solamente estará justificada cuando estas cinco vías resulten insuficientes.

No tenemos evidencia para justificar la reconstrucción del core, del runtime, de las memorias, del motor de permisos, del sistema de ejecución ni del chat transversal.

## 12. Cierre de la investigación

**9/9 macroturnos de investigación completados.**

| Indicador | Valor |
|---|---:|
| Capacidades inventariadas | 105+ |
| Commits históricos verificados | 9 |
| Archivos modificados | 0 |
| Arquitecturas nuevas introducidas | 0 |

La investigación es estática y no exhaustiva de todas las ramas históricas. No he ejecutado las suites, verificado secretos de producción, certificado proveedores ni integrado los commits recuperados. El inventario representa áreas funcionales identificadas, no un recuento de capacidades ejecutables certificadas.

**MT09 terminado. Ya tenemos suficiente evidencia para diseñar la campaña en MT10**, respetando estrictamente la arquitectura, los contratos, el léxico y todo el patrimonio recuperado.

La conversación con Ana será uno de los escenarios de aceptación de una infraestructura transversal que sirva igualmente a todos los profesionales digitales, humanos, workspaces y canales de AgntiaPro.
