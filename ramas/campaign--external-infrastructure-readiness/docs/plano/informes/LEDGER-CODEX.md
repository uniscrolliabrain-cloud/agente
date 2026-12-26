# Ledger de convergencia · Codex

Arranque el 2026-12-10 desde [el handoff](../HANDOFF-CODEX-AUTONOMO.md).
La rama de coordinación parte de `91f0ecd1`. El clon de historial completo confirmó
`origin/main` en `a3def598`, las guías en `165f3451` y A01 MT04 en `c2e0feb3`.
El PR de A01 sigue abierto. GitHub confirmó CI verde para ese SHA.

## Fase 0

| Trabajo | Estado |
| --- | --- |
| Plano integrado | [PR #50](https://github.com/uniscrolliabrain-cloud/agente/pull/50) |
| Guías del supervisor | [PR #54](https://github.com/uniscrolliabrain-cloud/agente/pull/54) desde `165f3451), con [CI verde](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48560850012). |
| Despliegue Fly | [48526383002](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48526383002) verde en `de7378c3`. |
| Etiqueta tenant | [v0.3.0-rc.18](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/tree/v0.3.0-rc.18) en `f069e4b`. |
| Ramas de la convergencia inicial | Actualmente sin ramas `conexion/*` en agente ni en tenant. |
| PR antiguos | Ocho PR contrastados con `a3def598`. Ver revisión abajo. |
| Voz, Anam, región de Fast, credenciales de lectura y filas antiguas | Decisión del founder. |

### Revisión de PR antiguos

| PR | Head | Main por delante / rama por delante | Evidencia y propuesta |
| --- | --- | --- | --- |
| [#19](https://github.com/uniscrolliabrain-cloud/agente/pull/19) | `c8293e8b` | 3033 / 11 | La rama es ancestro de #28. Revisar concurrencia y persistencia en A19 y cubrir sólo los huecos vigentes. |
| [#20](https://github.com/uniscrolliabrain-cloud/agente/pull/20) | `a148b95e` | 3033 / 9 | Main ya tiene los seis documentos legales y su comprobador. El workflow manual del PR difiere del actual. Revisar publicación con el founder. |
| [#23](https://github.com/uniscrolliabrain-cloud/agente/pull/23) | `e1435da3` | 3031 / 7 | Prototipo de Conocimiento con componente y notas propios. Mantener hasta decidir su encaje en J11. |
| [#24](https://github.com/uniscrolliabrain-cloud/agente/pull/24) | `15b7f333` | 3001 / 7 | El modelo y los fixtures del estudio evolucionaron en main. Comparar escenarios en J11 antes de cerrar. |
| [#28](https://github.com/uniscrolliabrain-cloud/agente/pull/28) | `54f7fbfe` | 3033 / 84 | Incluye #19 y cambios de voz/cognición anteriores a los contratos vigentes. Extraer sólo residuales para A02/A15/B10. |
| [#32](https://github.com/uniscrolliabrain-cloud/agente/pull/32) | `61b76ac5` | 2666 / 0 | Head ancestro de main. Proponer cierre. |
| [#34](https://github.com/uniscrolliabrain-cloud/agente/pull/34) | `7e847bf8` | 2680 / 0 | Head ancestro de main. Proponer cierre. |
| [#47](https://github.com/uniscrolliabrain-cloud/agente/pull/47) | `7b1c3e0c` | 166 / 1 | Main contiene los cinco casos del PR y el arnés del split en archivos separados. Proponer cierre por sustitución. |

## Fase 1

Cada fila de certificación identifica el SHA evaluado y enlaza su CI.
Un rojo de caracterización solo se registra cuando se ejecutó y falló.

| Aspecto | Patchset | Estado | Depende de | Base | Head | Rojo | Verde | CI | PR | Bloqueo o siguiente acción |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [A01](../aspectos/A01-registro-capacidades.md) | MT05 | CERTIFICADO_EN_RAMA | A20 PS0 | `c2e0feb3` | `313458a5` certificado; `9dc1e3c0` documenta | 3 SOPs sin texto en base | 21 capacidades, CI 1571 pass, cero fallos | [48560071239](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48560071239) | [#53](https://github.com/uniscrolliabrain-cloud/agente/pull/53) | Recorrido positivo de reacciones pendiente de decisión sobre principal, permisos y evento causal. |
| [A19](../aspectos/A19-multiempresa-pendiente.md) | PS1 · persistencia | CERTIFICADO_EN_RAMA | — | `a3def598` | `7d0f5d15` | 2 fallos de persistencia contractual | CI verde, 29 regresiones locales | [48561318082](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48561318082) | [#55](https://github.com/uniscrolliabrain-cloud/agente/pull/55) | Migración de filas globales pendiente de decisión. |
| [A20](../aspectos/A20-bugs-rapidos.md) | PS0 certificado; PS1, PS2, PS4 y PS5 | VALIDACION_PENDIENTE | — | `a3def598` | `83e4fc07`, `ef55c132` | Sin texto, títulos corruptos y reingesta duplicada | 20 regresiones PS0, 31 del segundo incremento | [PS0](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48559259048), [segundo incremento](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48562336260) | [#52](https://github.com/uniscrolliabrain-cloud/agente/pull/52), [#56](https://github.com/uniscrolliabrain-cloud/agente/pull/56) | Esperar CI. PS3: precedencia de claves históricas y compatibilidad V1/V2. |
| [A21](../aspectos/A21-observer-diagnostico.md) | PS1 · diagnóstico, PS2 · operación | VALIDACION_PENDIENTE | — | `a3def598` | `7e2b99b5` | Falta ruta: 404 en el test | 9 pruebas focales, 76 de Code y typecheck raíz | [48563337557](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48563337557) | [#57](https://github.com/uniscrolliabrain-cloud/agente/pull/57) | Esperar CI. Activación de Observer depende de la precondición de V2 completo. |
| [B01](../aspectos/B01-residuales-core-01-10.md) | PS1 · revisión P0, PS2 · R01 | EN_CURSO | — | `a3def598` | — | — | — | — | — | Verificar la revalidación de autoridad de los aprobadores. |
| [A02](../aspectos/A02-encender-slow.md) | — | PENDIENTE | A01 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A03](../aspectos/A03-recibos-a-memoria.md) | — | PENDIENTE | A01 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B02](../aspectos/B02-integrar-core-11.md) | — | PENDIENTE | B01 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A04](../aspectos/A04-propuesta-operativa-slow.md) | — | PENDIENTE | A02 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A05](../aspectos/A05-kernel-authorize.md) | — | PENDIENTE | A04 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A06](../aspectos/A06-actionservice-generico.md) | — | PENDIENTE | A05 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A07](../aspectos/A07-sop-paso-capacidad.md) | — | PENDIENTE | A05 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A08](../aspectos/A08-instalacion-capacidades.md) | — | PENDIENTE | A07 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B06](../aspectos/B06-ejecutar-audit-15.md) | — | PENDIENTE | B01, A07 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A09](../aspectos/A09-skills-vm.md) | — | PENDIENTE | A08 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B08](../aspectos/B08-auditar-16.md) | — | PENDIENTE | — | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A11](../aspectos/A11-modelo-procesos.md) | — | PENDIENTE | — (puede empezar antes: es diseño) | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B03](../aspectos/B03-integrar-core-12.md) | — | PENDIENTE | B01 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B04](../aspectos/B04-integrar-core-13.md) | — | PENDIENTE | B02, B03 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A12](../aspectos/A12-compilador-empresa.md) | — | PENDIENTE | A11, B03 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A13](../aspectos/A13-aprendizaje-a-sop.md) | — | PENDIENTE | A07 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A14](../aspectos/A14-conocimiento-empresa.md) | — | PENDIENTE | A02, A03, B02 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B05](../aspectos/B05-ejecutar-audit-14.md) | — | PENDIENTE | B01, A05 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A10](../aspectos/A10-chat-v2-borrar-v1.md) | — | PENDIENTE | A01, A04, A05 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A15](../aspectos/A15-voz-v2-avatar.md) | — | PENDIENTE | A02 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A16](../aspectos/A16-agenda-empleados.md) | — | PENDIENTE | A07, A11 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A17](../aspectos/A17-vistas-por-intencion.md) | — | PENDIENTE | A04 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A18](../aspectos/A18-escrituras-espacios.md) | — | PENDIENTE | A05 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B07](../aspectos/B07-ejecutar-audit-17.md) | — | PENDIENTE | B01 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B09](../aspectos/B09-auditar-18.md) | — | PENDIENTE | — | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B10](../aspectos/B10-auditar-19.md) | — | PENDIENTE | A21 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [B11](../aspectos/B11-auditar-20.md) | — | PENDIENTE | todo lo anterior | — | — | — | — | — | — | Revisar ficha y dependencias |
| [A22](../aspectos/A22-limpieza-muertos.md) | — | PENDIENTE | A01, A10 | — | — | — | — | — | — | Revisar ficha y dependencias |

