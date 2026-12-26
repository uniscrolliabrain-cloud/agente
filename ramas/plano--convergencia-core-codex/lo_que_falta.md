# AgntiaPro · Lo que falta para cerrar el core

**Corte del 13 de diciembre de 2026.** Este documento actualiza el [inventario del 11 de diciembre][inventario] con los commits de `main`, las entregas de AG1–AG5, el candidato P03 y los primeros informes de Biopsia 30. El objetivo es certificar un recorrido completo desde la intención hasta el recibo, con autoridad explícita y aislamiento entre empresas.

## Estado comprobado

- **Base `main` en `bd700a7e`.** La primera convergencia entró en `0ae5bcff` y el kernel mínimo en `8541ef17`. El cuaderno de Tu Empresa llegó en el PR #72. Pasaron los cinco jobs de CI de la base. [Historial de `main`][main] · [CI de `bd700a7e`][ci-main] · [PR #72][empresa-pr]
- **Convergencia P03.** `d95da382` incorpora los lotes AG1–AG4 de `b8e366d4` sobre esa base. `fb0e3103` recupera las superficies operativas de AG5 para tareas, revisiones, equipo, documentos, conocimiento y Mi Empresa. Pasaron las 20 pruebas focales de esas superficies y la certificación visual de Mi Empresa en `88e31183`. [Rama de convergencia][convergencia] · [Certificación visual][ci-visual]
- **Circuito del core.** Las pruebas del servidor verifican Fast → journal durable → Slow → Kernel → revisión humana → Runtime → recibo. Verifican que la revocación del origen invalida la revisión y bloquea un efecto ya encolado. Hay un endpoint autenticado de GraphQL para vecinos del grafo, con una consulta por petición y profundidad máxima de tres. JEV clasifica la evidencia autorizada de un turno completado con transporte simulado. El worker reconcilia reservas caducadas sin reenvío. [Rama de convergencia][convergencia]
- **Identidad.** El presentador y la lectura de Kernel comparten la comprobación de propietario. Abrir un hijo requiere el dueño del padre activo. JWT conserva la revocación de membresías y la puerta comprueba que la cuenta sigue activa al decidir. [Rama de convergencia][convergencia]
- **Persistencia multiempresa.** Pasaron 20 pruebas en PostgreSQL 17 desechable en GitHub y en local. Cubren RLS con rol restringido, pooling, rollback, orden e idempotencia del bus, y el circuito completo de Fast a un efecto aprobado con recibo. El circuito con un perfil profesional reprodujo una inversión de locks que quedó corregida en `472837ca`. Quedan la comprobación del rol efectivo de API y worker en Supabase, el ensayo con datos históricos y la certificación de Cognition V2 en modo compartido. [MT-02][rls] · [Gate PostgreSQL][ci-pg]

## P0 · Desbloquear la convergencia

Los tres fallos del candidato previo se reprodujeron y se resolvieron. El lote focal pasó 10 pruebas. [Log de CI P03 previo][ci-p03-unit] · [Rama de convergencia][convergencia]

| Fallo reproducido en CI | Frente | Corrección verificada |
| --- | --- | --- |
| Faltaba `docs/plano/cierre-final-202612/agentes/AG1/C1.md`. | AG1 · C1 | `03fc451e` restaura el inventario exacto de la rama AG1. |
| El fixture de memoria se rechazaba como recibo no canónico. | AG2 · A03 | `5185c1be` usa el evento canónico y comprueba el rechazo del evento incompleto. |
| El perfil profesional intentaba calcular el digest de una fuente ausente. | AG2 y AG3 · C9/C10 | `14343ebf` comprueba la procedencia antes del digest y conserva el rechazo de fuentes ausentes o revocadas. |

## P0 · Cerrar la autoridad y el runtime

- **C4/C5 y C6.** La revisión genérica y el rechazo de una revisión revocada pasan en la composición real. Completar el recorrido de replay, caducidad y cambio de bundle en el piloto de cada empresa. En la bandeja web queda el contenido exacto sujeto a una proyección autorizada. [Diseño y estado del kernel][kernel] · [BIO-03][bio03]
- **C1/C7/C8 y SOPs instalados.** Cerrar el montaje y la verificación de versiones de los paquetes que entren en el núcleo. Probar equivalencia de los 35 SOPs existentes, inventariar los pasos que todavía usan el ejecutor histórico y resolver los huecos por capacidad. Verificar persistencia de checkpoints, reanudación, fallos inciertos y revocación antes del despacho. Las skills VM requieren primero la prueba de identidad del sandbox y de los bytes al ejecutarse. [Backlog y contratos P02/P03][backlog] · [AG1][ag1] · [BIO-21 y BIO-22][biopsia]
- **Persistencia real.** Repetir un fallo de proceso y la recuperación con dos empresas y dos workers. Comprobar claims, leases, CAS, aprobación pendiente, cancelación y resultados inciertos. En PostgreSQL 17 validar el pooling, las claves históricas y los residuos sin tenant acreditado. La prueba en Supabase usará un rol de runtime sin `BYPASSRLS` y un entorno aislado. [MT-02][rls] · [AG1][ag1]

