# Patrimonio de UX
16/12/2026, rama ux-audit, [MT16 3ebf08c3](https://github.com/uniscrolliabrain-cloud/agente/commit/3ebf08c339bff03f098b3567c7d90b9d47e1407d), docs/ux-audit/MT16-CONSOLIDACION-INVERSA.md. Base 410be41a962fd566844ac7ff350326c4a1e6c5fe. Los MT01–15 inventariaron 198 capacidades: 198 asignadas, 0 ausentes, 0 duplicadas según comprobación original; **corrección del recuento en esta campaña:** la tabla literal contiene 199 asignaciones y 198 IDs únicos; CO07 aparece tanto en P05 como en P10 (dentro de CO06–CO10). Se conserva la fuente sin corregir arbitrariamente el propietario; resolver con MT01–15 antes de congelar el contrato. 336 reglas mencionadas sin recuento validado. No confundir censo con instalación. Las descripciones individuales de cada ID deben recuperarse de MT01–15; no inventarlas.
## Asignación exhaustiva original (rangos inclusivos)
| ID | Unidad | IDs originales |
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
| P10 | Bandeja de comunicaciones | CO01–CO03 CO06–CO10 |
| P11 | Biblioteca y fuentes de conocimiento | KN01 KN02 KN05 KN06 KN12–KN14 DO09 DO10 ME06 ME08 ME09 |
| P12 | Expediente empresarial y directorio | CM06 CA01 CA04 CA08 CA11 EQ01–EQ03 EQ08–EQ10 EQ12 EQ15 ME10–ME13 |
| P13 | Aprendizaje y reproductor | FO01 FO04–FO06 AC16 |
| P14 | Catálogo de procedimientos y disponibilidad | TA09 TA10 EQ11 ME15 ME18 ME19 OB16 OB17 OB24 |
| P15 | Desarrollo y publicación | AC01 AC03–AC05 AC14 AC15 AC17 OB23 |
| P16 | Diagnóstico causal e informes | OB01 OB03–OB09 OB11–OB13 OB15 OB19 OB20 OB22 OB25 OB26 |
| P17 | Composición y actualización de superficies | CM07 AP06 AN15–AN17 |
P08 infraestructura, P17 composición; no todas las unidades son visibles.
## Matriz de montaje original
| Workspace | Unidades |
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
## Inversión de orden
Mandato histórico: construir el último 5% funcional sobre la experiencia existente, lógica definitiva y puertos de conexión; conectar después con cuidado al backend canónico; Spatial después. Reutilizar React/componentes, raíz propuesta apps/web/src/product/. No otro monorepo. En primera campaña no tocar server, worker ni domain; los puertos consumidores declaran necesidades, no sustituyen autoridad.
UX actual → componentes → lógica pura/proyecciones → puertos de lectura/solicitud → adaptadores → backend canónico.
- Orden, filtros, intervalos, fórmulas, representación, selección, validación editorial, formatos, estados; no LLM para aritmética. Borradores y preferencias son interacción; datos de empresa son fuente canónica.
- No localStorage como persistencia empresarial, ni fixtures como fallback live, ni datos reales copiados a fixtures. No fingir éxito, receiptId, cobertura o valor cero.
- Reutilizar RuntimeViewSpec/ViewEnvelope, useChat, NotebookCanvas, TaskDetailModal, ViewRenderer, StudyPanel y clientes API si suficientes. Mantener nombres e IDs UX, adaptar antes de cambiar contratos.
- Lectura: ámbito capturado, selección/periodo/cursor, AbortSignal, datos tipados, referencia/revisión, cobertura completa/parcial/desconocida, fecha, vigencia de fuente, acciones declaradas. Disponible, vacío verificado, parcial, no disponible, sin permiso, error.
- Solicitud: intención tipada, entidad/revisión esperada, identificador estable, parámetros mínimos, admitida/confirmada/rechazada/pendiente de revisión/incierta según contrato. Admitida no es confirmada. Si desconectado, no fabricar éxito. Reconciliar mismo ID.
- Actualizar al montar, cambiar filtro y tras confirmación real, invalidar por referencia/ámbito; reusar suscripción existente cuando certificada, sin bus nuevo. Cancelar solicitudes y limpiar caché al cambiar actor/ámbito; revalidar permiso al abrir detalle. La UI no garantiza aislamiento.
- Bloque histórico conserva fecha; bloque vivo usa la misma función que el workspace. No duplicar cálculos/proyecciones. Separar ports/types, logic, components, adapters. Mocks no son integración.
- Piloto Kanban Estudio/Tareas: recuperar TaskBoard, arrastrar/teclado/filtro/selección/borrador; distinguir movimiento organizativo de transición real de ejecución; rechazo, conflicto, pérdida de respuesta, recarga y cambio de ámbito. Indicador compartido Centro de mando/Chat/Analítica; después presentador con léxico LAIA.
- Gates A lógica pura, B UX/control accesible/táctil y montaje, C conexión individual con permiso/idempotencia/persistencia/recibo/proyección, D E2E controlado sin fixtures y despliegue autorizado. No certificar C/D por A/B. Entrega IDs, archivos recuperados/nuevos, contrato consumidor, pruebas y WIRING.md con montaje y conexión pendiente.
