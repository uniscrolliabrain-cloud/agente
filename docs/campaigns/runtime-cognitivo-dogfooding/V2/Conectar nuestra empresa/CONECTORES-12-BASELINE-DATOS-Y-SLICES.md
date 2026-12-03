# 12 — Contraste de revisiones, persistencia y vertical slices

> v1 · 2026-12-03 · Estado: draft

La [matriz 02](CONECTORES-02-MATRIZ-PROPAGACION-48.md) conserva el mapa funcional, el [manual](MANUAL-ADMINISTRACION-PROVEEDORES.md) conserva las fichas de proveedor y la [campaña Webmaster](CAMPANA-WEBMASTER-COMPOSIO-RUNTIME-20261203.md) conserva su planificación. Este contraste adjunta pruebas estáticas, contratos de entrega y cortes que se pueden incorporar a sus patchsets cuando se aprueben.

## Revisión reproducible

| Referencia | Commit | Diferencia respecto a main (solo main / solo rama) | Lectura |
|---|---|---|---|
| main | `21ac85208a965eefaaba1c4fe3f51e7f3eff8b31` | 0 / 0 | Backend y UX de referencia |
| DOGFOODING | `25f3d86f77bbfc65f560f748bd30f95b4727d32b` | 2 / 49 | Las aportaciones desde el ancestro común se limitan a documentación. El diff directo en apps/packages/scripts corresponde a CODE UI de main. |
| integration/viva-codex | `a56c0464` | 39 / 540 | Baseline de custodia y autoridad del informe 10 |
| viva/06-owner-compiler | `b7783f2a` | 41 / 10 | Bundle y referencias de conexión |
| campaign/code-implementation | `7fcdbabe` | 3 / 104 | Admisión, ejecución y evidencia de onboarding |
| campaign/actors-fractal-consolidation | `34b7db38` | 40 / 229 | Compilación de patrones y actores |
| campaign/convergencia-operativa-12x4 | `8672f8c1` | 756 / 136 | Contexto de convergencia; requiere comparación por contrato |

Comparación por `git rev-list --left-right --count origin/main...origin/<rama>`, `git diff origin/main...origin/DOGFOODING -- apps packages scripts` y diff directo de los mismos paths. Ancestro común `c088ddd2335c19593af5707f9425f95d45927e24`. Un commit en una rama divergente solo acredita su presencia en esa revisión.

## Rutas de control

Los hashes de la tabla son blobs. Permiten distinguir piezas idénticas de implementaciones que necesitan revalidación; los ejemplos H01–H09 siguen en el [informe 03](CONECTORES-03-HALLAZGOS-Y-CONVERGENCIA.md).

| Ruta | main y DOGFOODING | integration/viva-codex |
|---|---|---|
| `apps/server/src/google-auth.ts` | `f14ecd25` | `f14ecd25` |
| `apps/server/src/db-tenant.ts` | `83c36c73` | `5b0dac78` |
| `apps/server/src/engine/execution/capability-runner.ts` | `84649699` | `d517377c` |
| `apps/server/src/engine/business/graph.ts` | `fc6bcd22` | `fc6bcd22` |
| `apps/server/src/engine/cognition/v2/projector.ts` | `4e173086` | `20b2b687` |
| `apps/server/src/engine/cognition/v2/slow.ts` | `03455e8e` | `6a08aa65` |
| `apps/server/src/engine/cognition/v2/chat-agent.ts` | `3ab50c7e` | `3ab50c7e` |
| `apps/server/src/engine/events/bus.ts` | `50b84844` | `e59104e6` |
| `apps/server/src/engine/views/workspace-adapter.ts` | `7b034500` | `abb124b5` |

En main, `apps/web/src/workspaces/code-v1/adapters/CodeTransport.ts` define un transporte inyectable y exige certificar la ruta autenticada. El símbolo `createCodeTransport` solo se encuentra en ese archivo dentro del workspace. `scripts/lib/vertical-slice-bundle.ts` existe en main. El lockfile contiene dependencias MCP indirectas de la UI, pero en la búsqueda de `apps/server/src` y `packages` no apareció un cliente Composio ni una integración explícita con su SDK. La mera dependencia no acredita discovery ni ejecución gobernada.

