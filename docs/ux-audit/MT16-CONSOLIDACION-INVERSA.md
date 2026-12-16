# MT16 — Consolidación inversa: UX primero, backend después
Fecha 2026-12-16. Base de auditoría 410be41a962fd566844ac7ff350326c4a1e6c5fe. Rama documental ux-audit.
Mandato del fundador: invertir el orden. Construir la última capa funcional sobre los UX actuales, con lógica definitiva y puertos de conexión; conectar después el backend cuidadosamente. Spatial después. No modificar backend ni ejecutar apertura de ramas en este MT.

## 1. Inventario y asignación exhaustiva
Los MT01–15 conservan sus 198 capacidades y reglas detalladas; los rangos inclusivos siguientes asignan cada ID exactamente una vez a su responsable principal. Verificación programática: 198 asignados, 198 esperados, 0 ausentes, 0 duplicados. Dependencias cruzadas no implican duplicar propiedad.
| Unidad | Nombre | Capacidades asignadas |
|---|---|---|
| P01 | Presentador empresarial y lenguaje | AP08 CH03 CH04 AN14 ME20 AC18 OB28 |
| P02 | Calculadora de indicadores | CM01 ES06 CH05 CA10 EQ06 AN01–AN13 ME14 OB14 OB21 |
| P03 | Organizador de trabajo y Kanban | CM03 ES01–ES03 ES05 ES08 TA01–TA05 EQ05 EQ14 CA07 |
| P04 | Agenda, relaciones y actividad | CM05 ES04 ES07 TA06 CA06 CA09 EQ07 KN07 KN09 OB10 |
| P05 | Decisiones y recibos | CM02 CM04 ES09 CH06 CH07 CH10 TA07 TA08 CO04 CO05 CO07 AC08–AC10 AC12 AC13 OB18 |
| P06 | Explorador y visor documental | DO01–DO04 DO07 DO08 DO11 CH08 AC06 CA12 |
| P07 | Editor de bloques y cuaderno | KN04 KN08 CA05 ME01–ME05 ME16 ME17 |
| P08 | Búsqueda, navegación y preferencias | AP01–AP05 AP07 FO02 FO03 DO05 DO06 KN03 KN10 CA02 CA03 EQ04 AN18 OB02 |
| P09 | Conversación contextual y continuidad | CH01 CH02 CH09 CH11 FO07 KN11 EQ13 ME07 AC02 AC07 AC11 OB27 |
| P10 | Bandeja de comunicaciones | CO01–CO03 CO06 CO08–CO10 |
| P11 | Biblioteca y fuentes de conocimiento | KN01 KN02 KN05 KN06 KN12–KN14 DO09 DO10 ME06 ME08 ME09 |
| P12 | Expediente empresarial y directorio | CM06 CA01 CA04 CA08 CA11 EQ01–EQ03 EQ08–EQ10 EQ12 EQ15 ME10–ME13 |
| P13 | Aprendizaje y reproductor | FO01 FO04–FO06 AC16 |
| P14 | Catálogo de procedimientos y disponibilidad | TA09 TA10 EQ11 ME15 ME18 ME19 OB16 OB17 OB24 |
| P15 | Desarrollo y publicación | AC01 AC03–AC05 AC14 AC15 AC17 OB23 |
| P16 | Diagnóstico causal e informes | OB01 OB03–OB09 OB11–OB13 OB15 OB19 OB20 OB22 OB25 OB26 |
| P17 | Composición y actualización de superficies | CM07 AP06 AN15–AN17 |
P17 es capa de composición, P08 infraestructura UX, no necesariamente miniprogramas visibles. Las 17 unidades no son una decisión de 17 servicios ni 17 ramas. Las reglas originales siguen siendo criterios de aceptación; no se ha validado aquí el recuento previo de 336 reglas.

