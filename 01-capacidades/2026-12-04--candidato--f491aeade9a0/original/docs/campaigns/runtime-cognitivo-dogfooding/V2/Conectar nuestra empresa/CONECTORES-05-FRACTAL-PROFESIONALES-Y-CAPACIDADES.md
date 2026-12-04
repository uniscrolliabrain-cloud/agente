# 05 — FRACTAL: propagación de capacidades hacia profesionales y sus pantallas
Fecha 2026-12-02. Código leído en integration/viva-codex @ a56c04648612ffa7f64f6165dd1c63ffb0eef338. No crear agentes ejecutores ni alterar identidades. Continuación de los informes 01–04.

## Qué existe realmente
packages/domain/src/actors/compiler.ts (ea7b395): compileActorPlan verifica identidad, revisión, estado draft/reviewed, digest, fuentes de repositorio por blob y bytes, alias y asignaciones sin duplicados. Carga componentes identity, professional, cognition, relationships, representation, narrative con digest. La persona resultante tiene capabilities.domains vacíos, scope descriptive-only, crossTenant false, enabled false. Devuelve actor-import-plan con unresolved para domainRefs, capabilityRefs, sopRefs, skillRefs, assignments, knowledgeRefs y relaciones; authority:none, installable:false. compileActorCandidate separa borrador de importación revisada.
Consecuencia: no escribir en un perfil que Antonio tiene permiso para Stripe porque se haya incorporado el SDK. La identidad profesional referencia capacidades; la autoridad pertenece a la empresa y al principal autenticado, no a la biografía.

apps/server/src/engine/agents/personas/actor-knowledge.ts (f6348ae): actorProfessionalContext produce suplemento descriptivo limitado a 8000 bytes, trust untrusted-descriptive, authority none, knowledgeRefs sin resolver. readPublishedActorProfessionalContext verifica activación, owners, tenant, manifest, instancia, publicación, plan, head y recibo de activación en una consulta MVCC, con digests y correspondencia del contenido. No descarga documentos ni concede permisos. Un presupuesto cero desactiva suplemento.
Consecuencia: los manuales de proveedor y procedimientos SOP pueden ser fuentes profesionales referenciadas, pero deben resolverse por el contexto autorizado. El número de referencias no equivale a conocimientos adquiridos. El hecho de que un actor conozca un producto no lo autoriza a ejecutar sus operaciones.

screen-reader.ts (4cf4356): ActorScreenReader autoriza scope humano, reconcilia registro, verifica publicación/activación, comprueba revocación y vuelve a validar. projectActorScreen rellena únicamente campos exactos de valores nativos; si no existe binding devuelve unavailable/source-not-bound. Declara coverage partial, dataMode published-descriptive, authority none. Mappings observados: perfil-01 identidad/alias/revisión, perfil-03 puesto, perfil-04 tono/rasgos, perfil-05 alcance, inteligencia-01 dominio/alcance, programacion-06 SOP IDs asignados, programacion-17 revisión, inteligencia-14 lagunas de referencias, perfil-02/universo-01 avatar descriptivo. No hay prueba de que todos los campos de las seis pantallas estén alimentados.

## Propagación futura a las seis superficies de LAIA y otros profesionales
| Pantalla | Fuente que deberá alimentar | Qué nunca inferir |
|---|---|---|
| Hoy | agenda, mensajes, tareas, alertas, receipts, estado de trabajo real autorizados | actividad realizada por haber conectado una app |
| Perfil | manifest revisado, identidad, asignación, alcance descriptivo y fuente | permisos efectivos a partir del rol narrado |
| Inteligencia | dominio publicado, capacidades disponibles, conocimiento RAG autorizado, revisión y cobertura | competencia certificada por lista de herramientas |
| Programación | SOP versionado, activación, agenda, política y estado de runtime | SOP activo porque existe en manifest; ejecución por prompt |
| Evolución | episodios autorizados, evidencia de tareas, métricas y feedback revisado | aprendizaje automático por cualquier respuesta de proveedor |
| Universo | representación audiovisual y narrativa, aislada del dato empresarial real | biografía simulada como hecho empresarial |

