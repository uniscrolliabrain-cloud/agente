0. Dictamen ejecutivo — 29 de noviembre de 2026

Estado: NO_GO para certificación operacional integral; GO para preparación controlada de integración y dogfooding de alcance acotado, sujeto a autorización y gates. Esta página es una matriz de reconciliación, no una campaña nueva ni una autorización para desplegar. El objetivo es terminar el sustrato y los recorridos reales sin reconstruir Trans, Cognition, VIVA o FRACTAL. Agentes y empleados son las abstracciones profesionales del producto; la ejecución informática pertenece al runtime común. Los hijos aportan software, no agentes ni SOPs empresariales independientes.

La revisión actual obtuvo acceso de lectura a GitHub, fijó cinco snapshots, inspeccionó el árbol de main y de dos ramas, leyó los README raíz, actual y AGNTES, informes de Trans00–07, estado y aceptación Cognition V2, ontología demo, datos y contratos seleccionados. Se leyó el archivo completo de 7.861 líneas «ChatGPT-Auditar agentes del repo-20261129-2007.md» (exportación 20:07), y se recuperó contexto de «campaña AGNTES audit», «VIVA actual» y «Auditar agentes del repo». No se ejecutaron tests, builds ni llamadas a proveedores en esta sesión; tampoco se inspeccionó el código completo de los 16 hijos, ni cada componente de las 108 superficies. Las filas no confirmadas son obligaciones de comprobación, no carencias inventadas. No se modificaron repositorios.

0.1 Leyenda de evidencia y regla de no duplicación

Nivel

Interpretación

C

Código leído directamente en el snapshot indicado; prueba estática, no ejecución

E

Evidencia de ejecución histórica publicada; no repetida aquí

D

Documento/manifiesto leído; no demuestra wiring

H

Hallazgo de auditoría anterior recuperado; necesita revalidación en revisión vigente

P

Propuesta o relación candidata; no ID de capacidad ni permiso

X

Pendiente de comprobar o bloqueado; no equivale a inexistencia

Clasificación antes de escribir: preservar / conectar / completar / corregir / desarrollar / retirar con migración / aplazar. Una fila solo pasa a verificada end-to-end con productor, contrato, consumidor, autoridad, datos, resultado y evidencia enlazados a la misma revisión. No inferir ausencia desde un 404 de una ruta histórica.

1. Fuentes congeladas y propiedad de cambios

Rama / fuente

Snapshot leído

Uso y límite

main

f993c4dd

Canónica y punto de comparación; no contiene necesariamente todas las ramas

integration/viva-codex

0aff572d

HEAD actual: C08-H05, receipts históricos y gates de autorización diferida; no prueba cierre operativo

campaign/agntes-canonical

b006e67c

HEAD: operaciones y patchsets de propagación de hijos; diseño subordinado al mandato

campaign/actors-fractal-consolidation

b4158e9a

HEAD: handoff transversal y aceptación; no merge automático

campaign/actor-screen-data-audit

298e4ece

HEAD: calendario determinista; trabajo informacional, no UI ni runtime

Fuente primaria documental

Exportación de la conversación

Archivo adjunto, 7.861 líneas. Secciones 2504–4336 inventario; 4474–5595 FRACTAL; 6393–7861 pantallas y pendientes

Lectura obligatoria: README.md · readme_actual.md · agntes_readme.md · Mandato AGNTES · Handoff FRACTAL (referencia publicada en exportación; pendiente relectura) · Reloj lógico (referencia histórica).

No se adopta el handoff antiguo como verdad absoluta. El contexto recuperado situaba VIVA en 38/53 patchsets y 15 pendientes; el HEAD actual ha avanzado a C08-H05, por lo que el contador exacto debe reconstruirse desde el ledger vigente y el diff. La rama AGNTES contiene auditorías históricas M02–M13 y diseño posterior; A01–A40 sustituyen las propuestas P01–P33, no son obligaciones de 40 commits.

2. Invariantes de arquitectura y cadena de trazabilidad

Slow propone; el kernel valida y autoriza; el runtime ejecuta; Fast comunica. JEV clasifica y evalúa, no concede autoridad. Observer observa independientemente; no es ni Fast ni Slow. El grafo, las cards y las cinco memorias organizan conocimiento, no son fuente automática de autorización. Los receipts deterministas sustentan afirmaciones verificadas. El flujo no obliga a pasar cada lectura por un LLM ni a publicar todos los datos en el bus. Un humano puede trabajar directamente y aportar evidencia; un procedimiento puede empezar por programación, evento o comando sin conversación.

Cadena de una acción: empresa/tenant → identidad autenticada y membership → asignación profesional → dominio y entidad ontológica → intención/command → capacidad registrada y publicada para tenant → política kernel y aprobación cuando corresponde → SOP/skill/pipeline del padre cuando se necesita composición → handler/runner → operación padre/hijo/API/librería → persistencia y receipt → evento causal cuando proceda → Cognition/observador/proyección → vista autorizada y comunicación Fast.

Unidades de referencia propuestas para la matriz persistente: traceId, tenantScope, actorRef, assignmentRef, domainRef, entityRef, nativeCapabilityId, sopRef y versión, ownerRepo, commitSha, path/símbolo, dependencyVersion, providerPort, route/handler, inputOutputSchema, policyRef, approvalRef, idempotencyKey, receiptRef, eventRef, consumerViewId, epistemicStatus, maturity, testRef, gateRun y rollback. No crear un mega-schema nuevo sin comprobar los contratos nativos. Puede ser una tabla de reconciliación derivada, no una segunda fuente de verdad.