## 2. Arquitectura de última milla
UX actual -> componentes funcionales -> lógica pura y proyecciones -> puertos de lectura/solicitud -> adaptadores existentes o futuros -> backend canónico.
Mantener React y componentes actuales; localizar antes módulos reutilizables. Propuesta de raíz frontend apps/web/src/product/ para unidades compartidas, sujeta a comprobación de colisiones en main actualizado. No crear monorepo nuevo. No escribir en apps/server, apps/worker, packages/domain ni paquetes históricos en campaña inicial. No alterar API existente ni convertir puertos frontend en contratos de autoridad del Kernel. Mantener invariantes Slow propone, Kernel valida, Runtime ejecuta, Fast comunica. Los puertos describen necesidades del consumidor, no ordenan al backend cómo implementarlas.
Funciones puras: orden, filtro, intervalos, fórmulas, representación, selección, validación editorial, formatos, estados visibles. Estado de interacción: borradores, selección, filtros y preferencias no sensibles con scope. Estado empresarial: únicamente fuente canónica y confirmación de servidor. La acción local prepara intención; no ejecuta efecto ni concede permiso. No reemplazar persistencia con localStorage. No copiar datos reales a fixtures. No usar IA para cálculos.
Reutilizar RuntimeViewSpec/ViewEnvelope, useChat, NotebookCanvas, TaskDetailModal, ViewRenderer, StudyPanel, API clients y otros módulos localizados en los estudios; no cambiar contratos existentes unilateralmente. Si el tipo actual es suficiente, adaptar; si no, declarar brecha. Mantener nombres e IDs de UX, no Spatial.

## 3. Propuesta de puertos (no congelada)
Lectura: request con referencia de ámbito capturada, selección/periodo/cursor, AbortSignal; respuesta tipada con registros, referencia/revisión, cobertura (completa/parcial/desconocida), consultadoEn, vigencia de fuente si conocida y acciones declaradas por fuente. Estados diferenciados: disponible, vacío verificado, parcial, no disponible, sin permiso, error. No usar null como cero.
Solicitud: intención tipada, entidad/revisión esperada, identificador estable de intención, parámetros mínimos; respuesta admitida/confirmada/rechazada/pendiente de decisión/incierta según contrato real. Nunca convertir admitida en efecto confirmado. Si el puerto no está enlazado, bloquear acción y devolver indisponible; nunca éxito simulado. No fabricar receiptId. Reconciliar mismo identificador, no duplicar.
Actualización: leer al montar, cambiar filtro y tras confirmación real; invalidación por referencia y scope. Suscripciones existentes después si certificadas; sin bus nuevo. Cancelar solicitudes y limpiar caché al cambiar tenant/actor; revalidar permiso al abrir detalle. La UI no garantiza aislamiento del backend. Los bloques históricos conservan fecha; los bloques vivos se recalculan con la misma función que su workspace.
Separar ports/types (contratos consumidores), logic (funciones puras), components (UX), adapters (en campaña posterior). Fixtures solo en tests o laboratorio explícito, nunca fallback live. Mocks deterministas no son integración E2E.

## 4. Propuesta de ramas: siete paquetes de trabajo y una base común
No crear aún ramas: estos nombres y agrupaciones son propuesta verificable, no autorización de despliegue. Antes de abrir, comprobar main actual y trabajo paralelo, identificar archivos que ya existen y congelar perímetros de propiedad.
| Rama propuesta | Unidades | Resultado comprobable |
|---|---|---|
| ux/product-base | P01 P08 P17 | formato empresarial, estados, navegación, preferencias, contratos consumidores y composición |
| ux/work-organizer | P03 P04 | Kanban, filtros, relaciones, jornada y actividad compartidos |
| ux/metrics | P02 | calculadora determinista, comparaciones y series |
| ux-decisions-receipts | P05 | componentes de decisión, estados y resultados |
| ux/documents-knowledge | P06 P07 P11 | explorador, visor, editor, biblioteca y fuentes |
| ux/conversation-communications | P09 P10 | chat contextual, continuidad y bandeja |
| ux/company-learning | P12 P13 P14 | directorio, expediente, formación, procedimientos |
| ux/code-observation | P15 P16 | desarrollo gobernado, diagnóstico e informes |
Ocho ramas propuestas en total, no 198 ni 17 obligatorias. Se pueden subdividir por riesgo solo si propiedad clara. Base común primero, resto desde su commit congelado. No exigir sincronización continua entre agentes. Cada rama implementa módulos nuevos en su perímetro y tests; cambios en archivos de workspace compartidos se entregan en un patch de montaje separado. El responsable de convergencia aplica una sola vez el montaje y valida, no reconstruye programas. Si un módulo existente requiere modificación, asignar un único propietario en MT17 antes de lanzar. No prometer que ocho es número definitivo.
Dependencias: base -> todas; work y metrics consumen base; decisiones consume base y referencias de trabajo; documentos usa base, decisiones y referencias de trabajo; conversación consume base, decisiones, documentos y referencias de equipo; company consume base y editores/indicadores; code-observation consume presentador, decisiones y conversación. Para paralelizar, depender solo de puertos congelados de base, no de implementaciones de ramas hermanas; integración en orden base, work/metrics/decisions, documents, company, conversation, code-observation. Si no se acredita un puerto común, diferir cableado, no introducir dependencia circular.