## P1 · Conectar Cognition, grafo y bus con los resultados

- **Fast, Slow y JEV.** Para el piloto, fijar los actores y roles ejecutores ya provisionados en `COGNITION_V2_SLOW_EXECUTORS`, mediante objetos con `tenantId`, `actorId` y `roleId`. JEV requiere una política `JevEgressPolicy` de consentimiento, minimización y cuota por empresa en la composición del servidor, además de `JEV_OPENROUTER_API_KEY`. Medir Fast y Slow con los proveedores reales y con contexto frío, caliente y profesional. [AG2][ag2] · [Adaptador C4][slow] · [BIO-07][bio07]
- **Bus, grafo y memoria.** Las pruebas del recorrido deben verificar deduplicación, causalidad, reinicio de consumidores y revocación durante replay. Un recibo verificado puede alimentar memoria y grafo, y una arista conserva el ámbito de lectura de su evidencia. Certificar las cinco memorias, expiración, contexto longitudinal, atención y consumo de sugerencias Meta. Probar un resultado incierto o meramente reportado para garantizar que quede fuera de los hechos operativos. [AG2][ag2] · [BIO-01][bio01]
- **RAG y conocimiento profesional.** Probar PostgreSQL 17 con pgvector, reindexación concurrente, revocación de ACL de Files y Drive y aislamiento entre dos empresas. La fuente del perfil debe seguir vigente antes de recuperar contexto y resultados. [BIO-11][bio11] · [AG2][ag2]

## P1 · Conectar empresa, canales y superficies operativas