## Fase 2

La ejecución requiere la aceptación de la fase 1.

| Aspecto | Patchset | Estado | Depende de | Base | Head | Rojo | Verde | CI | PR | Bloqueo o siguiente acción |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [J00](../jardineria/aspectos/J00-auditoria-previa.md) | — | PENDIENTE | A01–A22 cerrados | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J01](../jardineria/aspectos/J01-docs-a-legacy.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J02](../jardineria/aspectos/J02-docu-nueva.md) | — | PENDIENTE | J01 (y conviene tras J03–J10) | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J03](../jardineria/aspectos/J03-retirar-cognicion-v1.md) | — | PENDIENTE | J00, A10 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J04](../jardineria/aspectos/J04-retirar-llm-ejecutor.md) | — | PENDIENTE | J00, A05, A07 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J05](../jardineria/aspectos/J05-legado-asistente-personal.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J06](../jardineria/aspectos/J06-partir-service.md) | — | PENDIENTE | J03, J04, J05 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J07](../jardineria/aspectos/J07-adelgazar-app.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J08](../jardineria/aspectos/J08-unificar-permisos.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J09](../jardineria/aspectos/J09-unificar-aprobaciones.md) | — | PENDIENTE | A06 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J10](../jardineria/aspectos/J10-workspaces.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J11](../jardineria/aspectos/J11-web.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J12](../jardineria/aspectos/J12-dominio-paquetes.md) | — | PENDIENTE | J00, A11 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J13](../jardineria/aspectos/J13-scripts.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J14](../jardineria/aspectos/J14-clientes.md) | — | PENDIENTE | A11, A12 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J15](../jardineria/aspectos/J15-tests.md) | — | PENDIENTE | J03–J14 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J16](../jardineria/aspectos/J16-ci.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J17](../jardineria/aspectos/J17-configuracion.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J18](../jardineria/aspectos/J18-higiene-codigo.md) | — | PENDIENTE | J00 | — | — | — | — | — | — | Revisar ficha y dependencias |
| [J19](../jardineria/aspectos/J19-cierre.md) | — | PENDIENTE | J01–J18 | — | — | — | — | — | — | Revisar ficha y dependencias |

