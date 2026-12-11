# C9 — Definición de empresa · A11 PS1
Estado: diseño v1 APROBADO por el founder el 2026-12-11 (F8); implementación y certificación independientes. Base inspeccionada main d5cb375cac2804f620bc09340081599b6a0c8298. No autoriza ejecución, publicación ni migración.

## 1. Composición, no sustitución
Una revisión empresarial reúne identidad y oferta, estructura humana/digital, modelo de negocio, taxonomías, relaciones, eventos, objetivos y procesos. C9 es un manifiesto editorial de referencias versionadas; no un segundo almacén ni PDP. Tenant de sesión en producto; el tenant declarado se compara con el autorizado, nunca lo determina. Una plantilla no es una empresa instalada. Una revisión no es una activación.

## 2. Patrimonio recuperado
| Mecanismo | Fuente actual | Disposición |
|---|---|---|
| Identidad comercial, oferta, ICP, precios, límites | clientes/agntia/agency.json (blob 9a2fdf8) | Adaptar sin perder campos |
| Roster y referencias SOP | clientes/agntia/team.json (9c30428) | Resolver por identidad exacta; cinco entradas actuales, no completar por inferencia |
| Metamodelo | packages/domain/src/business-schema.ts | Reusar BusinessSchemaV2; MT01 pendiente normalización física y V1/V2 |
| Manifiesto profesional | packages/domain/src/actors/manifest.ts (e7e35f4) | Reusar identidad/revisión/provenance; aliases no resuelven autoridad |
| Plan de dominio | scripts/lib/viva-domain-plan.ts (f3cea54) | compileTenantDomain: validación, bundle, léxico, digest |
| Composición empresarial | mismo fichero, compileEnterpriseDomain | Reusar organización mixta, dominios profesionales, taxonomías e índice de fuentes; proposal installable:false |
| Instalación versionada | scripts/lib/vertical-slice-bundle.ts (3c4ac96) | Reusar validación, operationKey, referencias conexiones, límites y exclusión secretos; no convertir en C9 |
| Publicación | scripts/lib/viva-domain-publication.ts | Verificar en MT03; sin declaración de readiness |
| SOP y capacidades | contratos C7 y C8, C1 | Referencias; consumidores no redefinen esquemas ajenos |

## 3. Forma provisional (borrador de tipos, no export productivo)
```ts
type RevisionPin = { id: string; revision: number; digest: string };
type CompanyDefinitionDraft = {
  schemaVersion: "1.0";
  tenantId: string;
  revision: number;
  profile: RevisionPin;
  businessSchema: RevisionPin;
  enterpriseDomain: RevisionPin;
  organization: RevisionPin;
  processes: ProcessDraft[];
  authority: "none";
};
type ProcessDraft = {
  id: string;
  label: string;
  objective: string;
  responsiblePositionId: string;
  sopRefs: RevisionPin[];
  triggerRef?: RevisionPin;
  scheduleRef?: RevisionPin;
};
```
Forma ilustrativa: el pin debe adaptarse a las revisiones nativas, no obligar a sistemas antiguos a inventar versiones o digests. Perfil, organización, dominio y schema son componentes existentes o candidatos editoriales resolubles; no asumir que todos tienen publicación durable. El proceso aporta semántica organizativa, no pasos de ejecución: estos pertenecen a C7. Objetivo textual provisional; contrastar flow/reaction/goal antes de PS2. Agendas y triggers se referencian hasta MT06 y F2. La política efectiva se resuelve en AG1/AG2, nunca desde un campo descriptivo.

## 4. Resolución y compilación
1. Resolver referencias exactas de revisión y procedencia por tenant; ausencia o ambigüedad bloquea la compilación instalable, no impide editar un borrador.
2. Validar unicidad, integridad de referencias, pertenencia, roles responsables y grafo organizativo usando compiladores existentes.
3. Producir plan puro ordenado reproducible y digest de componentes resueltos; no incluir timestamps variables ni credenciales.
4. Preview/diff con revisión previa. Publicación/activación separadas, aprobaciones ligadas al contenido exacto, CAS e idempotencia en mecanismos nativos.
5. Conservar datos vivos, memoria, tareas y membresías; ninguna baja, grant o migración implícita. No activar un draft, ni tratar capacidad registrada como disponible.
6. No mezclar ontología descriptiva con instancias del grafo vivo. El modelo comercial y el perfil son datos, nunca instrucciones privilegiadas.

## 5. Consumidores
AG2: C9 organización, referencias profesionales y conocimiento descriptivo para C10; no concede visibilidad.
AG1: proceso y referencia SOP/trigger para C7; runtime resuelve principal, autorización y dispatch.
AG3: referencias exactas de capacidad/paquete; registro y validación C1/C8 en su carril.
AG5: proyecciones de definición, estado real, preview y revisión; sin botones ficticios de activación.

## 6. Aceptación propuesta para PS2/PS3
Fixtures de dos empresas, mismo usuario/IDs locales distintos, referencia cruzada rechazada; duplicados, posición ausente, SOP no resuelto, revisión/digest alterados y ciclo rechazados; determinismo ante orden de colecciones semánticamente no ordenadas; sin autoridad ni secretos; compatibilidad con los cinco miembros declarados y SOPs reales de agntia. Validar tres empresas en MT05, no inventar campos faltantes. Ejecutar gates COMUN y registrar SHA; persistencia requiere PG17 RLS.

## 7. Decisiones y límites
F8: aprobada el 2026-12-11; ampliación futura prevista. F2: principal y cron/email; F3: no migrar legado. MT01 A20 PS3 sigue abierto, requiere reserva de consumidores y pruebas de scope. No se han ejecutado tests ni completado arqueología histórica de todos los símbolos. Los pines y campos anteriores constituyen el diseño aprobado; la resolución de referencias nativas y las pruebas siguen pendientes. MT03 puede avanzar independientemente sobre CORE-12.
