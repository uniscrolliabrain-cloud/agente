# 05 · Paquetes: domain, workspaces, integrations, backends

> 2026-12-09 · `main` `de7378c3` · domain 80 ficheros / 6.782 l; workspaces
> 334 / 12.839; integrations 11 / 2.325; backends 1 / 344.
> Profundidad: ficha e importadores de todos; lectura de cabeceras y esquemas
> del vocabulario de empresa (`ontology.ts`, `business-schema.ts`,
> `taxonomy.ts`, `semantic-lexicon.ts`, `actors/*`, `flow.ts`,
> `workspace-spec.ts`), estado de los 34 módulos, mapa de comandos gobernados,
> consumidores de integraciones. **No leído línea a línea**: el resto de
> esquemas de `domain`, los handlers de cada módulo de workspace,
> `google.ts`, `pdf.ts`.

## 1. Vocabulario para definir una empresa (packages/domain)

| Concepto | Esquema | Profundidad | Uso |
| --- | --- | --- | --- |
| Ontología por empresa | `ontology.ts` `ontologyBundleSchema` | **superficial**: listas de nombres de entidades, relaciones y capacidades, congelada y versionada | publicación de dominio (bloque 02) |
| Esquema de negocio | `business-schema.ts` (entidades con campos tipados, estados, relaciones) | rico | grafo de negocio, generador de formularios y vistas |
| Taxonomía de capacidades | `taxonomy.ts` (15 familias: WEB, RESEARCH, DOCUMENTS, DATA, CONTENT, CREATIVE, COMMUNICATION, SOCIAL, CRM, SALES, MARKETING, SOFTWARE, DATABASE, AUTOMATION, ANALYTICS) | fijo | contrato de capacidad |
| Taxonomías de negocio | `business-taxonomies.ts` | clasifica vocabulario existente | 1 consumidor |
| Léxico semántico | `semantic-lexicon.ts` (familias, identidades, alias declarados, bindings) | medio | publicación de dominio |
| Actores y personas | `actor.ts`, `agent-persona.ts`, `actors/manifest.ts` (identidad, profesional, cognición, relaciones, representación, narrativa) | rico | personas, cognición |
| Organización | `flow.ts` (organigrama desde `reportsTo`/`peers`), `actors/founder-organization.ts`, `mixed-organization.ts`, `fractal.ts`, `compiler.ts` | descriptivo ("nunca autoridad") | compilación offline (`scripts/`) |
| Dominios profesionales | `professional-domains.ts` | clasificación | 1 consumidor |
| SOP | `sop.ts` | rico; pasos = 17 herramientas | ejecutor |
| Capacidad | `capability.ts` | rico | registro |
| Reacciones | `reaction.ts`, `policy-context.ts` | medio | motor de reacciones |
| Permisos | `policy.ts` (PDP) | medio | autorización |
| Vistas | `views.ts`, `workspace-spec.ts`, `view-envelope.ts`, `form-spec.ts` | rico | resolver y generador |
| Repos hijos | `child-inventory.ts`, `child-selection.ts` | diseño | sin uso (bloque 02) |

**Lo que no existe**: un modelo de **procesos de la empresa** (qué se hace,
quién es responsable, cuándo y con qué disparador, qué permisos, qué eventos
produce y consume) que reúna el resto y compile a SOPs, reacciones, roles y
permisos. Las piezas están dispersas en 6–7 esquemas que no se referencian
entre sí.

Otros: `actor-screen-catalog.ts` (1.533 l, catálogo de pantallas de actores
dentro del dominio), `cognition-v2.ts`, `card-ontology.ts`,
`representation-ontology.ts`, `longitudinal.ts`, `kernel.ts`,
`cognition-card.ts` (cognición V1 y V2).

Sin uso en producción (7 ficheros, 477 l): `organizational-primitives.ts`,
`card-selection.ts`, `business-facts.ts`, `actors/professional-corpus.ts`,
`actors/professional-references.ts`, `actors/ui-projection.ts`,
`actors/reconciled-organization.ts`.

