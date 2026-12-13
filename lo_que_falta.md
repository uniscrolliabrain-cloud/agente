# AgntiaPro · Lo que falta para cerrar el core

**Corte del 13 de diciembre de 2026.** Este documento actualiza el [inventario del 11 de diciembre][inventario] con los commits de `main`, las entregas de AG1–AG5, el candidato P03 y los primeros informes de Biopsia 30. El objetivo es certificar un recorrido completo desde la intención hasta el recibo, con autoridad explícita y aislamiento entre empresas.

## Estado comprobado

- **`main` en `bd700a7e`.** La primera convergencia de las cinco campañas entró en `0ae5bcff`. Después se incorporó el kernel mínimo en `8541ef17`, sus correcciones y el cuaderno de Tu Empresa en el PR #72. En el SHA actual pasaron los cinco jobs de CI. Esta evidencia corresponde al código integrado en ese SHA. [Historial de `main`][main] · [CI de `bd700a7e`][ci-main] · [PR #72][empresa-pr]
- **La entrega posterior P03 sigue en `b8e366d4`.** El candidato parte de `c80ec7f2` y reúne la incorporación de AG2 y los lotes funcionales y de pruebas de AG1, AG3 y AG4. La entrega P03 de AG5 permanece en su rama. La última CI del candidato registró **1.824 pruebas aprobadas y 3 fallos**. Pasaron los typechecks de web y worker. Los jobs de integración y release se omitieron. Falta certificar el candidato sobre el `main` actual. [Candidato P03][p03] · [CI de `b8e366d4`][ci-p03] · [Rama AG5][ag5]
- **Persistencia multiempresa.** MT-01 y MT-02 están integrados. MT-02 documenta 7 casos originales y 5 regresiones verdes en PostgreSQL 17 desechable con un rol restringido. Quedan la comprobación del rol efectivo de API y worker en Supabase, el ensayo con datos históricos y la certificación de Cognition V2 en modo compartido. [MT-02][rls]

## P0 · Desbloquear la convergencia

Resolver los tres fallos sobre un candidato actualizado y repetir los gates sobre el mismo SHA. Los logs de la suite unitaria permiten empezar por estos puntos. [Log de CI P03][ci-p03-unit]

| Fallo reproducido en CI | Frente | Criterio de cierre |
| --- | --- | --- |
| `ag1-inventory.test.ts` no encuentra `docs/plano/cierre-final-202612/agentes/AG1/C1.md`. | AG1 · C1 | Contrastar el inventario de la rama AG1 y recuperar la fuente probada con su procedencia. La matriz debe seguir validando contratos, consumidores, rutas y revocación. |
| `cognition-v2-memory-attention.test.ts` devuelve `SOURCE_NOT_A_RUNTIME_RECEIPT`. | AG2 · A03 | Comprobar si el fixture representa un recibo canónico y repetir el recorrido de memoria y atención. Conservar el rechazo de evidencia que solo declara un resultado. |
| `viva-actor-knowledge.test.ts` intenta calcular un digest de `undefined` cuando falta la fuente durable. | AG2 con AG3 · C9/C10 | Rechazar la ausencia de fuente con el error de dominio previsto, sin usar el perfil histórico como sustituto. Probar también el caso válido y la revocación del perfil. |

## P0 · Cerrar la autoridad y el runtime

- **C4/C5 y C6.** `main` ya contiene la puerta de autoridad, política como datos, revisión con hash y ejecución en el worker existente. Completar la prueba sobre P03 de replay autorizado, admisión y confirmación de revisión atómicas, caducidad, revocación y cambio de bundle entre aprobación y efecto. Verificar una revisión genérica fuera de Google y que la bandeja use el payload y la revisión exactos. [Diseño y estado del kernel][kernel] · [BIO-03][bio03]
- **C1/C7/C8 y SOPs instalados.** Cerrar el montaje y la verificación de versiones de los paquetes que entren en el núcleo. Probar equivalencia de los 35 SOPs existentes, inventariar los pasos que todavía usan el ejecutor histórico y resolver los huecos por capacidad. Verificar persistencia de checkpoints, reanudación, fallos inciertos y revocación antes del despacho. Las skills VM requieren primero la prueba de identidad del sandbox y de los bytes al ejecutarse. [Backlog y contratos P02/P03][backlog] · [AG1][ag1] · [BIO-21 y BIO-22][biopsia]
- **Persistencia real.** Repetir un fallo de proceso y la recuperación con dos empresas y dos workers. Comprobar claims, leases, CAS, aprobación pendiente, cancelación y resultados inciertos. En PostgreSQL 17 validar el pooling, las claves históricas y los residuos sin tenant acreditado. La prueba en Supabase usará un rol de runtime sin `BYPASSRLS` y un entorno aislado. [MT-02][rls] · [AG1][ag1]