3. Trans00–Trans07 y Cognition V2: preservar antes de ampliar

Campaña

Ref de rama observada / evidencia en main

Preservar y verificar

Trans00

d455f0e6 · Acta

Freeze, baseline y readiness. El acta no autoriza merge ni certifica gate en otro entorno.

Trans01

61b76ac5 · Journal/gate

Envelope causal, PDP, runtime y receipts. 22 + 9 pruebas focales reportadas; gate antiguo con 4 FAIL. Revalidar composición y legacy, no restaurar bypass.

Trans02

5fc0ec4a · Cognition

Fronteras Fast/Slow, ontología cromática versionada, atención y JEV. 10 SKIP históricos no eran PASS.

Trans03

7e847bf8 · Integraciones

14/14 pruebas reportadas. Meta timeout/5xx/2xx sin ID → unknown; 4xx definidos → failed_without_effect. Sondas reales pendientes en ese informe.

Trans04

7c422f9a · Observabilidad

43/43 reportadas; puntos de emisión y alertas, preflight sin filtrar secretos. No certificación del despliegue.

Trans05

46529cab · Montaje

Montaje longitudinal y aislamiento; 12/12 reportadas. Preservar retención, corrección y consumidores.

Trans06

db5da937 · Verdad

36/36 reportadas; resolver evidencia, conflicto y corrección. Correcciones históricas de fechas futuras y field mismatch en 64f160b3: no repetir sin regresión demostrada.

Trans07

Rama literal Trans07 devuelve 404; Informe final

E: merge de ensayo ac6363b2; gate 10/10 en 9340cbc4, PostgreSQL 17.12, 1.194 tests: 1.177 PASS, 0 FAIL, 12 SKIP, 5 TODO. No confundir con snapshot actual.

El informe Trans07 conserva logs y evidencia en EVIDENCIA-GATE-FINAL.json. No abrir nuevas campañas de sustitución del bus, grafo, kernel, observador o runtime.

3.1 Cognition V2

Estado C00–C15 y A01–A30 leídos directamente. La matriz declara NO_GO/NOT_CERTIFIED pese al gate local. C00 baseline parcial; C01 schemas/backfill; C02 journal, RLS y recuperación parcial; C03 refs/revocación; C04 cinco memorias y RAG; C05 ontología aprobada 16/11, ocho familias/seis polos/tres pares/diez dimensiones, calibración pendiente; C06 scoring; C07 jobs/Thought/Card; C08 JEV externo; C09 revisiones y ACK; C10 snapshot/deltas y límites; C11 lanes independientes; C12 journey/SVG y accesibilidad; C13 Anam externo; C14 Python/cyber bridge; C15 aceptación integral pendiente.

Incoherencia documental concreta: C08 en CAMPAIGN-STATUS declara identidad/API/SDK JEV sin verificar; A17 de ACCEPTANCE-MATRIX declara contrato TypeSafe/JEV verificado e integrado con fixture pero sandbox/DPA/calibración pendientes. No se puede resolver por elección textual: revisar versión, evidencia y proveedor autorizado; no reemplazar por adaptador ficticio. A03 y A28/A30 NOT_RUN; no introducir nueva puerta de aprobación, ni declarar jobs cyber/canary real certificados. A25 sandbox Anam pendiente. A01/02/A29 parciales: membresías, PDP, restore y caos integral son gates. El gate VIVA histórico 10/10 con 1.180 aprobadas citado en handoff no sustituye a una nueva corrida en el SHA integrado.

4. Matriz de identidades, empleados y responsabilidades

Fuente C actual: Landing: arrays agents/supportAgents y AgentSkin resolver por tenantId/personaId. La exportación líneas 38–313 identifica los 6 comerciales, 12 genéricos, 4 históricos adicionales y humanos; el inventario de 24 candidatos posterior no equivale a 24 identidades operativas. Las asignaciones de la tabla son candidatas P, no autorización ni relación 1:1.

Actor / familia

Rol y dominios

Superficies y trabajo

Decisión / aceptación

LAIA

Supervisión, dirección, comunicación, atención

Centro de mando, equipo, chat, agenda, CRM, briefing

Reconciliar tres definiciones y edades 23/27; una identidad editorial por universo, instancia por tenant; supervisión no autoaprueba

Marcos

Operaciones, comercial, recepción, producción

Tareas, tickets, Drive, proyectos, automatizaciones, vídeo

Operario vs prospector: asignaciones múltiples o variantes explícitas; resultados del runtime

Antonio

Finanzas, gestoría, banca

Facturación, tesorería, previsión, gastos

En Studio aparece como humano según auditoría histórica: no fusionar con el humano Luis; corregir proyección conforme canon aprobado

Juan

Gestoría comercial; Juan Martín Robles financiero/manager narrativo

Documentos, obligaciones, contratos, tienda

Colisión real de nombre/rol en fuentes; separar alias/identidad hasta decisión founder, preservar 22 dossiers narrativos

Ana

RRHH; Ana comercial histórica

RRHH, selección, formación, equipo

No fusionar Ana ventas con Ana RRHH ni Ana Ferrer humana de Interfaz

Pedro

Ciberseguridad, tecnología, diseño

Activos, observabilidad, branding, redes

Especializaciones no son grants; comprobaciones cyber con scope y evidencias

Alex; Leo; Bruno; Lola

Dirección; comercial; marketing; contenido

Objetivos, CRM, campañas, editorial

Catálogo genérico H: validar manifest y su instancia, conservar separado del equipo comercial

Sofía; Omar; Víctor; Elena

Atención; operaciones; finanzas; RRHH

Tickets, tareas, facturas, personas