Marcas `PENDING(2027-03-31)` en `ontology.ts`, `business-schema.ts`,
`semantic-lexicon.ts`, `flow.ts`: partes declaradas sin implementar
(CapabilitySpec, CognitiveSpec, estados y relaciones v2 en el instalador,
referencias semánticas, relación de organigrama).

## 2. Workspaces (packages/workspaces)

- 34 módulos + 3 de la demo ACME (`acme-clientes`, `acme-obras`,
  `acme-suministros`) + contratos (`src/contracts`) + `src/runtime/tenant-rows.ts`.
- Cada módulo: manifest, entidades, consultas, comandos, vistas, eventos
  publicados/consumidos, capacidades; docs 01–10.
- **Estado real**: inertes en producción.
  - Sus comandos escriben en registros propios (`ws-<modulo>-*`) y **no se
    pueden ejecutar**: el mapa de comandos gobernados
    (`engine/workspaces/governed-command-map.ts`) está vacío a propósito.
  - Sus consultas leen esos registros, que nadie llena.
  - No llaman al software real (Linear, Holded…).
- Inconsistencia: `MANIFEST.yaml` dice `scaffold` para los 34; cada
  `contract.ts` declara `status: "implemented"`.
- Lo que sí aportan: catálogo para la pantalla Apps, vistas por defecto,
  capacidades declaradas (puenteadas al registro con detección de
  ambigüedad) y tipos de evento de negocio.

## 3. Integraciones (packages/integrations)

| Integración | Consumidor | Estado |
| --- | --- | --- |
| `google.ts` (Gmail, Calendar, Drive; 1.039 l) | `workspace.ts` | vivo |
| `google-maps.ts` (Places) | leads, acciones, disparadores de SOP, worker | vivo |
| `meta-whatsapp.ts` | salida de WhatsApp | vivo |
| `resend.ts` | solo emails de alta | vivo |
| `vapi.ts` | llamadas | vivo |
| `pdf.ts` | ficheros, workspace | vivo |
| `vault.ts` | cifrado de credenciales (auth, Google, WhatsApp) | vivo |
| `stubs/stripe.ts` | `/api/billing/*` | stub (503) |
| `stubs/whatsapp.ts` | `service.ts`, salida de WhatsApp | stub en uso |
| `stubs/gmb.ts`, `stubs/social.ts` | nadie | stubs |

## 4. Backends (packages/backends)

`openbot.ts` (contrato con un backend "OpenBot" externo, fijado a un commit):
**sin uso**.

## 5. Fallos y desviaciones

| ID | Nivel | Dónde | Qué pasa | Arreglo propuesto |
| --- | --- | --- | --- | --- |
| A-05-01 | A | `packages/domain` | No hay modelo de procesos de la empresa; el vocabulario está repartido en 6–7 esquemas sin referencias entre sí | Diseñar la "definición de empresa" como un artefacto que referencie esquema de negocio, roles, eventos, permisos y procesos, y compile a SOPs/reacciones/roles |
| D-05-02 | D | `ontology.ts` | `OntologyBundle` es una lista de nombres | Absorberlo en la definición de empresa o enriquecerlo |
| D-05-03 | D | `packages/workspaces` | `MANIFEST.yaml` (scaffold) contradice `contract.ts` (implemented) | Un único origen del estado |
| A-05-04 | A | `packages/workspaces/*` | 34 módulos con almacén interno, sin proveedor real y sin comandos ejecutables | Decidir por módulo: vista de negocio sobre datos nativos o adaptador a proveedor real vía capacidad |
| B-05-05 | B | `packages/integrations/src/stubs/README.md` | Dice que nadie importa los stubs; `stripe.ts` y `whatsapp.ts` sí se usan | Corregir README (amplía B-04-04) |
| D-05-06 | D | 7 ficheros de `domain`, `backends/openbot.ts`, `stubs/gmb.ts`, `stubs/social.ts` | Sin uso en producción | Borrar o decidir |
| D-05-07 | D | `PENDING(2027-03-31)` en 4 esquemas | Partes declaradas sin implementar | Resolver al diseñar la definición de empresa |
| D-05-08 | D | `actor-screen-catalog.ts` | 1.533 líneas de catálogo de pantallas en el paquete de dominio | Revisar con el bloque web |
