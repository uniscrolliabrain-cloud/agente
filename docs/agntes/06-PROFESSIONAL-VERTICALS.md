> **Regla rectora:** los llamados agentes son personajes representativos, no entidades computacionales autónomas. Slow propone; kernel valida y autoriza; runtime ejecuta; Fast comunica. Los humanos realizan trabajo humano. Los hijos aportan operaciones de software al runtime del padre. Actor/AgentActor/persona son nombres nativos, no ejecutores independientes.

# Verticales hijos — frontera operativa corregida

Los 16 repos hijos son proveedores de operaciones de software. El runtime del padre consume sus funciones mediante contratos y adaptadores pertinentes. El resultado vuelve al padre para persistencia, evidencia, proyección y comunicación según corresponda. No asignar agentes, perfiles, RAG profesional, SOPs empresariales ni autoridad de orquestación a los hijos. Si un hijo tiene portal o mecanismos internos, no importarlos como modelo de AGNTES. Su implementación interna no redefine el padre.

Ejemplo: agntia-video recibe parámetros y medios y devuelve artefacto/estado de procesamiento; el runtime de agente administra el trabajo, invoca la operación, recibe resultado y ejecuta el procedimiento bajo gobierno del kernel. Fast comunica desde el rol; Slow propone, no ejecuta.

## Operaciones candidatas de los repos hijos
Propuesta de composición A27–31 subordinada a README y 05. Inventario GitHub confirma 16 repos especialistas, más agente y agntiapro-acme (empresa específica, no contar como especialista). Se consultó README de main de los 16, primeros 2400 caracteres como máximo. Estados son declaraciones de sus autores, no pruebas independientes. No se presupone que los verticales propuestos estén ausentes.

| Repo | Estado declarado en README | Vertical inicial propuesto: entrada → resultado | Consumidores potenciales en el padre |
|---|---|---|---|
| agntia-clientes | skeleton, atención/onboarding durables, sin instalación padre | datos de consulta → registro de ticket y estado | atención, operaciones, Hoy, Zendesk/CRM |
| agntia-ventas | main documental, fábrica en ramas | datos comerciales → registro de oportunidad o cálculo de propuesta | ventas, CRM, agenda, supervisión |
| agntia-marketing | código, 23 DONE/15 PARTIAL/4 BLOCKED, sin proveedores | objetivo y datos → campaña planificada y medición | marketing, ventas, analytics |
| agntia-redes | librería e instalador ensayado en clon, sin proveedor real | contenido y parámetros autorizados → resultado de publicación | comunicación, marketing, social |
| agntia-gestoria | Python + cliente TS/Hono, expedientes y borradores | documentos económicos → expediente fiscal revisable | gestoría, finanzas, documentos |
| agntia-finanzas | fundaciones C01–05, catálogo vacío | movimientos y obligaciones → posición de caja y previsión diferenciadas | finanzas, dirección, tesorería |
| agntia-ciberseguridad | SDK TS + FastAPI, NO GO | activo y alcance autorizado → evaluación y plan de remediación | seguridad, operaciones, observabilidad |
| agntia-legal | implementación local, proveedores no verificados | hechos y documentos → borrador contractual con fuentes y revisión | legal, dirección, documentos |
| agntia-seguros | documental | póliza y evidencias → expediente de renovación/siniestro revisable | seguros, administración |
| agntia-formacion | documental | necesidad y objetivos → curso, práctica y evaluación revisada | RRHH, formación, Evolución |
| agntia-branding | monorepo y vertical local, integraciones pendientes | brief → identidad, tokens y brandbook revisado | diseño, marketing, comunicación |
| agntia-dise-o | documental | brief y sistema de marca → activo editable revisado | diseño, web, marketing |
| agntia-comunicacion | documental | texto y parámetros → borrador de comunicación | dirección, RRHH, redes |
| agntia-video | MVP 0.4, SDK TS y servicio Python/FFmpeg | medios y parámetros → episodio y clips procesados | comunicación, marketing, documentos |
| agntia-iadev | README solo título, estado desconocido | issue y repo autorizado → patch, pruebas y propuesta PR | ingeniería, Agntia Code, observabilidad |
| agntia-iamotion | fase 1 integrada, certificación pendiente | brief y activos → motion/asset renderizado y versionado | diseño, representación, apps/web |



## Integración
Seleccionar operaciones necesarias, verificar contrato y versión del hijo, conectar al runtime nativo y probar entrada/salida, errores y evidencia. No crear un runtime agéntico por hijo. SOPs, skills y pipelines empresariales pertenecen al padre. El mapa previo de colaboración profesional entre repos queda retirado; las relaciones profesionales se modelan en el padre. No seleccionar ramas ni instalar sin contraste de código y autorización pertinente.