El diff de `db-tenant.ts` muestra comprobaciones de scope y prefijos adicionales en los escaneos de VIVA. El de `capability-runner.ts` muestra validaciones adicionales al devolver un recibo existente y recuperación de reservas con fencing. Main ya contiene `governed_v2` y verificación de generación, pero la lectura alcanza implementaciones diferentes. Antes de reutilizar un hunk de VIVA, verificar semántica y composición en el candidato.

## Persistencia inicial y contratos de frontera

`apps/server/src/db.ts:542` crea PostgreSQL `records(owner,kind,id,data jsonb,updated_at)` con clave primaria compuesta. `db-tenant.ts` liga el acceso al scope activo y conserva transacciones, inserción condicional y CAS. El primer almacenamiento puede reutilizar esos puertos y sus colecciones; adoptar una tabla relacional dedicada solo cuando índices, unicidad, volumen o migraciones lo justifiquen. El grafo y el índice de contexto son proyecciones reconstruibles de observaciones admitidas.

| Registro lógico propuesto | Identidad, escritura y lectura |
|---|---|
| Conexión y grant | Identidad local estable dentro de tenant y entorno, cuenta remota y autorizante. La generación invalida operaciones pendientes al cambiar la autoridad. La revisión de credencial distingue refresh técnico. Credenciales cifradas o referencias al custodio; consultas devuelven únicamente metadata. Reusar contrato de Google y completar los huecos de multicuenta descritos en 10. |
| Inbox y cursor | Clave por tenant, conexión, proveedor, ID externo y tipo cuando el proveedor reutiliza IDs. Insertar condicionalmente. Avanzar cursor por CAS después de confirmar la admisión. Mantener revisión, hash, procedencia, hora observada y tombstone. Mantener cada página repetible y limitar la retención de datos crudos. |
| Referencia y registro canónico | Clave externa por conexión, tipo, ID y tenant. Enlazar con ID interno, conservar revisión, ACL y procedencia por campo. Resolver conflictos por autoridad de fuente y revisión, conforme a 07. La transacción coordina los cambios locales y un registro pendiente de publicación. |
| Claim y recibo | Reusar el identificador de operación del runtime y registrar digest de contrato e inputs, actor, generación, cuenta, resultado y evidencia. Estados distinguibles para propuesta, ejecución, aceptación, confirmación, rechazo y resultado desconocido. Evitar el retry de escritura ante timeout ambiguo hasta reconciliar. |
| Publicación y proyección | Publicar desde registro durable con correlación y causación, checkpoint independiente por consumidor, operación repetible y recuperación tras caída. Usar envelope del bus y vincular sus IDs con recibo o inbox. En las vistas, separar última observación de hora de render y publicar cobertura y estado de acceso. |

La prueba de corte verifica que un fallo entre el commit local y la publicación se recupera sin perder cambios ni duplicar efectos, que el replay no revive ACL revocadas y que dos tenants pueden compartir un ID remoto sin compartir filas, cachés ni resultados.

## Recorridos para los patchsets existentes

Los cortes siguientes son hunks documentales de referencia para Codex. Las dependencias expresan precondiciones técnicas y la campaña existente contiene las oleadas.

| Slice | Hunk de datos | Hunk de operación y autoridad | Hunk de proyección y aceptación |
|---|---|---|---|
| Repositorio y presencia web | Guardar instalación GitHub, repo, commit y referencia deployment por conexión | Vincular el approval a tenant, repo, SHA y digest. Usar patrón de onboarding CODE y reconciliar despliegue por ID remoto | Grafo enlaza repo, sitio y revisión, Cognition registra evidencia de release, Fast distingue preview de producción, CODE presenta estado de ambos |
| Correo y documentos | Inbox, hilo/archivo, revisión, ACL y referencias de adjunto. Reusar `GoogleClient` y conexión existente | Una lectura trae identidad y versión, Slow propone la acción tipada y Kernel verifica destinatario, alcance y aprobación. Runtime concilia con recibo externo | `email.sent` solo cuando lo sustente el proveedor. Búsqueda, Chat y Conocimiento dejan de mostrar documento tras perder grants |
| Cobro y conciliación | Guardar evento verificado, ID de pago, importe, moneda y cuenta. Separar factura, pago y conciliación | Runtime liga operaciones a cuenta aprobada. Webhook repetido o fuera de orden actualiza por estado remoto | Finanzas cuenta solo confirmaciones y conserva discrepancias entre fuente contable y procesador |
| Instalación en empresa cliente | Bundle referencia una nueva conexión con su grant, entorno, owner y actor. Reusa contrato y test suite del slice | Validar cuenta delegada y scopes efectivos para cada capacidad. Repetir pruebas con dos empresas y dos cuentas | Misma lógica y proyecciones bajo scope nuevo. Comprobar revocación en Runtime, grafo, RAG, Fast y workspace |