## P1 · Conectar Cognition, grafo y bus con los resultados

- **Fast y Slow.** El worker ya puede observar turnos terminados. P03 añade cambios en atención, memoria, habilidades, RAG y perfiles. Falta demostrar con la composición real que un turno completado produce una sola observación durable, y que un borrador de Slow entra por C4 con evidencia autorizada y por C5 con la política vigente. La búsqueda de `proposeFromSlow` en `apps/server/src` localiza la definición y su comentario, sin una llamada de producción en los dos cortes revisados. Medir Fast con contexto frío, caliente y perfil profesional. [AG2][ag2] · [Adaptador C4][slow] · [BIO-07][bio07]
- **Bus, grafo y memoria.** Las pruebas del recorrido deben verificar deduplicación, causalidad, reinicio de consumidores y revocación durante replay. Un recibo verificado puede alimentar memoria y grafo, y una arista conserva el ámbito de lectura de su evidencia. Certificar las cinco memorias, expiración, contexto longitudinal, atención y consumo de sugerencias Meta. Probar un resultado incierto o meramente reportado para garantizar que quede fuera de los hechos operativos. [AG2][ag2] · [BIO-01][bio01]
- **RAG y conocimiento profesional.** Probar PostgreSQL 17 con pgvector, reindexación concurrente, revocación de ACL de Files y Drive y aislamiento entre dos empresas. La fuente del perfil debe seguir vigente antes de recuperar contexto y resultados. [BIO-11][bio11] · [AG2][ag2]

## P1 · Conectar empresa, canales y superficies operativas

| Frente | Qué se conserva | Qué falta demostrar |
| --- | --- | --- |
| **AG3 · Empresa y coordinación** | Entregas P03 de objetivos, planificación, agenda y perfiles transferidas al candidato. | C9 con referencias y revisiones reales, preview determinista y publicación por BuildApplier con aprobación, CAS y recibo. Conectar objetivos y agenda con admisión y resultado terminal. Un objetivo solo se verifica con evidencia de sus hitos. [AG3][ag3] · [BIO-16][bio16] |
| **AG1 y AG2 · Pattern Factory** | Borradores y etapas de publicación recuperables del trabajo previo. | Derivar el patrón de un resultado verificado, exigir dos decisiones independientes, invalidar cambios de dependencias y ejecutar el SOP resultante mediante el runner existente. [Backlog][backlog] |
| **AG4 · Chat, Code, Computer, voz y Observer** | Incorporaciones P03 de continuidad, medios, herramientas y pruebas en el candidato. | Equivalencia de las 20 operaciones inventariadas del chat anterior, continuidad por empresa, Plan/Code y adjuntos con recibos, sandbox verificado y revocación durante sesiones de voz u Observer. Certificar primero con fixtures. [AG4][ag4] |
| **AG5 · Superficies operativas** | En su rama están las mejoras de documentos y conocimiento, equipo, tareas y listado de revisiones. Tu Empresa tiene su propio cuaderno integrado en `main`. | Incorporar las piezas P03 compatibles con el cuaderno actual. Validar aislamiento y revocación en las lecturas, payload exacto en revisiones y estados terminales a partir de recibos. Ejecutar QA de navegador para los recorridos afectados. [AG5][ag5] · [PR #72][empresa-pr] |

## Biopsia 30 · Hallazgos a reproducir

Los informes aportan diagnósticos de fuente y variantes recuperables. Antes de abrir un arreglo, contrastar cada hallazgo contra `main` y P03, enlazar la prueba y registrar si la diferencia ya quedó cubierta.

1. **Identidad y revocación.** BIO-01 y BIO-02 señalan la equivalencia del owner en la lectura presentada y el posible restablecimiento de acceso tras revocación en el bootstrap JWT. Demostrar la negativa antes de catalogarlos como defectos reproducidos. [BIO-01 y BIO-02][biopsia]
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
[protocolo]: https://github.com/uniscrolliabrain-cloud/agente/blob/b8e366d4/docs/plano/cierre-final-202612/P03/CONVERGENCIA-FINAL.md
[backlog]: https://github.com/uniscrolliabrain-cloud/agente/blob/96313a19/docs/plano/cierre-final-202612/BACKLOG-VIGENTE.md
[kernel]: https://github.com/uniscrolliabrain-cloud/agente/blob/bd700a7e/docs/plano/convergencia-5-agentes/DISENO-KERNEL.md
[autoridad]: https://github.com/uniscrolliabrain-cloud/agente/blob/bd700a7e/docs/plano/convergencia-5-agentes/DISENO-NUCLEO-AUTORIDAD.md#8-pruebas-de-aceptación
[slow]: https://github.com/uniscrolliabrain-cloud/agente/blob/bd700a7e/apps/server/src/engine/authority/slow-proposals.ts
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
