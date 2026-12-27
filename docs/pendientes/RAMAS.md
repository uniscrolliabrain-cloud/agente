# Ramas

## Inventario del bloque 7

La consulta a GitHub encontró **654 ramas**. Se comparó cada punta con el [índice de archivo](https://github.com/uniscrolliabrain-cloud/agente/blob/40912e30c96fef7da54c2f14c3436b0c9d1bad4b/INDICE.md) y se comprobó su alcance en el historial Git completo de ese commit. Para la incorporación se usó `antesala` en `e56df9a3eecce653270a9b9820dfc4e314b5f4a2`.

| Evidencia | Ramas |
|---|---:|
| Entradas del índice que todavía existen como ramas remotas | 540 |
| Punta idéntica a la indexada y alcanzable desde `archivo` | 539 |
| Punta idéntica y alcanzable, después de excluir las ramas reservadas o en uso identificadas | 535 |
| Rama indexada cuya punta cambió después del archivo | 1 |
| Ya incluidas por ascendencia en `antesala` y fuera de las 539 anteriores y de las exclusiones | 62 |

Las 62 últimas requieren confirmar que nadie las tocó durante siete días. La fecha del último commit no acredita la actividad de la rama. El inventario no borró ninguna rama.

- Conserva `main`, `antesala`, `antesala-lista`, `produccion`, `observatorio`, `archivo`, `mapa`, `laboratorio`, `android`, `unused/session-signing-key`, las ramas de cierre mientras se complete la campaña y las de la lista de trabajo propio. Se excluyeron también los orígenes y destinos de los PR abiertos #253, #255 y #259.
- Conserva `claude/serene-keller-gt1x0r`. La punta remota era `6b45d09ed05dae1f0d4befeb97fb76b52401c3df` y la archivada es `1bf84d9d534b6eaca2a9c8a3013f9784981fb03e`.
- Justo antes de retirar una rama archivada, vuelve a comparar su SHA remoto con el índice y ejecuta `git merge-base --is-ancestor <sha-indexado> origin/archivo` con historial completo. Para las incorporadas, comprueba la ascendencia sobre `origin/antesala` y los siete días de inactividad. Comprueba los PR abiertos y el uso de la rama en ambos casos.

**Cuidado con `campaign/agntia-convergencia-operativa`:** `scripts/cargar-sprints.ts` lee de ella los planes de los sprints.

## Con trabajo propio

### Dirección y visión

| Rama | Qué guarda |
|---|---|
| [`ideas/app-ventana-y-agentes`](https://github.com/uniscrolliabrain-cloud/agente/tree/ideas/app-ventana-y-agentes/docs/ideas) | Lo que se quiere construir: agentes, apps externas con la propia como ventana, muchos chats a la vez, gestos, llamadas y estética. |
| [`campaign/maduracion-25`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/maduracion-25/docs/campaigns/maduracion-25) | **Léxico del repositorio:** 1.417 entradas en 25 categorías, con su archivo, sobre kernel, bus, cromos, JEV, atención, grafos, memorias, RAG, Slow y más. Incluye la estrategia de cognición longitudinal. Consultar antes de borrar código que parezca apagado. |

### Empresa, profesionales y sprints

| Rama | Qué guarda |
|---|---|
| [`campaign/agntia-convergencia-operativa`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/agntia-convergencia-operativa/docs/campaigns/agntia-convergencia-operativa) | Diseño de las jornadas de cada profesional, 112 sprints por persona, y plan de convergencia. |
| [`campaign/mesas-y-expediente`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/mesas-y-expediente/docs/campaigns/mesas-y-expediente) | Propuesta de mesas de trabajo y de la empresa como piezas combinables. |

### Pantallas, chat y voz

| Rama | Qué guarda |
|---|---|
| [`campaign/convergencia-ux-inteligencia-20261222`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/convergencia-ux-inteligencia-20261222/docs/campaigns/convergencia-ux-inteligencia-20261222) | Cómo conectar las pantallas con la inteligencia de la empresa: patrimonio UX, matriz de conexiones y campañas por fichas. El documento 14 (`14-CAMPANA-COMPLETA.md`) está descartado. |
| [`chat-editable`](https://github.com/uniscrolliabrain-cloud/agente/tree/chat-editable) | **Código sin integrar del todo:** respuestas del chat editables. Una parte ya está en `main`. |
| [`audit/chat-issues-2026-12-22`](https://github.com/uniscrolliabrain-cloud/agente/tree/audit/chat-issues-2026-12-22/docs/audits/2026-12-22-chat-audit) | Auditoría de fallos del chat. Parte ya corregida en `main`. |
| [`docs/chat-proyecto-2026-12-17`](https://github.com/uniscrolliabrain-cloud/agente/tree/docs/chat-proyecto-2026-12-17/docs/operaciones/2026-12-17/chat-proyecto) | Diseño del chat por unidades de conversación, voz y latencia. |
| [`ux/nuevo-estilo`](https://github.com/uniscrolliabrain-cloud/agente/tree/ux/nuevo-estilo/docs/ux-estilo) | Imágenes de referencia de la estética. |
| [`claude/trusting-cray-14grdf`](https://github.com/uniscrolliabrain-cloud/agente/tree/claude/trusting-cray-14grdf) | Borrador de conexión de pantallas retirado de `main`. Solo referencia; no integrar entero. |

### Cognición y comunicación entre agentes

| Rama | Qué guarda |
|---|---|
| [`docs/cognition-realtime-2026-12-17`](https://github.com/uniscrolliabrain-cloud/agente/tree/docs/cognition-realtime-2026-12-17/docs/operaciones/2026-12-17/cognition-realtime) | Antecedentes de la cognición en tiempo real. |
| [`comunicacion-agentica-transversal`](https://github.com/uniscrolliabrain-cloud/agente/tree/comunicacion-agentica-transversal/docs/operaciones/2026-12-15/comunicacion-agentica-transversal) | Diseño de la comunicación transversal entre profesionales. |
| [`campaign/rescate/core12`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/rescate/core12) | **Código sin integrar:** rescate del núcleo, con muchos commits propios. Comparar por contenido con `main`. |

### Base de datos y persistencia

| Rama | Qué guarda |
|---|---|
| [`campaign/persistencia-agente/certificacion-mc003-4f52c6e8`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-agente/certificacion-mc003-4f52c6e8/docs/campaigns) | **Código sin integrar:** el corte más avanzado, con los hallazgos pendientes C01–C09. Contiene `persistencia-termux` y `persistencia-agente/secuencial`. |
| [`fix/persistencia-reconciliacion`](https://github.com/uniscrolliabrain-cloud/agente/tree/fix/persistencia-reconciliacion) | **Código sin integrar:** copias de seguridad, restauración y comprobación de identidad de los datos. |
| [`audit/persistencia-agente`](https://github.com/uniscrolliabrain-cloud/agente/tree/audit/persistencia-agente/docs/audits/persistencia-agente) | Plan de persistencia y certificación. |
| [`docs/biopsia-minimalismo`](https://github.com/uniscrolliabrain-cloud/agente/tree/docs/biopsia-minimalismo/docs/biopsia-minimalismo) | Disciplina de minimalismo y los 103 hallazgos de persistencia. |

### Limpieza, observación y recuperación

| Rama | Qué guarda |
|---|---|
| [`jardineria`](https://github.com/uniscrolliabrain-cloud/agente/tree/jardineria/docs/jardineria) | Inventario y prioridades de limpieza. |
| [`observatorio`](https://github.com/uniscrolliabrain-cloud/agente/tree/observatorio/informes) | Informe automático diario del estado del repositorio. |
| `mapa` | El [mapa del código](../mapa/CODIGO.md) rehecho automáticamente. Nace la primera vez que se una a `main` este cambio. |
| [`campaign/observabilidad-v2`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/observabilidad-v2/docs/campaigns/observabilidad-v2) | Segunda versión de la observabilidad, recién empezada. |
| [`audit/recuperacion-patrimonial-dogfooding`](https://github.com/uniscrolliabrain-cloud/agente/tree/audit/recuperacion-patrimonial-dogfooding/docs/audit/recuperacion-patrimonial) | Censo de todas las ramas con trabajo no incorporado. |
| [`docs/legacy-curation-20261216`](https://github.com/uniscrolliabrain-cloud/agente/tree/docs/legacy-curation-20261216/docs/legacy/curation) | Selección del archivo histórico, con índices. |

### Agntia Code, Android y herramientas

| Rama | Qué guarda |
|---|---|
| [`plan/agntia-code-manager`](https://github.com/uniscrolliabrain-cloud/agente/tree/plan/agntia-code-manager/docs/operaciones/2026-12-18/agntia-code-manager) | Plan del gestor de campañas de código, terminal y varios agentes. |
| [`closure/agntia-code-repositories-v2`](https://github.com/uniscrolliabrain-cloud/agente/tree/closure/agntia-code-repositories-v2) | **Código sin integrar:** repositorios gobernados en Agntia Code. |
| [`android`](https://github.com/uniscrolliabrain-cloud/agente/tree/android/apps/android) | **Código sin integrar:** aplicación Android. |
| [`campaign/welabs`](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/welabs) | **Trabajo propio** del laboratorio de pantallas, con 81 commits que no están en `antesala`. |
| [`Lucas`](https://github.com/uniscrolliabrain-cloud/agente/tree/Lucas) | Cinco documentos sobre Lucas (misión, arquitectura, recursos y servidor). |
| [`feat/certeza-en-claro`](https://github.com/uniscrolliabrain-cloud/agente/tree/feat/certeza-en-claro) | **Código sin integrar:** el agente sabe en palabras claras lo segura que es cada nota. |
| [`tools/llm-router`](https://github.com/uniscrolliabrain-cloud/agente/tree/tools/llm-router/tools/llm-router) | Router de modelos para los agentes de desarrollo. |