Reutilizar perfiles/arquetipos sin sustituir por homónimos

Martín; Clara; Raúl; Carmen

Legal; compliance; compras; administración

Contratos, riesgos, proveedores, documentos

Trabajo profesional declarado ≠ capacidad instalada

Lorenzo; Manu; Marta; OpenMuse

Guardián, arquitecto, estratega, metaagente históricos

Legacy/representación

No reinstalar orquestador autónomo; investigar identidad, referencias y uso vigente

Luis; Pilar; Manuel

Humanos: finanzas, RRHH, edición/producción según contexto

Equipo, tareas, agenda, formación y entregas

Identidad humana + membership + perfil laboral; datos sintéticos no son usuarios autenticados; aprobación solo con autoridad real

Owner y empleados de cada empresa

Dirección, competencias, trabajo humano

Tu Empresa, equipo, aprobaciones, tareas humanas

Owner no sustituye a actorId autenticado; alta/cambio/baja y revocación comprobables

Otros candidatos / universos

ACME, Interfaz, personajes adicionales

Studio y fixtures

Censo 24 pendiente de reconciliar; no mezclar ACME construcción, Interfaz browser demo y Agntia Demo

No introducir un segundo PersonaRegistry. Distinguir arquetipo, identidad, instancia, asignación, contexto y representación; aprovechar ActorService, contratos de persona y AgentSkin cuando estén verificados. Evidencia histórica: exportación líneas 280–313 y 644–710. El dossier editorial no acredita credenciales ni competencias reales. Conocimiento narrativo, profesional, memoria real y evidencia no se mezclan.

5. Ontologías Agntia Demo: mapa transversal de 18 taxonomías

Fuente D: Blueprint ontológico operacional · Dataset sintético · Fases 00–08 (localizada en árbol, lectura pendiente). No confundir nueve dominios empresariales y 18 taxonomías demo con las ocho familias de la ontología cromática de Cognition. Relacionarlas mediante léxico y referencias nativas, no por copias de enums.

ID / taxonomía

Entidad y relación de ejemplo

Actor/superficie

Prueba de aceptación propuesta

T01 Identidad corporativa

empresa → marca

Owner, LAIA, Mi Empresa

Tenant y brand correctos, versionados

T02 Modelo de negocio

empresa → ofrece → servicio

Owner, Juan, Tu Empresa

Precio/estado/alcance de servicio con procedencia

T03 Organización

actor → equipo/puesto

Ana, Pilar, Equipo

Asignaciones vigentes y no grants implícitos

T04 Actores/entidades

actor → rol; cliente/proveedor

Todos, CRM

ID estable, humano/sintético explícito

T05 Relaciones/conocimiento

documento → describe → entidad

Todos, Documentos/Conocimiento

Referencia resoluble y autorizada

T06 Comercial/marketing

lead → oportunidad

Leo, Marcos, CRM

Dedupe, estado, responsable y fuente

T07 Clientes/servicio

cliente → contrato → servicio

LAIA, Zendesk, Portal

SLA/ticket/onboarding rastreable

T08 Proyectos/producción

proyecto → tarea → entregable

Marcos, Manuel, Linear

Resultado con receipt y artefacto

T09 Finanzas/admin

contrato → factura → cobro

Antonio, Juan, Luis, Holded

Saldos calculados y conciliación verificable

T10 Personas/recursos

actor → asignación → tarea

Ana, Pilar, Factorial

Competencia, agenda, permisos separados

T11 Procesos

proceso → SOP → resultado

Marcos, Process Street

SOP versionada, excepción y aprobación

T12 Agentes IA

instancia → capacidad referenciada

Equipo, perfil

Declaración no autoriza; registry y kernel

T13 Conversaciones

mensaje → entidad/hilo

LAIA, Gmail, WhatsApp

Canal, tenant, causalidad y estado real

T14 Memoria/conocimiento

memoria → fuente

Cognition, Inteligencia

Cinco memorias, scopes, TTL y revocación

T15 Runtime

ejecución → SOP/acción → resultado

Tareas, Hoy

Leases, retry, unknown, checkpoints

T16 Eventos

evento → causado_por → acción

Observabilidad

Correlation/causation, replay sin doble efecto

T17 Gobernanza

aprobación → autoriza → acción

Owner, Control Center

Deny-by-default y trazabilidad

T18 Inteligencia

escenario → KPI/forecast

Dirección, Evolución

Forecast no hecho, periodo/hipótesis visibles

La semántica de publicación/representación tiene código C en VIVA: packages/domain/src/representation-ontology.ts (schema strict, familias app/metaapp/workspace/view/component, validación de referencias, duplicados, huérfanos y ciclos). Esto no prueba que toda la UI esté publicada ni que todas las relaciones tengan productor. Utilizar léxico exacto y revisión publicada, validar revocación y rollback.

6. Los 16 repositorios hijos: matriz de propagación

Inventario nominal D leído en AGNTES §29 y CHILD01–08. Todas las filas son P/X: operaciones y actores candidatos, no endpoints confirmados; no se han abierto los 16 árboles hijos en esta sesión. El middleware cyber está documentado como dependencia del monorepo; verificar nombre/version/lockfile y wiring real antes de tratarlo como instalado. Las referencias a proveedores y librerías siguientes son candidatas de integración, no acreditación de contratos externos.

Hijo

Operación seleccionable → resultado

Profesional / ontología / workspace

Dependencia y gate

agntia-clientes

Clasificar ticket, calcular SLA → ficha

LAIA/Marcos/Sofía · T07 · Zendesk/Intercom

Reutilizar CRM/tickets padre; pruebas de duplicación y scope

