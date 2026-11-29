# Síntesis 02 — mapa profesional y verticales hijos
Propuesta de composición A27–31 subordinada a README y 05. Inventario GitHub confirma 16 repos especialistas, más agente y agntiapro-acme (empresa específica, no contar como especialista). Se consultó README de main de los 16, primeros 2400 caracteres como máximo. Estados son declaraciones de sus autores, no pruebas independientes. No se presupone que los verticales propuestos estén ausentes.

| Repo | Estado declarado en README | Vertical inicial propuesto: entrada → resultado | Consumidores y responsabilidad |
|---|---|---|---|
| agntia-clientes | skeleton, atención/onboarding durables, sin instalación padre | consulta/ficha → ticket, respuesta revisada, seguimiento | atención, operaciones, Hoy, Zendesk/CRM |
| agntia-ventas | main documental, fábrica en ramas | lead autorizado → oportunidad, propuesta y seguimiento | ventas, CRM, agenda, supervisión |
| agntia-marketing | código, 23 DONE/15 PARTIAL/4 BLOCKED, sin proveedores | objetivo y datos → campaña planificada y medición | marketing, ventas, analytics |
| agntia-redes | librería e instalador ensayado en clon, sin proveedor real | contenido aprobado → calendario y receipt de publicación | comunicación, marketing, social |
| agntia-gestoria | Python + cliente TS/Hono, expedientes y borradores | documentos económicos → expediente fiscal revisable | gestoría, finanzas, documentos |
| agntia-finanzas | fundaciones C01–05, catálogo vacío | movimientos y obligaciones → posición de caja y previsión diferenciadas | finanzas, dirección, tesorería |
| agntia-ciberseguridad | SDK TS + FastAPI, NO GO | activo y alcance autorizado → evaluación y plan de remediación | seguridad, operaciones, observabilidad |
| agntia-legal | implementación local, proveedores no verificados | hechos y documentos → borrador contractual con fuentes y revisión | legal, dirección, documentos |
| agntia-seguros | documental | póliza y evidencias → expediente de renovación/siniestro revisable | seguros, administración |
| agntia-formacion | documental | necesidad y objetivos → curso, práctica y evaluación revisada | RRHH, formación, Evolución |
| agntia-branding | monorepo y vertical local, integraciones pendientes | brief → identidad, tokens y brandbook revisado | diseño, marketing, comunicación |
| agntia-dise-o | documental | brief y sistema de marca → activo editable revisado | diseño, web, marketing |
| agntia-comunicacion | documental | objetivo y contexto → comunicado aprobado | dirección, RRHH, redes |
| agntia-video | MVP 0.4, SDK TS y servicio Python/FFmpeg | briefing y medios → episodio y clips revisados | comunicación, marketing, documentos |
| agntia-iadev | README solo título, estado desconocido | issue y repo autorizado → patch, pruebas y propuesta PR | ingeniería, Agntia Code, observabilidad |
| agntia-iamotion | fase 1 integrada, certificación pendiente | brief y activos → motion/asset renderizado y versionado | diseño, representación, apps/web |

## Relaciones profesionales
Asignaciones por función, no IDs nuevos ni cambios de roster: LAIA coordina objetivos y supervisión; Marcos operaciones; Antonio finanzas; Juan gestoría; Ana RRHH; Pedro seguridad; especialistas FRACTAL y humanos según responsabilidad. Ventas, marketing, atención, legal, seguros, comunicación, diseño, ingeniería y formación se asignan a perfiles revisados, no inventar agentes por repo. Cada vertical define conocimiento inicial (manual del servicio, entidades, límites, procedimientos y ejemplos), competencias humanas, capacidades agénticas y SOP/skill/pipeline cuando aporte valor. La asignación profesional no otorga permisos.

## Composición entre verticales
Cliente→ventas→propuesta→documento→gestoría/finanzas; marketing→branding/diseño/video/IAMotion→comunicación/redes→medición; RRHH→formación→evaluación→Evolución; ingeniería→iadev→revisión humana→seguridad→observabilidad. Legal/seguros intervienen cuando el expediente lo exige. Son relaciones de trabajo, no llamadas obligatorias entre todos los repos. Duplicación funcional puede ser legítima; definir autoridad de efecto por encargo y evitar doble escritura. Reutilizar proveedor o servicio del padre cuando baste.

## Branching e integración
1. Mantener campaign/agntes-canonical como diseño; antes de código fijar HEAD de VIVA y reconciliar cambios sin merge ciego.
2. Por vertical seleccionado, comprobar rama activa y contrato/SDK real; si ya existe, probar consumo antes de desarrollar. Si falta, rama desde base vigente del hijo, respetando política local (IAMotion main única base, campañas antiguas archivadas; ventas fábrica pendiente de localizar).
3. Fijar revisión de paquete/API, contrato entrada/salida, autoridad, tenant y resultado; verificar compatibilidad de identidad (varios hijos declaran JWT Supabase/twins; no asumir equivalencia con identidad actual del padre). No crear IdP ni kernel paralelo por defecto.
4. Rama de wiring del padre desde base reconciliada, prueba con fixture mínimo, aprobación y merge según política del fundador. No instalar los 16, ni desplegar ni producir efectos reales por este documento.
5. Prioridad propuesta: atención/onboarding + agenda, comercial y administración según ROI y madurez; branding/video/IAMotion para comunicación y representación cuando se necesiten; seguridad como dependencia transversal según alcance. No congelar orden antes de conocer empresa y dependencias.

## Fuentes
README.md de main de cada repo listado, lectura 2026-11-29. Para repos privados diseño y comunicación se registra únicamente su alcance general, sin copiar contenido privado adicional. Este documento se publica en repo padre público. No se han inspeccionado árboles ni ramas de fábrica en este turno; no se han ejecutado tests. Siguiente: especificar responsabilidades y paquetes profesionales reutilizables, con mapa de datos y SOPs concretos, antes de elegir patchsets de código.
