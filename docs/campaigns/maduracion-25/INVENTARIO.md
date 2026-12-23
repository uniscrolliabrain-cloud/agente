# Inventario de maduración — 25 categorías

Fecha: 2026-12-23. Archivo de conversación y contraste documental, no auditoría de código ni mandato de implementación. Los detalles históricos requieren verificación contra SHA. Pruebas: NOT_RUN. Fuentes actuales consultadas: AGENTS.md, README.md, docs/manual/03-ARQUITECTURA.md, 07-KERNEL.md, 08-RUNTIME.md, 09-COGNICION.md. No se modifican contratos ni manuales.

## 01 · Kernel e invariantes

**Patrimonio y líneas de investigación:** AuthorityGate, PDP, roles, CAS, revisiones y recibos; deny-by-default; simplificar multitenant para uso propio sin perder fronteras de confianza.

**Criterio de maduración:** Reproducir revocación, conflicto de revisión, identidad ajena y efecto incierto; no confundir aprobación con éxito.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 02 · Runtime determinista

**Patrimonio y líneas de investigación:** OperationExecutor, TaskWorker, capability-runner, SOP executor; procedimientos v2 de 1–50 pasos; leases, fences, checkpoints, DLQ, reconciliación.

**Criterio de maduración:** Probar caída entre despacho y recibo, cancelación, replay y recuperación sin duplicar efectos.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 03 · Persistencia

**Patrimonio y líneas de investigación:** PostgreSQL 18 local OPPO/Termux, PGlite sample; campañas persistencia-fly, persistencia-termux y persistencia-agente. Cortes históricos 005 y 010: 26 y 45 pruebas PG17/18; backup/restore pendiente de contraste.

**Criterio de maduración:** Restauración aislada, reinicio móvil, migraciones, claims, archivos y DB consistentes; no migrar caos heredado.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 04 · Event Bus

**Patrimonio y líneas de investigación:** Journal durable, proyecciones, causalidad, consumidores cognitivos; bus transversal sin autoridad; evitar inferencia por cada evento.

**Criterio de maduración:** Duplicados, orden causal, backpressure, replay, revocación, consumidor caído y latencia.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 05 · CROMA

**Patrimonio y líneas de investigación:** Ontología cromática aprobada históricamente: explore/apply, generate/verify, expand/protect; intensidades independientes 0–1 o null. No confundir orientación con verdad ni autoridad.

**Criterio de maduración:** Ablación frente a baseline; verificar contrato vigente y utilidad de topografías semánticas.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 06 · JEV

**Patrimonio y líneas de investigación:** Diez dimensiones históricas: relevancia, evidencia, impacto, urgencia, novedad, preparación, incertidumbre, conflicto, vigencia y coste. Política explícita, recibo exacto, abstención, reservas inciertas.

**Criterio de maduración:** Calibración, coste, comparación sin JEV, desconocido distinto de cero; no score universal.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 07 · Attention

**Patrimonio y líneas de investigación:** GlobalAttentionWorkspace sobre snapshot autorizado y presupuesto; atención periférica, vectores, cromos y competencia contextual como patrimonio de diseño. Límite histórico de 201 registros por verificar.

**Criterio de maduración:** Medir pérdida de axiomas antiguos, relevancia, saturación, latencia y ACL antes de ranking.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 08 · Global Workspace

**Patrimonio y líneas de investigación:** Contexto preparado asíncrono y carril Fast; competencia y difusión selectiva, no cadena obligatoria por turno.

**Criterio de maduración:** Probar actualización sin usuario conectado, contexto obsoleto y degradación por carril.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 09 · Grafos multicapa

**Patrimonio y líneas de investigación:** CognitiveGraphQuery acotado y con procedencia; kernel, cognitivo y empresarial como distinción histórica a contrastar; graphPulse, relaciones temporales, semánticas y causales.

**Criterio de maduración:** No inferir causalidad por similitud; verificar límites históricos de profundidad y ciclos de dependencia.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 10 · Ontología

**Patrimonio y líneas de investigación:** agntiapro.cards@1.0.0, decisión histórica founder-20261116-card-ontology-001: observation, hypothesis, risk, opportunity, procedure, decision, outcome, knowledge_gap; separar epistemología, sensibilidad, estado operativo y orientación.

**Criterio de maduración:** Contradicciones por sujeto, predicado, periodo, unidad y alcance; verificar versiones y consumidores.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 11 · Memorias

**Patrimonio y líneas de investigación:** FiveMemories, CognitiveProjector, KernelReceiptProjector, CardDeliveryLedger y recall histórico. Funciones propuestas: inmediata, trabajo, episódica, semántica, procedimental, autobiográfica, empresarial, prospectiva, relacional, estratégica, metacognitiva y periférica; no doce stores.

**Criterio de maduración:** Consolidación, contradicción, vigencia, revocación, recuperación longitudinal, procedencia, deduplicación y reinicio.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 12 · RAG

**Patrimonio y líneas de investigación:** PreparedRagContext, pgvector, recuperación híbrida histórica, fuentes versionadas; modalidades vectorial, léxica, híbrida, grafo, temporal, jerárquica, multimodal, profesional, conversacional y asociativa como objetivos a evaluar.

