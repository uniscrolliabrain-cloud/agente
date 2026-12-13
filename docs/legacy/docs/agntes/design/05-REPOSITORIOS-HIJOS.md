# M05/08 — Operaciones de los 16 repositorios hijos
Base c0a3be80aea8db60455a5a50b45208c2c36da263. Rigen README raíz, README AGNTES y M01–04. Refinamiento A27–31 y OPS13. No agentes autónomos, SOPs empresariales ni nueva infraestructura común en hijos. Lenguaje agéntico normal en producto. Este diseño desarrolla el mapa corregido 06-PROFESSIONAL-VERTICALS.md; no constituye auditoría nueva de los hijos ni certificación.

## Catálogo objetivo de operaciones
Los nombres siguientes describen operaciones deseadas, no IDs ni endpoints existentes. Elegir implementación tras verificar código y ramas de cada hijo; no duplicar funciones nativas del padre. Entradas y salidas mínimas propuestas, sin imponer schema universal.
| Hijo | Operaciones a aprovechar/completar | Resultado consumible por padre | Destino profesional y UX |
|---|---|---|---|
| agntia-clientes | normalizar consulta, clasificar ticket, calcular SLA, preparar datos onboarding | ficha, clasificación, plazo, estado | LAIA, atención, CRM, Zendesk |
| agntia-ventas | normalizar lead, deduplicar, enriquecer, calcular puntuación y propuesta | ficha con fuentes, puntuación explicable, propuesta | comercial, CRM, leads |
| agntia-marketing | analizar audiencia, calcular segmentación, generar materiales de campaña, agregar métricas | segmentos, piezas, indicadores con periodo | marketing, analytics |
| agntia-redes | validar formatos, adaptar piezas, consultar métricas, publicar mediante proveedor si procede | piezas por canal, receipt, métricas | comunicación, redes |
| agntia-gestoria | extraer datos documentales, validar campos, calcular borradores fiscales, generar expediente | datos, incidencias, borrador, documentos | Juan, gestoría, documentos |
| agntia-finanzas | normalizar movimientos, calcular caja, conciliar candidatos, calcular previsión y rentabilidad | movimientos, diferencias, cálculo con hipótesis | Antonio, tesorería, dirección |
| agntia-ciberseguridad | inventariar activos autorizados, evaluar controles, verificar hallazgos, generar informe | hallazgos, evidencia, recomendaciones | Pedro, seguridad, observabilidad |
| agntia-legal | extraer cláusulas, comparar documentos, recuperar referencias normativas, generar borrador | cláusulas, fuentes fechadas, borrador revisable | legal, documentos |
| agntia-seguros | extraer cobertura y exclusiones, comparar pólizas, calcular fechas, organizar evidencias | comparativa, vencimientos, expediente | seguros, administración |
| agntia-formacion | generar material, ejercicios y rúbricas, evaluar respuestas | curso, práctica, resultado con criterio | Ana, formación, Evolución |
| agntia-branding | generar paleta, tokens, variantes y brandbook, validar consistencia | activos y especificaciones de marca | diseño, marketing |
| agntia-dise-o | componer activos, transformar formatos, exportar fuentes editables | archivos editables y exportaciones | diseño, documentos |
| agntia-comunicacion | adaptar tono, traducir, estructurar comunicados y variantes | textos revisables y metadatos | dirección, RRHH, comunicación |
| agntia-video | inspeccionar medios, transcodificar, cortar, subtitular, componer y renderizar | medios, duración, formato, estado | Marcos, producción, documentos |
| agntia-iadev | inspeccionar repo autorizado, preparar diff en sandbox, ejecutar tests y generar informe | patch, logs, resultados, referencia commit si autorizado | Agntia Code, observabilidad |
| agntia-iamotion | generar motion, componer capas, renderizar/exportar activos, validar formatos | assets, configuración y versión | representación, diseño, apps/web |
IAMotion fase 1 únicamente para integración inicial; fase 2 adaptativa queda separada. ACME es empresa específica, no hijo especialista. Las asignaciones profesionales son candidatas, no permisos. No presuponer que operaciones faltan ni que están disponibles. Gestoría/legal/seguros producen resultados revisables, no garantía de validez normativa.