agntia-ventas

Normalizar/deduplicar/enriquecer lead → oportunidad

Leo/Marcos · T06 · HubSpot

Maps/Apify si procede; fuentes, dedupe y aprobación de contacto

agntia-marketing

Segmentación/campaña → piezas/métricas

Bruno · T06/T18 · campañas

Fuentes y periodo, sin publicación implícita

agntia-redes

Adaptar contenido/publicar → pieza/receipt

Lola/Pedro · T06/T13 · Buffer

API social autorizada, unknown y reconciliación

agntia-gestoria

Extraer/validar/calcular → borrador fiscal

Juan/Carmen · T09/T11 · Holded/Drive

Revisión humana; no presentar borrador como declaración presentada

agntia-finanzas

Normalizar/conciliar/prever → movimientos/caja

Antonio/Víctor/Luis · T09 · Tesorería

API bancaria/ERP elegida; moneda, periodo, no doble contabilización

agntia-ciberseguridad

Inspección autorizada → hallazgo/evidencia

Pedro/Clara · T17 · ISMS/Observabilidad

SDK/bridge Python, scope y grants; job piloto no certificado

agntia-legal

Extraer cláusulas/comparar → borrador

Martín/Juan · T07/T17 · DocuSign

Fuentes fechadas y revisión; firma por vía gobernada

agntia-seguros

Comparar pólizas → expediente/vencimiento

Administración · T07/T09 · Documentos

Cobertura/exclusiones verificadas y sin contratación implícita

agntia-formacion

Curso/rúbrica/evaluación → resultado

Ana/Pilar/Elena · T10/T14 · Formación

Competencias, evidencia y aislamiento alumno

agntia-branding

Tokens/brandbook → activos

Pedro/Bruno · T01 · Diseño

Identidad de marca versionada, conservar assets

agntia-dise-o

Componer/exportar → archivo editable

Pedro/Manuel · T08 · Canva/Drive

Formato, checksum, licencia y límites

agntia-comunicacion

Traducir/adaptar/redactar → borrador

LAIA/Ana/Lola · T13 · Gmail/WhatsApp

Separar generación de envío y consentimiento

agntia-video

Inspeccionar/transcodificar/cortar/subtitular → medio

Marcos/Manuel · T08 · Producción/Documentos

Codec/librería a elegir tras verificar hijo; fallo no éxito

agntia-iadev

Diff/test en sandbox → patch/log

Agntia Code/operador · T15/T17

GitHub, rama aislada, aprobación commit/push; no merge automático

agntia-iamotion

Componer/render/exportar → activo dinámico

Representación · T12/T08 · apps/web

Fase 1 activos y comportamiento; fase 2 adaptativa fuera del gate inicial

Protocolo: localizar operación real y SHA hijo → verificar contrato y pruebas → importar función/SDK/API según distribución real → fijar versión en dependencia del padre → registrar capacidad existente o completar handler → componer SOP/skill padre si necesaria → validar autoridad y receipt → persistir/proyectar → prueba transversal y rollback. No imponer gateway universal ni instalar 16 servicios por simetría. Las dependencias de librerías y APIs se verifican por lockfile, versión, licencia, permisos, timeouts, efectos y contrato de errores. No asignar al hijo identidad, prompts, SOPs empresariales ni credenciales globales.

7. Workspaces: 108 solicitados, inventario reconciliable sin inventar dos destinos

C: Registry frontend VIVA enumera entradas de los módulos generales. D/H: M10 registra 34 generales y 3 ACME en packages/workspaces; M11 registra bridge, dispatcher, rutas y adaptador de vistas en snapshot histórico 956f5ed5. Exportación líneas 2535–2610, 3700–3746: 34 módulos + 54 meta-app + 18 app principal = 106 nominales, 216 IDs funcionales; el launcher mencionaba 35 y el sidebar tenía 13 base + 2 condicionales. Contexto VIVA C08-H01: 100/106 destinos contrastados y 104 entidades de representación, no equivalen a 106 operativos. 108 es el alcance requerido por el fundador; diferencia nominal 2 sin ID confirmado. No sumar 3 ACME automáticamente, ni confundir pantallas, componentes, módulos y workspaces. Reconciliar contra rutas y ontología publicada antes de cerrar 108/108.

# / módulo

T / rol candidato

Dependencia y prueba focal

01 Gmail

T13 · LAIA

OAuth + scope; draft/send separados, receipt

02 WhatsApp

T13/T07 · LAIA

Meta webhook y envío; unknown y dedupe

03 HubSpot

T06 · Marcos/Leo

CRM proveedor o nativo; lead/etapa

04 Holded

T09 · Antonio

Factura borrador/emisión/anulación; autorización

05 Drive

T05 · Marcos

Archivos, versión y ACL

06 Calendar

T10/T13 · LAIA

Disponibilidad y evento, no doble reserva

07 Linear

T08 · Marcos

Tarea, proyecto y estado

08 ChatGPT

T13/T14 · LAIA

Fast comunica; Slow propone

09 Airtable

T05/T08 · Marcos

Query/command tipado, scope

10 Perdoo

T18 · LAIA/owner

Objetivo, KPI y periodo

11 Tesorería

T09 · Antonio

Movimiento y conciliación

12 Odoo Purchase

T09 · Raúl/Antonio

Proveedor, pedido, autorización

13 Productive

T08/T09 · Marcos/Antonio

Proyecto y rentabilidad calculada

14 Zendesk

T07 · Sofía/Marcos

Crear/asignar/resolver/reabrir, receipt

15 DocuSign

T07/T17 · Juan/Martín

