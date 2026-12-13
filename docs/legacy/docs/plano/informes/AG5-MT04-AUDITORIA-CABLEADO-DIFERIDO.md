# AG5 · MT04 segunda pasada — Auditoría y propuesta de integración diferida

Fecha: 2026-12-11. Candidato inspeccionado: `3c04fdff2a9767cd7ac126ce31d55f9f33f8e4fa`.
Decisión founder: no conectar todavía; auditar y proponer para cuando el core y los mecanismos funcionales de interfaces estén terminados. Solo documentación en esta pasada. No promoción de espacios, rutas, flags, proveedores, escrituras ni cambios funcionales.

## 1. Evidencia y patrimonio
Inspección estática, no certificación de ejecución. Complementa audit17, no lo sustituye.
| ID | Fuente/símbolo | Estado observado | Disposición futura |
|---|---|---|---|
| B07-01 | web/lib/connected-spaces.ts 7b6bf4f9 | 9 espacios registrados y company; memory/observability pilotos | conservar gates, no ampliar lista |
| B07-02 | web/config/visual-composition.tsx bd9701e4 | composición lazy compartida, megaapps | conservar diseño; certificar error boundaries y navegación |
| B07-03 | web/workspaces/team-v1/TeamWorkspace.tsx b64727d8 | editorial, demoTeam/demoRequest, mutaciones locales | preservar tarjetas/drawer/filtros; sustituir fuente solo cuando C9 esté listo |
| B07-04 | web/components/TeamView.tsx 05f1e025 | lectura company+roles, sesión y generación, altas legacy | recuperar lógica de lectura, no montar directamente las mutaciones legacy |
| B07-05 | web/workspaces/apps-launcher/LiveAppsLauncher.tsx b7cca15c | catálogo real, instalación no verificada, consultas sin comandos | conservar separación registro/instalación/operación |
| B07-06 | web/hooks/useWorkspaceView.ts 31c4d315 | scope por sesión y tuple workspace/view; abort y descarte | reutilizar; certificar carreras |
| B07-07 | web/workspaces/WorkspaceShell.tsx 3238be6f | selector, tabs, búsqueda por intención | revisar cambio de workspace: selectedViewId e intentView permanecen locales, posible vista previa obsoleta si el shell no remonta; prueba antes de corregir |
| B07-08 | server/routes/views.ts 046695a7 | principal servidor, dispatcher, resolución dentro del módulo; sin workspace retorna 503 | esperar A17, no reactivar resolver owner-only |
| B07-09 | server/engine/views/resolver.ts 799628f2 | clase regex legacy con builder owner-only | conservar hasta sustitución acreditada, no conectar a ruta global |
| B07-10 | server/engine/views/workspace-adapter.ts abb124b5 | 7 tipos, timeline/graph caen a tabla, canAct vacío, stale true, límites de filas | preservar; pedir al productor timestamp, cobertura, estados explícitos y proyección autorizada por campo |
| B07-11 | web/components/ContextualPanel.tsx b648fc44 + lib/view-presentation.ts | candidato previo filtra acciones y muestra frescura | certificar antes de promover; no ampliar wiring |
| B07-12 | packages/domain/src/view-envelope.ts | identidad/procedencia/frescura/permisos | conservar esquema, no ampliar unilateralmente |
| B07-13 | docs/plano/aspectos/A17-vistas-por-intencion.md 3b227108 | Slow propone vista declarada, resolver valida | dependencia AG2; nunca HTML ni datos inventados |
| B07-14 | docs/plano/04-CONTRATOS-COMPARTIDOS.md 7c165369 | propietarios C1–C11 | consumir solo contratos acreditados |

## 2. Arquitectura futura (propuesta, no contrato nuevo)
Dos caminos de lectura: navegación humana o propuesta de vista por Slow → resolución de declaración registrada → autorización de lectura del dispatcher → consulta de capacidad/workspace → ViewEnvelope → renderer existente. Fast comunica procedencia y límites. No LLM obligatorio para navegación. Para mutaciones: propuesta C4 → autoridad C5 → aprobación C6 si corresponde → runtime → recibo → proyección y refresco. Ninguna acción se convierte en efecto por aparecer en tarjeta o formulario.
Separar tres dimensiones: disponibilidad de capacidad; permiso del actor; estado/frescura de datos. No usar la existencia de un icono como prueba de ninguna. No duplicar registry, PDP, motor, almacén ni renderer.

