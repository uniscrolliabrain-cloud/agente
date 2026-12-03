# Conectar nuestra empresa — guía de navegación y ejecución futura

**DOGFOODING · V2 · 2026-12-02.** Este README es el punto de entrada, no otra especificación ni otra campaña. Los documentos existentes conservan el detalle y las evidencias. No hay autorización para implementar, desplegar, conectar cuentas o modificar UX por leer esta carpeta. Todas las UX actuales son demos intencionadas.

## 1. Qué hacer y dónde encontrarlo

| Necesidad | Documento de referencia |
|---|---|
| Elegir proveedores, preparar cuentas y obtener primeros datos reales | [Aplicaciones empresariales](Aplicaciones%20empresariales.md) |
| Administrar proveedores desde CODE: alta, credenciales, CLI/API, límites y auditoría | [Manual de administración integral](MANUAL-ADMINISTRACION-PROVEEDORES.md) |
| Consultar los seis pasos de cada una de las 48 integraciones + MCP | [Catálogo y guía](AGNTIA-INTEGRATIONS-CATALOGO-Y-GUIA.md) |
| Correo, agenda, documentos y WhatsApp | [Correo](Correo.md) · [Agenda](Agenda.md) · [Drive y conocimiento](Drive%20y%20conocimiento.md) · [WhatsApp](WhatsApp.md) |
| Infraestructura, presupuesto y costes | [Infraestructura y costes](Infraestructura%20y%20costes.md) |
| Instalar capacidades verticales propias | [Repositorios hijos](Repositorios%20hijos.md) |
| Entender la propagación completa en el código padre | [01 — Arquitectura](CONECTORES-01-PROPAGACION-ARQUITECTONICA.md) |
| Consultar compatibilidad de un proveedor con dominios y aplicaciones | [02 — Matriz de los 48](CONECTORES-02-MATRIZ-PROPAGACION-48.md) |
| Saber qué discontinuidades debe resolver la convergencia | [03 — Hallazgos](CONECTORES-03-HALLAZGOS-Y-CONVERGENCIA.md) y [07 — Entidades y reacciones](CONECTORES-07-ENTIDADES-VERDAD-Y-REACCIONES.md) |
| Consultar el inventario exacto de capacidades/eventos de módulos | [06 — Contratos de los 37 módulos](CONECTORES-06-CONTRATOS-Y-PROPAGACION-HORIZONTAL.md) |
| Compilar empresa e instalar conexiones y repositorios | [08 — Compilación](CONECTORES-08-COMPILACION-EMPRESARIAL-Y-CONEXIONES.md) y [09 — CODE y verticales](CONECTORES-09-CODE-REPOSITORIOS-Y-CAPACIDADES-VERTICALES.md) |
| Resolver permisos, credenciales, webhooks y consumo | [10 — OAuth y autoridad](CONECTORES-10-CUSTODIA-OAUTH-Y-AUTORIDAD.md) y [11 — Webhooks y costes](CONECTORES-11-WEBHOOKS-RECONCILIACION-Y-COSTES.md) |
| Propagar datos hacia cognición, memorias, representaciones e identidades | [04 — Ontología y contexto](CONECTORES-04-ONTOLOGIA-REPRESENTACION-Y-CONTEXTO.md) y [05 — FRACTAL](CONECTORES-05-FRACTAL-PROFESIONALES-Y-CAPACIDADES.md) |
| Contrastar inventario y capacidades con código y referencias de proveedor | [12 — Baselines, persistencia y vertical slices](CONECTORES-12-BASELINE-DATOS-Y-SLICES.md) · [13 — Evidencia API, MCP y Composio](CONECTORES-13-EVIDENCIA-API-MCP-COMPOSIO.md) · [Campaña Webmaster](CAMPANA-WEBMASTER-COMPOSIO-RUNTIME-20261203.md) |

## 2. Orden operativo de lectura y trabajo futuro

1. **Seleccionar:** partir de Aplicaciones empresariales y de la necesidad real de la empresa; no instalar los 48 proveedores como requisito de lanzamiento. Consultar el catálogo solo para el proveedor elegido.
2. **Resolver contrato:** buscar capacidad existente en 06 y mapeo de proveedor en 02. Leer 01 para la frontera del runtime. Si es un repo hijo, usar 09 y su ficha de repositorios. No duplicar capacidad por marca.
3. **Preparar instalación y consentimiento:** 08 para bundle/tenant y referencias; 10 para conexión/cuenta/scopes/autorización. Composio first para clientes, SDK/API/MCP cuando corresponda; metaadministración con privilegios explícitos, no acceso implícito a clientes.
4. **Ejecutar y comprobar:** 03 y 07 son lista de riesgos a revalidar sobre el candidato convergente; 11 para ingestión, dedupe, reconciliación y costes. Primer dato autorizado, primera escritura reversible cuando sea pertinente y recibo real. No declarar éxito por persistencia local.
5. **Propagar:** 06 y 07 para eventos, entidades, estados y consultas; 04 para representación/contexto y 05 para conocimiento profesional. La futura UX consume proyecciones; hoy la UX permanece demo.
6. **Certificar el recorrido:** conservar evidencia y aplicar gates del documento correspondiente; no abrir una nueva campaña transversal duplicada. La operación real se autoriza en la campaña de ejecución que corresponda.

## 3. Recorrido de lanzamiento que guía la lectura

Un ejemplo conceptual, no un SOP instalado: identificar oportunidad con evidencia pública → preparar auditoría y artefacto → registrar oportunidad → preparar comunicación aprobable → reunión → propuesta y factura → pago confirmado → conciliación → entrega y seguimiento. El runtime ejecuta los efectos autorizados, Slow propone, kernel valida y Fast comunica. Los documentos 01, 02, 06 y 07 contienen el mapeo técnico; las fichas de [Lanzar nuestra empresa](../Lanzar%20nuestra%20empresa/) gobiernan el objetivo empresarial. El catálogo no cambia prioridades comerciales ni obliga a usar todos los proveedores.

## 4. Estado y mantenimiento documental

- Evidencia disponible: lectura estática selectiva del código padre, 37 manifests de workspace, 48 mapeos conceptuales y once informes técnicos. Las referencias a ramas y blobs están en cada informe.
- No certificado: ejecución integrada, cobertura y precios reales de proveedores, auditoría completa de repositorios hijos, conexión de cuentas y pruebas E2E. No hay cambios de código ni UX.
- La baseline de DOGFOODING usada para el análisis y las revisiones de VIVA/CODE no son un candidato fusionado. Revalidar hallazgos antes de convertirlos en patchsets.
- Las observaciones sobre interfaces estáticas en informes previos son descripción del estado, no defectos: el creador ha confirmado que todas las UX son demos intencionadas.
- Regla editorial: actualizar el documento dueño del tema; añadir enlace aquí únicamente si cambia la navegación. No crear un informe por cada conversación, proveedor o repetición de hallazgo. Mantener evidencias, propuestas y resultados certificados separados. No replicar este índice en otras carpetas.
- Si se ejecuta una integración posteriormente, registrar su evidencia en la ficha operativa existente y enlazar el recibo/commit; no reescribir todo el catálogo ni declarar completado lo no comprobado.