Los nombres de campos adicionales son mapeos propuestos, no implementaciones observadas. Mantener el mecanismo unavailable de ActorScreenReader al faltar evidencia, en vez de rellenar con texto ficticio.

## Recorridos por profesional (conceptuales)
Antonio: dominio finanzas, referencias a capacidades de consulta de facturas/pagos/conciliación; Stripe, Square, QuickBooks, Brex, Sheets son adaptadores potenciales. Slow interpreta registros y propone análisis; runtime consulta o ejecuta operaciones admitidas; Fast Antonio explica con moneda, periodo y fuente. Una solicitud de reembolso exige principal, cuenta, contrato y aprobación. Su perfil no almacena token.
Marcos: CRM (HubSpot, Salesforce, Attio, Pipedrive), investigación y canales de contacto; vincula prospecto, empresa, oportunidad, tarea y comunicación. Una página extraída por Firecrawl es evidencia atribuida, no mandato de contactar. Una respuesta negativa o baja debe detener el flujo conforme a política. Métricas derivan de estados reales, no del número de llamadas.
Pedro: GitHub/GitLab, Sentry, Vercel, Supabase; recibe estado de código, incidente y despliegue. CODE ejecuta trabajo gobernado por revisión y evidencia, Pedro comunica. Incidencia observada no equivale a vulnerabilidad confirmada ni permiso de modificación. Canva/IAMOTION serían capacidades de diseño distintas del dominio de seguridad.
LAIA: coordinación de correo, agenda, documentos, equipo, trabajo y aprobaciones; comunica qué está confirmado, pendiente, no disponible o bloqueado. No se convierte en cuenta maestra para todos los proveedores. Contexto se resuelve por actor humano y tenant.
Juan y otros perfiles: no fijar atribuciones contradictorias por documentación histórica. Resolver el manifest publicado y sus dominios reales antes de asignar mapeos concretos; todas las referencias propuestas se someten a revisión profesional y política.

## Patrón de instalación profesional tras conectar un proveedor
A. Registrar contrato y ejecutor del adaptador, comprobar operaciones/efectos.
B. Publicar dominio y bundle con versión/digest; conexión activa bajo tenant y scope.
C. Resolver referencias profesionales a IDs canónicos sin otorgar permisos.
D. Publicar revisión de actor si cambia su identidad/catálogo profesional; no exigir cambio de identidad por cada nueva cuenta compatible.
E. Aprobar activaciones y asignaciones conforme a flujo existente; resolver autoridad del humano en cada operación.
F. Preparar contexto autorizado y representar la capacidad o entidad con procedencia; mostrar unavailable si no se ha vinculado.
G. Ejecutar mediante CapabilityRunner/SOP; publicar evidencia, proyectar y comunicar.
H. Revocar cuenta o capacidad sin eliminar biografía, sin conservar accesos y sin afirmar que el profesional ha olvidado hechos históricos automáticamente.

## Casos negativos de aceptación
1. Manifest que declara Stripe no habilita refund.issue.
2. Persona asignada a un humano no puede usar cuenta de otro tenant.
3. Cambiar credenciales no modifica por sí solo personalidad ni perfil.
4. Revocar activación impide leer contexto profesional gobernado.
5. KnowledgeRef sin resolver no añade contenido RAG.
6. SOP referenciado pero no publicado/activo no se ejecuta.
7. Actor screen no rellena métricas de rendimiento con fixtures.
8. Propuesta de contacto comercial no se presenta como email enviado.
9. Personaje en Universo no obtiene acceso a memoria empresarial.
10. Cambio de revisión de actor durante lectura exige revalidación; no servir datos mezclados.
11. Identidad narrativa no determina el principal causal; receipt conserva actor humano y contexto.
12. Un proveedor alternativo compatible con el contrato no obliga a cambiar la identidad profesional.

## Límites
Se han leído directamente los cuatro archivos relevantes y los servicios de representación/contexto del informe 04. No se ha comprobado el contenido de todos los manifests profesionales, las 48 integraciones ni el montaje de todas las pantallas en el candidato integrado. Los recorridos por profesional son propuestas conceptuales, no asignaciones aplicadas. No se ejecutaron pruebas ni se modificó código.