## 5. Matriz de montaje UX
| Workspace | Unidades principales |
|---|---|
| Centro de mando | P01 P02 P03 P04 P05 P12 P17 |
| Estudio | P02 P03 P04 P05 |
| Apps | P01 P08 P17 |
| Formación | P08 P09 P13 |
| Chat | P01 P02 P05 P06 P09 P17 |
| Tareas | P03 P04 P05 P14 |
| Comunicaciones | P05 P09 P10 P12 |
| Documentos | P06 P08 P11 |
| Conocimiento | P04 P07 P08 P09 P11 |
| Cartera | P02 P03 P04 P06 P07 P08 P12 |
| Equipo | P02 P03 P09 P12 P14 |
| Analítica | P01 P02 P17 |
| Mi empresa | P07 P09 P11 P12 P14 P17 |
| Agntia Code | P05 P06 P09 P15 |
| Observabilidad | P01 P02 P04 P05 P16 |
Matriz indicativa de consumo; asignación exhaustiva anterior manda. Conservar diseño existente, no crear pantallas por unidad.

## 6. Primera prueba vertical, antes de multiplicar ramas
Elegir Kanban por interacción determinista y reutilización Estudio/Tareas. Recuperar TaskBoard y modelo de Estudio; identificar diferencias de columnas y preservar estados de ejecución. Definir proyección de lectura y puerto de intención de movimiento sin autoridad local. Fixture de tests con tareas humanas y ejecutables, revisión, responsable, permisos declarados, estado desconocido. Arrastrar, teclado, filtro, selección y edición de borrador. Para movimiento organizativo autorizado simular respuesta en test; para ejecución no permitir transición arbitraria. Comprobar rechazo, conflicto, pérdida de respuesta, recarga y cambio de scope. Montar con adaptador real de lectura existente solo si ya autorizado y no requiere tocar backend; las mutaciones nuevas siguen no disponibles hasta conexión posterior. El objetivo es probar patrón final, no construir otra demo.
Segundo corte: indicador de tareas desde datos inyectados, misma función en Centro de mando/Chat/Analítica; periodos, null vs cero y cobertura. Tercero: presentador de ese resultado con vocabulario LAIA. No emitir datos ficticios en sesión real.

## 7. Puertas de aceptación
Fase A (lógica): funciones puras, pruebas deterministas, errores y estados desconocidos, sin dependencias servidor nuevas.
Fase B (UX): controles reales de interacción, accesibilidad teclado/táctil, layout existente, ausencia de jerga innecesaria; pruebas de componentes y montaje. No desplegar funcionalidad sin fuente.
Fase C (conexión futura): uno por uno, recuperar endpoint y modelo canónico, certificar autorización, idempotencia, persistencia, recibos y actualización transversal; si falta backend, registrar defecto exacto y mínima modificación. No afirmar completado por A/B.
Fase D: prueba E2E tenant real controlado, no fixtures, regresión, recibos, despliegue autorizado. Spatial separado.
Entregable por unidad: mapa de IDs originales, archivos recuperados y nuevos, contrato consumidor, pruebas y resultados reales, WIRING.md con puntos de montaje y conexiones pendientes. Ningún agente debe esperar a otro para desarrollar lógica contra puertos congelados. No introducir automatización avanzada, nuevas integraciones no acreditadas ni publicar configuración.
## 8. Próximo macroturno
MT17: confrontar propuesta con main vigente, inspeccionar rutas de propiedad y módulos compartidos; definir base exacta y contratos del piloto Kanban. Todavía no se ha escrito código funcional, ejecutado tests ni abierto ramas nuevas. La asignación de 198 IDs se comprobó programáticamente; no se certifica que las capacidades estén implementadas. 
