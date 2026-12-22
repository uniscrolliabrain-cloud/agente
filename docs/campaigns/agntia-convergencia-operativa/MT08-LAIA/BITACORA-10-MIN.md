# Bitácora empresarial — actualización cada diez minutos

Decisión del fundador: LAIA actualiza la bitácora de la empresa cada diez minutos, alimentando interfaces y notificaciones. Función transversal independiente de las ocho ventanas diarias.

## Composición candidata
Reutilizar scheduler, eventos, recibos, tareas, PG, cognición y notificaciones existentes. Cada intervalo de diez minutos, recuperar incrementalmente acontecimientos desde el último cursor confirmado, relacionar referencias canónicas y producir una síntesis breve de avances, resultados, bloqueos, decisiones y aprendizajes. Conservar periodo, fuentes, cobertura y revisión. Si no hay novedades, registrar comprobación sin inventar actividad ni generar notificaciones redundantes. Si falla la síntesis, conservar cursor y recuperar posteriormente; no perder acontecimientos. Evitar ejecuciones solapadas y duplicados mediante identidad estable del intervalo y mecanismos nativos. No construir otro scheduler ni otra fuente de verdad.

## Interfaces
Los datos operativos se proyectan directamente desde sus registros y eventos, sin esperar al intervalo. La bitácora aporta relato contextual, resumen ejecutivo, avances por profesional, cronología empresarial y contexto para notificaciones. Cada afirmación enlaza evidencia. No convertir hipótesis en hechos. Notificaciones urgentes no esperan diez minutos; reutilizar eventos y reglas existentes, deduplicar y agrupar novedades ordinarias. La bitácora no concede autoridad ni modifica estados comerciales.

## Pendiente
Confirmar contratos nativos, horario efectivo (no se ha especificado si opera 24h o durante jornada), coste y consumo en OPPO, recuperación tras suspensión, canales y preferencias de notificación. Diseño no implementado; tests NOT_RUN.