Contrato y firma verificable

16 n8n

T11/T15 · Marcos/Pedro

Workflow no puerta alternativa

17 Process Street

T11 · Marcos

SOP, revisión y excepciones

18 Factorial

T10 · Ana/Pilar

Expediente laboral y permisos

19 Personio

T10 · Ana

Candidatura y transición

20 Ramp

T09 · Antonio

Gasto y aprobación

21 Stripe

T09 · Antonio

Pago, webhook/dedupe, conciliación

22 Canva

T08/T01 · Pedro

Activo/exportación con versión

23 Buffer

T06/T13 · Lola/Pedro

Pieza, programación, publicación

24 Shopify

T07/T09 · Marcos/Antonio

Pedido, pago, devolución

25 Intercom

T07/T13 · LAIA

Conversación/ticket

26 Odoo Inventory

T08 · Marcos

Stock y movimiento

27 MaintainX

T08/T11 · Marcos

Activo, orden, evidencia

28 Odoo Manufacturing

T08/T15 · Marcos

Orden/producción y estado

29 ISMS.online

T17 · Pedro/Clara

Control, evidencia, riesgo

30 Microsoft Entra

T04/T17 · Pedro

Identidad y revocación

31 SuiteDash

T07 · LAIA

Portal y ACL cliente

32 Notion

T05/T14 · todos

Conocimiento y procedencia

33 LangSmith

T16/T17 · Pedro

Trazas y redacción de secretos

34 Trello

T08 · Marcos

Kanban y estado de tarea

Los nombres comerciales son referencias funcionales, no proveedores instalados. En cada fila resolver implementación nativa vs API real y evitar conectar ambas sin razón. M10 describe contratos Holded y Zendesk con siete capacidades cada uno, pero esa declaración histórica no prueba montaje de handler.

Bloque restante

Cantidad nominal

Fuente/relación

Cierre

App empresarial principal

18

Centro de Mando, Equipo, Documentos, Conocimiento, Apps, Chat, Tareas, Perfil y otras rutas; exportación

Censo exacto desde router/sidebar, variantes y IDs; no contar dos veces módulos

Tu Empresa / Mi Empresa

18

company-v2/CompanyApp.tsx histórico; T01–T18 y fases 0–8

Cruzar definición/compilación/publicación/activación con pantallas reales

Agntia Code

18

code-v1/CodeApp.tsx histórico; repos, cambios, pruebas

Separar demo de sandbox real, rama y logs

Observabilidad y Ciberseguridad

18

observability-v1/ObservabilityApp.tsx histórico; T15–T17

Correlación real, health, métricas y evidencias

Diferencia con mandato 108

2

Sin identidad comprobada

X: identificar y aprobar IDs; no rellenar con nombres supuestos

Conteo de cierre por superficie: nominal → ruta/componente → entidad/intent → query/command → schema → actor/tenant/policy → productor → receipt/procedencia → test → estado. Las 72 secciones de cuatro megaapps no están individualmente reabiertas en esta sesión. Reutilizar JSON de FRACTAL, reconciliar VIVA C08 y router actual en vez de recrear inventario manual.

8. Matriz técnica de capacidades, SOPs, APIs, librerías e infraestructura

Capa

Evidencia concreta

Dependencia / gap de integración

Aceptación

Identidad

C resolver.ts

Registry tenant/persona; verificar bootstrap y activación empresarial

Mismo ID en perfiles/vistas, nunca mezcla tenants

Capacidad

C registry.ts

capabilityScopeMode selecciona published/tenant/legacy por config; bundle version/digest y TTL. Revisar todos los consumidores discovery/dispatch y revocación cache

Modo publicado fail-closed; no bypass por ruta legacy

SOP

C SOPExecutor

Existe executor, importa BuiltInAgent y model-chain; determinar usos legacy y si respetan circuito de kernel. No asumir bypass por import

E2E autorización, checkpoint, retry/unknown sin doble efecto

Workspaces

D/H Bridge/dispatcher

Bridge histórico inputs/outputs/permissions vacíos y cast; rutas con middleware pero sin PDP local; comprobar cadena antes de corregir

Handler real, validación de versión, permisos efectivos y prueba negativa

Cognition

C/D sección 3

Grafo, memoria, cards, Slow/Fast/JEV y Observer; no motor nuevo

Pruebas aislamiento, revocación, calidad/latencia; receipts sostienen hechos

Vista

C Ontology

Schema y léxico no implican publicación/consumo real; validar ViewSpec/adaptador

Proyección tenant/actor, empty/forbidden/stale, paridad con UI

Integraciones

D/E Trans03, Trans04

Gmail/Calendar/Drive/Meta, voz, banca y demás según contrato real; no suponer OAuth activo

Readiness + sonda autorizada + contrato errores y receipts

Runtime de medios/browser

D README, Trans/Cognition C13–14

Python/Playwright, IAMotion y cyber; dependencias separadas

Sandbox, permiso mínimo, resultado verificable

Observabilidad

D/E Trans04/07, VIVA C07

Observer causal, métricas, event timeline; distinguir estado parcial, absent/unavailable

Trace de un trabajo desde entrada hasta vista y alerta, sin secretos

Persistencia

D README/Cognition A01–A30

PGlite local, Postgres real, RLS; Neon/deploy no verificados aquí

Dos tenants, concurrent writers, replay, backup/restore y revocación

Librerías

C package.json

Node ≥22.6, pnpm 11.19, TS/tsx; README cita Hono/Zod, React/Vite, RxJS, AG-UI/CopilotKit, Playwright/Docker; inventariar lockfile, packages e imports por vertical