Camino común verificable: observación o recibo → PostgreSQL → bus → grafo y cognición → contexto autorizado → Slow propone → Kernel valida → Runtime despacha y reconcilia → bus → grafo y vistas → Fast comunica. Una observación pasiva puede llegar a la vista sin generar propuesta ni operación. Un hunk de ejecución requiere el hunk de identidad y autoridad; un hunk de proyección requiere una fuente y estado semántico verificables.

## Repositorios secundarios

Inventario estático del HEAD de main de cada repositorio accesible. Las rutas acreditan la clase de entrega y permiten contrastar el contrato. La admisión del padre requiere la revisión fijada, unidad de build, licencia y dependencias, contrato de entrada y salida, aislamiento, efectos y evidencia de ejecución. Las propuestas de integración del hijo tienen que pasar por CODE, el catálogo gobernado y el Runtime del padre según 09.

| Repositorio | Commit | Punto de inspección |
|---|---|---|
| agnte-sandbox | `51ca035` | `src/contracts.ts`, `docs/integration/AGENTE-INSTALL-HANDOFF-2026-12-03.md`. Contrato de sandbox y handoff. |
| agntia-branding | `7373dda` | `packages/adapters/src/index.ts`, `docs/integration/PARENT-REPO-INSTALL.md`. Adaptadores y guía de instalación. |
| agntia-ciberseguridad | `5b89e62` | `typescript/src/contracts.ts`. Interfaz para evaluación defensiva y entrega de resultados. |
| agntia-clientes | `0ed7744` | `src/contracts/adtc.ts`, `docs/release/PARENT-INTEGRATION.md`. Contratos y guía para integrar la vertical. |
| agntia-comunicacion | `880dbb8` | `README.md`. Especificación documental. |
| agntia-dise-o | `7bd74f1` | `README.md`. Especificación documental. |
| agntia-finanzas | `f7e02f0` | `packages/contracts/src/capabilities.ts`, `apps/api/src/server.ts`. Contratos de capacidad y servicio. |
| agntia-formacion | `c0298d3` | `docs/04-adaptadores.md`. Inventario documental de adaptadores. |
| agntia-gestoria | `588ddd3` | `integrations/agente/src/index.ts`, `docs/odoo-adapter/odoo19-capability-matrix.md`. Puente al padre y matriz Odoo. |
| agntia-iadev | `72fee36` | `typescript/src/contracts.ts`, `README-KNOWLEDGE-ENGINE.md`. Contratos y fuente de formación. |
| agntia-iamotion | `49aa387` | `src/sdk/capability-registry.ts`, `src/factory/graphics/capabilities.ts`. Registro de capacidades y activos. |
| agntia-legal | `42bb025` | `src/adapters/capability.ts`, `docs/integration/PARENT-BRIDGE.md`. Adaptador y contrato de puente. |
| agntia-marketing | `79f46b9` | `packages/adapters/src/index.ts`, `apps/worker/src/main.ts`. Adaptadores y worker para inspección. |
| agntia-redes | `f6832d3` | `src/approvals/index.ts`, `docs/evidence/c041/install-parent-2026-11-23.json`. Aprobaciones y evidencia histórica de instalación. |
| agntia-seguros | `3c2cf11` | `packages/contracts/src/authority.ts`, `packages/integrations/package.json`. Contratos de gobierno y paquete de integraciones. |
| agntia-ventas | `5e6307c` | `packages/contracts/src/capabilities.ts`, `apps/api/src/server.ts`. Interfaces de la vertical comercial. |
| agntia-video | `a89063a` | `package.json`, `pyproject.toml`, `Dockerfile`. Unidades de build mixtas; el límite histórico de admisión Python descrito en 09 requiere revalidación. |
| agntia-webstudio | `445f91d` | `README.md`, `docs/08-parent-integration.md`. Especificación inicial; el README identifica M03 incompleto. |
| agntiapro-acme | `151c2ea` | `docs/02-CONTRATOS-INGESTA.md`, `docs/05-INTEGRACIONES.md`. Contratos documentales del escenario. |

La auditoría localiza referencias y fronteras; builds, despliegues, calidad del runtime y cobertura de cada contrato de los hijos quedan pendientes de verificación.
