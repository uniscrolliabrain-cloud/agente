# 03 — Matrices de personalización
Representación interna multidimensional, dinámica y tipada; no un retrato total del ser humano. La cuenta personal y el rol profesional son distintos. Preferencias de empresa y branding aplican dentro de su ámbito, no confieren acceso a aficiones privadas de empleados.

| Dimensión | Ejemplos |
|---|---|
| Territorial | Ciudades declaradas, destinos, lugares de interés |
| Cultural | Música, cine, libros, arte, comida |
| Cotidiana | Equipo deportivo, hobbies, ocio, recetas |
| Profesional | Función, competencia, sector, proyectos autorizados |
| Empresarial | Objetivos, mercado, actividades, restricciones |
| Intelectual | Disciplinas, temas, preguntas |
| Aspiracional | Metas elegidas, proyectos futuros, habilidades deseadas |
| Cognitiva | Conocimiento declarado, formato y profundidad preferidos |
| Comunicativa | Idioma, tono, longitud y ritmo |
| Estética | Color, fotografía, ilustración, materiales y motion |
| Temporal | Preferencia duradera, etapa, interés emergente, pausa |
| Editorial | Fuentes seguidas, silenciadas, mezcla, descubrimiento |

Contrato conceptual PreferenceObservation: subject ref, scope personal/tenant, dimension, concept ref, choice/weight opcional, source explicit/authorized_interaction/derived, evidence refs, confidence, recordedAt, validUntil, purpose, permission, status. PreferenceProjection: revision, allowed dimensions, choices, inferred candidates, exclusions, effective scope y policy version. No fijar schemas antes de estudiar contratos nativos.

Señales explícitas: elegir ciudad/equipo, seguir tema, seleccionar estilo, indicar meta, guardar, pedir más/menos, corregir. Interacción autorizada: abrir, expandir, cerrar, guardar, pasar; el tiempo de lectura es ambiguo, no aprendizaje. Inferencia: Slow propone afinidad de tema por conversación o proyecto permitido; JEV clasifica, kernel valida ámbito. No sobrescribir elecciones explícitas ni interpretar hipótesis como identidad. No registrar todos los movimientos del dedo ni uso ajeno a la finalidad. Ubicación declarada suficiente; no pedir GPS preciso para noticias locales.

Evolución: preferencias estables y emergentes, decaimiento según tipo y evidencia, contradicciones visibles, no borrar una elección por falta de actividad. Usuario puede revisar, corregir, pausar, eliminar una dimensión o dejar de personalizar. Revocar derivados y caches. No inferir salud, religión, orientación, política u otras categorías sensibles para manipulación o segmentación; información confidencial requiere permiso y finalidad. Reutilizar proyecciones nativas por propósito, sin perfil global indiscriminado ni duplicación por app.