## 3. Propuestas por superficie
| Superficie | Fuente/consumidor a preservar | Activación futura |
|---|---|---|
| Hoy | company/actions, composición editorial | estados reales con recibos; unknown no es done; error no es cero |
| Chat | chat V2 y panel contextual | A17 correlacionado con thread/run/snapshot y autorización; C11 |
| Tareas | tasks real read, Kanban | comandos C4–C6, CAS y recibos, no drag optimista como éxito |
| Cartera | portfolio/projects | identidad entidad, grafo y revisión; no unir por nombre |
| Documentos | documents metadata, explorer | artifact IDs, bytes, ACL, upload y receipts; no metadata local como persistencia |
| WhatsApp | inbox readonly | AG3 conexión certificada, autoridad y recibo de envío; no activar aquí |
| Equipo | TeamWorkspace + lógica TeamView | AG4 C9 roster y posiciones; lectura primero; altas/pausa después de A18 |
| Conocimiento | piloto memory | C10 y RAG autorizados, refs y procedencia, no chat local fijo |
| Apps/34 workspaces | catálogo/manifest/query/renderer | inventario por módulo, instalación efectiva, capacidad real y aislamiento antes de declarar operativo |
| Analítica | métricas operativas existentes | unidad, ventana, asOf, cobertura; cero distinto de no disponible |
| Formación | contenido común | separar catálogo común y progreso privado si se implementa |
| Mi Empresa | company/compilation-status | drafts, revisión, publicación/activación separadas, rollback autorizado; preservar 18 secciones |
| Agntia Code | shell y bridge | B09 y C11, no alterar estilo ni continuidad |
| Observabilidad | piloto y Observer | B10, evidencia redacted y F5, sin autoridad de remediación |

Seis espacios profesionales: Perfil (identidades separadas), Universo (relaciones), Inteligencia (evidencia y conocimiento), Programación (agenda/SOPs), Hoy (tareas/bloqueos), Evolución (indicadores verificables). Consumir screen-reader y representación de AG4/AG2 una vez acreditados; no seis almacenes ni seis motores.

## 4. Orden de ejecución después de autorización founder
G0 congelar composición y mapa de contratos efectivos; identificar SHA, CI y productor.
G1 core: C1 capacidades, C4 propuesta, C5 autoridad, C6 approval, recibos runtime y aislamiento PG17; AG1/AG3.
G2 mecanismos de interfaz: A17, C10, envelope, scope, cancelación, frescura, estados loading/empty/error/denied/stale/unknown, siete renderers, navegación, QA. No promover por un único test.
G3 primeras lecturas de Equipo y conocimiento si sus productores están listos; mantener las nueve superficies actuales sin regresión.
G4 módulos por necesidad de dogfooding: catálogo → instalación efectiva → lectura real → acciones gobernadas; una capacidad a la vez. No instalar todo por defecto.
G5 escrituras A18: proposal/review digest/authority/runtime/receipt/refetch; errores conservadores, no retry automático de efecto incierto.
G6 convergencia: tres empresas, dos actores de la misma empresa, cambios de sesión, latencia, recuperación, pruebas positivas y negativas. Integración y despliegue son decisiones separadas.

## 5. Pruebas a preparar (no ejecutadas)
- Cambio A→B durante resolución y cambio de workspace A→B dentro de un tenant; respuesta tardía nunca visible; tab y búsqueda no arrastran estado. Distinguir hipótesis de fuga demostrada.
- Vista sin permiso, módulo ausente, consulta ausente, entityId discordante, resultado vacío, fallo proveedor, truncado y timestamp desconocido.
- Mismo registro por navegación e intención, misma fuente y permiso; intento Slow no concede derechos.
- Siete renderers con datos autorizados, vacíos y límites; graph/timeline declarados como tabla hasta renderer aprobado.
- Estado de instalación separado del catálogo; módulo no operativo no habilita ejecución.
- Formularios sin comando no aparentan persistencia; acciones sin canAct ausentes; aprobación exacta y resultado desconocido sin falso éxito.
- QA canónica demo/live, desktop/móvil, foco y navegación, sin fixtures en sesión real; test:capacidades, test:arquitectura, typecheck web/server, CI y C11 cuando toca Fast.
- PG17 RLS y dos empresas para cualquier nueva lectura/escritura persistente; recorrido de tres empresas antes de entrega transversal.

## 6. Handoff
AG1: C4/C5/C6 y recibos. AG2: A17/C10, propuesta de vista y contexto correlacionado. AG3: manifiesto/instalación/capacidades y proveedores. AG4: C9, roster/posiciones y screen-reader. AG5: composición y consumidores, no definir contratos ajenos. Founder: desbloquear fase de cableado expresamente tras core y mecanismos funcionales de interfaces. F5/F6 siguen reservadas.
Resultado: auditoría y propuesta publicadas; integración diferida deliberadamente. Sin pruebas nuevas, sin cambios de código en esta pasada; no certificado productivo.