## Frontera de ejecución
El padre recibe intención o comando convencional, resuelve datos y política, selecciona capacidad, ejecuta función/SDK/API del hijo y consume resultado. Si el trabajo requiere varios pasos, el padre mantiene SOP, skill, pipeline, programación, esperas y evidencia. El hijo puede tener algoritmos internos, procesamiento asíncrono y validaciones propias; no se le transfiere la organización empresarial. Si existe efecto externo, la autoridad y el seguimiento corresponden al circuito gobernado del padre; el hijo recibe alcance mínimo pertinente. No mandar perfil, memorias, prompts profesionales ni credenciales globales innecesarias.
Usar import directo para librería compatible, SDK para servicio existente, API tipada si corresponde. No crear gateway, protocolo, instalador o adaptador universal. Contrato local de entrada/salida y mapeo al contrato de capacidad existente bastan cuando sea suficiente. Datos convencionales pueden ir por servicios/queries nativos sin LLM. Resultados persistidos en fuente apropiada; eventos y Cognition cuando aporten valor, no por obligación.

## Desarrollo y propagación
1. Elegir resultado empresarial y operación concreta desde OPS y empresa compilada.
2. Localizar implementación real y rama activa del hijo; comparar main y trabajo existente, preservar código útil. Fijar SHA/version y pruebas de base.
3. Si falta operación, desarrollar en rama del hijo (propuesta campaign/agntes/<operacion>), con test de entrada/salida, errores y límites. Si existe, reutilizar sin rama artificial.
4. Publicar versión/commit consumible según distribución real del hijo; no imponer npm a Python ni desplegar servicio innecesario.
5. En rama de integración del padre (nombre propuesto campaign/agntes/integration-<vertical>), fijar dependencia y conectar handler/contrato/registro existentes. Reutilizar VIVA, no reemplazar.
6. Completar SOP/skill/boilerplate del padre, asignación profesional, persistencia y consumidores apps/web. Prueba transversal con fixture acotado, sin efectos reales.
7. Integrar tras revisión y gates, conservar rollback de dependencia y compatibilidad. No merge main, despliegue ni instalación de proveedores autorizados por este documento.
No exigir dieciséis ramas simultáneas ni bloquear operaciones maduras por hijos documentales. Selección comercial pendiente del founder; candidatos iniciales atención/agenda, comercial y administración; vídeo/motion prueban reutilización de software especializado, no prioridad comercial impuesta.

## Patchsets CHILD01–08
CHILD01 Mapa de operaciones: materializar catálogo objetivo y cruzar con OPS01/SEM07, decidir reutilizar/completar/desarrollar por operación. Aceptación: fuente y resultado claros, sin agente/SOP hijo.
CHILD02 Frontera de dependencia: seleccionar distribución real, contrato y versión por hijo usado. Aceptación: import/SDK/API reproducible y errores tipados, sin infraestructura universal.
CHILD03 Atención/comercial: completar operaciones necesarias de clientes, ventas, marketing, redes, comunicación; OPS10/11. Aceptación: ficha/pieza/receipt verificables y no duplicar CRM o mensajería del padre.
CHILD04 Administración: completar gestoría, finanzas, legal, seguros; OPS12. Aceptación: cálculos y borradores trazables, revisión y efecto separados.
CHILD05 Producción: completar branding, diseño, vídeo, IAMotion fase 1; OPS13. Aceptación: activos reproducibles, formato validado, fallo no presentado como éxito.
CHILD06 Personas/ingeniería/seguridad: completar formación, iadev, ciberseguridad; OPS14. Aceptación: rúbrica verificable, sandbox acotado, alcance autorizado y evidencia.
CHILD07 Propagación al padre: conectar operaciones seleccionadas a capacidades/runner, procedimientos y datos existentes; M06. Aceptación: contrato y versión compatibles, autorización y resultado incierto tratados, sin ejecución alternativa.
CHILD08 Manifestación y ramas: conectar resultados a consumidores apps/web y agentes, registrar dependencias, gates y rollback; M07/M08. Aceptación: resultado único visible en perspectivas pertinentes; rama y versión reproducibles.
Son unidades de alcance, no ocho commits obligatorios. M08 consolida con OPS y elimina solapamientos.

## Evidencia y límites
Reabiertos README raíz (primeros 8500 caracteres) y 06-PROFESSIONAL-VERTICALS.md completo en rama AGNTES; HEAD confirmado c0a3be80. El inventario de estados de hijos procede de la lectura anterior de sus README, no de nueva inspección de código. Operaciones, agrupaciones y nombres de ramas son propuestas. No se han creado ramas hijas, instalado dependencias, modificado código funcional, ejecutado tests ni desplegado. Archivos exactos por hijo requieren inspección focal al concretar implementación; no inventarlos. M06 cierra wiring transversal.