## Reconciliación MT-00 (2026-12-10)

| MT | Estado | Evidencia | Siguiente |
| --- | --- | --- | --- |
| MT-00 | VALIDACION_PENDIENTE | Integración local de #54 #53 (incluye #51 #52) #56 #55 #57 #58 #59 #60 #61; sin conflictos de código; bitácora por unión | CI de integración y F1; no merge |

Corrección de estado anterior: A20 segundo incremento y A21 verdes según supervisor V2; B01 R01/R02/R03/R04 y cobertura R05 certificados en ramas, fence de admisión pendiente. #63 R16 rojo intencional, MT-01. #62 RLS PG17 2/7, MT-02 sin activar; founder indica Supabase, verificar proveedor y configuración real sin leer secretos. No migrar datos.

## Reconciliación MT-01 (2026-12-10)

| MT | Estado | Evidencia | Siguiente |
| --- | --- | --- | --- |
| MT-00 | INTEGRADO | #64, main 2798af73; CI 48604745112 y 48604745117 success | Cierre de integración confirmado |
| MT-01 / B01 R16 | VALIDACION_PENDIENTE | Rojo unitario 0 != 1; verde 4/4; test PGlite #63 conservado; informe MT-01.md | CI del commit publicado, integración directa autorizada tras verde |

## Reconciliación MT-02 (2026-12-10)

| MT | Estado | Evidencia | Siguiente |
| --- | --- | --- | --- |
| MT-01 / B01 R16 | INTEGRADO | `cf8ea544`, [CI MT-01](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48634470409), [CI main](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48640142828) | 6 regresiones locales en MT-02 |
| MT-02 / B01 CORE02 | VALIDACIÓN EN RAMA | Base `cf8ea544`. PG17 local 2/7 → 7/7 más 5 regresiones. [PR #66](https://github.com/uniscrolliabrain-cloud/agente/pull/66), [informe](MT-02.md) | Verificar CI de la punta y el rol efectivo de Supabase |

## Frontera externa (2026-12-10)

| Campaña | Estado | Evidencia | Bloqueos |
| --- | --- | --- | --- |
| MT-02 / B01 CORE02 | INTEGRADO | `761686a8`, [CI main](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48654235798) | Rol productivo de Supabase y activación RLS |
| External Infrastructure & Connector Readiness | CERTIFICADO EN RAMA PARA LECTURAS ACOTADAS | 75/75 nombres visibles, 123 integraciones, 25 operaciones en 12 proveedores; [matriz](../../campaigns/external-infrastructure-readiness/15-MATRIZ-CERTIFICACION.md) | Composio 401, WhatsApp WABA/BUSINESS BLOCKED, Resend sin remitente observado, Supabase prod pendiente |
