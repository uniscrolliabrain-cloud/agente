# Reutilización transversal — corte 4a427ad7fefe019811f4ff0949c9dd43ee58bd71
## Academia
Fuente clientes/_academia/sops-academia.ts: diez plantillas parametrizadas, no diez motores nuevos.
| ID | Entrada conceptual → resultado | Herramientas |
|---|---|---|
| bienvenida-${learner} | perfil → bienvenida y primer paso | recall_memory, llm_generate, prepare_email |
| responder-consulta-${learner} | consulta/contexto → respuesta y escalado | recall_memory, llm_generate, prepare_email |
| resumen-academia | miembros/progreso/cuotas → informe | query_business, llm_generate, save_artifact |
| responder-interesado | interés/contexto → borrador | recall_memory, llm_generate, prepare_email |
| resumen-comunidad-semanal | hechos → publicación propuesta | query_business, llm_generate, save_artifact |
| preparar-leccion-personalizada | perfil → material | recall_memory, llm_generate, save_artifact |
| feedback-entrevista-practica | entrevista → feedback | llm_generate, save_artifact |
| proponer-encargo-supervisado | contexto → propuesta | recall_memory, llm_generate, save_artifact |
| recordar-cuota-pendiente | deuda → aviso | query_business, llm_generate, prepare_email |
| cuadre-mensual-academia | cuotas/pagos → informe | query_business, llm_generate, save_artifact |
IA Dev: revisar-proyecto-alumno (read_web, llm_generate, save_artifact), plan-dia-challenge (recall_memory, llm_generate, save_artifact). Sevende: revisar-entrega-encargo (recall_memory, llm_generate, save_artifact). Fuentes clientes/agntia-iadev/sops.ts y clientes/agntia-sevende/sops.ts. Maitreya replica agencySops inactivas. No activar ni trasladar roles históricos automáticamente.
## Cognición y RAG
Fuente docs/operaciones/agentes/SOPS-COGNITIVOS-Y-RAG.md, candidatos no instalados. COG-001–006 crear/adaptar/especializar prompt; 007–010 evaluar/comparar/contradicciones/invariantes; 011–014 publicar/activar autorizado/restaurar/obsolescencia; 015–020 comprensión/personalidad/comunicación/selección contextual/huecos/dogfooding.
RAG-001–006 extraer documento/conversación/ejecución/decisión/preferencia/aprendizaje; 007–012 tarjetas profesional/cliente/proyecto, ontología, relaciones y verificación; 013–019 duplicados, contradicciones, consolidación, actualización, procedencia, vigencia y acceso; 020–025 recuperación, huecos, ampliación, relaciones, utilidad, revocación.
Patrón candidato común: fuenteRef + versión + evidencia + alcance → extracción LLM tipada → validación de referencias y clasificación hecho/hipótesis/historia → propuesta de tarjeta → admisión existente → recuperación contextual. No convertir memoria en autoridad. Juan mantiene procedencia, cada profesional propone aprendizajes, LAIA sintetiza hechos. Consultar IDs individuales en original.