**Criterio de maduración:** Recall@k, precisión, citas, latencia, coste, revocación inmediata, documentos completos y comparación con baseline.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 13 · Embeddings y segmentación

**Patrimonio y líneas de investigación:** Gemini embeddings para conocimiento audiovisual como intención; dimensión histórica 768 y configuración global por comprobar. Segmentación por documento y significado.

**Criterio de maduración:** Versionar modelo/dimensión, reindexación sin pérdida, calidad multilingüe y compatibilidad.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 14 · Compilación de conocimiento

**Patrimonio y líneas de investigación:** KnowledgePreparation publica reported_fact con versión; ficha profesional, company-briefs, tarjetas, vídeo tipo Loom, transcripción, SOP candidato y propuesta de Juan. Separar historia de hechos.

**Criterio de maduración:** Grabar vídeo→persistir original→procesar→documento→propuesta revisable→recuperar con evidencia.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 15 · Fast Slow Meta

**Patrimonio y líneas de investigación:** Fast responde con contexto preparado; Slow propone en cola durable; Meta evalúa y reorganiza como dirección. Límite histórico Slow 100/día/empresa; no bloquear Fast por reconstrucción total.

**Criterio de maduración:** Latencia primer token, presupuesto, cancelación, revalidación y continuidad longitudinal.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 16 · Skills cognitivas

**Patrimonio y líneas de investigación:** Selector longitudinal versionado con señales, coste y parada; patrones de analogía, contraste, abstracción y causalidad; prompts y Zod/Pydantic.

**Criterio de maduración:** Ablaciones, ejemplos y contraejemplos, generalización; no confundir skill informativa con autoridad.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 17 · Aprendizaje y metacognición

**Patrimonio y líneas de investigación:** Observer observa, JEV evalúa; correcciones del propietario, patrones reutilizables, error predictivo, evaluación independiente y posible fine-tuning futuro.

**Criterio de maduración:** Corrección→propuesta→revisión→versión→evaluación; evitar contaminación de memoria y modificación automática del kernel.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 18 · Cognición temporal y predictiva

**Patrimonio y líneas de investigación:** Reconstrucción episódica, future simulator, pattern completion, anchors y continuidad de objetivos como diseños a recuperar.

**Criterio de maduración:** Distinguir hechos, hipótesis, predicciones, objetivos; medir calibración y revisión de creencias.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 19 · Profesionales digitales

**Patrimonio y líneas de investigación:** LAIA, Marcos, Pedro, Ana, Carla, Antonio, Juan y Alfonso dirección; fichas, agenda, tareas, identidad narrativa, proactividad y conocimiento específico; 784 sprints históricos de siete profesionales.

**Criterio de maduración:** Una jornada real con perspectivas diferentes y hechos comunes; historia no equivale a resultado.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 20 · SOPs y pipelines

**Patrimonio y líneas de investigación:** Catálogo empresarial histórico de 100 SOPs por contrastar; composición declarativa, pasos LLM tipados, capacidades existentes, repos hijos y boilerplates.

**Criterio de maduración:** Publicación versionada, contratos, revisión, ejecución y evidencia; evitar lógica empresarial nueva dispersa.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 21 · Integraciones y herramientas

**Patrimonio y líneas de investigación:** WhatsApp recepción histórica OK, envío pendiente de verificar; Gmail, Drive, Calendar, GMB, GitHub, Computer, Codex/OpenRouter, navegador. Code-Lite y harness Codex con DeepSeek a recuperar.

**Criterio de maduración:** Pruebas reales de lectura/escritura autorizadas, reconciliación y recibos; no simular proveedor.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 22 · Recorridos empresariales

**Patrimonio y líneas de investigación:** Hoy→proyecto→tarea→evidencia→LAIA; Pedro demo→revisión exacta→decisión durable; corrección→aprendizaje; captación comercial, citas, web, redes.

**Criterio de maduración:** Dogfooding de un cliente real, reinicio, continuidad, costes y resultados verificables.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 23 · UX y workspaces

**Patrimonio y líneas de investigación:** 18 workspaces reales históricos; Mi Empresa, File Manager, conocimiento cámara, agenda y taskplanner, mesas profesionales, meta-chat 9 conversaciones, joystick, slides, WeLabs, claro blanco y oscuro.

**Criterio de maduración:** Misma fuente durable, accesibilidad móvil, transiciones fluidas, compartir/escuchar/editar; no interfaces ficticias.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 24 · Observabilidad y certificación

**Patrimonio y líneas de investigación:** Observatorio diario, biopsia 30 ángulos, pruebas de regresión, gates, evidencias operativas; informes históricos 12/13 gates y 3 críticas por verificar.

**Criterio de maduración:** Medir resultados empresariales, latencia, coste, errores, cobertura real y SHA; PASS/FAIL/SKIP/TODO/NOT_RUN.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.

## 25 · Jardinería y minimalismo

**Patrimonio y líneas de investigación:** Simplificar infraestructura SaaS, Fly/Vercel hacia local o servidor único; preservar ramas en agntia-docs antes de borrar; eliminar duplicados solo con evidencia de consumidores.

**Criterio de maduración:** Inventario de dependencias, caminos muertos, rollback, backup Git y pruebas de equivalencia; no borrar ni desplegar sin autorización.

**Estado:** pendiente de censo de código, productores, consumidores, pruebas y evidencia por SHA.
