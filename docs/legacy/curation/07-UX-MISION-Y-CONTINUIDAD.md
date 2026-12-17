# MT11 — UX orientada a misión, continuidad y autoridad

Diez fuentes recuperadas; lectura focal de las secciones de experiencia y arquitectura diferencial. Género: brainstorming histórico, no implementación acreditada. Fecha individual sin verificar. Familia 01 visión e investigación; subfamilia UX disruptiva. Los originales conservan ruta y contenido. Las secciones comunes no constituyen diez arquitecturas independientes.

| Original | Blob SHA | Paper | Experimento propuesto |
|---|---|---|---|
| [01-menu-vivo-por-intencion](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/01-menu-vivo-por-intencion.md) | `3b188c1f03d87bed1442f31fa3126992d2f05790` | P098 | Cambios de menú y tiempo de búsqueda |
| [02-continuidad-de-trabajo-entre-sesiones](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/02-continuidad-de-trabajo-entre-sesiones.md) | `124ea31ffb8e4257218c84235dcb50d48db64193` | P099 | Recuperación tras cierre y cambio de permisos |
| [03-superficies-conversacionales-persistentes](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/03-superficies-conversacionales-persistentes.md) | `3d5b906158049b961a4b9295b96705b1544a313e` | P100 | Continuidad de edición tras reconexión |
| [04-formularios-con-procedencia-por-campo](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/04-formularios-con-procedencia-por-campo.md) | `52797d640f74a80ee51362912b120af7e6026f11` | P101 | Exactitud de sugerencias y tasa de corrección |
| [05-bandeja-universal-de-decisiones](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/05-bandeja-universal-de-decisiones.md) | `d142a621c782c5223fbd304bc813830e78840422` | P102 | Tiempo de decisión y rechazo de revisión obsoleta |
| [06-paleta-universal-de-acciones-contextuales](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/06-paleta-universal-de-acciones-contextuales.md) | `662362bf25955403887d6de1c58925819eab84bb` | P103 | Tiempo de descubrimiento y rechazo tras revocación |
| [07-workspaces-efimeros-por-mision](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/07-workspaces-efimeros-por-mision.md) | `f70f3c7137f99a3ee44746e6fa4991ed2a8c6ef3` | P104 | Tiempo de composición y cierre sin pérdida |
| [08-memoria-semantica-de-interaccion](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/08-memoria-semantica-de-interaccion.md) | `3a87a84ad1cb907b50afecaa44342aa1460f36d0` | P105 | Utilidad de recuperación y minimización de datos |
| [09-explicabilidad-de-adaptacion-ux](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/09-explicabilidad-de-adaptacion-ux.md) | `92cdcf27707dd8c277ffde17e75dff434166c822` | P106 | Comprensión y ausencia de fuga de información |
| [10-handoff-humano-agente-visual](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/10-handoff-humano-agente-visual.md) | `b98c8c1bd04d6aa20a58cf8668f7d6e3ec4fa40a` | P107 | Atribución y continuidad bajo cambio de responsable |

## Combinaciones
- Empresa organizada por misiones: P098+P103+P104. Descubrimiento contextual, composición efímera y menú estable; autoridad permanece en kernel/runtime.
- Continuidad del trabajo, no solo del chat: P099+P100+P105. Restaurar artefactos y foco sin ejecutar de nuevo operaciones.
- Interfaz de confianza: P101+P102+P106+P107. Evidencia por campo, decisiones y traspasos atribuibles; explicabilidad sin revelar datos no autorizados.

## Relaciones y límites
P101 se relaciona con P023 y P044 (procedencia); P099 con P006 y P056 (contexto y episodios); P107 con P026 y P029 (handoff y asignación), no asumir equivalencia. P100 y P104 con P068 (UX generativa gobernada). P105 con P005 y P027. Estos son candidatos editoriales; originalidad, mercado y madurez técnica no contrastados. No duplicar contratos existentes ni presentar un agente conceptual como proceso persistente. Cada paquete requiere licencia, fixtures, seguridad y pruebas antes de venderse.

## Papers
| ID | Concepto | Diferencial candidato |
|---|---|---|
| P098 | Navegación por intención con estabilidad espacial | Relevancia de misión con pins prioritarios e histéresis |
| P099 | Checkpoint semántico de trabajo | Restauración selectiva de misión, filtros y borradores sin repetir efectos |
| P100 | Superficies conversacionales reutilizables | Acoplar conversación y editor con comandos y ACK versionados |
| P101 | Procedencia epistémica en formularios | Fuente, frescura y corrección por campo antes de confirmar |
| P102 | Proyección transversal de decisiones | Unificar excepciones y aprobaciones sin duplicar autoridad |
| P103 | Descubrimiento contextual de capacidades | Filtrar comandos por entidad, estado y rol; revalidar al ejecutar |
| P104 | Composición efímera de espacios por objetivo | Slots certificados y ciclo de vida independiente de datos de negocio |
| P105 | Memoria de hitos de interacción | Proyectar eventos significativos al grafo sin registrar indiscriminadamente clics |
| P106 | Explicabilidad de personalización verificable | Explicar adaptación mediante reglas y evidencia autorizada |
| P107 | Traspaso visual de misión con recibos | Transferir asignación y snapshot a un dominio operativo sin agente persistente |

## Marketplace
| ID | Formato | Producto | Paper |
|---|---|---|---|
| M234 | Boilerplate | Selector de navegación con histéresis | P098 |
| M235 | Template | Matriz misión–herramienta | P098 |
| M236 | Suite de pruebas | Pruebas de estabilidad y revocación | P098 |
| M237 | Boilerplate | Checkpoint versionado de sesión | P099 |
| M238 | Template | Ficha de continuidad multidispositivo | P099 |
| M239 | Suite de pruebas | Pruebas de restauración sin replay de efectos | P099 |
| M240 | Boilerplate | Panel conversacional acoplable | P100 |
| M241 | Template | Manifiesto de superficie reutilizable | P100 |
| M242 | Suite de pruebas | Pruebas de persistencia y reconexión | P100 |
| M243 | Boilerplate | Formulario con evidencia por campo | P101 |
| M244 | Template | Ficha de procedencia y confianza | P101 |
| M245 | Suite de pruebas | Pruebas de sugerencias obsoletas | P101 |
| M246 | Boilerplate | Bandeja de decisiones tipadas | P102 |
| M247 | Template | Tarjeta de consecuencias y evidencia | P102 |
| M248 | Suite de pruebas | Pruebas de aprobación concurrente | P102 |
| M249 | Boilerplate | Paleta de capacidades autorizadas | P103 |
| M250 | Template | Matriz entidad–operación–rol | P103 |
| M251 | Suite de pruebas | Pruebas de comandos stale | P103 |
| M252 | Boilerplate | Compositor declarativo de workspace | P104 |
| M253 | Template | Manifiesto de misión y slots | P104 |
| M254 | Suite de pruebas | Pruebas de cierre y persistencia selectiva | P104 |
| M255 | Boilerplate | Pipeline de eventos a hitos | P105 |
| M256 | Template | Taxonomía de eventos memorables | P105 |
| M257 | Suite de pruebas | Pruebas de retención y deduplicación | P105 |
| M258 | Boilerplate | Popover de explicación de adaptación | P106 |
| M259 | Template | Recibo de decisión UX | P106 |
| M260 | Suite de pruebas | Pruebas de explicaciones redactadas | P106 |
| M261 | Boilerplate | Panel de traspaso de misión | P107 |
| M262 | Template | Ficha de handoff y permisos | P107 |
| M263 | Suite de pruebas | Pruebas de entrega y atribución | P107 |
