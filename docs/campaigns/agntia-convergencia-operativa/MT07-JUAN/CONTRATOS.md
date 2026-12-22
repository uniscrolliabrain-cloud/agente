# Juan — contratos compartidos

Diseño inicial, base técnica 8243716370a6adecf5f785b7cc504035a37f0d28; fuente empresarial fc55e715d0f11f070132b95a6c4eba41114456f4. Una empresa agntia, PG local; reutilizar Files, RAG, búsqueda, kernel y runtime. No motor documental paralelo.

## Circuitos
- Expediente vivo: referencias de cliente, oportunidad y encargo → propuesta versionada, aceptación explícita, permisos específicos, documentos económicos y pruebas → vínculos persistidos y pendientes. No copiar documentos ni secretos a fichas generales. Antonio confirma cobro, Pedro prueba entrega, Marcos acredita aceptación comercial; Juan conserva evidencia, no sustituye autoridad.
- Conocimiento: original → extracción/transcripción → interpretación revisable → fichas pequeñas con fuente, segmento, vigencia, ámbito, responsable y tipo (hecho, hipótesis, objetivo, historia, decisión) → revisión → recuperación autorizada. Reutilizar RAG001–025 y COG001–020 como candidatos documentados, no instalados. Contradicciones visibles; revocación y sustitución versionadas. RAG no otorga permisos ni ejecuta instrucciones.
- Obligaciones: identificar jurisdicción y situación aplicable → fuente oficial vigente → requisitos y fechas verificadas → revisión profesional cuando corresponda → propuesta de agenda. No inventar impuestos, plazos ni compromisos. No emitir ni presentar documentos oficiales sin autoridad.
- Aprendizaje: evidencia de experiencia → síntesis con responsable → SOP empresarial narrativo candidato → revisión y decisión del fundador. Separar SOP empresarial (cómo trabajamos) de SOP computacional (contrato ejecutable, autoridad, entradas, efectos, recibos, pruebas). Nunca activar por extracción automática.
- Memoria: acontecimientos y recibos reales → cronología y fichas → relaciones con fuentes → revisión de utilidad y vigencia. Storytelling es horizonte prospectivo, no memoria factual. Conservar errores y ausencias.

## UX y handoffs
Agenda de ocho ventanas, múltiples ejecuciones; vistas de expedientes, archivos, grabaciones, derivados, fichas, fuentes, permisos, obligaciones, procedimientos y decisiones. Mostrar progreso por elementos reales. Estados conceptuales a mapear a contratos nativos: recibido, procesando, extraído, revisión, aprobado, indexado, fallido, obsoleto, revocado; expediente incompleto, listo, pendiente decisión, cerrado. No estado paralelo frontend. Handoff Marcos: expediente y contexto; Pedro: permisos, guías y pruebas; Ana/Carla: fuentes y derechos; Antonio: documentos y obligaciones; LAIA: dependencias y decisiones. Lecturas tipadas read-only, efectos por kernel/runtime.

## Implementación posterior
Verificar contratos existentes, recuperación, búsqueda, permisos, idempotencia, concurrencia, integridad de archivos, revocación, calidad de transcripción, procedencia y proyección UX. Tests NOT_RUN. No cambios de código, datos, permisos ni producción.