| Frente | Qué se conserva | Qué falta demostrar |
| --- | --- | --- |
| **AG3 · Empresa y coordinación** | Entregas P03 de objetivos, planificación, agenda y perfiles transferidas al candidato. | C9 con referencias y revisiones reales, preview determinista y publicación por BuildApplier con aprobación, CAS y recibo. Conectar objetivos y agenda con admisión y resultado terminal. Un objetivo solo se verifica con evidencia de sus hitos. [AG3][ag3] · [BIO-16][bio16] |
| **AG1 y AG2 · Pattern Factory** | Borradores y etapas de publicación recuperables del trabajo previo. | Derivar el patrón de un resultado verificado, exigir dos decisiones independientes, invalidar cambios de dependencias y ejecutar el SOP resultante mediante el runner existente. [Backlog][backlog] |
| **AG4 · Chat, Code, Computer, voz y Observer** | Incorporaciones P03 de continuidad, medios, herramientas y pruebas en el candidato. | Equivalencia de las 20 operaciones inventariadas del chat anterior, continuidad por empresa, Plan/Code y adjuntos con recibos, sandbox verificado y revocación durante sesiones de voz u Observer. Certificar primero con fixtures. [AG4][ag4] |
| **AG5 · Superficies operativas** | Lecturas convencionales incorporadas. La bandeja de revisión muestra metadatos y comprueba el inquilino y la revisión. | Definir un DTO autorizado del contenido exacto para habilitar la aprobación informada en web. Completar la prueba de navegador de cada superficie y los estados terminales a partir de recibos. [AG5][ag5] · [PR #72][empresa-pr] |

## Biopsia 30 · Hallazgos a reproducir

Los informes aportan diagnósticos de fuente y variantes recuperables. Antes de abrir un arreglo, contrastar cada hallazgo contra `main` y P03, enlazar la prueba y registrar si la diferencia ya quedó cubierta.

1. **Identidad y revocación.** Los dos defectos de propiedad de turnos y el bootstrap JWT se reprodujeron y corrigieron. Queda revisar las demás diferencias de autorización recogidas en BIO-02. [BIO-01 y BIO-02][biopsia]
2. **Autoridad y recibos.** BIO-03 localiza rutas donde decisión, revisión y encolado pueden divergir. Comparar primero las vallas y transacciones que AG1 entregó en P03. [BIO-03][bio03] · [AG1][ag1]
3. **Patrimonio reutilizable.** BIO-06 recupera la reconstrucción del historial del servidor y el guardado deduplicado. BIO-07, BIO-11 y BIO-16 aportan piezas de Slow, RAG y BuildApplier. Validar cada adaptación contra los contratos y consumidores del candidato. [Informes de Biopsia 30][biopsia]

## B11 · Cuándo podemos dar el core por cerrado

1. **Un candidato reproducible sobre `main`.** Identificar el SHA base y la procedencia de los lotes AG1–AG5. Resolver los tres fallos documentados y repetir typecheck, suite general, capacidades, arquitectura, auditorías, smoke y build del servidor. Añadir QA canónica si cambia la web. Guardar comandos, SHA, ejecuciones y resultados. [Protocolo P03][protocolo]
2. **Aislamiento y recuperación probados.** Pasar las pruebas con PostgreSQL 17 real y rol restringido, dos empresas, dos workers, revocación y reinicio. Una acción con resultado incierto queda conciliable y su reintento conserva el claim. [MT-02][rls] · [Protocolo P03][protocolo]
3. **Recorrido completo en AgntiaPro, IA Dev y SeVende.** Con datos de prueba, seguir turno → Slow → propuesta → autoridad/revisión → SOP existente → recibo → memoria → Fast. Incluir una denegación, un cambio de permisos antes del efecto y un reinicio entre ejecución y entrega. Completar o reclasificar con evidencia los cinco escenarios LAIA pendientes. Registrar por empresa el recibo, la evidencia y el resultado observable. [Diseño de aceptación del núcleo][autoridad] · [Backlog B11][backlog]

## Decisiones y trabajo posterior

- **Founder.** F2 fija los principales de disparadores. F10 fija la autonomía de Slow. F3, F4 y F9 cubren adopción de datos históricos, activación de RLS compartida y Supabase productivo. F5, F6, F11 y F12 cubren Observer, voz y avatar, Composio y residencia de datos, y el orden de activación de paquetes externos. F8, el modelo C9 v1, ya figura aprobado. F7 corresponde al cierre de PR históricos. [Inventario de decisiones][inventario] · [Diseño del kernel][kernel]
- **Expansión y jardinería.** La maduración de proveedores y conectores, AutoWeb/WebStudio y Carla conservan sus propios handoffs. La retirada de caminos históricos y la limpieza J00–J19 empiezan después de la equivalencia y certificación del core. [Conectores][conectores] · [AutoWeb][autoweb] · [Carla][carla] · [Jardinería][jardineria]

[inventario]: https://github.com/uniscrolliabrain-cloud/agente/blob/bd700a7e/lo_que_falta.md
[main]: https://github.com/uniscrolliabrain-cloud/agente/commits/bd700a7e
[ci-main]: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49048291338
[empresa-pr]: https://github.com/uniscrolliabrain-cloud/agente/pull/72
[p03]: https://github.com/uniscrolliabrain-cloud/agente/tree/b8e366d4
[ci-p03]: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49034695776
[ci-p03-unit]: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49034695776/job/150826652665
[convergencia]: https://github.com/uniscrolliabrain-cloud/agente/tree/c6c6ad2ca428d72dc4301c306e0931bc1ecb9097
[ci-visual]: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49054660528
[ci-pg]: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49056027915
[protocolo]: https://github.com/uniscrolliabrain-cloud/agente/blob/b8e366d4/docs/plano/cierre-final-202612/P03/CONVERGENCIA-FINAL.md
[backlog]: https://github.com/uniscrolliabrain-cloud/agente/blob/96313a19/docs/plano/cierre-final-202612/BACKLOG-VIGENTE.md
[kernel]: https://github.com/uniscrolliabrain-cloud/agente/blob/bd700a7e/docs/plano/convergencia-5-agentes/DISENO-KERNEL.md
[autoridad]: https://github.com/uniscrolliabrain-cloud/agente/blob/bd700a7e/docs/plano/convergencia-5-agentes/DISENO-NUCLEO-AUTORIDAD.md#8-pruebas-de-aceptación
[slow]: https://github.com/uniscrolliabrain-cloud/agente/blob/60926928/apps/server/src/engine/authority/slow-proposals.ts
[rls]: https://github.com/uniscrolliabrain-cloud/agente/blob/bd700a7e/docs/plano/informes/MT-02.md
[ag1]: https://github.com/uniscrolliabrain-cloud/agente/tree/fb89f6ba
[ag2]: https://github.com/uniscrolliabrain-cloud/agente/tree/d99e4b9f
[ag3]: https://github.com/uniscrolliabrain-cloud/agente/tree/f55dbfad
[ag4]: https://github.com/uniscrolliabrain-cloud/agente/tree/3c1ab2f5
[ag5]: https://github.com/uniscrolliabrain-cloud/agente/tree/585076fd
[biopsia]: https://github.com/uniscrolliabrain-cloud/agente/tree/2a0ca60f/docs/biopsia-30/INFORMES
[bio01]: https://github.com/uniscrolliabrain-cloud/agente/blob/2a0ca60f/docs/biopsia-30/INFORMES/01.md
[bio03]: https://github.com/uniscrolliabrain-cloud/agente/blob/2a0ca60f/docs/biopsia-30/INFORMES/03.md
[bio07]: https://github.com/uniscrolliabrain-cloud/agente/blob/2a0ca60f/docs/biopsia-30/INFORMES/07.md
[bio11]: https://github.com/uniscrolliabrain-cloud/agente/blob/2a0ca60f/docs/biopsia-30/INFORMES/11.md
[bio16]: https://github.com/uniscrolliabrain-cloud/agente/blob/2a0ca60f/docs/biopsia-30/INFORMES/16.md
[conectores]: https://github.com/uniscrolliabrain-cloud/agente/blob/99aaa76f/docs/campaigns/external-infrastructure-readiness/16-HANDOFF-AGENTES.md
[autoweb]: https://github.com/uniscrolliabrain-cloud/agente/tree/26cce766
[carla]: https://github.com/uniscrolliabrain-cloud/agente/tree/20e36b64
[jardineria]: https://github.com/uniscrolliabrain-cloud/agente/blob/bd700a7e/docs/plano/jardineria/02-INDICE-JARDINERIA.md
