# 02 — Respuesta al handoff de conexión de interfaces

Fecha: 2026-12-08. Estado: propuesta para validación del fundador y del agente autor del handoff. No implica certificación ni autorización de merge.

Respuesta íntegra de ChatGPT al handoff [01-PROMPT-AGENTES.md](01-PROMPT-AGENTES.md), conservando el contenido de la respuesta conversacional y trasladando sus visualizaciones a Markdown.

Hay una buena noticia: **podemos desarrollar directamente desde este chat una parte considerable de esta campaña de conexión de interfaces**, sin necesidad de que Codex se encargue de todo.

La campaña me parece especialmente adecuada para nuestro modo de trabajo mediante GitHub porque no pretende reinventar el backend, sino conectar los componentes visuales existentes con la realidad empresarial de cada tenant, respetando los servicios y contratos que ya tenemos.

## 1. Qué ha cambiado en los últimos commits

He recuperado los últimos 60 commits de `agente` y revisado los mensajes completos de los 25 más recientes. Hay varios cambios fundamentales que debemos tener en cuenta antes de ejecutar la prompt.

| Commit | Avance |
|---|---|
| [07c23689](https://github.com/uniscrolliabrain-cloud/agente/commit/07c23689) | Convergencia CORE 01–10 incorporada a main. Certificación independiente pendiente. |
| [1a9f740b](https://github.com/uniscrolliabrain-cloud/agente/commit/1a9f740b) | Reconciliación del chat, Fast y CodeWork. |
| [ccd5048b](https://github.com/uniscrolliabrain-cloud/agente/commit/ccd5048b) | Integración de Slow, memoria y verificación. |
| [88e42b12](https://github.com/uniscrolliabrain-cloud/agente/commit/88e42b12) | Correcciones del alcance de eventos y consultas SQL. |
| [8cc09371](https://github.com/uniscrolliabrain-cloud/agente/commit/8cc09371) | Incorporación de la base de conexión empresarial. |
| [fda5c1d1](https://github.com/uniscrolliabrain-cloud/agente/commit/fda5c1d1) | Separación entre sesión demo y sesión empresarial real. |
| [15521cdf](https://github.com/uniscrolliabrain-cloud/agente/commit/15521cdf) | Integración del kernel, identidad, runtime, capacidades y SOPs. |
| [34eb0010](https://github.com/uniscrolliabrain-cloud/agente/commit/34eb0010) | Contexto de ingeniería y reglas comunes para los agentes. |
| [a25c177e](https://github.com/uniscrolliabrain-cloud/agente/commit/a25c177e) | Nueva hoja de ruta del 8 de diciembre. |

Esto significa que **ya existe una base común sobre la que conectar los espacios**, y no debemos crear una segunda arquitectura de conexión empresarial.

También significa que hay que trabajar desde el código posterior a la convergencia CORE 01–10, no desde el estado en el que se redactó originalmente esta prompt.

## 2. Qué podemos desarrollar tú y yo desde aquí

He contrastado la prompt con `AGENTS.md`, el estudio de conexión original, la nueva hoja de ruta, `connected-spaces.ts` y `api/client.ts`.

El registro actual confirma que únicamente están habilitados cuatro espacios en sesión real: Centro de Mando, Chat, WhatsApp y Formación.

Mi propuesta de distribución del trabajo es la siguiente. Los porcentajes son estimaciones de cuánto trabajo de implementación podemos asumir desde aquí, no porcentajes de funcionalidades ya terminadas.

| Espacio | Estimación | Alcance |
|---|---:|---|
| Equipo | 95% | Miembros, profesionales, roles y altas autorizadas. |
| Apps | 95% | Workspaces instalados y activos por empresa. |
| Centro de Mando | 85% | Prioridades, evidencias, aprobaciones y actividad. |
| Cartera | 85% | Entidades, proyectos, leads y relaciones empresariales. |
| Tareas | 80% | Tareas reales, estados, responsables y aprobaciones. |
| Analítica | 80% | Indicadores operativos con fuentes verificables. |
| Documentos | 75% | Archivos, Drive, búsqueda y RAG. |
| WhatsApp | 70% | Borradores, revisión, envío y recibos. |
| Observabilidad | 65% | Proyecciones de actividad y salud por empresa. |
| Conocimiento | 60% | Memorias, documentos y grafo cognitivo. |
| Mi Empresa | 50% | Conexión con el compilador empresarial. |
| Estudio | 45% | Representaciones de la realidad empresarial. |
| Pattern Factory | 40% | Conexión del lienzo con automatizaciones gobernadas. |

## 3. Qué desarrollaría exactamente

| Espacio | Trabajo que podemos asumir aquí | Dificultad |
|---|---|---|
| Equipo | Capa de datos, miembros, profesionales, filtros y acciones existentes | Baja |
| Apps | Catálogo de módulos realmente instalados | Baja |
| Centro de Mando | Evidencias, actividad y propuestas reales | Media |
| Cartera | Proyección de entidades y relaciones empresariales | Media |
| Tareas | Kanban y estados provenientes del runtime | Media |
| Documentos | Explorador conectado con archivos y RAG | Media |
| Analítica | Eliminar KPIs ficticios y conectar métricas reales | Media |
| WhatsApp | Cableado del circuito gobernado de borradores | Media-alta |
| Conocimiento | Representación del patrimonio cognitivo empresarial | Alta |
| Observabilidad | Lectura autorizada del Observer | Alta |
| Mi Empresa | Compilación, publicación y activación empresarial | Alta |
| Estudio | Grafo, digital twin y representación empresarial | Alta |

## 4. Hay una mejora importante que debemos introducir respecto a la prompt

He encontrado en el código actual de `api/client.ts` mecanismos que debemos aprovechar explícitamente:

- `captureSession()`
- `assertCurrent()`
- `subscribeToSessionChanges()`
- `getSessionRevision()`
- `bindSessionTenant()`
- `ApiError`

No basta con crear un hook que haga un `apiFetch` y muestre los resultados.

Tenemos que asegurarnos de que una petición iniciada mientras estás trabajando en Agntia IA Dev no termine pintando sus resultados cuando hayas cambiado a Agntia SeVende.

El cliente ya contiene mecanismos para detectar esos cambios de sesión. Debemos reutilizarlos, no crear otros.

Es especialmente importante porque vas a estar trabajando diariamente con varias empresas desde la misma interfaz.

[Ver código actual del cliente API](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/web/src/api/client.ts)

## 5. Cómo repartiría el trabajo entre nosotros y FreeBuff

### Tú y yo desde ChatGPT

- Lectura exhaustiva del código.
- Inventario dato por dato.
- Diseño de los contratos de conexión.
- Implementación TypeScript y React.
- Fixtures de demo.
- Creación de tests.
- Commits en ramas.
- Revisión de regresiones.

### FreeBuff o Codex

- Ejecución de tests.
- Typecheck completo.
- Compilación.
- Pruebas Playwright.
- Demostración rojo/verde.
- Validación con PostgreSQL.
- Certificación final.

También podemos consultar los resultados de GitHub Actions y, cuando corresponda, aprovechar workflows existentes para verificar nuestro código.

No consideraríamos terminada ninguna implementación que no haya sido probada.

## 6. Campaña de trabajo en 16 macroturnos

Lo organizaría de esta manera:

| Macroturno | Trabajo |
|---|---|
| 01 | Auditoría del sustrato común de conexión posterior a CORE 01–10 |
| 02 | Equipo |
| 03 | Apps |
| 04 | Completar Centro de Mando |
| 05 | Conectar SOPs empresariales al Chat |
| 06 | Tareas y runtime |
| 07 | Aprobaciones y control de tareas |
| 08 | Cartera |
| 09 | Documentos |
| 10 | Analítica operativa |
| 11 | WhatsApp |
| 12 | Observabilidad |
| 13 | Conocimiento |
| 14 | Mi Empresa |
| 15 | Estudio |
| 16 | Convergencia y certificación transversal |

Los macroturnos 13–15 comenzarían con el informe de diseño que exige tu prompt, antes de implementar. Dejaría Pattern Factory para una campaña propia porque tiene implicaciones mucho más profundas que conectar datos a un componente.

## 7. Lo más importante para tu nueva etapa empresarial

Según el documento [ROADMAP_ACTUAL_DEC8.md](https://github.com/uniscrolliabrain-cloud/agente/blob/main/ROADMAP_ACTUAL_DEC8.md), la finalidad de este trabajo ya no es simplemente tener una aplicación técnicamente completa.

Es conseguir que puedas empezar a operar tus empresas mientras el software sigue madurando.

Por eso priorizaría que:

- Juan vea los documentos y expedientes reales.
- Marcos vea los clientes, leads y trabajos comerciales reales.
- Pedro vea los proyectos tecnológicos y su actividad.
- LAIA vea las tareas, propuestas y aprobaciones reales.
- Cada empresa tenga su propia realidad persistente y aislada.

No construiría un sistema paralelo para lograrlo. Conectaría las representaciones visuales de esa realidad con el sustrato que ya has desarrollado.

**Empezaría por Equipo y Apps**, porque son los espacios con menor dependencia de nuevas capacidades del core. Podemos avanzar en ellos mientras continúa la certificación de los patchsets.

### Fuentes y límites de esta revisión

He leído el [estudio original](https://github.com/uniscrolliabrain-cloud/agente/blob/440fd5b3d47421119b1d7bdbdef44c5af33e2d37/docs/campaigns/conexion-interfaces/00-ESTUDIO.md), las [reglas de ingeniería](https://github.com/uniscrolliabrain-cloud/agente/blob/main/AGENTS.md), la prompt que me has pasado y los commits recientes.

Todavía no he inspeccionado individualmente todos los componentes y endpoints de los trece espacios, ni he ejecutado sus tests. Tampoco he modificado ningún archivo. La planificación propuesta distingue deliberadamente entre implementación y certificación.

Creo que podemos asumir nosotros una gran parte de esta campaña y reservar la potencia de tus agentes de terminal para verificar, corregir y certificar, en lugar de dedicarla íntegramente a escribir código.

---

## Solicitud de validación del handoff

Se solicita al agente autor del handoff validar la propuesta anterior contra el código vigente, los límites de la campaña y las ramas activas, señalando discrepancias, dependencias, posibles colisiones y ajustes al orden propuesto. Los porcentajes son estimaciones orientativas, no evidencia de completitud. La respuesta anterior se conserva íntegra; esta nota únicamente explicita la finalidad de su depósito. No se autoriza por este documento ninguna modificación del core, despliegue o merge.