frozen lockfile, build/compatibilidad/licencias, no instalar duplicados

Infraestructura

D README y handoff

Vercel/Fly, Cloudflare, Neon, Doppler, Grafana/OTel/Sentry en contexto anterior; asignación exacta frontend/backend, config/proveedor y telemetría real sin revalidar

Mapear entorno→deployment SHA→ruta→servicio→readiness, sin credenciales en reportes

Despliegue

D README

Compartido no certificado; single-tenant operativo como base, RLS requiere prueba. No deploy por gate local

Canary aprobado, rollback y evidencia del entorno

SOPs candidatos FRACTAL (36 según exportación) y 1.302 referencias profesionales no son SOPs publicadas ni capacidades disponibles. Inventariar native IDs y reconciliar por entrada/salida, riesgo, efecto y resultado. SOP Factory genera artefactos declarativos validados; las operaciones aisladas pueden ser funciones directas. No transformar cada trabajo humano, lectura o interacción UX en un SOP. Reutilizar A01–A40 y CHILD01–08 como agrupaciones, no duplicar los patchsets anteriores.

9. Incoherencias priorizadas y deuda real

ID / prioridad

Hallazgo y fuerza de evidencia

Acción y criterio de cierre

X01 P0

C/D: README core no equivale a disponibilidad, C15 NO_GO; VIVA avanza sin pruebas nuevas reportadas en conversación

Freeze integrado, ejecutar gate y escenarios E2E; no trasladar PASS entre SHAs

X02 P0

C: tres modos de capacidad published/tenant/legacy; H: C03 no gobernaba todas las rutas

Comparar dispatch/discovery/runner/HTTP/jobs; negativa con bundle no publicado y revocación

X03 P0

D: demo Interfaz intercepta API local, ACME persistente, Studio fixtures; Antonio humano en modelo histórico

Reabrir código y verificar DB/entorno sin mutar; separar universos; no renombrar ACME

X04 P0

D: multi-tenant compartido/RLS extremo a extremo no certificado; A03 aprobación real pendiente

Política común y prueba dos tenants, revocación, worker y side effect

X05 P1

H/C: identidades duplicadas y nombre como clave; dos rutas históricas UI Lab TeamCard/model devolvieron 404 en main actual

Buscar rutas sucesoras en árbol e historial; adoptar refs nativas y prueba de paridad, no crear componentes duplicados

X06 P1

C/D: 34 / 106 / 108 no comparables; 3 ACME adicionales, 35 launcher, conteo nominal incompleto

Inventario de 108 IDs acordados, matriz por consumidor y dedupe; contar explícitamente exclusiones

X07 P1

H: bridge workspace registra metadata incompleta; no prueba handler ni autorización

Revalidar en VIVA actual, completar solo si falta; pruebas contrato, errores, PDP

X08 P1

D: 16 hijos con catálogo deseado, no código inspeccionado por operación

Verificar propietario SHA/export/API, dependencia y prueba en padre; no declarar gap sin abrir hijo

X09 P1

D: estado JEV divergente entre documentos, Anam y media física no certificados

Resolver evidencia y proveedor, fallback explícito no ficticio

X10 P1

D/H: 24 candidatos, 87 categorías, 278 campos, 6.672 cruces potenciales y 144 composiciones no implican productores reales

Mapear campo→contrato→productor→evidencia→consumidor y estados desconocidos

X11 P1

D: objetivos de densidad sintética confundibles con cierre beta

Mantener dataset como fixture; solo datos mínimos causales para dogfooding; no bloquear por 2.000 eventos sintéticos

X12 P2

H: auditorías y diseños paralelos P01–33 / A01–40 / VIVA / FRACTAL

Ledger de ownership por archivo y símbolo; cherry-pick selectivo y reconciliación; no merge de rama entera sin revisión

Las carencias demostradas documentalmente son las marcadas NOT_RUN/BLOCKED/PARTIAL en aceptación y los contratos/proyecciones aún no acreditados; la existencia de código con un import o un schema no demuestra defecto ni disponibilidad. No convertir incertidumbres en bugs confirmados.

10. Seis pantallas de actores y datos sintéticos

La fuente adjunta (líneas 6827–6964 y 7291–7856) registra 24 candidatos, 6 pantallas, 87 categorías, 278 campos y 6.672 correspondencias potenciales; cinco macroturnos informacionales realizados. Calendario sintético del 1/1 al 31/3/2026, UTC fijo, jornadas y periodos contables provisionales. 298e4ece es el HEAD de la rama de auditoría; no contiene por sí solo la generación M06–M21. Pendientes documentados: ocho empresas cliente, CRM, proyectos/ejecuciones, finanzas, jornadas, pantallas, 18 secundarios, relaciones, densidad, validación y handoff. No hacer de ello un requisito para completar AGNTES.

Pantalla

Fuente autorizada objetivo

Riesgo y aceptación

Hoy

Agenda, tareas, receipts, eventos

Futuro no mostrado realizado; progreso horario ≠ progreso de tarea

Perfil

Identidad, asignaciones, organigrama

Canon y rol vigentes; no fusionar identidades

Inteligencia

Cognition, RAG, dominios/capacidades

Conocimiento y permisos separados; fuentes y revocación

Programación

Rutinas, SOPs, triggers, aprobaciones

Programa no es ejecución; próxima ocurrencia y estado

Evolución

Aprendizaje, formación, estadísticas

Métrica derivada, versión y periodo; no inventar progreso

Universo

Canon, narrativa, activos IAMotion

Ficción etiquetada y aislada de memorias empresariales

