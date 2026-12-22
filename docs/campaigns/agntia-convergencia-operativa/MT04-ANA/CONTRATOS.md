# Ana — contratos compartidos

Diseño inicial. Base técnica 8243716370a6adecf5f785b7cc504035a37f0d28. Fuente empresarial fc55e715d0f11f070132b95a6c4eba41114456f4. Una empresa agntia, PG local; reutilizar kernel, runtime, Files, RAG y registro. No motor de marketing paralelo.

## Circuitos candidatos
- Inteligencia de mercado: fuentes públicas y registros autorizados → deduplicación y clasificación → señales con procedencia → hipótesis de segmento → brief de campaña. No convertir una señal en intención de compra.
- Factoría creativa: brief versionado (oferta, audiencia, problema, CTA, marca, afirmaciones permitidas) → variantes de copy, guion, vídeo, landing y presentación en paralelo → validación de derechos, precisión, accesibilidad y CTA → artefactos versionados → revisión. Reutilizar Branding, Marketing, IAMotion, Video y WebStudio; verificar IDs y puertos antes de programar. No publicar por generar un activo.
- Captación: landing o canal autorizado → evento de consulta con fuente y consentimiento cuando corresponda → deduplicación → oportunidad y handoff a Marcos. Probar CTA con destino controlado, errores y duplicados. Carla distribuye y escucha; Ana define estrategia, campaña y medición. No duplicar registros ni enviar mensajes masivos.
- Campaña externa: propuesta con canal, objetivo, audiencia, versión, presupuesto máximo, moneda, periodo y criterio de parada → aprobación específica → ejecución por capacidad existente → recibo del proveedor → reconciliación. No asumir proveedor publicitario instalado. Sin aprobación, preparar alternativas orgánicas privadas. No reintentar gasto incierto a ciegas.
- Aprendizaje: eventos reales → métricas deterministas → hipótesis de mejora → propuesta de variante → revisión. Juan conserva fuentes, permisos, versiones y aprendizaje; RAG no sustituye registros.

## Medición y disciplina
Impresiones, clics, consultas, oportunidades cualificadas, propuestas, aceptaciones, anticipos y saldos son etapas distintas. Conservar periodo, fuente, campaña/activo, denominador y cobertura; deduplicar eventos por identidad estable. CTR=clics/impresiones, conversión=resultado elegible/denominador definido, CAC=gasto atribuible/clientes adquiridos atribuibles; si denominador cero o atribución insuficiente, desconocido, no cero ficticio. Antonio confirma caja y coste. No atribuir una venta por coincidencia temporal ni declarar ganadores con muestras insuficientes. No inventar testimonios, resultados o garantías. Caso real requiere evidencia y permiso; demo sintética etiquetada. Aprobación de contenido no equivale a aprobación de gasto.

## UX para Claude
Agenda con ocho ventanas y múltiples ejecuciones; vistas de segmentos, hipótesis, campañas, familias creativas, activos, versiones, derechos, CTA, aprobaciones, distribución, consultas y embudo. Mostrar progreso por unidades reales y recibos, no porcentaje artificial. Estados conceptuales a mapear al contrato existente: hipótesis, brief, producción, revisión, aprobado, publicación solicitada, publicado confirmado, incierto, pausado, archivado. Separar presupuesto propuesto, autorizado, comprometido y gasto confirmado. Handoff Marcos: oportunidad y recursos; Pedro: precisión y demos; Carla: activos y canal; Antonio: coste y atribución; Juan: derechos y conocimiento; LAIA: decisiones. Lecturas read-only tipadas; efectos por kernel/runtime.

## Implementación posterior
Verificar paquetes y contratos reales, conectores, autorización, límites de gasto, idempotencia, reconciliación, privacidad, derechos, pruebas de CTA, concurrencia, persistencia y proyección UX. Los SOPs históricos son candidatos, no instalados. Tests NOT_RUN. No cambios de código, datos, permisos ni producción.