Objetivo sintético de madurez del blueprint: 120 prospectos, 240 contactos, 65 oportunidades, 8 clientes día 90, 24 proyectos, 450 tareas, 800 mensajes, 160 documentos, 140 movimientos/facturas, 2.000 eventos. Son objetivos orientativos. Para el cierre inicial basta una fixture acotada coherente y dogfooding real autorizado; no producir masivamente datos ni interfaces nuevas como sustituto del wiring.

11. Orden de ejecución sin repetir trabajo

Orden / gate

Trabajo incremental

Dependencia / resultado exigido

0 Freeze y ledger

Releer HEADs, comparar base/merge-base/diffs y patchsets VIVA restantes; comprobar qué ya está implementado

Manifest de SHAs y ownership; clasificación por patchset. No escribir en ramas activas ajenas

1 Core seguro

Reproducir gates Trans/Cognition y resolver diferencias de autoridad, tenancy, legacy, receipts y recovery

C15 parciales y NOT_RUN evaluados; regresiones reales corregidas

2 VIVA integración

Completar patchsets no satisfechos de compilación, publicación, activación, capacidades, causalidad y representación

No inventar contador; integración por SHA y prueba focal; replay, revocación, rollback

3 Composición AGNTES + FRACTAL

Importar selectivamente catálogo, humanos, organización, identidades, dominios y conocimiento profesional

Tenant aislado, IDs, assignments, corpus inicial; no duplicar ActorService/PersonaRegistry

4 Semántica y 108 superficies

Resolver 106/108 y 34/37; ontologías T01–18 y léxico nativo; binding de productores a vistas

108 IDs aprobados y cobertura explícita, no 108 handlers imaginarios

5 Runtime vertical

Seleccionar con founder recorrido atención/agenda, leads o administración; reutilizar capacidades y SOPs actuales

Una unidad útil con inputs, política, handler, persistencia y receipt; caso de fallo

6 Hijos y APIs

Inspección focal del hijo necesario, versionado y propagación al padre, CHILD01–08

Solo operaciones demandadas; sin 16 instalaciones forzadas

7 Wiring y dogfooding

Conectar apps/web reales, ViewSpec y observabilidad; datos sintéticos mínimos; no reescribir UI Lab

Owner→equipo→chat o comando→propuesta→aprobación→runtime→receipt→vista, repetible

8 Hardening beta

Reconciliar pruebas, restore, latencia, permisos, provider readiness, costes, incidentes, rollback

Gate completo sobre SHA congelado, 0 fallos no aceptados; SKIP/TODO clasificados, GO humano explícito

Paralelismo: AGNTES puede preparar contenido profesional y operaciones de hijos independientes mientras VIVA consolida runtime. FRACTAL es fuente de contratos/identidades y material editorial; auditoría de pantallas no cambia runtime. El sandbox Agntia Code se mantiene aislado de ramas compartidas hasta aprobar interfaz de integración. Para cada patchset: precondición, dependencia, archivos/símbolos exactos, diff mínimo, pruebas, estado, commit y rollback. No merge a main ni deploy sin permiso.

12. Matriz de aceptación y definición de terminado

Gate

Evidencia mínima

Estado actual de esta revisión

G0 Baseline

HEAD, árbol, lockfile y diff exactos, rutas verificadas

Parcial: 5 snapshots y ramas Trans00–06, Trans07 literal no existe

G1 Integridad

108 superficies acordadas, 16 hijos censados, actores/ontologías con IDs y referencias

Parcial/documental: diferencia 2 y ramas/hijos por inspeccionar

G2 Autoridad

Negativas cross-tenant, revocación, policy, aprobación, sin auto-grants

No ejecutado aquí; evidencia histórica parcial

G3 Operación

Handler real, tipos, idempotencia, timeout/unknown, retry, DLQ/recuperación

No ejecutado aquí

G4 Cognición/verdad

Receipts→cards→contexto→Fast; no confundir narrativa y hechos

No ejecutado aquí; Cognition A01–A30 referencia

G5 UX

Misma fuente y entidad en vista, chat y perfil; empty/stale/forbidden, accesibilidad

No ejecutado aquí

G6 Infra

Readiness, backup/restore, traces, secrets redacted, métricas y provider scope

No ejecutado aquí

G7 Integración

pnpm typecheck, pnpm test:cognition-v2, pnpm gate:cognition-v2, pnpm verify:slice, pnpm gate, build y pruebas por vertical

Comandos verificados en package.json/README; ejecución pendiente

G8 Operación beta

Prueba en entorno autorizado, supervisión, rollback, owner GO

NO_GO hasta evidencia y decisión

Definición de terminado: no el número de documentos, commits o capacidades declaradas, sino la posibilidad reproducible de compilar una empresa, activar personas y actores, ejecutar trabajo bajo autoridad, verificar y observar el resultado, manifestarlo coherentemente en las superficies y ampliar el software sin reconstruir el núcleo. El sistema puede evolucionar después con nuevos verticales y simulaciones; el cierre inicial no exige implementar todas las posibilidades comerciales.

13. Registro de decisiones y límites para el siguiente agente

DEC-01 Mantener lenguaje agéntico en UX y diseño profesional, ejecución común en ingeniería (mandato founder y agntes_readme.md).

DEC-02 108 es objetivo; 106 inventario nominal histórico. No cerrar la diferencia por inferencia.

DEC-03 No abrir una campaña que sustituya Trans/Cognition; reconciliar evidencias y completar gaps.

DEC-04 No activar las identidades históricas ni los 16 hijos automáticamente. Prioridad comercial del primer vertical pendiente del founder.

DEC-05 UI Lab es laboratorio y fuente de diseño/fixtures, no despliegue real ni autoridad de negocio.

DEC-06 Las cifras y criterios G0–G8 son una propuesta de organización de cierre, no gates ya ejecutados ni obligación de nuevos servicios.

DEC-07 Las rutas de UI Lab históricas que devolvieron 404, el ledger actual de VIVA, los 72 destinos de megaapps individuales, dependencias exactas por hijo, el estado de despliegues y la verificación de cada consumidor quedan abiertos. Se requiere inspección focal adicional; el acceso a GitHub ya funciona, no se necesita pedirlo de nuevo salvo restricciones específicas de hijos.

Referencias adicionales: Auditoría de universos demo · A01–A40 · M10 · M11. Para actualizar esta página, registrar fecha, SHAs, alcance real inspeccionado, nueva evidencia, diferencias resueltas y gates ejecutados, conservando el historial.

Sí. Y creo que esa distinción merece convertirse en uno de los principios arquitectónicos fundamentales de AgntiaPro.

En la matriz he explicado los límites actuales de implementación, las dependencias y los criterios de cierre técnico. Pero no he desarrollado suficientemente **la diferencia entre la extensión potencialmente ilimitada del contenido empresarial y la naturaleza delimitada de la arquitectura que lo contiene.**

Tu objetivo no es programar todas las empresas posibles. Es programar la gramática con la que se pueden representar, componer y operar empresas diferentes.

Es una distinción fundamental, porque significa que AgntiaPro sí puede tener un núcleo técnicamente terminado, aunque su conocimiento y sus capacidades empresariales nunca dejen de crecer.

## **1. Una arquitectura finita para una realidad abierta**

Es el mismo principio por el que un lenguaje dispone de un número limitado de reglas gramaticales, pero puede expresar una cantidad ilimitada de ideas.

Modelo conceptual: primitivas delimitadas, estructuras reutilizables y aprendizaje continuo.

Una peluquería, una constructora, una empresa tecnológica y una aseguradora tienen realidades empresariales muy diferentes. Sin embargo, todas contienen entidades, relaciones, recursos, objetivos, acontecimientos, estados, procedimientos, restricciones y resultados.

Lo que cambia es la composición, el conocimiento especializado y las operaciones disponibles.

## **2. Qué tiene límite y qué no**

| Dimensión                        | Naturaleza               |
| -------------------------------- | ------------------------ |
| Kernel                           | Delimitada               |
| Primitivas fundamentales         | Delimitada               |
| Tipos de contenedores cognitivos | Delimitada               |
| Mecanismos de composición        | Delimitada               |
| Motor de ejecución               | Delimitada               |
| Mecanismos de aprendizaje        | Delimitada               |
| Información empresarial          | Abierta                  |
| Combinaciones de patrones        | Abierta                  |
| SOPs y procedimientos            | Extensible               |
| Conocimiento profesional         | Abierto                  |
| Empresas compilables             | Potencialmente ilimitada |

Esto también explica por qué los 108 workspaces y los 16 repositorios hijos no representan los límites definitivos de AgntiaPro. Son una primera manifestación de su arquitectura.

## **3. El aprendizaje fractal**

Aquí es donde adquiere sentido tu concepto de cajas reorganizables.

El sistema encuentra una situación empresarial nueva, intenta comprenderla mediante sus estructuras existentes, recupera patrones similares, compone una solución y observa sus resultados.

Si la composición resulta útil, puede proponer un nuevo patrón reutilizable. Si encuentra contradicciones, puede proponer una corrección. Si falta una operación informática, puede identificar la capacidad que necesita desarrollar.

Pero no necesita reconstruir su arquitectura cada vez.

**Aprender no significa necesariamente ampliar las primitivas. Significa descubrir nuevas composiciones de las primitivas existentes.**

Las modificaciones de las primitivas fundamentales serían excepcionales, versionadas y gobernadas, no una consecuencia automática del aprendizaje cotidiano.

## **4. Lo que esto cambia en la definición de terminado**

Tu repositorio no estará terminado cuando sepa hacer absolutamente todo lo empresarial.

Estará terminado como infraestructura fundamental cuando pueda:

- Representar nuevas realidades empresariales.
- Componer conocimiento y procedimientos.
- Incorporar nuevas operaciones informáticas.
- Ejecutarlas de manera gobernada.
- Observar sus resultados.
- Aprender de la experiencia.
- Reutilizar lo aprendido en nuevos contextos autorizados.
- Hacer todo lo anterior sin tener que reescribir constantemente su núcleo.

La prueba decisiva será compilar varias empresas radicalmente diferentes y comprobar cuánto código estructural necesitas modificar frente a cuánto puedes resolver mediante datos, conocimiento, configuración y composición.

## **5. El principio que añadiría a la matriz**

> AgntiaPro no pretende contener anticipadamente todas las posibilidades empresariales, sino construir un conjunto delimitado de primitivas, estructuras y mecanismos de composición capaces de representar una realidad empresarial abierta, evolutiva y potencialmente ilimitada.
>
> El crecimiento del sistema debe producirse principalmente mediante la incorporación, reorganización, especialización y aprendizaje de contenido estructurado, no mediante la expansión indiscriminada de su arquitectura fundamental.

Esto cambia sustancialmente cómo debemos evaluar el cierre de tu proyecto.

No estamos intentando terminar todas las construcciones posibles de Minecraft. Estamos intentando terminar el motor, las reglas, las piezas fundamentales y los mecanismos mediante los cuales se pueden descubrir y construir nuevas estructuras.

Y, en tu caso, además, conseguir que el propio sistema aprenda progresivamente a componerlas.
